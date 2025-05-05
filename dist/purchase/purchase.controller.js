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
exports.PurchaseController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const purchase_service_1 = require("./purchase.service");
const cloudinary_service_1 = require("../cloudinary/cloudinary.service");
let PurchaseController = class PurchaseController {
    purchaseService;
    cloudinaryService;
    constructor(purchaseService, cloudinaryService) {
        this.purchaseService = purchaseService;
        this.cloudinaryService = cloudinaryService;
    }
    async createPurchase(purchaseData) {
        return this.purchaseService.createPurchase(purchaseData);
    }
    async getAllPurchases() {
        return this.purchaseService.findAll();
    }
    async uploadBill(purchaseId, file) {
        if (!file) {
            throw new Error('No file uploaded');
        }
        const uploadResult = await this.cloudinaryService.uploadFile(file);
        return this.purchaseService.updatePurchase(purchaseId, { billUrl: uploadResult.secure_url });
    }
    async updatePurchase(id, purchaseData) {
        return this.purchaseService.updatePurchase(id, purchaseData);
    }
    async deletePurchase(id) {
        return this.purchaseService.deletePurchase(id);
    }
};
exports.PurchaseController = PurchaseController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PurchaseController.prototype, "createPurchase", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PurchaseController.prototype, "getAllPurchases", null);
__decorate([
    (0, common_1.Put)(':id/upload-bill'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('bill')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PurchaseController.prototype, "uploadBill", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PurchaseController.prototype, "updatePurchase", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PurchaseController.prototype, "deletePurchase", null);
exports.PurchaseController = PurchaseController = __decorate([
    (0, common_1.Controller)('purchases'),
    __metadata("design:paramtypes", [purchase_service_1.PurchaseService,
        cloudinary_service_1.CloudinaryService])
], PurchaseController);
//# sourceMappingURL=purchase.controller.js.map