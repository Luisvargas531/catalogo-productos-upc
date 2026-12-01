import type { Response } from 'express';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

describe('HealthController (HU-E2)', () => {
  const res = () => {
    const status = jest.fn();
    return { status, response: { status } as unknown as Response };
  };

  it('200 con database "up" cuando la BD responde', async () => {
    const ds = { query: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const { status, response } = res();
    const body = await new HealthController(ds as unknown as DataSource).check(
      response,
    );
    expect(body).toMatchObject({ status: 'ok', api: 'up', database: 'up' });
    expect(status).not.toHaveBeenCalled();
  });

  it('503 con database "down" cuando la BD no responde', async () => {
    const ds = {
      query: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')),
    };
    const { status, response } = res();
    const body = await new HealthController(ds as unknown as DataSource).check(
      response,
    );
    expect(body).toMatchObject({ status: 'error', database: 'down' });
    expect(status).toHaveBeenCalledWith(503);
  });
});
