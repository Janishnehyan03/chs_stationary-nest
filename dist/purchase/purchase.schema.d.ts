import { Document, Types } from 'mongoose';
export declare class Purchase extends Document {
    shop: Types.ObjectId;
    price: number;
    purchasedBy: string;
    paymentMethod: string;
    purchaseDate: Date;
    billUrl: string;
}
export declare const PurchaseSchema: import("mongoose").Schema<Purchase, import("mongoose").Model<Purchase, any, any, any, Document<unknown, any, Purchase, any, {}> & Purchase & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Purchase, Document<unknown, {}, import("mongoose").FlatRecord<Purchase>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Purchase> & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}>;
