import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { ClassesModule } from './classes/classes.module';
import { InvoiceModule } from './invoices/invoice.module';
import { PermissionModule } from './permissions/permission.module';
import { ProductsModule } from './products/products.module';
import { StatsModule } from './stats/stats.module';
import { StudentsModule } from './students/students.module';
import { TeachersModule } from './teachers/teachers.module';
import { UsersModule } from './users/users.module';
import { ShopController } from './shop/shop.controller';
import { ShopModule } from './shop/shop.module';
import { PurchaseModule } from './purchase/purchase.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true}), // Load .env file
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://localhost:27017/default',
    ), // Connect MongoDB
    StudentsModule,
    UsersModule,
    ClassesModule,
    InvoiceModule,
    ProductsModule,
    TeachersModule,
    StatsModule,
    AuthModule,
    PermissionModule,
    ShopModule,
    PurchaseModule,
    CloudinaryModule
  ],
  controllers: [ShopController],

})
export class AppModule { }
