import { InvoiceService } from './invoice.service';
export declare class InvoiceController {
    private readonly invoiceService;
    constructor(invoiceService: InvoiceService);
    create(invoiceDto: any): Promise<import("./schemas/invoice.schema").Invoice>;
    findAll(): Promise<import("./schemas/invoice.schema").Invoice[]>;
    findOne(id: string): Promise<import("./schemas/invoice.schema").Invoice>;
    update(id: string, invoiceDto: any): Promise<import("./schemas/invoice.schema").Invoice>;
    delete(id: string): Promise<any>;
    getInvoicesByUserId(userId: string): Promise<{
        invoices: import("./schemas/invoice.schema").Invoice[];
        totalPaidAmount: number;
        totalDueAmount: number;
    }>;
    payInvoice(id: string, amount: number, useBalance: boolean): Promise<import("./schemas/invoice.schema").Invoice>;
    getOverview(filter?: 'day' | 'week' | 'month', startDate?: string, endDate?: string): Promise<any>;
    downloadInvoice(classId: string): Promise<{
        invoices: any[];
        totalDueAmount: number;
    }>;
}
