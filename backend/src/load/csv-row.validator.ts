import { UPC_REGEX, parseIsoUtcStrict } from '../common/utils/format';

export const CSV_HEADER = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
] as const;

export interface ValidProductRow {
  sourceId: number | null;
  upcDescription: string | null;
  upcCode: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
}

export type RowValidation =
  { ok: true; value: ValidProductRow } | { ok: false; reason: string };

const CATEGORY_REGEX = /^[A-Z0-9]+$/;
const SUBCATEGORY_REGEX = /^([A-Z0-9]+)-[A-Z0-9]+$/;

/**
 * Valida y normaliza una fila del CSV (DT-05).
 *
 * Normalización segura (no cambia el significado del dato):
 *  - trim de espacios en todos los campos;
 *  - códigos de categoría y subcategoría en mayúsculas.
 * No se "adivina" información: no se rellenan UPC cortos, no se corrige la
 * letra O por el número 0, no se infiere una categoría vacía y no se
 * reinterpretan fechas en otro formato.
 */
export function validateCsvRow(fields: string[]): RowValidation {
  if (fields.length !== CSV_HEADER.length) {
    return {
      ok: false,
      reason: `Cantidad de columnas inválida: ${fields.length} (se esperaban ${CSV_HEADER.length}). Probable coma sin comillas en un campo.`,
    };
  }

  const [
    rawId,
    rawDescription,
    rawUpc,
    rawCategory,
    rawSubCategory,
    rawDateAdded,
    rawUpdatedDate,
    rawAddedBy,
    rawModifiedBy,
  ] = fields.map((f) => f.trim());

  const errors: string[] = [];

  if (!rawUpc) errors.push('UpcCode es obligatorio');
  else if (!UPC_REGEX.test(rawUpc))
    errors.push(
      `UpcCode '${rawUpc}' inválido: debe tener 12 dígitos numéricos`,
    );

  const categoryCode = rawCategory.toUpperCase();
  const subCategoryCode = rawSubCategory.toUpperCase();

  if (!categoryCode) errors.push('CategoryCode es obligatorio');
  else if (!CATEGORY_REGEX.test(categoryCode))
    errors.push(`CategoryCode '${rawCategory}' inválido`);

  if (!subCategoryCode) errors.push('SubCategoryCode es obligatorio');
  else {
    const match = SUBCATEGORY_REGEX.exec(subCategoryCode);
    if (!match) errors.push(`SubCategoryCode '${rawSubCategory}' inválido`);
    else if (categoryCode && match[1] !== categoryCode)
      errors.push(
        `La SubCategoría '${subCategoryCode}' no pertenece a la Categoría '${categoryCode}'`,
      );
  }

  const dateAdded = parseIsoUtcStrict(rawDateAdded);
  const updatedDate = parseIsoUtcStrict(rawUpdatedDate);
  if (!dateAdded)
    errors.push(
      `DateAdded '${rawDateAdded}' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ`,
    );
  if (!updatedDate)
    errors.push(
      `UpdatedDate '${rawUpdatedDate}' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ`,
    );
  if (dateAdded && updatedDate && updatedDate < dateAdded)
    errors.push('UpdatedDate es anterior a DateAdded');

  if (!rawAddedBy) errors.push('AddedBy es obligatorio');
  if (!rawModifiedBy) errors.push('ModifiedBy es obligatorio');
  if (rawDescription.length > 255)
    errors.push('UpcDescription supera 255 caracteres');

  if (errors.length > 0 || !dateAdded || !updatedDate) {
    return { ok: false, reason: errors.join('; ') };
  }

  return {
    ok: true,
    value: {
      sourceId: /^\d{1,9}$/.test(rawId) ? Number(rawId) : null,
      upcDescription: rawDescription || null,
      upcCode: rawUpc,
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy: rawAddedBy,
      modifiedBy: rawModifiedBy,
    },
  };
}
