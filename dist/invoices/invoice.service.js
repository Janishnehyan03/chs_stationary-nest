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
                const product = await this.productModel.findById(item.product);
                if (!product) {
                    throw new common_1.NotFoundException(`Product with ID ${item.product} not found.`);
                }
                if (product.stock < item.quantity) {
                    throw new common_1.BadRequestException(`Insufficient stock for ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`);
                }
                product.stock -= item.quantity;
                await product.save();
            }
            const newInvoice = new this.invoiceModel(invoiceDto);
            const savedInvoice = await newInvoice.save();
            return savedInvoice;
        }
        catch (error) {
            throw new common_1.InternalServerErrorException(`Invoice creation failed: ${error.message}`);
        }
    }
    async findAll(limit = 20) {
        return await this.invoiceModel
            .find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate({
            path: 'user',
            populate: {
                path: 'class',
            },
        })
            .populate('items.product');
    }
    async searchInvoices(search) {
        const pipeline = [];
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'user',
            },
        });
        pipeline.push({
            $unwind: '$user',
        });
        if (search) {
            pipeline.push({
                $match: {
                    $or: [
                        { 'user.name': { $regex: search, $options: 'i' } },
                        { 'user.admissionNumber': { $regex: search, $options: 'i' } },
                    ],
                },
            });
        }
        pipeline.push({
            $sort: { createdAt: -1 },
        });
        pipeline.push({
            $limit: 20,
        });
        pipeline.push({
            $lookup: {
                from: 'classes',
                localField: 'user.class',
                foreignField: '_id',
                as: 'user.class',
            },
        });
        pipeline.push({
            $unwind: {
                path: '$user.class',
                preserveNullAndEmptyArrays: true,
            },
        });
        pipeline.push({
            $lookup: {
                from: 'products',
                localField: 'items.product',
                foreignField: '_id',
                as: 'productData',
            },
        });
        pipeline.push({
            $addFields: {
                items: {
                    $map: {
                        input: '$items',
                        as: 'item',
                        in: {
                            product: {
                                $arrayElemAt: [
                                    '$productData',
                                    {
                                        $indexOfArray: ['$productData._id', '$$item.product'],
                                    },
                                ],
                            },
                            title: '$$item.title',
                            quantity: '$$item.quantity',
                            price: '$$item.price',
                        },
                    },
                },
            },
        });
        pipeline.push({
            $unset: 'productData',
        });
        pipeline.push({
            $project: {
                _id: 1,
                user: 1,
                items: 1,
                totalAmount: 1,
                amountPaid: 1,
                status: 1,
                createdAt: 1,
                updatedAt: 1,
            },
        });
        return await this.invoiceModel.aggregate(pipeline).exec();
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
    async payInvoice(id, amount, method, useBalance = false) {
        try {
            const invoice = await this.invoiceModel.findById(id);
            if (!invoice) {
                throw new common_1.NotFoundException(`Invoice with ID ${id} not found.`);
            }
            const student = await this.userModel.findById(invoice.user);
            if (!student) {
                throw new common_1.NotFoundException(`Student with ID ${invoice.user} not found.`);
            }
            invoice.amountPaid = Number(invoice.amountPaid) || 0;
            student.balance = Number(student.balance) || 0;
            invoice.totalAmount = Number(invoice.totalAmount) || 0;
            const totalDue = Number((invoice.totalAmount - invoice.amountPaid).toFixed(2));
            let amountToPay = Number(Number(amount).toFixed(2));
            let excess = 0;
            if (amountToPay > totalDue) {
                excess = Number((amountToPay - totalDue).toFixed(2));
                amountToPay = totalDue;
            }
            let paymentMethod = method;
            if (useBalance && student.balance > 0) {
                const deduction = Number(Math.min(student.balance, amountToPay).toFixed(2));
                student.balance = Number((student.balance - deduction).toFixed(2));
                amountToPay = Number((amountToPay - deduction).toFixed(2));
                invoice.amountPaid = Number((invoice.amountPaid + deduction).toFixed(2));
                if (deduction > 0) {
                    invoice.paymentHistory.push({
                        amount: deduction,
                        method: 'balance',
                        date: new Date(),
                        corrected: false,
                    });
                }
                paymentMethod = amountToPay > 0 ? method : 'balance';
            }
            if (amountToPay < 0) {
                throw new common_1.InternalServerErrorException('Invalid payment calculation.');
            }
            if (amountToPay > 0) {
                invoice.amountPaid = Number((invoice.amountPaid + amountToPay).toFixed(2));
                invoice.paymentHistory.push({
                    amount: amountToPay,
                    method: paymentMethod,
                    date: new Date(),
                    corrected: false,
                });
            }
            if (Math.abs(invoice.amountPaid - invoice.totalAmount) < 0.01) {
                invoice.status = 'paid';
            }
            else if (invoice.amountPaid > 0) {
                invoice.status = 'partially_paid';
            }
            else {
                invoice.status = 'unpaid';
            }
            await invoice.save();
            if (excess > 0) {
                const otherInvoices = await this.invoiceModel
                    .find({
                    user: invoice.user,
                    _id: { $ne: invoice._id },
                    status: { $in: ['unpaid', 'partially_paid'] },
                })
                    .sort({ createdAt: 1 })
                    .exec();
                for (const otherInvoice of otherInvoices) {
                    if (excess <= 0)
                        break;
                    otherInvoice.amountPaid = Number(otherInvoice.amountPaid) || 0;
                    otherInvoice.totalAmount = Number(otherInvoice.totalAmount) || 0;
                    const otherDue = Number((otherInvoice.totalAmount - otherInvoice.amountPaid).toFixed(2));
                    if (otherDue <= 0)
                        continue;
                    const toPay = Number(Math.min(excess, otherDue).toFixed(2));
                    otherInvoice.amountPaid = Number((otherInvoice.amountPaid + toPay).toFixed(2));
                    excess = Number((excess - toPay).toFixed(2));
                    otherInvoice.paymentHistory.push({
                        amount: toPay,
                        method: method === 'balance' ? 'balance' : method,
                        date: new Date(),
                        corrected: false,
                    });
                    if (Math.abs(otherInvoice.amountPaid - otherInvoice.totalAmount) < 0.01) {
                        otherInvoice.status = 'paid';
                    }
                    else {
                        otherInvoice.status = 'partially_paid';
                    }
                    await otherInvoice.save();
                }
                if (excess > 0) {
                    student.balance = Number((Number(student.balance || 0) + excess).toFixed(2));
                }
            }
            await student.save();
            return invoice;
        }
        catch (error) {
            console.error('Error in payInvoice:', error);
            if (error instanceof common_1.NotFoundException ||
                error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.InternalServerErrorException('An error occurred while processing the payment.');
        }
    }
    async bulkPayInvoices(userId, amount, method, useBalance = false) {
        try {
            const student = await this.userModel.findById(userId);
            if (!student) {
                throw new common_1.NotFoundException(`Student with ID ${userId} not found.`);
            }
            const invoices = await this.invoiceModel
                .find({
                user: userId,
                status: { $in: ['unpaid', 'partially_paid'] },
            })
                .sort({ createdAt: 1 })
                .exec();
            if (invoices.length === 0 && amount > 0) {
                student.balance = Number((Number(student.balance || 0) + Number(amount)).toFixed(2));
                await student.save();
                return {
                    message: 'No pending invoices found. Entire amount added to balance.',
                    paidInvoicesCount: 0,
                    balanceAdded: amount,
                };
            }
            let remainingAmount = Number(Number(amount).toFixed(2));
            let availableBalance = useBalance ? Number(Number(student.balance || 0).toFixed(2)) : 0;
            let invoicesPaid = 0;
            for (const invoice of invoices) {
                if (remainingAmount <= 0 && availableBalance <= 0) {
                    break;
                }
                invoice.amountPaid = Number(invoice.amountPaid) || 0;
                invoice.totalAmount = Number(invoice.totalAmount) || 0;
                const totalDue = Number((invoice.totalAmount - invoice.amountPaid).toFixed(2));
                if (totalDue <= 0)
                    continue;
                let amountToPayForThisInvoice = 0;
                let paymentMethodForThisInvoice = method;
                if (availableBalance > 0) {
                    const deductionFromBalance = Number(Math.min(availableBalance, totalDue).toFixed(2));
                    availableBalance = Number((availableBalance - deductionFromBalance).toFixed(2));
                    amountToPayForThisInvoice += deductionFromBalance;
                    invoice.paymentHistory.push({
                        amount: deductionFromBalance,
                        method: 'balance',
                        date: new Date(),
                        corrected: false,
                    });
                }
                const stillDue = Number((totalDue - amountToPayForThisInvoice).toFixed(2));
                if (stillDue > 0 && remainingAmount > 0) {
                    const deductionFromAmount = Number(Math.min(remainingAmount, stillDue).toFixed(2));
                    remainingAmount = Number((remainingAmount - deductionFromAmount).toFixed(2));
                    amountToPayForThisInvoice += deductionFromAmount;
                    invoice.paymentHistory.push({
                        amount: deductionFromAmount,
                        method: method,
                        date: new Date(),
                        corrected: false,
                    });
                    paymentMethodForThisInvoice = method;
                }
                if (amountToPayForThisInvoice > 0) {
                    invoice.amountPaid = Number((invoice.amountPaid + amountToPayForThisInvoice).toFixed(2));
                    if (Math.abs(invoice.amountPaid - invoice.totalAmount) < 0.01) {
                        invoice.status = 'paid';
                        invoicesPaid++;
                    }
                    else if (invoice.amountPaid > 0) {
                        invoice.status = 'partially_paid';
                    }
                    await invoice.save();
                }
            }
            if (useBalance) {
                student.balance = availableBalance;
            }
            let balanceAdded = 0;
            if (remainingAmount > 0) {
                student.balance = Number((Number(student.balance || 0) + remainingAmount).toFixed(2));
                balanceAdded = remainingAmount;
            }
            await student.save();
            return {
                message: 'Bulk payment processed successfully.',
                paidInvoicesCount: invoicesPaid,
                balanceAdded: balanceAdded,
            };
        }
        catch (error) {
            console.error('Error in bulkPayInvoices:', error);
            if (error instanceof common_1.NotFoundException || error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.InternalServerErrorException('An error occurred while processing the bulk payment.');
        }
    }
    async editPayment(invoiceId, paymentId, newAmount, newMethod) {
        try {
            const invoice = await this.invoiceModel.findById(invoiceId);
            if (!invoice) {
                throw new common_1.NotFoundException(`Invoice with ID ${invoiceId} not found.`);
            }
            const payment = invoice.paymentHistory.find((payment) => payment._id.toString() === paymentId);
            if (!payment) {
                throw new common_1.NotFoundException(`Payment with ID ${paymentId} not found.`);
            }
            if (payment.corrected) {
                throw new common_1.BadRequestException('This payment has already been corrected.');
            }
            const student = await this.userModel.findById(invoice.user);
            if (!student) {
                throw new common_1.NotFoundException(`Student with ID ${invoice.user} not found.`);
            }
            invoice.amountPaid = Math.round(Number(invoice.amountPaid) || 0);
            student.balance = Math.round(Number(student.balance) || 0);
            const originalAmount = Math.round(Number(payment.amount) || 0);
            newAmount = Math.round(Number(newAmount) || 0);
            if (newAmount < 0) {
                throw new common_1.BadRequestException('New payment amount cannot be negative.');
            }
            const totalDue = invoice.totalAmount - (invoice.amountPaid - originalAmount);
            if (newAmount > totalDue) {
                throw new common_1.BadRequestException(`New amount (₹${newAmount}) exceeds the remaining due amount (₹${totalDue}).`);
            }
            invoice.amountPaid -= originalAmount;
            if (payment.method === 'balance') {
                student.balance += originalAmount;
            }
            if (newMethod === 'balance') {
                if (student.balance < newAmount) {
                    throw new common_1.BadRequestException(`Insufficient balance (₹${student.balance}) for payment of ₹${newAmount}.`);
                }
                student.balance -= newAmount;
            }
            payment.corrected = true;
            const newPayment = {
                _id: new mongoose_2.Types.ObjectId(),
                amount: newAmount,
                method: newMethod,
                date: new Date(),
                corrected: false,
                correctionRef: payment._id,
            };
            invoice.paymentHistory.push({
                ...newPayment,
                _id: new mongoose_2.Types.ObjectId(newPayment._id.toString()),
                amount: newAmount,
                method: newMethod,
                date: new Date(),
                corrected: false,
                correctionRef: payment._id
                    ? payment._id
                    : new mongoose_2.Types.ObjectId(),
            });
            invoice.amountPaid += newAmount;
            if (invoice.amountPaid >= invoice.totalAmount) {
                invoice.status = 'paid';
            }
            else if (invoice.amountPaid > 0) {
                invoice.status = 'partially_paid';
            }
            else {
                invoice.status = 'unpaid';
            }
            await invoice.save();
            await student.save();
            return invoice;
        }
        catch (error) {
            console.error('Error in editPayment:', error);
            if (error instanceof common_1.NotFoundException ||
                error instanceof common_1.BadRequestException) {
                throw error;
            }
            throw new common_1.InternalServerErrorException('An error occurred while editing the payment.');
        }
    }
    async getInvoiceOverview(filter, startDate, endDate) {
        const now = new Date();
        let start;
        let end = endDate ? new Date(endDate) : new Date();
        if (!endDate) {
            end.setHours(23, 59, 59, 999);
        }
        if (startDate) {
            start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
        }
        else {
            switch (filter) {
                case 'day':
                    start = new Date(now.setHours(0, 0, 0, 0));
                    break;
                case 'week':
                    start = new Date(now.setDate(now.getDate() - now.getDay()));
                    start.setHours(0, 0, 0, 0);
                    break;
                case 'month':
                    start = new Date(now.getFullYear(), now.getMonth(), 1);
                    start.setHours(0, 0, 0, 0);
                    break;
                case 'year':
                    start = new Date(now.getFullYear(), 0, 1);
                    start.setHours(0, 0, 0, 0);
                    break;
                default:
                    start = new Date(0);
            }
        }
        const matchStage = {
            createdAt: { $gte: start, $lte: end },
        };
        const [invoiceStats, invoices, studentBalance] = await Promise.all([
            this.invoiceModel.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: null,
                        totalAmount: { $sum: '$totalAmount' },
                        totalPaid: { $sum: '$amountPaid' },
                        totalDue: { $sum: { $subtract: ['$totalAmount', '$amountPaid'] } },
                    },
                },
            ]),
            this.invoiceModel
                .find(matchStage)
                .populate({
                path: 'items.product',
                model: 'Product',
                select: 'wholeSalePrice',
            })
                .lean(),
            this.userModel.aggregate([
                {
                    $group: {
                        _id: null,
                        totalBalance: { $sum: '$balance' },
                    },
                },
            ]),
        ]);
        let totalProfit = 0;
        invoices.forEach(invoice => {
            if (!invoice.items)
                return;
            invoice.items.forEach((item) => {
                const product = item.product;
                const wholeSalePrice = (product && typeof product.wholeSalePrice === 'number')
                    ? product.wholeSalePrice
                    : item.price;
                const itemProfit = (item.price - wholeSalePrice) * item.quantity;
                totalProfit += itemProfit;
            });
        });
        console.log(`[Overview] Filter: ${filter}, Invoices: ${invoices.length}, TotalProfit: ${totalProfit}`);
        return {
            totalAmount: invoiceStats[0]?.totalAmount || 0,
            totalDue: invoiceStats[0]?.totalDue || 0,
            totalStudentBalance: studentBalance[0]?.totalBalance || 0,
            totalPaid: invoiceStats[0]?.totalPaid || 0,
            totalProfit: Number(totalProfit.toFixed(2)),
        };
    }
    async getInvoicesByClass(classId) {
        if (!classId || !/^[0-9a-fA-F]{24}$/.test(classId)) {
            throw new common_1.BadRequestException('Invalid classId format');
        }
        const invoices = await this.invoiceModel
            .find({
            user: { $exists: true },
            status: { $in: ['unpaid', 'partially_paid'] },
        })
            .populate({
            path: 'user',
            select: 'name class admissionNumber balance',
            populate: {
                path: 'class',
                select: 'name section',
                match: { _id: classId },
            },
        })
            .populate({
            path: 'items.product',
            model: 'Product',
            select: 'title price',
        })
            .exec();
        const validInvoices = invoices.filter((invoice) => invoice.user &&
            typeof invoice.user === 'object' &&
            invoice.user.class);
        if (validInvoices.length === 0) {
            throw new common_1.NotFoundException('No invoices found for this class');
        }
        const studentInvoiceMap = new Map();
        validInvoices.forEach((invoice) => {
            const studentId = invoice.user._id.toString();
            if (!studentInvoiceMap.has(studentId)) {
                studentInvoiceMap.set(studentId, {
                    name: invoice.user.name || 'Unknown',
                    admissionNumber: invoice.user.admissionNumber || 'N/A',
                    class: {
                        name: invoice.user.class?.name || 'N/A',
                        section: invoice.user.class?.section || 'N/A',
                    },
                    totalAmount: 0,
                    paidAmount: 0,
                    pendingAmount: 0,
                    studentBalance: invoice.user.balance || 0,
                });
            }
            const studentInvoice = studentInvoiceMap.get(studentId);
            studentInvoice.totalAmount += invoice.totalAmount || 0;
            studentInvoice.paidAmount += invoice.amountPaid || 0;
            studentInvoice.pendingAmount +=
                (invoice.totalAmount || 0) - (invoice.amountPaid || 0);
        });
        const invoiceData = Array.from(studentInvoiceMap.entries()).map(([, studentInvoice]) => ({
            name: studentInvoice.name,
            admissionNumber: studentInvoice.admissionNumber,
            class: `${studentInvoice.class.name}${studentInvoice.class.section}`,
            totalAmount: studentInvoice.totalAmount.toFixed(2),
            pendingAmount: studentInvoice.pendingAmount.toFixed(2),
            paidAmount: studentInvoice.paidAmount.toFixed(2),
            studentBalance: studentInvoice.studentBalance.toFixed(2),
        }));
        const totalDueAmount = invoiceData.reduce((sum, invoice) => sum + parseFloat(invoice.pendingAmount), 0);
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
        const filter = {
            $or: [
                { status: 'paid' },
                { status: 'partially_paid' },
                { status: 'unpaid', amountPaid: { $gt: 0 } },
            ],
        };
        if (search && search.trim()) {
            if (!filter.$and)
                filter.$and = [];
            filter.$and.push({
                $or: [
                    { 'user.name': { $regex: search, $options: 'i' } },
                    { 'user.admissionNumber': { $regex: search, $options: 'i' } },
                ],
            });
        }
        const query = this.invoiceModel.find(filter).populate({
            path: 'user',
            populate: { path: 'class', model: 'Class' },
        });
        const totalQuery = this.invoiceModel.find(filter);
        const [invoices, total] = await Promise.all([
            query.skip(skip).limit(limit).sort({ createdAt: -1 }).lean().exec(),
            totalQuery.countDocuments().exec(),
        ]);
        const data = invoices.map((invoice) => {
            let paymentTypes = [];
            const paymentMethodTotals = {};
            if (Array.isArray(invoice.paymentHistory) &&
                invoice.paymentHistory.length > 0) {
                let runningTotal = 0;
                for (const p of invoice.paymentHistory) {
                    if (runningTotal >= invoice.amountPaid)
                        break;
                    const method = String(p.method);
                    const amountToAdd = Math.min(p.amount || 0, invoice.amountPaid - runningTotal);
                    paymentTypes.push(method);
                    paymentMethodTotals[method] =
                        (paymentMethodTotals[method] || 0) + amountToAdd;
                    runningTotal += amountToAdd;
                }
                paymentTypes = [...new Set(paymentTypes)];
            }
            return {
                ...invoice,
                paymentTypes,
                paymentMethodTotals,
            };
        });
        const overallPaymentMethodTotals = {};
        data.forEach((invoice) => {
            for (const [method, amount] of Object.entries(invoice.paymentMethodTotals)) {
                overallPaymentMethodTotals[method] =
                    (overallPaymentMethodTotals[method] || 0) + Number(amount);
            }
        });
        const totalAmountPaid = invoices.reduce((sum, inv) => sum + (inv.amountPaid || 0), 0);
        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            paymentMethodTotals: overallPaymentMethodTotals,
            amountPaid: totalAmountPaid,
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
        const invoices = await this.invoiceModel
            .find()
            .populate('items.product')
            .lean()
            .exec();
        let totalProfit = 0;
        let totalRevenue = 0;
        let totalProductsSold = 0;
        const productSales = {};
        for (const invoice of invoices) {
            if (!invoice.items)
                continue;
            for (const item of invoice.items) {
                const product = item.product;
                if (!product)
                    continue;
                const wholeSalePrice = product.wholeSalePrice ?? 0;
                const revenue = (item.price || 0) * (item.quantity || 0);
                const profit = ((item.price || 0) - wholeSalePrice) * (item.quantity || 0);
                totalRevenue += revenue;
                totalProfit += profit;
                totalProductsSold += item.quantity || 0;
                const productId = product._id ? product._id.toString() : 'unknown';
                if (!productSales[productId]) {
                    productSales[productId] = {
                        name: product.title || 'Unknown Product',
                        quantity: 0,
                        revenue: 0,
                        profit: 0,
                    };
                }
                productSales[productId].quantity += item.quantity || 0;
                productSales[productId].revenue += revenue;
                productSales[productId].profit += profit;
            }
        }
        return {
            totalProfit: Number(totalProfit.toFixed(2)),
            totalRevenue: Number(totalRevenue.toFixed(2)),
            totalProductsSold,
            productSales: Object.values(productSales).map(ps => ({
                ...ps,
                revenue: Number(ps.revenue.toFixed(2)),
                profit: Number(ps.profit.toFixed(2))
            })),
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