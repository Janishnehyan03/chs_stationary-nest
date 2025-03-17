import { SetMetadata } from '@nestjs/common';

export const CHECK_PERMISSION_KEY = 'checkPermission';
export const CheckPermission = (permission: string) => SetMetadata(CHECK_PERMISSION_KEY, permission);