import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { Model } from 'mongoose';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { User, UserDocument } from './schemas/user.schema';
import * as argon2 from 'argon2';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async createUser(createUserDto: CreateUserDto): Promise<{ message: string }> {
    const { name, password, role } = createUserDto;

    const existingUser = await this.userModel.findOne({ name });
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashPassword = await argon2.hash(password);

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
        ],
        role: { $regex: role || '', $options: 'i' },
      })
      .select('-password');
  }

  async getUserById(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.userModel.findById(id).select('-password');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findOne(username: string): Promise<UserDocument> {
    let user = await this.userModel.findOne({
      name: username,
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
    const { name, password, role } = updateUserDto;

    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');

    user.name = name || user.name;
    user.role = role || user.role;

    if (password) {
      user.password = await argon2.hash(password);
    }

    await user.save();
    return { message: 'User updated successfully' };
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    const user = await this.userModel.findByIdAndDelete(id);
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }
}
