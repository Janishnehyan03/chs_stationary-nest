import { PermissionsService } from './permissions.service';
import { Permission } from './schemas/permission.schema';
export declare class PermissionsController {
    private readonly permissionsService;
    constructor(permissionsService: PermissionsService);
    findAll(): Promise<Permission[]>;
    findOne(id: string): Promise<Permission | null>;
}
