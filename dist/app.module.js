"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("./auth/auth.module");
const classes_module_1 = require("./classes/classes.module");
const invoice_module_1 = require("./invoices/invoice.module");
const permission_module_1 = require("./permissions/permission.module");
const products_module_1 = require("./products/products.module");
const stats_module_1 = require("./stats/stats.module");
const students_module_1 = require("./students/students.module");
const teachers_module_1 = require("./teachers/teachers.module");
const users_module_1 = require("./users/users.module");
const shop_controller_1 = require("./shop/shop.controller");
const shop_module_1 = require("./shop/shop.module");
const purchase_module_1 = require("./purchase/purchase.module");
const cloudinary_module_1 = require("./cloudinary/cloudinary.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            mongoose_1.MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/default'),
            students_module_1.StudentsModule,
            users_module_1.UsersModule,
            classes_module_1.ClassesModule,
            invoice_module_1.InvoiceModule,
            products_module_1.ProductsModule,
            teachers_module_1.TeachersModule,
            stats_module_1.StatsModule,
            auth_module_1.AuthModule,
            permission_module_1.PermissionModule,
            shop_module_1.ShopModule,
            purchase_module_1.PurchaseModule,
            cloudinary_module_1.CloudinaryModule
        ],
        controllers: [shop_controller_1.ShopController],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map