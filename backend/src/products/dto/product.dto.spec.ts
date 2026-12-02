import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PatchProductDto, ProductInputDto } from './product.dto';

async function errorsFor(body: Record<string, unknown>) {
  const dto = plainToInstance(ProductInputDto, body);
  const errors = await validate(dto, { stopAtFirstError: true });
  return Object.fromEntries(
    errors.map((e) => [e.property, Object.values(e.constraints ?? {})[0]]),
  );
}

describe('ProductInputDto (campos obligatorios, RN-001)', () => {
  it('exige upcCode, categoryCode y subCategoryCode', async () => {
    await expect(errorsFor({})).resolves.toEqual({
      upcCode: 'upcCode es obligatorio',
      categoryCode: 'categoryCode es obligatorio',
      subCategoryCode: 'subCategoryCode es obligatorio',
    });
  });

  it('exige 12 dígitos en upcCode', async () => {
    const errors = await errorsFor({
      upcCode: '12345',
      categoryCode: 'BEB',
      subCategoryCode: 'BEB-JUG',
    });
    expect(errors.upcCode).toBe(
      'upcCode debe tener exactamente 12 dígitos numéricos',
    );
  });

  it('normaliza espacios y mayúsculas en los códigos', async () => {
    const dto = plainToInstance(ProductInputDto, {
      upcCode: ' 012345678905 ',
      categoryCode: ' beb ',
      subCategoryCode: 'beb-jug',
    });
    await expect(validate(dto)).resolves.toHaveLength(0);
    expect(dto).toMatchObject({
      upcCode: '012345678905',
      categoryCode: 'BEB',
      subCategoryCode: 'BEB-JUG',
    });
  });

  it('valida el formato ISO de las fechas de auditoría enviadas', async () => {
    const errors = await errorsFor({
      upcCode: '012345678905',
      categoryCode: 'BEB',
      subCategoryCode: 'BEB-JUG',
      dateAdded: '15/03/2026',
    });
    expect(errors.dateAdded).toMatch(/YYYY-MM-DDTHH:mm:ssZ/);
  });
});

describe('PatchProductDto (PATCH)', () => {
  const check = (body: Record<string, unknown>) =>
    validate(plainToInstance(PatchProductDto, body), {
      stopAtFirstError: true,
    });

  it('acepta un cuerpo parcial', async () => {
    await expect(
      check({ upcDescription: 'Solo descripción' }),
    ).resolves.toHaveLength(0);
  });

  it('no permite vaciar un campo obligatorio ni enviar un UPC inválido', async () => {
    const errors = await check({ upcCode: '', categoryCode: '' });
    expect(errors.map((e) => e.property).sort()).toEqual([
      'categoryCode',
      'upcCode',
    ]);
    expect(await check({ upcCode: '12AB' })).toHaveLength(1);
  });
});
