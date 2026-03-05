import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Schema, Types } from 'mongoose';
import { PaginationParams } from '../common/dto/pagination.params';
import { Product } from '../products/schemas/product.schema';
import { User } from '../users/schemas/user.schema';
import { CreateInvoiceDto } from './dto/invoice.dto';
import { Invoice } from './schemas/invoice.schema';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(User.name) private studentModel: Model<User>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) { }

  async create(invoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const { user, items, totalAmount } = invoiceDto;

    // Validate required fields
    if (!user) {
      throw new BadRequestException('User ID is required.');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('Items cannot be empty.');
    }
    if (totalAmount < 0) {
      throw new BadRequestException('Total amount cannot be negative.');
    }

    // Fetch the user to check their role
    const existingUser = await this.userModel.findById(user);
    if (!existingUser) {
      throw new NotFoundException('User not found.');
    }
    if (existingUser.role === 'admin') {
      throw new ForbiddenException('Admins are not allowed for invoices.');
    }

    // const session = await this.invoiceModel.db.startSession();
    // session.startTransaction();

    try {
      // Validate and update stock
      for (const item of items) {
        if (!item.product) {
          throw new BadRequestException(
            'Each item must have a valid product ID.',
          );
        }
        if (!item.quantity || item.quantity <= 0) {
          throw new BadRequestException(
            'Each item must have a valid quantity greater than 0.',
          );
        }
        if (!item.price || item.price < 0) {
          throw new BadRequestException(
            'Each item must have a valid price (non-negative).',
          );
        }

        // Fetch the product
        const product = await this.productModel.findById(item.product);
        // .session(session);
        if (!product) {
          throw new NotFoundException(
            `Product with ID ${item.product} not found.`,
          );
        }
        if (product.stock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.title}. Available: ${product.stock}, Requested: ${item.quantity}`,
          );
        }

        // Deduct stock
        product.stock -= item.quantity;
        await product.save();
      }

      // Create the invoice
      const newInvoice = new this.invoiceModel(invoiceDto);
      const savedInvoice = await newInvoice.save();

      // Commit the transaction
      // await session.commitTransaction();
      // session.endSession();

      return savedInvoice;
    } catch (error) {
      // await session.abortTransaction();
      // session.endSession();
      throw new InternalServerErrorException(
        `Invoice creation failed: ${error.message}`,
      );
    }
  }

  async findAll(limit: number = 20): Promise<Invoice[]> {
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

  async searchInvoices(search: string): Promise<Invoice[]> {
    const pipeline: any[] = [];

    // Join with User collection
    pipeline.push({
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user',
      },
    });

    // Unwind the user array
    pipeline.push({
      $unwind: '$user',
    });

    // Apply search criteria if search is provided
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

    // Sort by createdAt in descending order
    pipeline.push({
      $sort: { createdAt: -1 },
    });

    // Limit to 20 results
    pipeline.push({
      $limit: 20,
    });

    // Populate user.class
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

    // Populate items.product while preserving items structure
    pipeline.push({
      $lookup: {
        from: 'products',
        localField: 'items.product',
        foreignField: '_id',
        as: 'productData',
      },
    });

    // Map items to include populated product data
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

    // Remove temporary productData field
    pipeline.push({
      $unset: 'productData',
    });

    // Project to maintain the original structure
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

  async findOne(id: string): Promise<Invoice> {
    const invoice = await this.invoiceModel.findById(id);
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    return invoice;
  }

  async update(id: string, invoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const { user, items } = invoiceDto;

    if (!user) {
      throw new BadRequestException('User ID is required.');
    }
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException('Items cannot be empty.');
    }

    const session = await this.invoiceModel.db.startSession();
    session.startTransaction();

    try {
      const existingInvoice = await this.invoiceModel
        .findById(id)
        .session(session);

      if (!existingInvoice) {
        throw new NotFoundException(`Invoice with ID ${id} not found.`);
      }

      // Prevent editing if the invoice is already paid
      if (existingInvoice.status === 'paid') {
        throw new ForbiddenException('Paid invoices cannot be edited.');
      }

      // Restore previous stock before updating
      for (const oldItem of existingInvoice.items) {
        const oldProduct = await this.productModel
          .findById(oldItem.product)
          .session(session);
        if (oldProduct) {
          oldProduct.stock += oldItem.quantity; // Revert old quantity
          await oldProduct.save({ session });
        }
      }

      // Validate and update stock with new items
      let totalAmount = 0; // Initialize total amount
      for (const newItem of items) {
        if (!newItem.product) {
          throw new BadRequestException(
            'Each item must have a valid product ID.',
          );
        }
        if (!newItem.quantity || newItem.quantity <= 0) {
          throw new BadRequestException(
            'Each item must have a valid quantity greater than 0.',
          );
        }
        if (!newItem.price || newItem.price < 0) {
          throw new BadRequestException(
            'Each item must have a valid price (non-negative).',
          );
        }

        const product = await this.productModel
          .findById(newItem.product)
          .session(session);
        if (!product) {
          throw new NotFoundException(
            `Product with ID ${newItem.product} not found.`,
          );
        }
        if (product.stock < newItem.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.title}. Available: ${product.stock}, Requested: ${newItem.quantity}`,
          );
        }

        // Deduct new stock
        product.stock -= newItem.quantity;
        await product.save({ session });

        // Calculate total amount
        totalAmount += newItem.quantity * newItem.price;
      }

      // Update invoice with new items and recalculated totalAmount
      const updatedInvoice = await this.invoiceModel.findByIdAndUpdate(
        id,
        { user, items, totalAmount },
        { new: true, session },
      );

      await session.commitTransaction();
      session.endSession();

      if (!updatedInvoice) {
        throw new NotFoundException(`Invoice with ID ${id} not found.`);
      }
      return updatedInvoice;
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw new InternalServerErrorException(
        `Invoice update failed: ${error.message}`,
      );
    }
  }

  async findInvoicesByUserId(userId: string): Promise<{
    invoices: Invoice[];
    totalPaidAmount: number;
    totalDueAmount: number;
  }> {
    const invoices = await this.invoiceModel
      .find({ user: userId })
      .populate('user')
      .populate('items.product')
      .sort({ createdAt: -1 })
      .exec();

    const totalPaidAmount = invoices.reduce(
      (sum, invoice) => sum + (invoice.amountPaid || 0),
      0,
    );

    const totalDueAmount = invoices.reduce(
      (sum, invoice) => sum + (invoice.totalAmount - invoice.amountPaid),
      0,
    );

    return { invoices, totalPaidAmount, totalDueAmount };
  }

  async payInvoice(
    id: string,
    amount: number,
    method: 'cash' | 'online' | 'balance' | 'other',
    useBalance: boolean = false,
  ): Promise<Invoice> {
    try {
      const invoice = await this.invoiceModel.findById(id);
      if (!invoice) {
        throw new NotFoundException(`Invoice with ID ${id} not found.`);
      }

      const student = await this.userModel.findById(invoice.user);
      if (!student) {
        throw new NotFoundException(
          `Student with ID ${invoice.user} not found.`,
        );
      }

      // Ensure amounts are treated as numbers with decimal precision
      invoice.amountPaid = Number(invoice.amountPaid) || 0;
      student.balance = Number(student.balance) || 0;
      invoice.totalAmount = Number(invoice.totalAmount) || 0;

      // Round to 2 decimal places to avoid floating-point precision issues
      const totalDue = Number(
        (invoice.totalAmount - invoice.amountPaid).toFixed(2),
      );
      let amountToPay = Number(Number(amount).toFixed(2));

      let excess = 0;
      if (amountToPay > totalDue) {
        excess = Number((amountToPay - totalDue).toFixed(2));
        amountToPay = totalDue;
      }

      let paymentMethod = method;
      if (useBalance && student.balance > 0) {
        const deduction = Number(
          Math.min(student.balance, amountToPay).toFixed(2),
        );

        student.balance = Number((student.balance - deduction).toFixed(2));
        amountToPay = Number((amountToPay - deduction).toFixed(2));
        invoice.amountPaid = Number(
          (invoice.amountPaid + deduction).toFixed(2),
        );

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
        throw new InternalServerErrorException('Invalid payment calculation.');
      }

      if (amountToPay > 0) {
        invoice.amountPaid = Number(
          (invoice.amountPaid + amountToPay).toFixed(2),
        );
        invoice.paymentHistory.push({
          amount: amountToPay,
          method: paymentMethod,
          date: new Date(),
          corrected: false,
        });
      }

      // Check status with small tolerance for floating-point comparison
      if (Math.abs(invoice.amountPaid - invoice.totalAmount) < 0.01) {
        invoice.status = 'paid';
      } else if (invoice.amountPaid > 0) {
        invoice.status = 'partially_paid';
      } else {
        invoice.status = 'unpaid';
      }

      await invoice.save();

      // Handle excess payment: Pay other invoices or add to balance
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
          if (excess <= 0) break;

          otherInvoice.amountPaid = Number(otherInvoice.amountPaid) || 0;
          otherInvoice.totalAmount = Number(otherInvoice.totalAmount) || 0;
          const otherDue = Number(
            (otherInvoice.totalAmount - otherInvoice.amountPaid).toFixed(2),
          );

          if (otherDue <= 0) continue;

          const toPay = Number(Math.min(excess, otherDue).toFixed(2));
          otherInvoice.amountPaid = Number(
            (otherInvoice.amountPaid + toPay).toFixed(2),
          );
          excess = Number((excess - toPay).toFixed(2));

          otherInvoice.paymentHistory.push({
            amount: toPay,
            method: method === 'balance' ? 'balance' : method,
            date: new Date(),
            corrected: false,
          });

          if (Math.abs(otherInvoice.amountPaid - otherInvoice.totalAmount) < 0.01) {
            otherInvoice.status = 'paid';
          } else {
            otherInvoice.status = 'partially_paid';
          }
          await otherInvoice.save();
        }

        if (excess > 0) {
          student.balance = Number(
            (Number(student.balance || 0) + excess).toFixed(2),
          );
        }
      }

      await student.save();

      return invoice;
    } catch (error) {
      console.error('Error in payInvoice:', error);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'An error occurred while processing the payment.',
      );
    }
  }

  async bulkPayInvoices(
    userId: string,
    amount: number,
    method: 'cash' | 'online' | 'balance' | 'other',
    useBalance: boolean = false,
  ): Promise<{ message: string; paidInvoicesCount: number; balanceAdded: number }> {
    try {
      const student = await this.userModel.findById(userId);
      if (!student) {
        throw new NotFoundException(`Student with ID ${userId} not found.`);
      }

      // Fetch all unpaid or partially paid invoices for the user, oldest first
      const invoices = await this.invoiceModel
        .find({
          user: userId,
          status: { $in: ['unpaid', 'partially_paid'] },
        })
        .sort({ createdAt: 1 })
        .exec();

      if (invoices.length === 0 && amount > 0) {
        // No invoices to pay, just add to balance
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
        // If we have no money left to pay, break out
        if (remainingAmount <= 0 && availableBalance <= 0) {
          break;
        }

        invoice.amountPaid = Number(invoice.amountPaid) || 0;
        invoice.totalAmount = Number(invoice.totalAmount) || 0;

        const totalDue = Number((invoice.totalAmount - invoice.amountPaid).toFixed(2));
        if (totalDue <= 0) continue;

        let amountToPayForThisInvoice = 0;
        let paymentMethodForThisInvoice = method;

        // Try using balance first if requested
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

        // Use the newly provided amount if balance wasn't enough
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
          paymentMethodForThisInvoice = method; // The primary method used for external funds
        }

        if (amountToPayForThisInvoice > 0) {
          invoice.amountPaid = Number((invoice.amountPaid + amountToPayForThisInvoice).toFixed(2));

          if (Math.abs(invoice.amountPaid - invoice.totalAmount) < 0.01) {
            invoice.status = 'paid';
            invoicesPaid++;
          } else if (invoice.amountPaid > 0) {
            invoice.status = 'partially_paid';
          }
          await invoice.save();
        }
      }

      // Update student balance
      // If we used balance, subtract what we used.
      if (useBalance) {
        student.balance = availableBalance; // availableBalance already has deductions applied
      }

      // If there's still remaining amount from the user's payment, add it to their balance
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

    } catch (error) {
      console.error('Error in bulkPayInvoices:', error);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('An error occurred while processing the bulk payment.');
    }
  }

  // Service method to edit an existing payment
  async editPayment(
    invoiceId: string,
    paymentId: string,
    newAmount: number,
    newMethod: 'cash' | 'online' | 'balance' | 'other',
  ): Promise<Invoice> {
    try {
      const invoice = await this.invoiceModel.findById(invoiceId);
      if (!invoice) {
        throw new NotFoundException(`Invoice with ID ${invoiceId} not found.`);
      }

      const payment = invoice.paymentHistory.find(
        (payment: any) => payment._id.toString() === paymentId,
      );
      if (!payment) {
        throw new NotFoundException(`Payment with ID ${paymentId} not found.`);
      }
      if (payment.corrected) {
        throw new BadRequestException(
          'This payment has already been corrected.',
        );
      }

      const student = await this.userModel.findById(invoice.user);
      if (!student) {
        throw new NotFoundException(
          `Student with ID ${invoice.user} not found.`,
        );
      }

      invoice.amountPaid = Math.round(Number(invoice.amountPaid) || 0);
      student.balance = Math.round(Number(student.balance) || 0);
      const originalAmount = Math.round(Number(payment.amount) || 0);
      newAmount = Math.round(Number(newAmount) || 0);

      if (newAmount < 0) {
        throw new BadRequestException('New payment amount cannot be negative.');
      }

      const totalDue =
        invoice.totalAmount - (invoice.amountPaid - originalAmount);
      if (newAmount > totalDue) {
        throw new BadRequestException(
          `New amount (₹${newAmount}) exceeds the remaining due amount (₹${totalDue}).`,
        );
      }

      invoice.amountPaid -= originalAmount;
      if (payment.method === 'balance') {
        student.balance += originalAmount;
      }

      if (newMethod === 'balance') {
        if (student.balance < newAmount) {
          throw new BadRequestException(
            `Insufficient balance (₹${student.balance}) for payment of ₹${newAmount}.`,
          );
        }
        student.balance -= newAmount;
      }

      payment.corrected = true;
      const newPayment = {
        _id: new Types.ObjectId(),
        amount: newAmount,
        method: newMethod,
        date: new Date(),
        corrected: false,
        correctionRef: (payment as any)._id,
      };
      invoice.paymentHistory.push({
        ...(newPayment as any),
        _id: new Types.ObjectId((newPayment as any)._id.toString()),
        amount: newAmount,
        method: newMethod,
        date: new Date(),
        corrected: false,
        correctionRef: (payment as any)._id
          ? (payment as any)._id
          : new Types.ObjectId(),
      });
      invoice.amountPaid += newAmount;

      if (invoice.amountPaid >= invoice.totalAmount) {
        invoice.status = 'paid';
      } else if (invoice.amountPaid > 0) {
        invoice.status = 'partially_paid';
      } else {
        invoice.status = 'unpaid';
      }

      await invoice.save();
      await student.save();

      return invoice;
    } catch (error) {
      console.error('Error in editPayment:', error);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'An error occurred while editing the payment.',
      );
    }
  }

  // invoice overview= total amount, total paid, total due
  async getInvoiceOverview(
    filter?: 'day' | 'week' | 'month' | 'year',
    startDate?: string,
    endDate?: string,
  ): Promise<{
    totalAmount: number;
    totalDue: number;
    totalStudentBalance: number;
    totalPaid: number;
    totalProfit: number;
  }> {
    const now = new Date();
    let start: Date;
    let end: Date = endDate ? new Date(endDate) : new Date();

    // Set end time to end of day if no specific endDate provided
    if (!endDate) {
      end.setHours(23, 59, 59, 999);
    }

    // Determine start date based on filter or provided startDate
    if (startDate) {
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
    } else {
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

    // Aggregate all invoice-related data in a single query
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

    // Calculate total profit
    let totalProfit = 0;

    invoices.forEach(invoice => {
      if (!invoice.items) return;

      invoice.items.forEach((item: any) => {
        const product = item.product;
        // Even if product is not populated or missing wholesale, 
        // fallback to 0 wholesale price to show max possible profit 
        // (matching getShopSalesReport behavior)
        const wholeSalePrice = (product && typeof product.wholeSalePrice === 'number')
          ? product.wholeSalePrice
          : item.price; // If no wholesale price, assume it was bought at retail (0 profit)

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

  async getInvoicesByClass(classId: string): Promise<{
    invoices: any[];
    totalDueAmount: number;
  }> {
    // Validate classId format
    if (!classId || !/^[0-9a-fA-F]{24}$/.test(classId)) {
      throw new BadRequestException('Invalid classId format');
    }

    // Fetch invoices with relevant statuses for users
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
          match: { _id: classId }, // 🛠 match on _id of class, not `class` in user
        },
      })
      .populate({
        path: 'items.product',
        model: 'Product',
        select: 'title price',
      })
      .exec();

    // ⚠️ Filter out invoices where user or user.class is null
    const validInvoices = invoices.filter(
      (invoice) =>
        invoice.user &&
        typeof invoice.user === 'object' &&
        (invoice.user as any).class,
    );

    // ❌ Throw if no matching invoices
    if (validInvoices.length === 0) {
      throw new NotFoundException('No invoices found for this class');
    }

    // Group invoices by student
    const studentInvoiceMap = new Map<
      string,
      {
        name: string;
        admissionNumber: string;
        class: { name: string; section: string };
        totalAmount: number;
        paidAmount: number;
        pendingAmount: number;
        studentBalance: number;
      }
    >();

    validInvoices.forEach((invoice: any) => {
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

      const studentInvoice = studentInvoiceMap.get(studentId)!;
      studentInvoice.totalAmount += invoice.totalAmount || 0;
      studentInvoice.paidAmount += invoice.amountPaid || 0;
      studentInvoice.pendingAmount +=
        (invoice.totalAmount || 0) - (invoice.amountPaid || 0);
    });

    // Format invoice data
    const invoiceData = Array.from(studentInvoiceMap.entries()).map(
      ([, studentInvoice]) => ({
        name: studentInvoice.name,
        admissionNumber: studentInvoice.admissionNumber,
        class: `${studentInvoice.class.name}${studentInvoice.class.section}`,
        totalAmount: studentInvoice.totalAmount.toFixed(2),
        pendingAmount: studentInvoice.pendingAmount.toFixed(2),
        paidAmount: studentInvoice.paidAmount.toFixed(2),
        studentBalance: studentInvoice.studentBalance.toFixed(2),
      }),
    );

    // Calculate total due amount for the class
    const totalDueAmount = invoiceData.reduce(
      (sum, invoice) => sum + parseFloat(invoice.pendingAmount),
      0,
    );

    return { invoices: invoiceData, totalDueAmount };
  }

  async getAllPurchases({ page = 1, limit = 40 }: PaginationParams) {
    const skip = (page - 1) * limit;
    let query = this.invoiceModel.find();

    // Clone the query before using countDocuments
    const totalQuery = query.clone();

    const [invoices, total] = await Promise.all([
      query
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'user',
          populate: { path: 'class', model: 'Class' }, // Ensure correct nesting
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

  async getPaidInvoices({ page = 1, limit = 40, search }: PaginationParams) {
    const skip = (page - 1) * limit;

    // Build filter for paid/partially_paid/unpaid with amountPaid > 0
    const filter: any = {
      $or: [
        { status: 'paid' },
        { status: 'partially_paid' },
        { status: 'unpaid', amountPaid: { $gt: 0 } },
      ],
    };

    // If search is provided, add user name or admissionNumber filter
    if (search && search.trim()) {
      if (!filter.$and) filter.$and = [];
      filter.$and.push({
        $or: [
          { 'user.name': { $regex: search, $options: 'i' } },
          { 'user.admissionNumber': { $regex: search, $options: 'i' } },
        ],
      });
    }

    // Populate user and class for filtering by user fields
    const query = this.invoiceModel.find(filter).populate({
      path: 'user',
      populate: { path: 'class', model: 'Class' },
    });
    const totalQuery = this.invoiceModel.find(filter);

    const [invoices, total] = await Promise.all([
      query.skip(skip).limit(limit).sort({ createdAt: -1 }).lean().exec(),
      totalQuery.countDocuments().exec(),
    ]);

    // Add payment type(s) and payment method totals, but do not exceed amountPaid
    const data = invoices.map((invoice: any) => {
      let paymentTypes: string[] = [];
      const paymentMethodTotals: Record<string, number> = {};

      if (
        Array.isArray(invoice.paymentHistory) &&
        invoice.paymentHistory.length > 0
      ) {
        let runningTotal = 0;
        for (const p of invoice.paymentHistory) {
          if (runningTotal >= invoice.amountPaid) break;
          const method = String(p.method);
          const amountToAdd = Math.min(
            p.amount || 0,
            invoice.amountPaid - runningTotal,
          );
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

    // Calculate overall payment method totals for all returned invoices
    const overallPaymentMethodTotals: Record<string, number> = {};
    data.forEach((invoice: any) => {
      for (const [method, amount] of Object.entries(
        invoice.paymentMethodTotals,
      )) {
        overallPaymentMethodTotals[method] =
          (overallPaymentMethodTotals[method] || 0) + Number(amount);
      }
    });

    // Calculate total amount paid across all filtered invoices
    const totalAmountPaid = invoices.reduce(
      (sum, inv) => sum + (inv.amountPaid || 0),
      0,
    );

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

  async getDueInvoices({ page = 1, limit = 40, search }: PaginationParams) {
    const skip = (page - 1) * limit;

    // Define the query conditions
    const filter = {
      $or: [
        { status: 'unpaid' },
        { $expr: { $lt: ['$amountPaid', '$totalAmount'] } }, // Ensures amountPaid < totalAmount
      ],
    };

    // Clone the query for counting
    const totalQuery = this.invoiceModel.countDocuments(filter);

    const [invoices, total] = await Promise.all([
      this.invoiceModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'user',
          populate: { path: 'class', model: 'Class' }, // Ensure correct nesting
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

  async getStudentBalances({ page = 1, limit = 40 }: PaginationParams) {
    // This assumes you have a Student model with balance information
    // You'll need to adjust this based on your actual Student schema
    const skip = (page - 1) * limit;
    let query = this.studentModel
      .find({ balance: { $gt: 0 } })
      .select('name balance phone admissionNumber class role')
      .populate('class');

    const totalQuery = query.clone(); // Clone the query for counting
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
    // Fetch all invoices and populate items.product in one go
    const invoices = await this.invoiceModel
      .find()
      .populate('items.product')
      .lean()
      .exec();

    let totalProfit = 0;
    let totalRevenue = 0;
    let totalProductsSold = 0;
    const productSales: Record<
      string,
      { name: string; quantity: number; revenue: number; profit: number }
    > = {};

    for (const invoice of invoices) {
      if (!invoice.items) continue;

      for (const item of invoice.items) {
        const product = item.product as any;
        if (!product) continue;

        // Ensure wholeSalePrice is defined, default to 0 if not
        const wholeSalePrice = product.wholeSalePrice ?? 0;

        const revenue = (item.price || 0) * (item.quantity || 0);
        const profit = ((item.price || 0) - wholeSalePrice) * (item.quantity || 0);

        // Update totals
        totalRevenue += revenue;
        totalProfit += profit;
        totalProductsSold += item.quantity || 0;

        const productId = product._id ? product._id.toString() : 'unknown';

        // Track per-product sales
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

  async delete(id: string): Promise<any> {
    return await this.invoiceModel.findByIdAndDelete(id);
  }
}
