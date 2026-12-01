import { Role } from '../users/user.entity';

/** Claims del JWT. El rol viaja en el token (PDF §7). */
export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}

/** Usuario autenticado adjunto a la request por JwtAuthGuard. */
export interface AuthUser {
  id: number;
  username: string;
  role: Role;
}
