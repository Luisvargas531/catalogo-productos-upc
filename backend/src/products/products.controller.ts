import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { ProductInputDto, ProductResponse } from './dto/product.dto';
import { ProductsService } from './products.service';

/**
 * Todos los endpoints requieren token (guard global).
 * GET: admin y manager. POST, PUT y DELETE: solo admin (403 para manager).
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

  @Put(':id')
  @Roles('admin')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: ProductInputDto,
    @CurrentUser() user: AuthUser,
  ): Promise<ProductResponse> {
    return this.products.update(id, dto, user);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIdPipe) id: number): Promise<void> {
    return this.products.remove(id);
  }

  /**
   * El PDF propone eliminar con GET /products/:id/delete. Se rechaza (DT-09):
   * GET debe ser seguro (RFC 9110). Prefetch, rastreadores o cachés podrían
   * borrar datos, y un GET no tiene body para el campo token.
   */
  @Get(':id/delete')
  deleteViaGet(): never {
    throw new HttpException(
      {
        error: 'Method Not Allowed',
        message:
          'Eliminar mediante GET no está permitido. Use DELETE /products/:id con el token en el body o en Authorization.',
      },
      HttpStatus.METHOD_NOT_ALLOWED,
    );
  }
}
