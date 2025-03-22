import { Controller, Post, Get, Body, Param, Put, Delete } from '@nestjs/common';
import { ShopService } from './shop.service';

@Controller('shops')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  // Create a new shop
  @Post('create')
  async createShop(@Body() shopData: any) {
    return this.shopService.createShop(shopData);
  }

  // Get all shops
  @Get()
  async getAllShops() {
    return this.shopService.findAll();
  }

  // Get a single shop by ID
  @Get(':id')
  async getShopById(@Param('id') id: string) {
    return this.shopService.findById(id);
  }

  // Update shop details
  @Put(':id')
  async updateShop(@Param('id') id: string, @Body() shopData: any) {
    return this.shopService.updateShop(id, shopData);
  }

  // Delete a shop
  @Delete(':id')
  async deleteShop(@Param('id') id: string) {
    return this.shopService.deleteShop(id);
  }
}
