import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Class, ClassSchema } from '../classes/schemas/class.schema';
import { Invoice, InvoiceSchema } from '../invoices/schemas/invoice.schema';
import { Product, ProductSchema } from '../products/schemas/product.schema';
import { Purchase, PurchaseSchema } from '../purchase/purchase.schema';
import { Shop, ShopSchema } from '../shop/shop.schema';
import { User, UserSchema } from '../users/schemas/user.schema';
import { Stats, StatsSchema } from './schemas/stats.schema';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Stats.name, schema: StatsSchema },
      {
        name: Product.name,
        schema: ProductSchema,
      },
      { name: Class.name, schema: ClassSchema },
      { name: Invoice.name, schema: InvoiceSchema },
      { name: User.name, schema: UserSchema },
      { name: Purchase.name, schema: PurchaseSchema },
      { name: Shop.name, schema: ShopSchema },
    ]),
    UsersModule
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
