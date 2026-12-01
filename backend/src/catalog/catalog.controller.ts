import { Controller, Get, Param } from '@nestjs/common';
import {
  CatalogService,
  CategoryResponse,
  SubCategoryResponse,
} from './catalog.service';

/** Requiere token (guard global). Roles: admin y manager. */
@Controller('categories')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get()
  listCategories(): Promise<CategoryResponse[]> {
    return this.catalog.listCategories();
  }

  @Get(':categoryCode/subcategories')
  listSubCategories(
    @Param('categoryCode') categoryCode: string,
  ): Promise<SubCategoryResponse[]> {
    return this.catalog.listSubCategories(categoryCode);
  }
}
