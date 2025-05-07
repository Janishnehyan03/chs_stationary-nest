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
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceSchema = exports.Invoice = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Invoice = class Invoice extends mongoose_2.Document {
    user;
    items;
    totalAmount;
    amountPaid;
    status;
    paymentHistory;
    createdAt;
    updatedAt;
};
exports.Invoice = Invoice;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Schema.Types.ObjectId)
], Invoice.prototype, "user", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: [
            {
                product: { type: mongoose_2.Schema.Types.ObjectId, ref: 'Product' },
                quantity: { type: Number, required: true },
                price: { type: Number, required: true },
            },
        ],
    }),
    __metadata("design:type", Array)
], Invoice.prototype, "items", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: Number, default: 0 }),
    __metadata("design:type", Number)
], Invoice.prototype, "totalAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Invoice.prototype, "amountPaid", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        default: 'unpaid',
        enum: ['paid', 'unpaid', 'partially_paid'],
    }),
    __metadata("design:type", String)
], Invoice.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                _id: {
                    type: mongoose_2.Schema.Types.ObjectId,
                    default: () => new mongoose_2.Types.ObjectId(),
                },
                amount: { type: Number, required: true },
                method: {
                    type: String,
                    enum: ['cash', 'online', 'balance', 'other'],
                    required: true,
                },
                date: { type: Date, default: Date.now },
                corrected: { type: Boolean, default: false },
                correctionRef: {
                    type: mongoose_2.Schema.Types.ObjectId,
                    ref: 'Invoice.paymentHistory',
                },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Invoice.prototype, "paymentHistory", void 0);
exports.Invoice = Invoice = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Invoice);
exports.InvoiceSchema = mongoose_1.SchemaFactory.createForClass(Invoice);
//# sourceMappingURL=invoice.schema.js.map