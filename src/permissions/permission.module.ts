import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { Permission, PermissionSchema } from './schemas/permission.schema';
import { UsersModule } from 'src/users/users.module';

@Module({
  providers: [PermissionsService],
  controllers: [PermissionsController],
  imports: [
    MongooseModule.forFeature([
      { name: Permission.name, schema: PermissionSchema },
    ]),
    UsersModule
  ],
  exports: [PermissionsService],
})
export class PermissionModule {}
