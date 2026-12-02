import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { CatalogService } from '../catalog/catalog.service';
import { ProductInputDto } from './dto/product.dto';
import { Product } from './product.entity';
import { ProductsService } from './products.service';

const admin: AuthUser = {
  id: 1,
  username: 'admin@prueba.local',
  role: 'admin',
};

const input = (overrides: Partial<ProductInputDto> = {}): ProductInputDto => ({
  upcCode: '123456789012',
  upcDescription: 'Jugo',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-JUG',
  ...overrides,
});

const existingProduct = (): Product =>
  Object.assign(new Product(), {
    id: 7,
    upcCode: '010433218194',
    upcDescription: 'Agua',
    categoryCode: 'BEB',
    subCategoryCode: 'BEB-AGU',
    dateAdded: new Date('2026-03-10T15:20:00Z'),
    updatedDate: new Date('2026-04-02T18:45:00Z'),
    addedBy: 'mrivera',
    modifiedBy: 'mrivera',
    sourceId: 102,
  });

describe('ProductsService (reglas de negocio)', () => {
  let repo: jest.Mocked<
    Pick<
      Repository<Product>,
      'find' | 'findOne' | 'exists' | 'create' | 'save' | 'remove'
    >
  >;
  let catalog: jest.Mocked<
    Pick<CatalogService, 'findCategory' | 'findSubCategory'>
  >;
  let service: ProductsService;

  beforeEach(() => {
    repo = {
      find: jest.fn(),
      findOne: jest.fn(),
      exists: jest.fn().mockResolvedValue(false),
      create: jest.fn((p) => Object.assign(new Product(), p)),
      save: jest.fn((p) => Promise.resolve({ id: 99, ...p } as Product)),
      remove: jest.fn(),
    };
    catalog = {
      findCategory: jest.fn().mockResolvedValue({ code: 'BEB' }),
      findSubCategory: jest
        .fn()
        .mockImplementation((code: string) =>
          Promise.resolve({ code, categoryCode: code.split('-')[0] }),
        ),
    };
    service = new ProductsService(
      repo as unknown as Repository<Product>,
      catalog as unknown as CatalogService,
    );
  });

  describe('create', () => {
    it('crea el producto con auditoría del servidor e ignora la enviada por el cliente', async () => {
      const result = await service.create(
        input({ addedBy: 'hacker', dateAdded: '2000-01-01T00:00:00Z' }),
        admin,
      );
      expect(result.addedBy).toBe('admin@prueba.local');
      expect(result.modifiedBy).toBe('admin@prueba.local');
      expect(result.dateAdded).not.toBe('2000-01-01T00:00:00Z');
      expect(result.dateAdded).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
      );
      expect(result.dateAdded).toBe(result.updatedDate);
    });

    it('rechaza un UpcCode existente con 409', async () => {
      repo.exists.mockResolvedValue(true);
      await expect(service.create(input(), admin)).rejects.toThrow(
        new ConflictException(
          'Ya existe un producto con el UpcCode 123456789012',
        ),
      );
      expect(repo.save).not.toHaveBeenCalled();
    });

    it('rechaza una subcategoría que no pertenece a la categoría con 400', async () => {
      await expect(
        service.create(input({ subCategoryCode: 'LAC-LEC' }), admin),
      ).rejects.toThrow(
        new BadRequestException(
          "La subcategoría 'LAC-LEC' no pertenece a la categoría 'BEB'",
        ),
      );
    });

    it('rechaza una categoría inexistente con 400', async () => {
      catalog.findCategory.mockResolvedValue(null);
      await expect(
        service.create(input({ categoryCode: 'ZZZ' }), admin),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('update', () => {
    it('devuelve 404 si el producto no existe', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.update(5, input(), admin)).rejects.toThrow(
        new NotFoundException('El producto con id 5 no existe'),
      );
    });

    it('excluye el propio producto al verificar unicidad del UPC', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      await service.update(
        7,
        input({ upcCode: '010433218194', subCategoryCode: 'BEB-AGU' }),
        admin,
      );
      const where = repo.exists.mock.calls[0][0]?.where as Record<
        string,
        unknown
      >;
      expect(where.upcCode).toBe('010433218194');
      expect(where.id).toBeDefined();
    });

    it('conserva dateAdded/addedBy y actualiza modifiedBy', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      const result = await service.update(
        7,
        input({ subCategoryCode: 'BEB-JUG' }),
        admin,
      );
      expect(result.dateAdded).toBe('2026-03-10T15:20:00Z');
      expect(result.addedBy).toBe('mrivera');
      expect(result.modifiedBy).toBe('admin@prueba.local');
    });
  });

  describe('patch (actualización parcial)', () => {
    it('cambia solo los campos enviados y conserva los omitidos', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      const result = await service.patch(
        7,
        { upcDescription: 'Agua editada' },
        admin,
      );
      expect(result).toMatchObject({
        upcDescription: 'Agua editada',
        upcCode: '010433218194',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        addedBy: 'mrivera',
        modifiedBy: 'admin@prueba.local',
      });
    });

    it('400 si no se envía ningún campo editable', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      await expect(service.patch(7, {}, admin)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(repo.save).not.toHaveBeenCalled();
    });

    it('409 si el nuevo UpcCode pertenece a otro producto', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      repo.exists.mockResolvedValue(true);
      await expect(
        service.patch(7, { upcCode: '123456789012' }, admin),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('400 si cambia la categoría sin una subcategoría coherente', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      catalog.findCategory.mockResolvedValue({ code: 'LAC' });
      await expect(
        service.patch(7, { categoryCode: 'LAC' }, admin),
      ).rejects.toThrow(
        "La subcategoría 'BEB-AGU' no pertenece a la categoría 'LAC'",
      );
    });

    it('404 si el producto no existe', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(
        service.patch(99, { upcDescription: 'x' }, admin),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findOne / remove', () => {
    it('formatea fechas sin milisegundos y UPC con 12 dígitos', async () => {
      repo.findOne.mockResolvedValue(existingProduct());
      await expect(service.findOne(7)).resolves.toMatchObject({
        upcCode: '010433218194',
        dateAdded: '2026-03-10T15:20:00Z',
      });
    });

    it('remove devuelve 404 si no existe', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.remove(1)).rejects.toBeInstanceOf(NotFoundException);
      expect(repo.remove).not.toHaveBeenCalled();
    });
  });
});
