import mongoose from 'mongoose';
export declare class InvoiceItemDto {
    product: mongoose.Types.ObjectId;
    quantity: number;
    price: number;
    startDate: Date;
    endDate: Date;
}
export declare class CreateInvoiceDto {
    user: mongoose.Types.ObjectId;
    items: InvoiceItemDto[];
    totalAmount: number;
}
