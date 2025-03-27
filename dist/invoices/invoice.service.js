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
exports.InvoiceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("../products/schemas/product.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const invoice_schema_1 = require("./schemas/invoice.schema");
let InvoiceService = class InvoiceService {
    invoiceModel;
    productModel;
    studentModel;
    userModel;
    constructor(invoiceModel, productModel, studentModel, userModel) {
        this.invoiceModel = invoiceModel;
        this.productModel = productModel;
        this.studentModel = studentModel;
        this.userModel = userModel;
    }
    async create(invoiceDto) {
        const { user, items, totalAmount } = invoiceDto;
        if (!user) {
            throw new common_1.BadRequestException('User ID is required.');
        }
        if (!Array.isArray(items) || items.length === 0) {
            throw new common_1.BadRequestException('Items cannot be empty.');
        }
        if (totalAmount < 0) {
            throw new common_1.BadRequestException('Total amount cannot be negative.');
        }
        const existingUser = await this.userModel.findById(user);
        if (!existingUser) {
            throw new common_1.NotFoundException('User not found.');
        }
        if (existingUser.role === 'admin') {
            throw new common_1.ForbiddenException('Admins are not allowed for invoices.');
        }
        const session = await this.invoiceModel.db.startSession();
        session.startTransaction();
        try {
            for (const item of items) {
                if (!item.product) {
                    throw new common_1.BadRequestException('Each item must have a valid product ID.');
                }
                if (!item.quantity || item.quantity <= 0) {
                    throw new common_1.BadRequestException('Each item must have a valid quantity greater than 0.');
                }
                if (!item.price || item.price < 0) {
                    throw new common_1.BadRequestException('Each item must have a valid price (non-negative).');
                }
                const product = await this.productModel
                    .findById(item.product)
                    .session(session);
                if (!product) {
                    throw new common_1.NotFoundException(`Product with ID ${item.product} not found.`);
                }
                if (product.stock < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`);
                }
                product.stock -= item.quantity;
                await product.save({ session });
            }
            const newInvoice = new this.invoiceModel(invoiceDto);
            const savedInvoice = await newInvoice.save({ session });
            await session.commitTransaction();
            session.endSession();
            return savedInvoice;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw new common_1.InternalServerErrorException(`Invoice creation failed: ${error.message}`);
        }
    }
    async findAll() {
        return await this.invoiceModel
            .find()
            .sort({ createdAt: -1 })
            .limit(20)
            .populate({
            path: 'user',
            populate: {
                path: 'class',
            },
        })
            .populate('items.product');
    }
    async findOne(id) {
        const invoice = await this.invoiceModel.findById(id);
        if (!invoice) {
            throw new Error('Invoice not found');
        }
        return invoice;
    }
    async update(id, invoiceDto) {
        const { user, items } = invoiceDto;
        if (!user) {
            throw new common_1.BadRequestException('User ID is required.');
        }
        if (!Array.isArray(items) || items.length === 0) {
            throw new common_1.BadRequestException('Items cannot be empty.');
        }
        const session = await this.invoiceModel.db.startSession();
        session.startTransaction();
        try {
            const existingInvoice = await this.invoiceModel
                .findById(id)
                .session(session);
            if (!existingInvoice) {
                throw new common_1.NotFoundException(`Invoice with ID ${id} not found.`);
            }
            if (existingInvoice.status === 'paid') {
                throw new common_1.ForbiddenException('Paid invoices cannot be edited.');
            }
            for (const oldItem of existingInvoice.items) {
                const oldProduct = await this.productModel
                    .findById(oldItem.product)
                    .session(session);
                if (oldProduct) {
                    oldProduct.stock += oldItem.quantity;
                    await oldProduct.save({ session });
                }
            }
            let totalAmount = 0;
            for (const newItem of items) {
                if (!newItem.product) {
                    throw new common_1.BadRequestException('Each item must have a valid product ID.');
                }
                if (!newItem.quantity || newItem.quantity <= 0) {
                    throw new common_1.BadRequestException('Each item must have a valid quantity greater than 0.');
                }
                if (!newItem.price || newItem.price < 0) {
                    throw new common_1.BadRequestException('Each item must have a valid price (non-negative).');
                }
                const product = await this.productModel
                    .findById(newItem.product)
                    .session(session);
                if (!product) {
                    throw new common_1.NotFoundException(`Product with ID ${newItem.product} not found.`);
                }
                if (product.stock < newItem.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for ${product.title}. Available: ${product.stock}, Requested: ${newItem.quantity}`);
                }
                product.stock -= newItem.quantity;
                await product.save({ session });
                totalAmount += newItem.quantity * newItem.price;
            }
            const updatedInvoice = await this.invoiceModel.findByIdAndUpdate(id, { user, items, totalAmount }, { new: true, session });
            await session.commitTransaction();
            session.endSession();
            if (!updatedInvoice) {
                throw new common_1.NotFoundException(`Invoice with ID ${id} not found.`);
            }
            return updatedInvoice;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw new common_1.InternalServerErrorException(`Invoice update failed: ${error.message}`);
        }
    }
    async findInvoicesByUserId(userId) {
        const invoices = await this.invoiceModel
            .find({ user: userId })
            .populate('user')
            .populate('items.product')
            .sort({ createdAt: -1 })
            .exec();
        const totalPaidAmount = invoices.reduce((sum, invoice) => sum + (invoice.amountPaid || 0), 0);
        const totalDueAmount = invoices.reduce((sum, invoice) => sum + (invoice.totalAmount - invoice.amountPaid), 0);
        return { invoices, totalPaidAmount, totalDueAmount };
    }
    async payInvoice(id, amount, useBalance = false) {
        const session = await this.invoiceModel.db.startSession();
        session.startTransaction();
        try {
            const invoice = await this.invoiceModel.findById(id).session(session);
            if (!invoice) {
                throw new common_1.NotFoundException(`Invoice with ID ${id} not found.`);
            }
            const student = await this.userModel
                .findById(invoice.user)
                .session(session);
            if (!student) {
                throw new common_1.NotFoundException(`Student with ID ${invoice.user} not found.`);
            }
            invoice.amountPaid = Math.round(Number(invoice.amountPaid) || 0);
            student.balance = Math.round(Number(student.balance) || 0);
            const totalDue = invoice.totalAmount - invoice.amountPaid;
            let amountToPay = Math.round(Number(amount) || 0);
            if (amountToPay <= 0) {
                throw new common_1.BadRequestException('Amount to pay must be greater than zero.');
            }
            if (amountToPay > totalDue) {
                throw new common_1.BadRequestException(`Amount to pay (₹${amountToPay}) exceeds the total due amount (₹${totalDue}).`);
            }
            if (useBalance && student.balance > 0) {
                console.log('Using balance:', useBalance);
                console.log('Student balance before deduction:', student.balance);
                const deduction = Math.min(student.balance, amountToPay);
                student.balance -= deduction;
                amountToPay -= deduction;
                invoice.amountPaid += deduction;
                console.log('Deducted from balance:', deduction);
                console.log('Remaining amount to pay:', amountToPay);
            }
            if (amountToPay < 0) {
                throw new common_1.InternalServerErrorException('Invalid payment calculation.');
            }
            invoice.amountPaid += amountToPay;
            if (invoice.amountPaid >= invoice.totalAmount) {
                invoice.status = 'paid';
            }
            else if (invoice.amountPaid > 0) {
                invoice.status = 'unpaid';
            }
            else {
                invoice.status = 'unpaid';
            }
            await invoice.save({ session });
            await student.save({ session });
            await session.commitTransaction();
            session.endSession();
            return invoice;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            console.error('Error in payInvoice:', error);
            if (error instanceof common_1.NotFoundException ||
                error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.InternalServerErrorException('An error occurred while processing the payment.');
        }
    }
    async getInvoiceOverview(filter, startDate, endDate) {
        const now = new Date();
        let start;
        let end = new Date();
        if (startDate) {
            start = new Date(startDate);
        }
        else {
            switch (filter) {
                case 'day':
                    start = new Date(now.setHours(0, 0, 0, 0));
                    break;
                case 'week':
                    start = new Date(now.setDate(now.getDate() - now.getDay()));
                    break;
                case 'month':
                    start = new Date(now.getFullYear(), now.getMonth(), 1);
                    break;
                default:
                    start = new Date(0);
            }
        }
        if (endDate) {
            end = new Date(endDate);
        }
        const matchStage = {
            createdAt: { $gte: start, $lte: end },
        };
        const totalAmount = await this.invoiceModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: '$totalAmount' },
                },
            },
        ]);
        const invoices = await this.invoiceModel
            .find(matchStage)
            .populate('items.product');
        let totalProfit = 0;
        for (const invoice of invoices) {
            for (const item of invoice.items) {
                const product = await this.productModel.findById(item.product);
                if (!product) {
                    throw new common_1.NotFoundException(`Product with ID ${item.product} not found.`);
                }
                if (product && product.wholeSalePrice !== undefined) {
                    const profitPerItem = (item.price - product.wholeSalePrice) * item.quantity;
                    totalProfit += profitPerItem;
                }
            }
        }
        const totalPaid = await this.invoiceModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalPaid: { $sum: '$amountPaid' },
                },
            },
        ]);
        const totalDue = await this.invoiceModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    totalDue: { $sum: { $subtract: ['$totalAmount', '$amountPaid'] } },
                },
            },
        ]);
        const totalStudentBalance = await this.userModel.aggregate([
            {
                $group: {
                    _id: null,
                    totalBalance: { $sum: '$balance' },
                },
            },
        ]);
        return {
            totalAmount: totalAmount[0]?.totalAmount || 0,
            totalDue: totalDue[0]?.totalDue || 0,
            totalStudentBalance: totalStudentBalance[0]?.totalBalance || 0,
            totalPaid: totalPaid[0]?.totalPaid || 0,
            totalProfit: totalProfit,
        };
    }
    async getInvoicesByClass(classId) {
        const invoices = await this.invoiceModel
            .find({ user: { $exists: true }, status: 'unpaid' })
            .populate({
            path: 'user',
            select: 'name class admissionNumber',
            populate: { path: 'classes', select: 'name section' },
        })
            .populate({
            path: 'items.product',
            model: 'Product',
            select: 'title price',
        })
            .exec();
        const filteredInvoices = invoices.filter((invoice) => {
            const userClassId = invoice.user?.class && invoice.user.class._id
                ? invoice.user.class._id.toString()
                : invoice.user?.class?.toString();
            return userClassId === classId;
        });
        if (filteredInvoices.length === 0) {
            throw new common_1.NotFoundException('No invoices found for this class');
        }
        const studentInvoiceMap = new Map();
        filteredInvoices.forEach((invoice) => {
            const studentId = invoice.user._id.toString();
            if (!studentInvoiceMap.has(studentId)) {
                studentInvoiceMap.set(studentId, {
                    student: invoice.user,
                    items: [],
                    totalAmount: 0,
                    amountPaid: 0,
                    dueAmount: 0,
                });
            }
            const studentInvoice = studentInvoiceMap.get(studentId);
            invoice.items.forEach((item) => {
                studentInvoice.items.push({
                    product: item.product,
                    quantity: item.quantity,
                    total: (item.product.price * item.quantity).toFixed(2),
                });
            });
            studentInvoice.totalAmount += invoice.totalAmount;
            studentInvoice.amountPaid += invoice.amountPaid;
            studentInvoice.dueAmount += invoice.totalAmount - invoice.amountPaid;
        });
        const invoiceData = Array.from(studentInvoiceMap.values()).map((studentInvoice) => ({
            date: new Date().toISOString().split('T')[0],
            student: studentInvoice.student,
            items: studentInvoice.items,
            totalAmount: studentInvoice.totalAmount.toFixed(2),
            amountPaid: studentInvoice.amountPaid.toFixed(2),
            dueAmount: studentInvoice.dueAmount.toFixed(2),
        }));
        const totalDueAmount = invoiceData.reduce((sum, invoice) => sum + parseFloat(invoice.dueAmount), 0);
        return { invoices: invoiceData, totalDueAmount };
    }
    async getAllPurchases({ page = 1, limit = 40 }) {
        const skip = (page - 1) * limit;
        let query = this.invoiceModel.find();
        const totalQuery = query.clone();
        const [invoices, total] = await Promise.all([
            query
                .skip(skip)
                .limit(limit)
                .populate({
                path: 'user',
                populate: { path: 'class', model: 'Class' },
            })
                .sort({ createdAt: -1 })
                .exec(),
            totalQuery.countDocuments().exec(),
        ]);
        return {
            data: invoices,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getPaidInvoices({ page = 1, limit = 40, search }) {
        const skip = (page - 1) * limit;
        let query = this.invoiceModel.find({
            $or: [
                { status: 'paid' },
                { status: 'unpaid', amountPaid: { $gt: 0 } },
            ],
        });
        const totalQuery = this.invoiceModel.find({
            $or: [{ status: 'paid' }, { status: 'unpaid', amountPaid: { $gt: 0 } }],
        });
        const [invoices, total] = await Promise.all([
            query
                .skip(skip)
                .limit(limit)
                .populate({
                path: 'user',
                populate: { path: 'class', model: 'Class' },
            })
                .sort({ createdAt: -1 })
                .exec(),
            totalQuery.countDocuments().exec(),
        ]);
        return {
            data: invoices,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getDueInvoices({ page = 1, limit = 40, search }) {
        const skip = (page - 1) * limit;
        const filter = {
            $or: [
                { status: 'unpaid' },
                { $expr: { $lt: ['$amountPaid', '$totalAmount'] } },
            ],
        };
        const totalQuery = this.invoiceModel.countDocuments(filter);
        const [invoices, total] = await Promise.all([
            this.invoiceModel
                .find(filter)
                .skip(skip)
                .limit(limit)
                .populate({
                path: 'user',
                populate: { path: 'class', model: 'Class' },
            })
                .sort({ createdAt: -1 })
                .exec(),
            totalQuery.exec(),
        ]);
        return {
            data: invoices,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getStudentBalances({ page = 1, limit = 40 }) {
        const skip = (page - 1) * limit;
        let query = this.studentModel
            .find({ balance: { $gt: 0 } })
            .select('name balance phone admissionNumber class role')
            .populate('class');
        const totalQuery = query.clone();
        const [students, total] = await Promise.all([
            query.skip(skip).limit(limit).sort({ balance: -1 }).exec(),
            totalQuery.countDocuments().exec(),
        ]);
        return {
            data: students,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    async getShopSalesReport() {
        const invoices = await this.invoiceModel.find().populate('items.product');
        let totalProfit = 0;
        let totalRevenue = 0;
        let totalProductsSold = 0;
        const productSales = {};
        for (const invoice of invoices) {
            for (const item of invoice.items) {
                const product = await this.productModel.findById(item.product);
                if (!product) {
                    throw new common_1.NotFoundException(`Product with ID ${item.product} not found.`);
                }
                const wholeSalePrice = product.wholeSalePrice ?? 0;
                const revenue = item.price * item.quantity;
                const profit = (item.price - wholeSalePrice) * item.quantity;
                totalRevenue += revenue;
                totalProfit += profit;
                totalProductsSold += item.quantity;
                if (!productSales[product._id.toString()]) {
                    productSales[product._id.toString()] = {
                        name: product.title,
                        quantity: 0,
                        revenue: 0,
                        profit: 0,
                    };
                }
                productSales[product._id.toString()].quantity += item.quantity;
                productSales[product._id.toString()].revenue += revenue;
                productSales[product._id.toString()].profit += profit;
            }
        }
        return {
            totalProfit,
            totalRevenue,
            totalProductsSold,
            productSales: Object.values(productSales),
        };
    }
    async delete(id) {
        return await this.invoiceModel.findByIdAndDelete(id);
    }
};
exports.InvoiceService = InvoiceService;
exports.InvoiceService = InvoiceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(3, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], InvoiceService);
//# sourceMappingURL=invoice.service.js.map