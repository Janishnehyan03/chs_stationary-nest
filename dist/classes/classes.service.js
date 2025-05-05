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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const class_schema_1 = require("./schemas/class.schema");
let ClassesService = class ClassesService {
    classModel;
    constructor(classModel) {
        this.classModel = classModel;
    }
    async create(createClassDto) {
        const newClass = new this.classModel(createClassDto);
        return newClass.save();
    }
    async findAll() {
        return (await this.classModel.find().populate('teacher', 'name').exec()).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    async findById(id) {
        const classItem = await this.classModel
            .findById(id)
            .populate('teacher', 'name')
            .exec();
        if (!classItem)
            throw new common_1.NotFoundException('Class not found');
        return classItem;
    }
    async update(id, updateClassDto) {
        const updatedClass = await this.classModel
            .findByIdAndUpdate(id, updateClassDto, { new: true })
            .exec();
        if (!updatedClass)
            throw new common_1.NotFoundException('Class not found');
        return updatedClass;
    }
    async delete(id) {
        const deletedClass = await this.classModel.findByIdAndDelete(id).exec();
        if (!deletedClass)
            throw new common_1.NotFoundException('Class not found');
        return { message: 'Class deleted' };
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(class_schema_1.Class.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ClassesService);
//# sourceMappingURL=classes.service.js.map