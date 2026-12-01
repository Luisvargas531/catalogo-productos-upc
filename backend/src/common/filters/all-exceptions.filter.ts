import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { QueryFailedError } from 'typeorm';
import { toIsoUtc } from '../utils/format';

/** Códigos SQLSTATE de Postgres que se traducen a errores de cliente. */
const PG_ERRORS: Record<string, { status: number; message: string }> = {
  '23505': {
    status: HttpStatus.CONFLICT,
    message: 'El registro ya existe (violación de unicidad)',
  },
  '23503': {
    status: HttpStatus.BAD_REQUEST,
    message: 'La referencia indicada no existe (categoría o subcategoría)',
  },
  '23514': {
    status: HttpStatus.BAD_REQUEST,
    message: 'Los datos no cumplen las reglas del catálogo',
  },
};

/**
 * Formato uniforme de errores (DT-10):
 *   { statusCode, error, message, path, timestamp, [errors], [errorId] }
 *
 * Los errores inesperados devuelven 500 con un errorId. El detalle técnico
 * (stack, SQL) solo va al log del servidor, correlacionado por ese errorId,
 * para que soporte lo identifique sin exponerlo al cliente.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    // request.path excluye la query string: no se registran credenciales (DT-16).
    const path = request.path;

    let status: number;
    let body: Record<string, unknown>;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      body =
        typeof res === 'string'
          ? { message: res }
          : { ...(res as Record<string, unknown>) };
    } else if (
      exception instanceof QueryFailedError &&
      PG_ERRORS[(exception.driverError as { code?: string })?.code ?? '']
    ) {
      const code = (exception.driverError as { code: string }).code;
      ({ status } = PG_ERRORS[code]);
      body = { message: PG_ERRORS[code].message };
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      const errorId = randomUUID();
      this.logger.error(
        `[errorId=${errorId}] ${request.method} ${path}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      body = {
        message:
          'Ocurrió un error interno. Comparta el errorId con soporte para identificarlo.',
        errorId,
      };
    }

    delete body.statusCode;
    response.status(status).json({
      statusCode: status,
      error: (body.error as string) ?? HttpStatus[status] ?? 'Error',
      ...body,
      path,
      timestamp: toIsoUtc(new Date()),
    });
  }
}
