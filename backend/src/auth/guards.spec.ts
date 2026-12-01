import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../users/user.entity';
import { IS_PUBLIC_KEY, ROLES_KEY } from './decorators';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

interface FakeRequest {
  method: string;
  headers: Record<string, string>;
  body?: Record<string, unknown>;
  user?: { role: Role };
}

function contextFor(req: FakeRequest): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

function reflectorWith(metadata: Record<string, unknown>): Reflector {
  return {
    getAllAndOverride: (key: string) => metadata[key],
  } as unknown as Reflector;
}

describe('RolesGuard (permisos por rol, HU-04)', () => {
  const adminOnly = new RolesGuard(reflectorWith({ [ROLES_KEY]: ['admin'] }));

  it('permite al admin las operaciones de escritura', () => {
    const ctx = contextFor({
      method: 'POST',
      headers: {},
      user: { role: 'admin' },
    });
    expect(adminOnly.canActivate(ctx)).toBe(true);
  });

  it('responde 403 al manager en operaciones de escritura', () => {
    const ctx = contextFor({
      method: 'DELETE',
      headers: {},
      user: { role: 'manager' },
    });
    expect(() => adminOnly.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('permite cualquier rol autenticado si el endpoint no declara roles (GET)', () => {
    const guard = new RolesGuard(reflectorWith({}));
    const ctx = contextFor({
      method: 'GET',
      headers: {},
      user: { role: 'manager' },
    });
    expect(guard.canActivate(ctx)).toBe(true);
  });
});

describe('JwtAuthGuard (origen del token, PDF §7)', () => {
  const jwt = new JwtService({
    secret: 's3cr3t',
    signOptions: { algorithm: 'HS256' },
  });
  const guard = new JwtAuthGuard(jwt, reflectorWith({}));
  const token = jwt.sign({
    sub: 1,
    username: 'admin@prueba.local',
    role: 'admin',
  });

  it('acepta el token en Authorization: Bearer', async () => {
    const req: FakeRequest = {
      method: 'GET',
      headers: { authorization: `Bearer ${token}` },
    };
    await expect(guard.canActivate(contextFor(req))).resolves.toBe(true);
    expect(req.user).toMatchObject({ role: 'admin' });
  });

  it('acepta el token en el body para mutaciones y lo elimina del body', async () => {
    const req: FakeRequest = {
      method: 'POST',
      headers: {},
      body: { token, upcCode: 'x' },
    };
    await expect(guard.canActivate(contextFor(req))).resolves.toBe(true);
    expect(req.body).toEqual({ upcCode: 'x' });
  });

  it('no acepta token en el body para GET', async () => {
    const req: FakeRequest = { method: 'GET', headers: {}, body: { token } };
    await expect(guard.canActivate(contextFor(req))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('401 sin token y con token manipulado', async () => {
    await expect(
      guard.canActivate(contextFor({ method: 'GET', headers: {} })),
    ).rejects.toThrow('Se requiere un token de acceso');
    await expect(
      guard.canActivate(
        contextFor({
          method: 'GET',
          headers: { authorization: `Bearer ${token}x` },
        }),
      ),
    ).rejects.toThrow('Token inválido o expirado');
  });

  it('401 con token expirado', async () => {
    const expired = jwt.sign(
      { sub: 1, username: 'a', role: 'admin' },
      { expiresIn: -1 },
    );
    await expect(
      guard.canActivate(
        contextFor({
          method: 'GET',
          headers: { authorization: `Bearer ${expired}` },
        }),
      ),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deja pasar endpoints públicos sin token', async () => {
    const publicGuard = new JwtAuthGuard(
      jwt,
      reflectorWith({ [IS_PUBLIC_KEY]: true }),
    );
    await expect(
      publicGuard.canActivate(contextFor({ method: 'GET', headers: {} })),
    ).resolves.toBe(true);
  });
});
