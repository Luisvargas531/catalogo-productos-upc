import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { CatalogService } from '../catalog/catalog.service';
import { nowUtc, toIsoUtc } from '../common/utils/format';
import {
  PatchProductDto,
  ProductInputDto,
  ProductResponse,
} from './dto/product.dto';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    private readonly catalog: CatalogService,
  ) {}

  async findAll(): Promise<ProductResponse[]> {
    const rows = await this.products.find({ order: { id: 'ASC' } });
    return rows.map((p) => this.toResponse(p));
  }

  async findOne(id: number): Promise<ProductResponse> {
    return this.toResponse(await this.getOrFail(id));
  }

  /** Auditoría fijada por el servidor a partir del token (DT-08). */
  async create(dto: ProductInputDto, user: AuthUser): Promise<ProductResponse> {
    await this.assertClassification(dto.categoryCode, dto.subCategoryCode);
    await this.assertUpcAvailable(dto.upcCode);

    const now = nowUtc();
    const product = this.products.create({
      upcCode: dto.upcCode,
      upcDescription: dto.upcDescription || null,
      categoryCode: dto.categoryCode,
      subCategoryCode: dto.subCategoryCode,
      dateAdded: now,
      updatedDate: now,
      addedBy: user.username,
      modifiedBy: user.username,
      sourceId: null,
    });
    return this.toResponse(await this.products.save(product));
  }

  /** PUT: reemplazo total de los campos editables (todos obligatorios en el DTO). */
  async update(
    id: number,
    dto: ProductInputDto,
    user: AuthUser,
  ): Promise<ProductResponse> {
    const product = await this.getOrFail(id);
    return this.applyChanges(product, dto, user);
  }

  /**
   * PATCH: actualización parcial. Los campos omitidos (undefined) conservan su
   * valor actual; luego se aplican exactamente las mismas reglas que en PUT.
   */
  async patch(
    id: number,
    dto: PatchProductDto,
    user: AuthUser,
  ): Promise<ProductResponse> {
    const product = await this.getOrFail(id);
    const editable = [
      dto.upcCode,
      dto.upcDescription,
      dto.categoryCode,
      dto.subCategoryCode,
    ];
    if (editable.every((v) => v === undefined)) {
      throw new BadRequestException(
        'Debe enviar al menos uno de: upcCode, upcDescription, categoryCode, subCategoryCode',
      );
    }
    return this.applyChanges(
      product,
      {
        upcCode: dto.upcCode ?? product.upcCode,
        upcDescription:
          dto.upcDescription !== undefined
            ? dto.upcDescription
            : product.upcDescription,
        categoryCode: dto.categoryCode ?? product.categoryCode,
        subCategoryCode: dto.subCategoryCode ?? product.subCategoryCode,
      },
      user,
    );
  }

  /** Único punto de escritura de una edición (PUT y PATCH): reglas + auditoría. */
  private async applyChanges(
    product: Product,
    values: Pick<
      ProductInputDto,
      'upcCode' | 'upcDescription' | 'categoryCode' | 'subCategoryCode'
    >,
    user: AuthUser,
  ): Promise<ProductResponse> {
    await this.assertClassification(
      values.categoryCode,
      values.subCategoryCode,
    );
    await this.assertUpcAvailable(values.upcCode, product.id);

    const now = nowUtc();
    product.upcCode = values.upcCode;
    product.upcDescription = values.upcDescription || null;
    product.categoryCode = values.categoryCode;
    product.subCategoryCode = values.subCategoryCode;
    // Un registro del CSV puede tener DateAdded futura; se respeta updated >= added.
    product.updatedDate = now > product.dateAdded ? now : product.dateAdded;
    product.modifiedBy = user.username;
    return this.toResponse(await this.products.save(product));
  }

  async remove(id: number): Promise<void> {
    const product = await this.getOrFail(id);
    await this.products.remove(product);
  }

  private async getOrFail(id: number): Promise<Product> {
    const product = await this.products.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`El producto con id ${id} no existe`);
    }
    return product;
  }

  /** RN-003: la subcategoría debe existir y pertenecer a la categoría indicada. */
  private async assertClassification(
    categoryCode: string,
    subCategoryCode: string,
  ): Promise<void> {
    const category = await this.catalog.findCategory(categoryCode);
    if (!category) {
      throw new BadRequestException(`La categoría '${categoryCode}' no existe`);
    }
    const sub = await this.catalog.findSubCategory(subCategoryCode);
    if (!sub) {
      throw new BadRequestException(
        `La subcategoría '${subCategoryCode}' no existe`,
      );
    }
    if (sub.categoryCode !== categoryCode) {
      throw new BadRequestException(
        `La subcategoría '${subCategoryCode}' no pertenece a la categoría '${categoryCode}'`,
      );
    }
  }

  /**
   * RN-002: UpcCode único. La restricción UNIQUE de la BD es la garantía final
   * (una carrera entre dos requests termina en 23505 → 409 en el filtro global).
   */
  private async assertUpcAvailable(
    upcCode: string,
    excludeId?: number,
  ): Promise<void> {
    const exists = await this.products.exists({
      where: {
        upcCode,
        ...(excludeId !== undefined ? { id: Not(excludeId) } : {}),
      },
    });
    if (exists) {
      throw new ConflictException(
        `Ya existe un producto con el UpcCode ${upcCode}`,
      );
    }
  }

  private toResponse(p: Product): ProductResponse {
    return {
      id: p.id,
      upcCode: p.upcCode,
      upcDescription: p.upcDescription,
      categoryCode: p.categoryCode,
      subCategoryCode: p.subCategoryCode,
      dateAdded: toIsoUtc(p.dateAdded),
      updatedDate: toIsoUtc(p.updatedDate),
      addedBy: p.addedBy,
      modifiedBy: p.modifiedBy,
    };
  }
}
