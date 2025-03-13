import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ClassesModule } from './classes/classes.module';
import { InvoiceModule } from './invoices/invoice.module';
import { ProductsModule } from './products/products.module';
import { StatsModule } from './stats/stats.module';
import { StudentsModule } from './students/students.module';
import { TeachersModule } from './teachers/teachers.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot(), // Load .env file
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/default'), // Connect MongoDB
    StudentsModule,
    UsersModule,
    ClassesModule,
    InvoiceModule,
    ProductsModule,
    TeachersModule,
    StatsModule,
    AuthModule,
  ],
 
})
export class AppModule {}
