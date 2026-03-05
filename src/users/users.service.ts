import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { Model } from 'mongoose';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

  async createUser(createUserDto: CreateUserDto): Promise<{ message: string }> {
    const { name, password, role } = createUserDto;

    const existingUser = await this.userModel.findOne({ name });
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const newUser = new this.userModel({
      name,
      password: hashPassword,
      role,
    });

    await newUser.save();
    return { message: 'User created successfully' };
  }

  async getUsers(
    search: string,
    role: string,
  ): Promise<Omit<User, 'password'>[]> {
    return this.userModel
      .find({
        $or: [
          { name: { $regex: search || '', $options: 'i' } },
          { admissionNumber: { $regex: search || '', $options: 'i' } },
          { phone: { $regex: search || '', $options: 'i' } },
        ],
        role: { $regex: role || '', $options: 'i' },
      })
      .select('-password')
      .populate({
        path: 'permissions',
        model: 'Permission', // Ensure this matches the model name in your schema
      })
      .populate('class');
  }

  async getUserById(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.userModel
      .findById(id)
      .select('-password')
      .populate({
        path: 'permissions',
        model: 'Permission', // Ensure this matches the model name in your schema
      });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findOne(username: string): Promise<UserDocument> {
    let user = await this.userModel
      .findOne({
        name: username,
      })
      .populate({
        path: 'permissions',
        model: 'Permission',
      });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }
  async findForLogin(username: string, role: string): Promise<UserDocument> {
    if (role !== 'admin' && role !== 'teacher' && role !== 'student') {
      throw new BadRequestException('Invalid role provided');
    }

    let query: any = {};
    if (role === 'student') {
      query.admissionNumber = username;
    } else if (role === 'teacher') {
      query.phone = username;
    } else if (role === 'admin') {
      query.name = username;
    }

    let user = await this.userModel.findOne(query).populate({
      path: 'permissions',
      model: 'Permission',
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return user;
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<{ message: string }> {
    const { name, password, role, permissions } = updateUserDto;

    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');

    // Update user fields
    user.name = name || user.name;
    user.role = role || user.role;

    // Update permissions if provided
    if (permissions) {
      if (!Array.isArray(permissions)) {
        throw new BadRequestException('Permissions must be an array');
      }

      // Ensure permissions are valid strings
      const filteredPermissions = permissions.filter(
        (p) => typeof p === 'string',
      );
      user.permissions = filteredPermissions;
    }

    // Update password if provided
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    // Save the updated user
    await user.save();
    return { message: 'User updated successfully' };
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    const user = await this.userModel.findByIdAndDelete(id);
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }
}
