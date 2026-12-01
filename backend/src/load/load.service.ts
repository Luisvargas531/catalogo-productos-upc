import { Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { parse } from 'csv-parse/sync';
import { readFile } from 'node:fs/promises';
import { DataSource, EntityManager } from 'typeorm';
import { CSV_HEADER, validateCsvRow } from './csv-row.validator';
import { ImportStatus } from './import-row.entity';
import { BCRYPT_ROUNDS, SEED_USERS } from './seed-users';

export interface RowOutcome {
  lineNumber: number;
  status: ImportStatus;
  reason: string | null;
}

export interface LoadSummary {
  file: string;
  rowsInFile: number;
  run: {
    inserted: number;
    alreadyPresent: number;
    duplicates: number;
    rejected: number;
  };
  totals: {
    categories: number;
    subCategories: number;
    products: number;
    importRows: number;
    users: number;
  };
  notLoaded: RowOutcome[];
}

interface ParsedRecord {
  record: string[];
  raw: string;
  info: { lines: number };
}

@Injectable()
export class LoadService {
  private readonly logger = new Logger(LoadService.name);

  constructor(private readonly dataSource: DataSource) {}

  /**
   * Carga inicial idempotente (HU-01, DT-05).
   * - Todas las filas se guardan en product_import_rows (no se pierde ningún registro).
   * - Solo las filas válidas y no duplicadas llegan a products.
   * - Volver a ejecutar no duplica: ON CONFLICT en staging, catálogo, productos y usuarios.
   * - Todo ocurre en una sola transacción: o se aplica completa o no se aplica.
   */
  async run(csvPath: string): Promise<LoadSummary> {
    const content = await readFile(csvPath, 'utf8');
    const records = parse(content, {
      bom: true,
      relax_column_count: true,
      skip_empty_lines: true,
      raw: true,
      info: true,
    }) as unknown as ParsedRecord[];

    const [header, ...rows] = records;
    if (!header || header.record.join(',') !== CSV_HEADER.join(',')) {
      throw new Error(
        `Encabezado inesperado en ${csvPath}. Se esperaba: ${CSV_HEADER.join(',')}`,
      );
    }

    return this.dataSource.transaction(async (em) => {
      const previous = await this.previousLoadedLines(em);
      const firstLineByUpc = new Map<string, number>();
      const rawByLine = new Map<number, string>();
      const run = {
        inserted: 0,
        alreadyPresent: 0,
        duplicates: 0,
        rejected: 0,
      };
      const notLoaded: RowOutcome[] = [];

      for (const { record, raw, info } of rows) {
        const lineNumber = info.lines;
        const rawLine = raw.replace(/\r?\n$/, '');
        rawByLine.set(lineNumber, rawLine);
        const sourceId = (record[0] ?? '').trim().slice(0, 50) || null;
        const result = validateCsvRow(record);

        let status: ImportStatus;
        let reason: string | null = null;
        let productId: number | null = null;

        if (!result.ok) {
          status = 'REJECTED';
          reason = result.reason;
          run.rejected++;
        } else {
          const row = result.value;
          const firstLine = firstLineByUpc.get(row.upcCode);
          if (firstLine !== undefined) {
            status = 'DUPLICATE';
            reason =
              rawByLine.get(firstLine) === rawLine
                ? `Fila idéntica a la línea ${firstLine}`
                : `UpcCode ${row.upcCode} duplicado: ya se cargó desde la línea ${firstLine}`;
            run.duplicates++;
          } else {
            firstLineByUpc.set(row.upcCode, lineNumber);
            await em.query(
              `INSERT INTO categories (code) VALUES ($1) ON CONFLICT DO NOTHING`,
              [row.categoryCode],
            );
            await em.query(
              `INSERT INTO subcategories (code, category_code) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
              [row.subCategoryCode, row.categoryCode],
            );
            // ON CONFLICT DO NOTHING: una recarga no sobrescribe ediciones hechas desde la app.
            const inserted = await em.query<Array<{ id: number }>>(
              `INSERT INTO products (upc_code, upc_description, category_code, subcategory_code,
                                     date_added, updated_date, added_by, modified_by, source_id)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
               ON CONFLICT (upc_code) DO NOTHING
               RETURNING id`,
              [
                row.upcCode,
                row.upcDescription,
                row.categoryCode,
                row.subCategoryCode,
                row.dateAdded,
                row.updatedDate,
                row.addedBy,
                row.modifiedBy,
                row.sourceId,
              ],
            );

            status = 'LOADED';
            if (inserted.length > 0) {
              productId = inserted[0].id;
              run.inserted++;
            } else {
              const existing = await em.query<Array<{ id: number }>>(
                `SELECT id FROM products WHERE upc_code = $1`,
                [row.upcCode],
              );
              productId = existing[0].id;
              run.alreadyPresent++;
              if (previous.get(lineNumber) !== productId) {
                reason =
                  'El UpcCode ya existía en el catálogo; se conserva el registro existente';
              }
            }
          }
        }

        if (status !== 'LOADED') notLoaded.push({ lineNumber, status, reason });

        await em.query(
          `INSERT INTO product_import_rows (line_number, source_id, raw_line, status, reason, product_id, processed_at)
           VALUES ($1, $2, $3, $4, $5, $6, now())
           ON CONFLICT (line_number) DO UPDATE
             SET source_id = EXCLUDED.source_id, raw_line = EXCLUDED.raw_line,
                 status = EXCLUDED.status, reason = EXCLUDED.reason,
                 product_id = EXCLUDED.product_id, processed_at = EXCLUDED.processed_at`,
          [lineNumber, sourceId, rawLine, status, reason, productId],
        );
      }

      await this.seedUsers(em);

      const totals = await this.totals(em);
      this.logger.log(
        `Carga finalizada: ${rows.length} filas, ${run.inserted} productos nuevos, ` +
          `${run.duplicates} duplicadas, ${run.rejected} rechazadas`,
      );
      return { file: csvPath, rowsInFile: rows.length, run, totals, notLoaded };
    });
  }

  private async previousLoadedLines(
    em: EntityManager,
  ): Promise<Map<number, number>> {
    const rows = await em.query<
      Array<{ line_number: number; product_id: number }>
    >(
      `SELECT line_number, product_id FROM product_import_rows
        WHERE status = 'LOADED' AND product_id IS NOT NULL`,
    );
    return new Map(rows.map((r) => [r.line_number, r.product_id]));
  }

  /** Crea o restablece los usuarios de evaluación (contraseña con hash bcrypt). */
  private async seedUsers(em: EntityManager): Promise<void> {
    for (const user of SEED_USERS) {
      const hash = await bcrypt.hash(user.password, BCRYPT_ROUNDS);
      await em.query(
        `INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)
         ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role`,
        [user.username, hash, user.role],
      );
    }
  }

  private async totals(em: EntityManager): Promise<LoadSummary['totals']> {
    const [row] = await em.query<Array<LoadSummary['totals']>>(`
      SELECT (SELECT count(*) FROM categories)::int          AS categories,
             (SELECT count(*) FROM subcategories)::int       AS "subCategories",
             (SELECT count(*) FROM products)::int            AS products,
             (SELECT count(*) FROM product_import_rows)::int AS "importRows",
             (SELECT count(*) FROM users)::int               AS users`);
    return row;
  }
}
