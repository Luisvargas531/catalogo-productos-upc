import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

const MAX_INT4 = 2_147_483_647;

/**
 * Valida :id como entero positivo dentro del rango de `integer` de Postgres.
 * Sin el límite superior, /products/99999999999 provocaría un error SQL (500)
 * en lugar de un 400 claro.
 *
 * Recibe string o number: el ValidationPipe global (transform: true) ya
 * convierte el parámetro al tipo declarado (number) antes de este pipe.
 */
@Injectable()
export class ParseIdPipe implements PipeTransform<unknown, number> {
  transform(value: unknown): number {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1 || id > MAX_INT4) {
      throw new BadRequestException(
        'El id del producto no es válido: debe ser un entero positivo',
      );
    }
    return id;
  }
}
