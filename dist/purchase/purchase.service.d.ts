import { Model } from 'mongoose';
import { Purchase } from './purchase.schema';
export declare class PurchaseService {
    private purchaseModel;
    constructor(purchaseModel: Model<Purchase>);
    createPurchase(data: Partial<Purchase>): Promise<import("mongoose").Document<unknown, {}, Purchase, {}, {}> & Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, Purchase, {}, {}> & Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findById(id: string): Promise<(import("mongoose").Document<unknown, {}, Purchase, {}, {}> & Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    updatePurchase(id: string, data: Partial<Purchase>): Promise<(import("mongoose").Document<unknown, {}, Purchase, {}, {}> & Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    deletePurchase(id: string): Promise<(import("mongoose").Document<unknown, {}, Purchase, {}, {}> & Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
}
