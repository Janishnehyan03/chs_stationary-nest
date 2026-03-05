import { Document, Schema as MongooseSchema, Types } from 'mongoose';
export declare class Invoice extends Document {
    user: MongooseSchema.Types.ObjectId;
    items: {
        product: MongooseSchema.Types.ObjectId;
        quantity: number;
        price: number;
    }[];
    totalAmount: number;
    amountPaid: number;
    status: 'paid' | 'unpaid' | 'partially_paid';
    paymentHistory: {
        amount: number;
        method: 'cash' | 'online' | 'balance' | 'other';
        date: Date;
        corrected: boolean;
        correctionRef?: MongooseSchema.Types.ObjectId;
    }[];
    createdAt: Date;
    updatedAt: Date;
}
export declare const InvoiceSchema: MongooseSchema<Invoice, import("mongoose").Model<Invoice, any, any, any, Document<unknown, any, Invoice, any, {}> & Invoice & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Invoice, Document<unknown, {}, import("mongoose").FlatRecord<Invoice>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Invoice> & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
