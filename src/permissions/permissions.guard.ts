import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { CHECK_PERMISSION_KEY } from './check-permission.decorator';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { PermissionsService } from '../permissions/permissions.service';
import { Permission } from '../permissions/schemas/permission.schema';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @Inject(PermissionsService) private permissionsService: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissionName = this.reflector.get<string>(
      CHECK_PERMISSION_KEY,
      context.getHandler(),
    );
    if (!requiredPermissionName) return true; // No permission required

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    if (!user || !user.permissions || !Array.isArray(user.permissions)) {
      throw new ForbiddenException('Access Denied');
    }

    // Find the permission by name in the database
    const permission: any | null = await this.permissionsService.findOneByName(
      requiredPermissionName,
    );

    if (!permission) {
      throw new ForbiddenException(
        `Permission "${requiredPermissionName}" not found`,
      );
    }

    // Convert user permissions to strings for comparison
    const userPermissionIds = user.permissions.map((permission: any) =>
      permission._id.toString(),
    );

    if (!userPermissionIds.includes(permission._id.toString())) {
      throw new ForbiddenException('Insufficient Permissions');
    }

    return true;
  }
}
