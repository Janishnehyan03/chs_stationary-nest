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
exports.InvoiceController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const roles_decorator_1 = require("../roles/roles.decorator");
const roles_enum_1 = require("../roles/roles.enum");
const roles_guard_1 = require("../roles/roles.guard");
const invoice_service_1 = require("./invoice.service");
let InvoiceController = class InvoiceController {
    invoiceService;
    constructor(invoiceService) {
        this.invoiceService = invoiceService;
    }
    create(invoiceDto) {
        return this.invoiceService.create(invoiceDto);
    }
    findAll(limit = 20) {
        return this.invoiceService.findAll(limit);
    }
    findOne(id) {
        return this.invoiceService.findOne(id);
    }
    async getAllPurchases(page = 1, limit = 10, search) {
        return this.invoiceService.getAllPurchases({
            page,
            limit,
            search,
        });
    }
    async searchInvoices(search) {
        return this.invoiceService.searchInvoices(search);
    }
    async getAllPaidInvoices(page = 1, limit = 10, search) {
        return this.invoiceService.getPaidInvoices({
            page,
            limit,
            search,
        });
    }
    async getAllDueInvoices(page = 1, limit = 10, search) {
        return this.invoiceService.getDueInvoices({
            page,
            limit,
            search,
        });
    }
    async getStudentBalances(page = 1, limit = 10, search) {
        return this.invoiceService.getStudentBalances({
            page,
            limit,
            search,
        });
    }
    update(id, invoiceDto) {
        return this.invoiceService.update(id, invoiceDto);
    }
    delete(id) {
        return this.invoiceService.delete(id);
    }
    async getInvoicesByUserId(userId) {
        const { invoices, totalPaidAmount, totalDueAmount } = await this.invoiceService.findInvoicesByUserId(userId);
        return {
            invoices,
            totalPaidAmount,
            totalDueAmount,
        };
    }
    payInvoice(id, amount, method, useBalance = false) {
        return this.invoiceService.payInvoice(id, amount, method, useBalance);
    }
    bulkPayInvoices(userId, amount, method, useBalance = false) {
        return this.invoiceService.bulkPayInvoices(userId, amount, method, useBalance);
    }
    editPayment(invoiceId, paymentId, newAmount, newMethod) {
        return this.invoiceService.editPayment(invoiceId, paymentId, newAmount, newMethod);
    }
    getOverview(filter, startDate, endDate) {
        return this.invoiceService.getInvoiceOverview(filter, startDate, endDate);
    }
    async downloadInvoice(classId) {
        return this.invoiceService.getInvoicesByClass(classId);
    }
    async calculateProfit() {
        return this.invoiceService.getShopSalesReport();
    }
};
exports.InvoiceController = InvoiceController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('purchases/all'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "getAllPurchases", null);
__decorate([
    (0, common_1.Get)('search/data'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "searchInvoices", null);
__decorate([
    (0, common_1.Get)('paid/all'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "getAllPaidInvoices", null);
__decorate([
    (0, common_1.Get)('due/all'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "getAllDueInvoices", null);
__decorate([
    (0, common_1.Get)('students/balances'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Number, String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "getStudentBalances", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "delete", null);
__decorate([
    (0, common_1.Get)('user/:userId'),
    __param(0, (0, common_1.Param)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "getInvoicesByUserId", null);
__decorate([
    (0, common_1.Patch)('pay/:id'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('amount')),
    __param(2, (0, common_1.Body)('method')),
    __param(3, (0, common_1.Body)('useBalance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String, Boolean]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "payInvoice", null);
__decorate([
    (0, common_1.Patch)('bulk-pay/:userId'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('userId')),
    __param(1, (0, common_1.Body)('amount')),
    __param(2, (0, common_1.Body)('method')),
    __param(3, (0, common_1.Body)('useBalance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String, Boolean]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "bulkPayInvoices", null);
__decorate([
    (0, common_1.Patch)('edit-payment/:invoiceId/:paymentId'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('invoiceId')),
    __param(1, (0, common_1.Param)('paymentId')),
    __param(2, (0, common_1.Body)('newAmount')),
    __param(3, (0, common_1.Body)('newMethod')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, String]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "editPayment", null);
__decorate([
    (0, common_1.Get)('overview/data'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('filter')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], InvoiceController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('download/:classId'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('classId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "downloadInvoice", null);
__decorate([
    (0, common_1.Get)('report/all'),
    (0, roles_decorator_1.Roles)(roles_enum_1.Role.Admin),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], InvoiceController.prototype, "calculateProfit", null);
exports.InvoiceController = InvoiceController = __decorate([
    (0, common_1.Controller)('invoices'),
    __metadata("design:paramtypes", [invoice_service_1.InvoiceService])
], InvoiceController);
//# sourceMappingURL=invoice.controller.js.map