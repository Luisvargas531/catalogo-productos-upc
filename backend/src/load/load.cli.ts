import { ConfigModule, ConfigService } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { resolve } from 'node:path';
import { LoadModule } from './load.module';
import { LoadService, LoadSummary } from './load.service';

/**
 * Comando de carga inicial: `npm run load` (DT-18).
 * Levanta un contexto Nest sin servidor HTTP y reutiliza LoadService.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../.env'] }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.getOrThrow<string>('DATABASE_URL'),
        synchronize: false,
      }),
    }),
    LoadModule,
  ],
})
class LoadCliModule {}

function printSummary(s: LoadSummary): void {
  console.log('\n=== Resumen de la carga inicial ===');
  console.log(`Archivo: ${s.file}`);
  console.log(`Filas de datos en el CSV: ${s.rowsInFile}`);
  console.log('\nEsta ejecución:');
  console.table({
    'Productos nuevos': s.run.inserted,
    'Ya existentes (sin cambios)': s.run.alreadyPresent,
    'Duplicadas (UpcCode repetido)': s.run.duplicates,
    'Rechazadas (datos inválidos)': s.run.rejected,
  });
  console.log('Totales en la base de datos:');
  console.table({
    Categorías: s.totals.categories,
    SubCategorías: s.totals.subCategories,
    Productos: s.totals.products,
    'Filas del CSV registradas (staging)': s.totals.importRows,
    Usuarios: s.totals.users,
  });
  if (s.notLoaded.length > 0) {
    console.log(
      'Filas no cargadas al catálogo (conservadas en product_import_rows):',
    );
    console.table(
      s.notLoaded.map((r) => ({
        línea: r.lineNumber,
        estado: r.status,
        motivo: r.reason,
      })),
    );
  }
}

async function main(): Promise<void> {
  const app = await NestFactory.createApplicationContext(LoadCliModule, {
    logger: ['error', 'warn', 'log'],
  });
  try {
    const config = app.get(ConfigService);
    const csvPath = resolve(
      config.get<string>('CSV_PATH', '../data/productos.csv'),
    );
    const summary = await app.get(LoadService).run(csvPath);
    printSummary(summary);
  } finally {
    await app.close();
  }
}

main().catch((error: unknown) => {
  console.error('La carga inicial falló:', error);
  process.exit(1);
});
