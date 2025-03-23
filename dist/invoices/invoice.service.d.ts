import { Model } from 'mongoose';
import { Product } from 'src/products/schemas/product.schema';
import { User } from 'src/users/schemas/user.schema';
import { CreateInvoiceDto } from './dto/invoice.dto';
import { Invoice } from './schemas/invoice.schema';
export declare class InvoiceService {
    private invoiceModel;
    private productModel;
    private userModel;
    constructor(invoiceModel: Model<Invoice>, productModel: Model<Product>, userModel: Model<User>);
    create(invoiceDto: CreateInvoiceDto): Promise<Invoice>;
    findAll(): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice>;
    update(id: string, invoiceDto: CreateInvoiceDto): Promise<Invoice>;
    findInvoicesByUserId(userId: string): Promise<{
        invoices: Invoice[];
        totalPaidAmount: number;
        totalDueAmount: number;
    }>;
    payInvoice(id: string, amount: number, useBalance?: boolean): Promise<Invoice>;
    getInvoiceOverview(filter?: 'day' | 'week' | 'month', startDate?: string, endDate?: string): Promise<any>;
    getInvoicesByClass(classId: string): Promise<{
        invoices: any[];
        totalDueAmount: number;
    }>;
    delete(id: string): Promise<any>;
}
