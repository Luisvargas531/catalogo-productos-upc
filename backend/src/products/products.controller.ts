import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import {
  PatchProductDto,
  ProductInputDto,
  ProductResponse,
} from './dto/product.dto';
import { ProductsService } from './products.service';

/**
 * Todos los endpoints requieren token (guard global).
 * Consultas: admin y manager. Crear, editar y eliminar: solo admin (403 para manager).
 */
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll(): Promise<ProductResponse[]> {
    return this.products.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number): Promise<ProductResponse> {
    return this.products.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(
    @Body() dto: ProductInputDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.products.create(dto, user);
  }

  /** Actualización total: los campos obligatorios deben enviarse siempre. */
  @Put(':id')
  @Roles('admin')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: ProductInputDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.products.update(id, dto, user);
  }

  /** Actualización parcial: solo cambian los campos enviados (PDF §9: PUT / PATCH). */
  @Patch(':id')
  @Roles('admin')
  patch(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: PatchProductDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.products.patch(id, dto, user);
  }

  /** Método principal de eliminación (lo usa el Front). Token en el body o en Bearer. */
  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.products.remove(id);
  }

  /**
   * Alias de compatibilidad con el contrato del PDF (§9: GET /products/:id/delete).
   * Un GET con efectos secundarios NO es la práctica REST recomendada (RFC 9110
   * define GET como método seguro). Se mitiga así (DT-09):
   * - exige token Bearer (un GET no lleva body) y rol admin: sin cookies no hay
   *   CSRF, y un prefetch o un rastreador sin token recibe 401;
   * - reutiliza exactamente ProductsService.remove (mismas reglas y mismo 404);
   * - prohíbe el almacenamiento en caché de la respuesta;
   * - el Front no lo usa: elimina con DELETE desde un botón, nunca con un enlace.
   */
  @Get(':id/delete')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  removeViaGet(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.products.remove(id);
  }
}
