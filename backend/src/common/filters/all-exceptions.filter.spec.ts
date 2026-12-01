import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { AllExceptionsFilter } from './all-exceptions.filter';

type JsonMock = jest.Mock<void, [Record<string, unknown>]>;

function hostFor(json: JsonMock, status: jest.Mock): ArgumentsHost {
  const response = { status: status.mockReturnValue({ json }) };
  const request = { method: 'POST', path: '/products' };
  return {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => request,
    }),
  } as unknown as ArgumentsHost;
}

describe('AllExceptionsFilter (DT-10)', () => {
  const filter = new AllExceptionsFilter();
  let json: JsonMock;
  let status: jest.Mock;

  beforeEach(() => {
    json = jest.fn<void, [Record<string, unknown>]>();
    status = jest.fn();
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it('500 inesperado: respuesta con errorId y sin stack ni mensaje interno', () => {
    filter.catch(
      new Error('relation "secret_table" does not exist'),
      hostFor(json, status),
    );
    expect(status).toHaveBeenCalledWith(500);
    const body = json.mock.calls[0][0];
    expect(body.errorId).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(body)).not.toContain('secret_table');
    expect(body).not.toHaveProperty('stack');
  });

  it('el detalle técnico se registra en el log con el mismo errorId', () => {
    const logSpy = jest.spyOn(Logger.prototype, 'error') as jest.SpyInstance<
      void,
      [string, string]
    >;
    filter.catch(new Error('fallo interno'), hostFor(json, status));
    const body = json.mock.calls[0][0] as { errorId: string };
    expect(logSpy.mock.calls[0][0]).toContain(body.errorId);
    expect(String(logSpy.mock.calls[0][1])).toContain('fallo interno');
  });

  it('traduce la violación de unicidad de Postgres (23505) a 409', () => {
    const err = new QueryFailedError('INSERT ...', [], {
      code: '23505',
    } as unknown as Error);
    filter.catch(err, hostFor(json, status));
    expect(status).toHaveBeenCalledWith(409);
  });

  it('respeta las HttpException con formato uniforme', () => {
    filter.catch(new NotFoundException('No existe'), hostFor(json, status));
    expect(status).toHaveBeenCalledWith(404);
    expect(json.mock.calls[0][0]).toMatchObject({
      statusCode: 404,
      error: 'Not Found',
      message: 'No existe',
      path: '/products',
    });
  });
});
