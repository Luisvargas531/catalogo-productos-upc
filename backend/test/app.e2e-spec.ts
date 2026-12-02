import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { resolve } from 'node:path';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { LoadService } from '../src/load/load.service';

/**
 * Pruebas de integración API → PostgreSQL real.
 * Requisitos: base de datos levantada y migrada (npm run migration:run).
 * Ejecutan la carga inicial (idempotente) y limpian el producto que crean.
 */
describe('API de productos (e2e)', () => {
  let app: INestApplication<App>;
  let db: DataSource;
  let adminToken: string;
  let managerToken: string;
  const upc = '8' + String(Date.now()).slice(-11);
  let createdId: number;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      providers: [LoadService],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    db = app.get(DataSource);

    await app
      .get(LoadService)
      .run(resolve(__dirname, '../../data/productos.csv'));

    const login = async (u: string, p: string) =>
      (
        await http()
          .get('/auth/login')
          .query({ username: u, password: p })
          .expect(200)
      ).body as { accessToken: string };
    adminToken = (await login('admin@prueba.local', 'Admin123!')).accessToken;
    managerToken = (await login('manager@prueba.local', 'Manager123!'))
      .accessToken;
  });

  afterAll(async () => {
    await db.query('DELETE FROM products WHERE upc_code = $1', [upc]);
    await app.close();
  });

  describe('HU-01 carga inicial', () => {
    it('es idempotente: una segunda ejecución no cambia los totales', async () => {
      const summary = await app
        .get(LoadService)
        .run(resolve(__dirname, '../../data/productos.csv'));
      expect(summary.rowsInFile).toBe(120);
      expect(summary.run.inserted).toBe(0);
      expect(summary.totals.importRows).toBe(120);
      expect(summary.run.duplicates + summary.run.rejected).toBe(12);
    });

    it('la relación Categoría → SubCategoría → Producto se respeta en la BD', async () => {
      const [orphans] = await db.query<Array<{ n: number }>>(`
        SELECT count(*)::int AS n FROM products p
        LEFT JOIN subcategories s ON s.code = p.subcategory_code AND s.category_code = p.category_code
        WHERE s.code IS NULL`);
      expect(orphans.n).toBe(0);
    });
  });

  describe('HU-03 autenticación', () => {
    it('401 genérico con credenciales inválidas', async () => {
      const res = await http()
        .get('/auth/login')
        .query({ username: 'admin@prueba.local', password: 'x' })
        .expect(401);
      expect(res.body).toMatchObject({
        message: 'Usuario o contraseña incorrectos',
      });
    });

    it('401 sin token en productos y categorías', async () => {
      await http().get('/products').expect(401);
      await http().get('/categories').expect(401);
    });

    it('el token es HS256, incluye el rol y expira según JWT_EXPIRES_IN (12h)', () => {
      const [header, payload] = adminToken
        .split('.')
        .slice(0, 2)
        .map(
          (part) =>
            JSON.parse(Buffer.from(part, 'base64url').toString()) as Record<
              string,
              unknown
            >,
        );
      expect(header.alg).toBe('HS256');
      expect(payload.role).toBe('admin');
      const ttl = (payload.exp as number) - (payload.iat as number);
      expect(ttl).toBe(12 * 3600);
    });

    it('/health es público', async () => {
      await http()
        .get('/health')
        .expect(200, /"database":"up"/);
    });
  });

  describe('HU-02 / HU-04 CRUD y roles', () => {
    it('admin y manager listan productos con fechas ISO UTC', async () => {
      const res = await http()
        .get('/products')
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);
      const products = res.body as Array<{
        dateAdded: string;
        upcCode: string;
      }>;
      expect(products.length).toBeGreaterThanOrEqual(100);
      expect(products[0].dateAdded).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
      );
      expect(products.every((p) => /^\d{12}$/.test(p.upcCode))).toBe(true);
    });

    it('manager recibe 403 al crear (token en body)', async () => {
      await http()
        .post('/products')
        .send({
          token: managerToken,
          upcCode: upc,
          categoryCode: 'BEB',
          subCategoryCode: 'BEB-JUG',
        })
        .expect(403);
    });

    it('400 si faltan campos obligatorios', async () => {
      const res = await http()
        .post('/products')
        .send({ token: adminToken })
        .expect(400);
      expect(Object.keys((res.body as { errors: object }).errors)).toEqual([
        'upcCode',
        'categoryCode',
        'subCategoryCode',
      ]);
    });

    it('admin crea un producto (201) y queda persistido en PostgreSQL', async () => {
      const res = await http()
        .post('/products')
        .send({
          token: adminToken,
          upcCode: upc,
          upcDescription: 'E2E',
          categoryCode: 'BEB',
          subCategoryCode: 'BEB-JUG',
        })
        .expect(201);
      createdId = (res.body as { id: number }).id;
      const [row] = await db.query<Array<{ upc: string; added_by: string }>>(
        `SELECT lpad(upc_code::text, 12, '0') AS upc, added_by FROM products WHERE id = $1`,
        [createdId],
      );
      expect(row).toEqual({ upc, added_by: 'admin@prueba.local' });
    });

    it('409 al repetir el UpcCode', async () => {
      await http()
        .post('/products')
        .send({
          token: adminToken,
          upcCode: upc,
          categoryCode: 'BEB',
          subCategoryCode: 'BEB-JUG',
        })
        .expect(409);
    });

    it('400 si la subcategoría no pertenece a la categoría', async () => {
      await http()
        .put(`/products/${createdId}`)
        .send({
          token: adminToken,
          upcCode: upc,
          categoryCode: 'BEB',
          subCategoryCode: 'LAC-LEC',
        })
        .expect(400);
    });

    it('admin edita (200) y elimina (204); luego 404', async () => {
      await http()
        .put(`/products/${createdId}`)
        .send({
          token: adminToken,
          upcCode: upc,
          upcDescription: 'E2E editado',
          categoryCode: 'LAC',
          subCategoryCode: 'LAC-YOG',
        })
        .expect(200, /E2E editado/);
      await http()
        .delete(`/products/${createdId}`)
        .send({ token: managerToken })
        .expect(403);
      await http()
        .delete(`/products/${createdId}`)
        .send({ token: adminToken })
        .expect(204);
      await http()
        .get(`/products/${createdId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });

  describe('Contrato §9: PATCH /products/:id (actualización parcial)', () => {
    const patchUpc = '7' + String(Date.now()).slice(-11);
    let id: number;

    beforeAll(async () => {
      const res = await http()
        .post('/products')
        .send({
          token: adminToken,
          upcCode: patchUpc,
          upcDescription: 'Patch original',
          categoryCode: 'BEB',
          subCategoryCode: 'BEB-JUG',
        })
        .expect(201);
      id = (res.body as { id: number }).id;
    });

    afterAll(async () => {
      await db.query('DELETE FROM products WHERE upc_code = $1', [patchUpc]);
    });

    it('cambia solo upcDescription y conserva el resto', async () => {
      const res = await http()
        .patch(`/products/${id}`)
        .send({ token: adminToken, upcDescription: 'Patch editado' })
        .expect(200);
      expect(res.body).toMatchObject({
        upcDescription: 'Patch editado',
        upcCode: patchUpc,
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-JUG',
      });
    });

    it('400 si se intenta vaciar un obligatorio o no se envía ningún campo', async () => {
      await http()
        .patch(`/products/${id}`)
        .send({ token: adminToken, upcCode: '' })
        .expect(400);
      await http()
        .patch(`/products/${id}`)
        .send({ token: adminToken })
        .expect(400);
    });

    it('409 con un UpcCode de otro producto y 400 con subcategoría incoherente', async () => {
      await http()
        .patch(`/products/${id}`)
        .send({ token: adminToken, upcCode: '010433218194' })
        .expect(409);
      await http()
        .patch(`/products/${id}`)
        .send({ token: adminToken, categoryCode: 'LAC' })
        .expect(400);
    });

    it('403 para manager, 401 sin token y 404 si no existe', async () => {
      await http()
        .patch(`/products/${id}`)
        .send({ token: managerToken, upcDescription: 'x' })
        .expect(403);
      await http()
        .patch(`/products/${id}`)
        .send({ upcDescription: 'x' })
        .expect(401);
      await http()
        .patch('/products/999999')
        .send({ token: adminToken, upcDescription: 'x' })
        .expect(404);
    });
  });

  describe('Contrato §9: GET /products/:id/delete (alias de compatibilidad)', () => {
    const aliasUpc = '6' + String(Date.now()).slice(-11);
    let id: number;

    beforeAll(async () => {
      const res = await http()
        .post('/products')
        .send({
          token: adminToken,
          upcCode: aliasUpc,
          categoryCode: 'SNK',
          subCategoryCode: 'SNK-PAP',
        })
        .expect(201);
      id = (res.body as { id: number }).id;
    });

    afterAll(async () => {
      await db.query('DELETE FROM products WHERE upc_code = $1', [aliasUpc]);
    });

    it('rechaza sin token (401), con manager (403) e id inválido (400)', async () => {
      await http().get(`/products/${id}/delete`).expect(401);
      await http()
        .get(`/products/${id}/delete`)
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(403);
      await http()
        .get('/products/abc/delete')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(400);
      const [row] = await db.query<Array<{ n: number }>>(
        'SELECT count(*)::int AS n FROM products WHERE id = $1',
        [id],
      );
      expect(row.n).toBe(1);
    });

    it('admin elimina (204) sin caché; luego 404 en el alias y en el detalle', async () => {
      const res = await http()
        .get(`/products/${id}/delete`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
      expect(res.headers['cache-control']).toContain('no-store');
      await http()
        .get(`/products/${id}/delete`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404)
        .expect('Cache-Control', /no-store/);
      await http()
        .get(`/products/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);
    });
  });
});
