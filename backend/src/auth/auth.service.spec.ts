import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService, INVALID_CREDENTIALS } from './auth.service';

const SECRET = 'secreto-de-prueba';

describe('AuthService.login', () => {
  const jwt = new JwtService({
    secret: SECRET,
    signOptions: { algorithm: 'HS256', expiresIn: '1h' },
  });
  let users: jest.Mocked<Pick<UsersService, 'findByUsername'>>;
  let service: AuthService;
  let admin: User;

  beforeAll(async () => {
    admin = Object.assign(new User(), {
      id: 1,
      username: 'admin@prueba.local',
      passwordHash: await bcrypt.hash('Admin123!', 4),
      role: 'admin',
    });
  });

  beforeEach(() => {
    users = { findByUsername: jest.fn() };
    service = new AuthService(users as unknown as UsersService, jwt);
  });

  it('devuelve un JWT HS256 con el rol y expiración', async () => {
    users.findByUsername.mockResolvedValue(admin);
    const { accessToken } = await service.login(
      'admin@prueba.local',
      'Admin123!',
    );

    const header = JSON.parse(
      Buffer.from(accessToken.split('.')[0], 'base64url').toString(),
    ) as { alg: string };
    expect(header.alg).toBe('HS256');

    const payload = jwt.verify<{ role: string; username: string; exp: number }>(
      accessToken,
      { algorithms: ['HS256'] },
    );
    expect(payload).toMatchObject({
      role: 'admin',
      username: 'admin@prueba.local',
    });
    expect(payload.exp).toBeGreaterThan(Date.now() / 1000);
  });

  it('el token no es válido con otro secreto', async () => {
    users.findByUsername.mockResolvedValue(admin);
    const { accessToken } = await service.login(
      'admin@prueba.local',
      'Admin123!',
    );
    expect(() =>
      new JwtService({ secret: 'otro' }).verify<object>(accessToken),
    ).toThrow();
  });

  it('contraseña incorrecta → 401 con mensaje genérico', async () => {
    users.findByUsername.mockResolvedValue(admin);
    await expect(service.login('admin@prueba.local', 'mala')).rejects.toThrow(
      new UnauthorizedException(INVALID_CREDENTIALS),
    );
  });

  it('usuario inexistente → el mismo 401 (no revela si el usuario existe)', async () => {
    users.findByUsername.mockResolvedValue(null);
    await expect(service.login('nadie@prueba.local', 'x')).rejects.toThrow(
      new UnauthorizedException(INVALID_CREDENTIALS),
    );
  });
});
