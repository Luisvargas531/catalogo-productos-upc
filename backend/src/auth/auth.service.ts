import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { BCRYPT_ROUNDS } from '../load/seed-users';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './auth.types';

/**
 * Hash de una contraseña aleatoria con el mismo costo que los reales. Si el
 * usuario no existe se compara contra él, para que el tiempo de respuesta no
 * revele qué usuarios existen (DT-07).
 */
const DUMMY_HASH = bcrypt.hashSync(randomUUID(), BCRYPT_ROUNDS);

export const INVALID_CREDENTIALS = 'Usuario o contraseña incorrectos';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string }> {
    const user = await this.users.findByUsername(username);
    const valid = await bcrypt.compare(
      password,
      user?.passwordHash ?? DUMMY_HASH,
    );
    if (!user || !valid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    // Algoritmo y expiración vienen de JwtModule (HS256 y JWT_EXPIRES_IN).
    return { accessToken: await this.jwt.signAsync(payload) };
  }
}
