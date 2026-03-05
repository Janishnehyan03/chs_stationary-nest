import { Document } from 'mongoose';
import { Types } from 'mongoose';
export type ClassDocument = Class & Document;
export declare class Class {
    name: number;
    section: string;
    teacher: Types.ObjectId;
}
export declare const ClassSchema: import("mongoose").Schema<Class, import("mongoose").Model<Class, any, any, any, Document<unknown, any, Class, any, {}> & Class & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Class, Document<unknown, {}, import("mongoose").FlatRecord<Class>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Class> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
