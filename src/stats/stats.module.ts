import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Class, ClassSchema } from 'src/classes/schemas/class.schema';
import { Invoice, InvoiceSchema } from 'src/invoices/schemas/invoice.schema';
import { Product, ProductSchema } from 'src/products/schemas/product.schema';
import { User, UserSchema } from 'src/users/schemas/user.schema';
import { Stats, StatsSchema } from './schemas/stats.schema';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { UsersModule } from 'src/users/users.module';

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
    ]),
    UsersModule
  ],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
