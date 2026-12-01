import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Role } from '../users/user.entity';
import { AuthUser } from './auth.types';
import { ROLES_KEY } from './decorators';

/**
 * Autorización por rol (PDF §7, HU-04): se aplica en la API, no solo en el Front.
 * Se ejecuta después de JwtAuthGuard, por lo que request.user ya existe.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required || required.length === 0) return true;

    const user = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>().user;
    if (user && required.includes(user.role)) return true;

    throw new ForbiddenException(
      `El rol '${user?.role ?? 'desconocido'}' no tiene permiso para esta operación`,
    );
  }
}
