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
exports.StudentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const invoice_schema_1 = require("../invoices/schemas/invoice.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let StudentsService = class StudentsService {
    userModel;
    invoiceModel;
    constructor(userModel, invoiceModel) {
        this.userModel = userModel;
        this.invoiceModel = invoiceModel;
    }
    async createStudent(studentData) {
        const newStudent = new this.userModel({
            ...studentData,
            role: 'student',
        });
        return newStudent.save();
    }
    async createBulkStudents(studentData) {
        const studentsWithRole = studentData.map((student) => ({
            ...student,
            role: 'student',
        }));
        return this.userModel.insertMany(studentsWithRole);
    }
    async getStudents(search) {
        const query = { role: 'student' };
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { admissionNumber: { $regex: search, $options: 'i' } },
            ];
        }
        const students = await this.userModel
            .find(query)
            .populate('class', 'name section')
            .lean();
        const studentIds = students.map((student) => student._id);
        const invoices = await this.invoiceModel
            .find({
            user: { $in: studentIds },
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
        return students.map((student) => {
            const studentInvoices = invoices.filter((invoice) => invoice.user &&
                typeof invoice.user === 'object' &&
                '_id' in invoice.user &&
                invoice.user._id.toString() === student._id.toString());
            const dueAmount = studentInvoices.reduce((total, invoice) => total + (invoice.totalAmount - (invoice.amountPaid || 0)), 0);
            return {
                ...student,
                dueAmount,
                invoices: studentInvoices,
            };
        });
    }
    async getStudentById(id) {
        const student = await this.userModel
            .findOne({ _id: id, role: 'student' })
            .populate('class', 'name section')
            .exec();
        if (!student) {
            throw new common_1.NotFoundException('Student not found');
        }
        return student;
    }
    async updateStudent(id, updateData) {
        const updatedStudent = await this.userModel
            .findOneAndUpdate({ _id: id, role: 'student' }, updateData, { new: true, runValidators: true })
            .exec();
        if (!updatedStudent) {
            throw new common_1.NotFoundException('Student not found');
        }
        return updatedStudent;
    }
    async deleteStudent(id) {
        const deletedStudent = await this.userModel
            .findOneAndDelete({ _id: id, role: 'student' })
            .exec();
        if (!deletedStudent) {
            throw new common_1.NotFoundException('Student not found');
        }
        return { message: 'Student deleted successfully' };
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], StudentsService);
//# sourceMappingURL=students.service.js.map