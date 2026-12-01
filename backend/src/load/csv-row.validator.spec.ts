import { validateCsvRow } from './csv-row.validator';

const row = (overrides: Partial<Record<number, string>> = {}): string[] => {
  const base = [
    '1',
    'Leche Entera 1L',
    '778100434956',
    'LAC',
    'LAC-LEC',
    '2026-01-19T13:52:50Z',
    '2026-01-31T14:36:50Z',
    'mrivera',
    'kmartinez',
  ];
  return base.map((v, i) => overrides[i] ?? v);
};

describe('validateCsvRow (carga inicial, DT-05)', () => {
  it('acepta una fila válida y conserva el cero inicial del UPC', () => {
    const r = validateCsvRow(row({ 2: '010433218194' }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.upcCode).toBe('010433218194');
      expect(r.value.dateAdded.toISOString()).toBe('2026-01-19T13:52:50.000Z');
      expect(r.value.sourceId).toBe(1);
    }
  });

  it('normaliza espacios y códigos en minúsculas', () => {
    const r = validateCsvRow(
      row({ 2: ' 863794026546 ', 3: 'lac', 4: 'lac-yog' }),
    );
    expect(r).toMatchObject({
      ok: true,
      value: {
        upcCode: '863794026546',
        categoryCode: 'LAC',
        subCategoryCode: 'LAC-YOG',
      },
    });
  });

  it('acepta descripción vacía (no es campo obligatorio)', () => {
    const r = validateCsvRow(row({ 1: '' }));
    expect(r).toMatchObject({ ok: true, value: { upcDescription: null } });
  });

  it.each([
    ['11 dígitos', '10433218194'],
    ['notación científica', '4.24E+11'],
    ['letra O', '32871O122691'],
    ['vacío', ''],
  ])('rechaza UPC inválido (%s) sin intentar corregirlo', (_label, upc) => {
    const r = validateCsvRow(row({ 2: upc }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/UpcCode/);
  });

  it('rechaza una subcategoría que no pertenece a la categoría', () => {
    const r = validateCsvRow(row({ 3: 'BEB', 4: 'LAC-LEC' }));
    expect(r).toEqual({
      ok: false,
      reason: "La SubCategoría 'LAC-LEC' no pertenece a la Categoría 'BEB'",
    });
  });

  it('rechaza categoría o subcategoría vacías', () => {
    const noCategory = validateCsvRow(row({ 3: '' }));
    expect(!noCategory.ok && noCategory.reason).toContain(
      'CategoryCode es obligatorio',
    );
    const noSub = validateCsvRow(row({ 4: '' }));
    expect(!noSub.ok && noSub.reason).toContain(
      'SubCategoryCode es obligatorio',
    );
  });

  it.each([
    ['fecha inexistente', '2026-02-30T10:00:00Z'],
    ['formato no ISO', '15/03/2026 10:00'],
    ['con milisegundos', '2026-01-19T13:52:50.000Z'],
  ])('rechaza DateAdded inválida (%s)', (_label, date) => {
    expect(validateCsvRow(row({ 5: date })).ok).toBe(false);
  });

  it('rechaza UpdatedDate anterior a DateAdded', () => {
    const r = validateCsvRow(
      row({ 5: '2026-06-20T10:00:00Z', 6: '2026-01-05T09:00:00Z' }),
    );
    expect(r).toEqual({
      ok: false,
      reason: 'UpdatedDate es anterior a DateAdded',
    });
  });

  it('rechaza filas con columnas de más (coma sin comillas)', () => {
    const fields = row();
    fields.splice(2, 0, ' Pack 2');
    const r = validateCsvRow(fields);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/Cantidad de columnas inválida: 10/);
  });
});
