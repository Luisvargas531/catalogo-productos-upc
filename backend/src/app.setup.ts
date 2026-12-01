import {
  BadRequestException,
  INestApplication,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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

  // DT-11: origen configurable; CORS_ORIGIN=* reproduce el comportamiento literal del PDF.
  const origin = config.get<string>('CORS_ORIGIN', 'http://localhost:3001');
  app.enableCors({
    origin: origin === '*' ? true : origin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Jwt-Secret'],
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
