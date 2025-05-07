import { Model, Types } from 'mongoose';
import { PaginationParams } from '../common/dto/pagination.params';
import { Product } from '../products/schemas/product.schema';
import { User } from '../users/schemas/user.schema';
import { CreateInvoiceDto } from './dto/invoice.dto';
import { Invoice } from './schemas/invoice.schema';
export declare class InvoiceService {
    private invoiceModel;
    private productModel;
    private studentModel;
    private userModel;
    constructor(invoiceModel: Model<Invoice>, productModel: Model<Product>, studentModel: Model<User>, userModel: Model<User>);
    create(invoiceDto: CreateInvoiceDto): Promise<Invoice>;
    findAll(limit?: number): Promise<Invoice[]>;
    searchInvoices(search: string): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice>;
    update(id: string, invoiceDto: CreateInvoiceDto): Promise<Invoice>;
    findInvoicesByUserId(userId: string): Promise<{
        invoices: Invoice[];
        totalPaidAmount: number;
        totalDueAmount: number;
    }>;
    payInvoice(id: string, amount: number, method: 'cash' | 'online' | 'balance' | 'other', useBalance?: boolean): Promise<Invoice>;
    editPayment(invoiceId: string, paymentId: string, newAmount: number, newMethod: 'cash' | 'online' | 'balance' | 'other'): Promise<Invoice>;
    getInvoiceOverview(filter?: 'day' | 'week' | 'month', startDate?: string, endDate?: string): Promise<{
        totalAmount: number;
        totalDue: number;
        totalStudentBalance: number;
        totalPaid: number;
        totalProfit: number;
    }>;
    getInvoicesByClass(classId: string): Promise<{
        invoices: any[];
        totalDueAmount: number;
    }>;
    getAllPurchases({ page, limit }: PaginationParams): Promise<{
        data: (import("mongoose").Document<unknown, {}, Invoice> & Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getPaidInvoices({ page, limit, search }: PaginationParams): Promise<{
        data: (import("mongoose").Document<unknown, {}, Invoice> & Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getDueInvoices({ page, limit, search }: PaginationParams): Promise<{
        data: (import("mongoose").Document<unknown, {}, Invoice> & Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getStudentBalances({ page, limit }: PaginationParams): Promise<{
        data: (import("mongoose").Document<unknown, {}, User> & User & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getShopSalesReport(): Promise<{
        totalProfit: number;
        totalRevenue: number;
        totalProductsSold: number;
        productSales: {
            name: string;
            quantity: number;
            revenue: number;
            profit: number;
        }[];
    }>;
    delete(id: string): Promise<any>;
}
