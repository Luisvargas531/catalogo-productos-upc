import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthUser, JwtPayload } from './auth.types';
import { IS_PUBLIC_KEY } from './decorators';

const BODY_TOKEN_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Guard global de autenticación.
 *
 * Fuente del token (PDF §7, DT-15):
 *  - Authorization: Bearer <token>  (obligatorio en GET; también se acepta en mutaciones)
 *  - body.token                    (crear, editar y eliminar, como pide el PDF)
 *
 * El campo `token` se elimina del body una vez leído para que no llegue al DTO.
 * La firma se valida con el secreto del servidor y solo se acepta HS256 (DT-12).
 * El header X-Jwt-Secret se ignora deliberadamente.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Se requiere un token de acceso');
    }

    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token, {
        algorithms: ['HS256'],
      });
      request.user = {
        id: payload.sub,
        username: payload.username,
        role: payload.role,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  private extractToken(request: Request): string | undefined {
    const body = request.body as Record<string, unknown> | undefined;
    let bodyToken: unknown;
    if (body && typeof body === 'object' && 'token' in body) {
      bodyToken = body.token;
      delete body.token;
    }

    const [scheme, value] = (request.headers.authorization ?? '').split(' ');
    if (scheme === 'Bearer' && value) return value;

    if (
      BODY_TOKEN_METHODS.has(request.method) &&
      typeof bodyToken === 'string'
    ) {
      return bodyToken || undefined;
    }
    return undefined;
  }
}
