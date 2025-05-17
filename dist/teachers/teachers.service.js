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
exports.TeachersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../users/schemas/user.schema");
const invoice_schema_1 = require("../invoices/schemas/invoice.schema");
let TeachersService = class TeachersService {
    userModel;
    invoiceModel;
    constructor(userModel, invoiceModel) {
        this.userModel = userModel;
        this.invoiceModel = invoiceModel;
    }
    async create(createTeacherDto) {
        const newTeacher = new this.userModel({
            ...createTeacherDto,
            role: 'teacher',
        });
        return newTeacher.save();
    }
    async createBulkTeachers(teacherData) {
        const teachers = teacherData.map((teacher) => ({
            ...teacher,
            role: 'teacher',
        }));
        return this.userModel.insertMany(teachers);
    }
    async findAll(search) {
        const query = { role: 'teacher' };
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
            ];
        }
        const teachers = await this.userModel
            .find(query)
            .populate('class', 'name section')
            .lean();
        const teacherIds = teachers.map((teacher) => teacher._id);
        const invoices = await this.invoiceModel
            .find({
            user: { $in: teacherIds },
            status: { $in: ['unpaid', 'partially_paid'] },
        })
            .populate({
            path: 'user',
            populate: {
                path: 'class',
            },
        })
            .populate('items.product')
            .lean();
        return teachers.map((teacher) => {
            const teacherInvoices = invoices.filter((invoice) => invoice.user &&
                typeof invoice.user === 'object' &&
                '_id' in invoice.user &&
                invoice.user._id.toString() === teacher._id.toString());
            const dueAmount = teacherInvoices.reduce((total, invoice) => total + (invoice.totalAmount - (invoice.amountPaid || 0)), 0);
            return {
                ...teacher,
                dueAmount,
                invoices: teacherInvoices,
            };
        });
    }
    async findById(id) {
        const teacher = await this.userModel
            .findOne({ _id: id, role: 'teacher' })
            .exec();
        if (!teacher)
            throw new common_1.NotFoundException('Teacher not found');
        return teacher;
    }
    async update(id, updateTeacherDto) {
        console.log('updateTeacherDto', updateTeacherDto);
        const updatedTeacher = await this.userModel
            .findOneAndUpdate({ _id: id, role: 'teacher' }, updateTeacherDto, { new: true, runValidators: true })
            .exec();
        if (!updatedTeacher)
            throw new common_1.NotFoundException('Teacher not found');
        return updatedTeacher;
    }
    async delete(id) {
        const deletedTeacher = await this.userModel
            .findOneAndDelete({ _id: id, role: 'teacher' })
            .exec();
        if (!deletedTeacher)
            throw new common_1.NotFoundException('Teacher not found');
        return { message: 'Teacher deleted' };
    }
};
exports.TeachersService = TeachersService;
exports.TeachersService = TeachersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], TeachersService);
//# sourceMappingURL=teachers.service.js.map