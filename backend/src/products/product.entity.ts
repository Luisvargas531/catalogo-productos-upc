import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SubCategory } from '../catalog/subcategory.entity';
import { formatUpc } from '../common/utils/format';

@Entity({ name: 'products' })
export class Product {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'BY DEFAULT' })
  id: number;

  /** bigint en BD (DT-04). pg devuelve bigint como string; se rellena a 12 dígitos. */
  @Column({
    name: 'upc_code',
    type: 'bigint',
    transformer: {
      to: (value: string) => value,
      from: (value: string | null) =>
        value == null ? value : formatUpc(value),
    },
  })
  upcCode: string;

  @Column({
    name: 'upc_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  upcDescription: string | null;

  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode: string;

  @Column({ name: 'subcategory_code', type: 'varchar', length: 20 })
  subCategoryCode: string;

  /** Relación de solo lectura: las columnas se escriben vía categoryCode/subCategoryCode. */
  @ManyToOne(() => SubCategory, (sub) => sub.products, {
    createForeignKeyConstraints: false,
  })
  @JoinColumn([
    { name: 'category_code', referencedColumnName: 'categoryCode' },
    { name: 'subcategory_code', referencedColumnName: 'code' },
  ])
  subCategory?: SubCategory;

  @Column({ name: 'date_added', type: 'timestamptz', precision: 0 })
  dateAdded: Date;

  @Column({ name: 'updated_date', type: 'timestamptz', precision: 0 })
  updatedDate: Date;

  @Column({ name: 'added_by', type: 'varchar', length: 100 })
  addedBy: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 100 })
  modifiedBy: string;

  @Column({ name: 'source_id', type: 'integer', nullable: true })
  sourceId: number | null;
}
