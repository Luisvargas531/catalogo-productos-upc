/** Fecha actual en el formato de la API: YYYY-MM-DDTHH:mm:ssZ (UTC). */
export function nowIsoUtc(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** "2026-01-15T14:30:00Z" → "2026-01-15 14:30 UTC" (legible, sin cambiar de zona). */
export function displayUtc(iso: string): string {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(iso);
  return m ? `${m[1]} ${m[2]} UTC` : iso;
}
