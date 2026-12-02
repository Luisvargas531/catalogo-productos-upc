import {
  BadRequestException,
  INestApplication,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NextFunction, Request, Response } from 'express';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

/** Aplana los errores de class-validator a { campo: [mensajes] }. */
function toFieldErrors(
  errors: ValidationError[],
  parent = '',
): Record<string, string[]> {
  return errors.reduce<Record<string, string[]>>((acc, err) => {
    const field = parent ? `${parent}.${err.property}` : err.property;
    if (err.constraints) acc[field] = Object.values(err.constraints);
    if (err.children?.length)
      Object.assign(acc, toFieldErrors(err.children, field));
    return acc;
  }, {});
}

/**
 * Configuración HTTP compartida por main.ts y las pruebas e2e, para que las
 * pruebas ejerciten exactamente la misma tubería que producción.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);

  // DT-11: CORS_ORIGIN=* (valor del .env, como pide el PDF) responde
  // "Access-Control-Allow-Origin: *". Una lista separada por comas restringe los orígenes.
  // No se habilitan credenciales: la autenticación viaja en el header Authorization
  // o en el body, nunca en cookies, así que el wildcard es compatible y no expone sesiones.
  const origin = config.get<string>('CORS_ORIGIN', '*').trim();
  app.enableCors({
    origin: origin === '*' ? '*' : origin.split(',').map((o) => o.trim()),
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Jwt-Secret'],
  });

  // Las respuestas contienen datos autenticados: ningún proxy ni navegador debe
  // guardarlas en caché. Incluye los errores (p. ej. un 404 de GET /products/:id/delete).
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      stopAtFirstError: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        const fieldErrors = toFieldErrors(errors);
        return new BadRequestException({
          error: 'Bad Request',
          message: Object.values(fieldErrors).flat(),
          errors: fieldErrors,
        });
      },
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
}
