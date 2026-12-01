import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

// La CLI de TypeORM no pasa por el ConfigModule de Nest: se cargan las mismas
// variables (primero backend/.env si existe, luego el .env de la raíz).
// Las variables ya definidas en el proceso tienen prioridad.
config({ path: ['.env', '../.env'], quiet: true });

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [__dirname + '/../**/*.entity.{ts,js}'],
  migrations: [__dirname + '/migrations/*.{ts,js}'],
  migrationsTableName: 'typeorm_migrations',
  // El esquema solo cambia mediante migraciones versionadas (DT-01).
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
