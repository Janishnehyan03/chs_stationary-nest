import { Document } from 'mongoose';
export declare class Shop extends Document {
    name: string;
    contact: string;
    address: string;
}
export declare const ShopSchema: import("mongoose").Schema<Shop, import("mongoose").Model<Shop, any, any, any, Document<unknown, any, Shop, any, {}> & Shop & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Shop, Document<unknown, {}, import("mongoose").FlatRecord<Shop>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Shop> & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
