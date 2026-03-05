import { Model } from 'mongoose';
import { Shop } from './shop.schema';
export declare class ShopService {
    private shopModel;
    constructor(shopModel: Model<Shop>);
    createShop(data: Partial<Shop>): Promise<import("mongoose").Document<unknown, {}, Shop, {}, {}> & Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, Shop, {}, {}> & Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findById(id: string): Promise<(import("mongoose").Document<unknown, {}, Shop, {}, {}> & Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    updateShop(id: string, data: Partial<Shop>): Promise<(import("mongoose").Document<unknown, {}, Shop, {}, {}> & Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    deleteShop(id: string): Promise<(import("mongoose").Document<unknown, {}, Shop, {}, {}> & Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
}
