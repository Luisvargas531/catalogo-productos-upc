/** Formato exigido por el PDF §4: YYYY-MM-DDTHH:mm:ssZ (UTC, sin milisegundos). */
export const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

export const UPC_REGEX = /^\d{12}$/;

export function toIsoUtc(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/** Fecha actual truncada a segundos (las columnas son timestamp(0)). */
export function nowUtc(): Date {
  const d = new Date();
  d.setUTCMilliseconds(0);
  return d;
}

/**
 * Convierte un texto ISO UTC estricto a Date. Devuelve null si el formato no es
 * exacto o si la fecha no existe en el calendario (p. ej. 2026-02-30, que JS
 * desplazaría silenciosamente al 2 de marzo).
 */
export function parseIsoUtcStrict(value: string): Date | null {
  if (!ISO_UTC_REGEX.test(value)) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return toIsoUtc(date) === value ? date : null;
}

/** El UPC se guarda como bigint (DT-04); al leerlo se restauran los ceros a la izquierda. */
export function formatUpc(value: string | number | bigint): string {
  return String(value).padStart(12, '0');
}
