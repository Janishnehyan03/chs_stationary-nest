import { InvoiceService } from './invoice.service';
import { Invoice } from './schemas/invoice.schema';
export declare class InvoiceController {
    private readonly invoiceService;
    constructor(invoiceService: InvoiceService);
    create(invoiceDto: any): Promise<Invoice>;
    findAll(limit?: number): Promise<Invoice[]>;
    findOne(id: string): Promise<Invoice>;
    getAllPurchases(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, Invoice, {}, {}> & Invoice & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    searchInvoices(search: string): Promise<Invoice[]>;
    getAllPaidInvoices(page?: number, limit?: number, search?: string): Promise<{
        data: any[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        paymentMethodTotals: Record<string, number>;
        amountPaid: number;
    }>;
    getAllDueInvoices(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, Invoice, {}, {}> & Invoice & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    getStudentBalances(page?: number, limit?: number, search?: string): Promise<{
        data: (import("mongoose").Document<unknown, {}, import("../users/schemas/user.schema").User, {}, {}> & import("../users/schemas/user.schema").User & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        })[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    update(id: string, invoiceDto: any): Promise<Invoice>;
    delete(id: string): Promise<any>;
    getInvoicesByUserId(userId: string): Promise<{
        invoices: Invoice[];
        totalPaidAmount: number;
        totalDueAmount: number;
    }>;
    payInvoice(id: string, amount: number, method: 'cash' | 'online' | 'balance' | 'other', useBalance?: boolean): Promise<Invoice>;
    bulkPayInvoices(userId: string, amount: number, method: 'cash' | 'online' | 'balance' | 'other', useBalance?: boolean): Promise<{
        message: string;
        paidInvoicesCount: number;
        balanceAdded: number;
    }>;
    editPayment(invoiceId: string, paymentId: string, newAmount: number, newMethod: 'cash' | 'online' | 'balance' | 'other'): Promise<Invoice>;
    getOverview(filter?: 'day' | 'week' | 'month' | 'year', startDate?: string, endDate?: string): Promise<{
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
            revenue: number;
            profit: number;
            name: string;
            quantity: number;
        }[];
    }>;
}
