"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
const user_schema_1 = require("./schemas/user.schema");
const bcrypt = require("bcrypt");
const mongoose_2 = require("@nestjs/mongoose");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    async createUser(createUserDto) {
        const { name, password, role } = createUserDto;
        const existingUser = await this.userModel.findOne({ name });
        if (existingUser) {
            throw new common_1.BadRequestException('User already exists');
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
    async getUsers(search, role) {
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
            model: 'Permission',
        })
            .populate('class');
    }
    async getUserById(id) {
        const user = await this.userModel
            .findById(id)
            .select('-password')
            .populate({
            path: 'permissions',
            model: 'Permission',
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async findOne(username) {
        let user = await this.userModel
            .findOne({
            name: username,
        })
            .populate({
            path: 'permissions',
            model: 'Permission',
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        return user;
    }
    async findForLogin(username, role) {
        if (role !== 'admin' && role !== 'teacher' && role !== 'student') {
            throw new common_1.BadRequestException('Invalid role provided');
        }
        let query = {};
        if (role === 'student') {
            query.admissionNumber = username;
        }
        else if (role === 'teacher') {
            query.phone = username;
        }
        else if (role === 'admin') {
            query.name = username;
        }
        let user = await this.userModel.findOne(query).populate({
            path: 'permissions',
            model: 'Permission',
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        return user;
    }
    async updateUser(id, updateUserDto) {
        const { name, password, role, permissions } = updateUserDto;
        const user = await this.userModel.findById(id);
        if (!user)
            throw new common_1.NotFoundException('User not found');
        user.name = name || user.name;
        user.role = role || user.role;
        if (permissions) {
            if (!Array.isArray(permissions)) {
                throw new common_1.BadRequestException('Permissions must be an array');
            }
            const filteredPermissions = permissions.filter((p) => typeof p === 'string');
            user.permissions = filteredPermissions;
        }
        if (password) {
            user.password = await bcrypt.hash(password, 10);
        }
        await user.save();
        return { message: 'User updated successfully' };
    }
    async deleteUser(id) {
        const user = await this.userModel.findByIdAndDelete(id);
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return { message: 'User deleted successfully' };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_2.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_1.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map