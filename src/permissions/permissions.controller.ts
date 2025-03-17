import {
    Controller,
    Get,
    Param,
    UseGuards
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/roles/roles.guard';
import { CheckPermission } from './check-permission.decorator';
import { PermissionsGuard } from './permissions.guard';
import { PermissionsService } from './permissions.service';
import { Permission } from './schemas/permission.schema';

@UseGuards(AuthGuard, RolesGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @CheckPermission('read:permission')
  async findAll(): Promise<Permission[]> {
    return this.permissionsService.findAll();
  }

  @Get(':id')
  @CheckPermission('read:permission')
  async findOne(@Param('id') id: string): Promise<Permission | null> {
    return this.permissionsService.findOne(id);
  }
}
