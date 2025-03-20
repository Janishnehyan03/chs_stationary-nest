import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { CheckPermission } from 'src/permissions/check-permission.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';
import { RolesGuard } from 'src/roles/roles.guard';
import { PermissionsGuard } from 'src/permissions/permissions.guard';

@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  // ✅ Get all products
  @Get()
  @CheckPermission('read:product')
  async findAll(@Query('search') search?: string) {
    return this.productsService.findAll(search || '');
  }

  // ✅ Get a single product by ID
  @Get(':id')
  @CheckPermission('read:product')
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // ✅ Create a new product
  @Post()
  @CheckPermission('create:product')
  async create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }
  @Post('/bulk')
  @CheckPermission('create:product')
  async createBulkProducts(@Body() productData: CreateProductDto[]) {
    return this.productsService.createBulkProducts(productData);
  }

  // ✅ Update a product
  @Patch(':id')
  @CheckPermission('update:product')
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  // ✅ Delete a product
  @Delete(':id')
  @CheckPermission('delete:product')
  async delete(@Param('id') id: string) {
    return this.productsService.delete(id);
  }
}
