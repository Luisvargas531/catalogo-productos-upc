import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Product } from '../products/product.entity';

@Entity({ name: 'subcategories' })
export class SubCategory {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  code: string;

  @Column({ name: 'category_code', type: 'varchar', length: 20 })
  categoryCode: string;

  @ManyToOne(() => Category, (category) => category.subCategories)
  @JoinColumn({ name: 'category_code' })
  category?: Category;

  @OneToMany(() => Product, (product) => product.subCategory)
  products?: Product[];
}
