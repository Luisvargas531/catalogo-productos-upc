import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { ISO_UTC_REGEX, UPC_REGEX } from '../../common/utils/format';

const trim = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;
const trimUpper = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim().toUpperCase() : value;

/**
 * Cuerpo de POST /products y PUT /products/:id.
 * RN-001: upcCode, categoryCode y subCategoryCode son obligatorios al crear y al editar.
 * El campo `token` (PDF §7) lo consume y elimina JwtAuthGuard antes de esta validación.
 *
 * Nota de lectura: class-validator evalúa los decoradores de abajo hacia arriba,
 * así que con stopAtFirstError el mensaje "es obligatorio" se reporta primero.
 */
export class ProductInputDto {
  @Matches(UPC_REGEX, {
    message: 'upcCode debe tener exactamente 12 dígitos numéricos',
  })
  @IsString({ message: 'upcCode debe ser texto (12 dígitos)' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  @Transform(trim)
  upcCode: string;

  @MaxLength(255, { message: 'upcDescription admite máximo 255 caracteres' })
  @IsString({ message: 'upcDescription debe ser texto' })
  @IsOptional()
  @Transform(trim)
  upcDescription?: string | null;

  @MaxLength(20, { message: 'categoryCode admite máximo 20 caracteres' })
  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  @Transform(trimUpper)
  categoryCode: string;

  @MaxLength(20, { message: 'subCategoryCode admite máximo 20 caracteres' })
  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  @Transform(trimUpper)
  subCategoryCode: string;

  // Campos de auditoría (HU-02 #7). Se aceptan y validan para no romper a un
  // cliente que los envíe, pero el servidor es la fuente de verdad (DT-08).
  @Matches(ISO_UTC_REGEX, {
    message: 'dateAdded debe tener formato YYYY-MM-DDTHH:mm:ssZ',
  })
  @IsOptional()
  dateAdded?: string;

  @Matches(ISO_UTC_REGEX, {
    message: 'updatedDate debe tener formato YYYY-MM-DDTHH:mm:ssZ',
  })
  @IsOptional()
  updatedDate?: string;

  @MaxLength(100)
  @IsString()
  @IsOptional()
  addedBy?: string;

  @MaxLength(100)
  @IsString()
  @IsOptional()
  modifiedBy?: string;
}

export interface ProductResponse {
  id: number;
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

/**
 * Cuerpo de PATCH /products/:id: los mismos campos y validaciones que
 * ProductInputDto, todos opcionales. Si un campo se envía, debe ser válido
 * (por ejemplo, upcCode "" se rechaza con 400: no se puede vaciar un obligatorio).
 */
export class PatchProductDto extends PartialType(ProductInputDto) {}
