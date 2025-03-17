// permission.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Permission } from './schemas/permission.schema';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectModel(Permission.name) private permissionModel: Model<Permission>,
  ) {}

  async create(createPermissionDto: any): Promise<Permission> {
    const createdPermission = new this.permissionModel(createPermissionDto);
    return createdPermission.save();
  }
  async findAll(): Promise<Permission[]> {
    return this.permissionModel.find().exec() as Promise<Permission[]>;
  }
  async findOne(id: string): Promise<Permission | null> {
    return this.permissionModel.findOne({ _id: id }).exec();
  }
  async findOneByName(name: string): Promise<Permission | null> {
    return this.permissionModel.findOne({ permissionTitle: name }).exec();
  }
}
