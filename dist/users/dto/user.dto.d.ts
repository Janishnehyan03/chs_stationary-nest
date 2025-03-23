import { Types } from 'mongoose';
export declare class CreateUserDto {
    name: string;
    password: string;
    role: string;
    permissions: Types.ObjectId[];
}
export declare class UpdateUserDto {
    name?: string;
    password?: string;
    role?: string;
    permissions?: Types.ObjectId[];
}
export declare class LoginUserDto {
    name: string;
    password: string;
}
