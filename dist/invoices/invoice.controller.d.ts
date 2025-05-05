import { InvoiceService } from './invoice.service';
export declare class InvoiceController {
    private readonly invoiceService;
    constructor(invoiceService: InvoiceService);
    create(invoiceDto: any): Promise<import("./schemas/invoice.schema").Invoice>;
    findAll(): Promise<import("./schemas/invoice.schema").Invoice[]>;
    findOne(id: string): Promise<import("./schemas/invoice.schema").Invoice>;
    getAllPurchases(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/invoice.schema").Invoice> & import("./schemas/invoice.schema").Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getAllPaidInvoices(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/invoice.schema").Invoice> & import("./schemas/invoice.schema").Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getAllDueInvoices(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("./schemas/invoice.schema").Invoice> & import("./schemas/invoice.schema").Invoice & Required<{
            _id: unknown;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getStudentBalances(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("../users/schemas/user.schema").User> & import("../users/schemas/user.schema").User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    update(id: string, invoiceDto: any): Promise<import("./schemas/invoice.schema").Invoice>;
    delete(id: string): Promise<any>;
    getInvoicesByUserId(userId: string): Promise<{
        invoices: import("./schemas/invoice.schema").Invoice[];
        totalPaidAmount: number;
        totalDueAmount: number;
    }>;
    payInvoice(id: string, amount: number, useBalance: boolean): Promise<import("./schemas/invoice.schema").Invoice>;
    getOverview(filter?: 'day' | 'week' | 'month', startDate?: string, endDate?: string): Promise<{
        totalAmount: number;
        totalDue: number;
        totalStudentBalance: number;
        totalPaid: number;
        totalProfit: number;
    }>;
    downloadInvoice(classId: string): Promise<{
        invoices: any[];
        totalDueAmount: number;
    }>;
    calculateProfit(): Promise<{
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
}
