import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeachersService } from './teachers.service';
import { TeachersController } from './teachers.controller';
import { User, UserSchema } from 'src/users/schemas/user.schema';
import { Invoice, InvoiceSchema } from 'src/invoices/schemas/invoice.schema';
import { UsersModule } from 'src/users/users.module';
import { PermissionModule } from 'src/permissions/permission.module';

@Module({
  imports: [
    UsersModule,
    PermissionModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      {
        name: Invoice.name,
        schema: InvoiceSchema,
      },
    ]),
  ],
  controllers: [TeachersController],
  providers: [TeachersService],
  exports: [TeachersService], // Export if needed in other modules
})
export class TeachersModule {}
