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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./schemas/product.schema");
let ProductsService = class ProductsService {
    productModel;
    constructor(productModel) {
        this.productModel = productModel;
    }
    async findAll(search) {
        const searchRegex = new RegExp(search, 'i');
        return this.productModel.find({
            $or: [
                { title: { $regex: searchRegex } },
                { productCode: { $regex: searchRegex } }
            ]
        }).lean();
    }
    async findOne(id) {
        const product = await this.productModel.findById(id).lean();
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async create(createProductDto) {
        return this.productModel.create(createProductDto);
    }
    async createBulkProducts(createProductDtos) {
        const createdProducts = await this.productModel.insertMany(createProductDtos);
        return createdProducts.map(product => product.toObject());
    }
    async update(id, updateProductDto) {
        const product = await this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true, runValidators: true });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        return product;
    }
    async delete(id) {
        const product = await this.productModel.findByIdAndDelete(id);
        if (!product)
            throw new common_1.NotFoundException('Product not found');
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ProductsService);
//# sourceMappingURL=products.service.js.map