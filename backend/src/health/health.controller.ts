import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { DataSource } from 'typeorm';
import { Public } from '../auth/decorators';
import { toIsoUtc } from '../common/utils/format';

/** HU-E2: estado de la API y de la conexión a la base de datos. Público. */
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Public()
  @Get()
  async check(@Res({ passthrough: true }) res: Response) {
    let database: 'up' | 'down' = 'down';
    try {
      await this.dataSource.query('SELECT 1');
      database = 'up';
    } catch {
      res.status(503);
    }
    return {
      status: database === 'up' ? 'ok' : 'error',
      api: 'up',
      database,
      timestamp: toIsoUtc(new Date()),
    };
  }
}
