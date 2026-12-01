import { Column, Entity, PrimaryColumn } from 'typeorm';

export type ImportStatus = 'LOADED' | 'DUPLICATE' | 'REJECTED';

/** Fila cruda del CSV con el resultado de su procesamiento (DT-05). */
@Entity({ name: 'product_import_rows' })
export class ProductImportRow {
  @PrimaryColumn({ name: 'line_number', type: 'integer' })
  lineNumber: number;

  @Column({ name: 'source_id', type: 'varchar', length: 50, nullable: true })
  sourceId: string | null;

  @Column({ name: 'raw_line', type: 'text' })
  rawLine: string;

  @Column({ type: 'varchar', length: 20 })
  status: ImportStatus;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ name: 'product_id', type: 'integer', nullable: true })
  productId: number | null;

  @Column({ name: 'processed_at', type: 'timestamptz', precision: 0 })
  processedAt: Date;
}
