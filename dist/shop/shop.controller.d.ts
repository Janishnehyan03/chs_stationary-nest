import { ShopService } from './shop.service';
export declare class ShopController {
    private readonly shopService;
    constructor(shopService: ShopService);
    createShop(shopData: any): Promise<import("mongoose").Document<unknown, {}, import("./shop.schema").Shop, {}, {}> & import("./shop.schema").Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getAllShops(): Promise<(import("mongoose").Document<unknown, {}, import("./shop.schema").Shop, {}, {}> & import("./shop.schema").Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    getShopById(id: string): Promise<(import("mongoose").Document<unknown, {}, import("./shop.schema").Shop, {}, {}> & import("./shop.schema").Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    updateShop(id: string, shopData: any): Promise<(import("mongoose").Document<unknown, {}, import("./shop.schema").Shop, {}, {}> & import("./shop.schema").Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    deleteShop(id: string): Promise<(import("mongoose").Document<unknown, {}, import("./shop.schema").Shop, {}, {}> & import("./shop.schema").Shop & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
}
