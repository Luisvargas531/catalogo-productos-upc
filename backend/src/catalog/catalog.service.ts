import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { SubCategory } from './subcategory.entity';

export interface CategoryResponse {
  code: string;
}

export interface SubCategoryResponse {
  code: string;
  categoryCode: string;
}

/** Consulta de solo lectura del catálogo (el CRUD está fuera de alcance, PDF §6). */
@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategories: Repository<SubCategory>,
  ) {}

  async listCategories(): Promise<CategoryResponse[]> {
    const rows = await this.categories.find({ order: { code: 'ASC' } });
    return rows.map(({ code }) => ({ code }));
  }

  async listSubCategories(
    categoryCode: string,
  ): Promise<SubCategoryResponse[]> {
    const code = categoryCode.trim().toUpperCase();
    const category = await this.categories.findOne({
      where: { code },
      relations: { subCategories: true },
      order: { subCategories: { code: 'ASC' } },
    });
    if (!category) {
      throw new NotFoundException(`La categoría '${categoryCode}' no existe`);
    }
    return (category.subCategories ?? []).map((s) => ({
      code: s.code,
      categoryCode: s.categoryCode,
    }));
  }

  findCategory(code: string): Promise<Category | null> {
    return this.categories.findOne({ where: { code } });
  }

  findSubCategory(code: string): Promise<SubCategory | null> {
    return this.subCategories.findOne({ where: { code } });
  }
}
