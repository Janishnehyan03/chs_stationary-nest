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
exports.StatsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("../products/schemas/product.schema");
const class_schema_1 = require("../classes/schemas/class.schema");
const invoice_schema_1 = require("../invoices/schemas/invoice.schema");
const user_schema_1 = require("../users/schemas/user.schema");
let StatsService = class StatsService {
    productModel;
    userModel;
    classModel;
    invoiceModel;
    constructor(productModel, userModel, classModel, invoiceModel) {
        this.productModel = productModel;
        this.userModel = userModel;
        this.classModel = classModel;
        this.invoiceModel = invoiceModel;
    }
    async getDashboardStats() {
        const totalProducts = await this.productModel.countDocuments();
        const totalTeachers = await this.userModel.countDocuments({ role: 'teacher' });
        const totalStudents = await this.userModel.countDocuments({ role: 'student' });
        const totalClasses = await this.classModel.countDocuments();
        const outOfStockItems = await this.productModel.countDocuments({
            stock: 0,
        });
        const totalPurchases = await this.invoiceModel.countDocuments();
        return {
            totalTeachers,
            totalStudents,
            totalClasses,
            totalProducts,
            outOfStockItems,
            totalPurchases,
        };
    }
};
exports.StatsService = StatsService;
exports.StatsService = StatsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(class_schema_1.Class.name)),
    __param(3, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], StatsService);
//# sourceMappingURL=stats.service.js.map