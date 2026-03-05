import { Document } from 'mongoose';
export type StatsDocument = Stats & Document;
export declare class Stats {
    teachers: number;
    students: number;
    classes: number;
    products: number;
    outOfStock: number;
    totalPurchases: number;
}
export declare const StatsSchema: import("mongoose").Schema<Stats, import("mongoose").Model<Stats, any, any, any, Document<unknown, any, Stats, any, {}> & Stats & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Stats, Document<unknown, {}, import("mongoose").FlatRecord<Stats>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Stats> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
