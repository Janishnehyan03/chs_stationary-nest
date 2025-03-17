import { IsNotEmpty, IsString } from 'class-validator';
import { Types } from 'mongoose';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  role: string;

  @IsString({ each: true })
  permissions: Types.ObjectId[];
}

export class UpdateUserDto {
  @IsString()
  name?: string;

  @IsString()
  password?: string;

  @IsString()
  role?: string;
  @IsString({ each: true })
  permissions?: Types.ObjectId[];
}

export class LoginUserDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
