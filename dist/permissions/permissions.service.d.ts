import { Model } from 'mongoose';
import { Permission } from './schemas/permission.schema';
export declare class PermissionsService {
    private permissionModel;
    constructor(permissionModel: Model<Permission>);
    create(createPermissionDto: any): Promise<Permission>;
    findAll(): Promise<Permission[]>;
    findOne(id: string): Promise<Permission | null>;
    findOneByName(name: string): Promise<Permission | null>;
}
