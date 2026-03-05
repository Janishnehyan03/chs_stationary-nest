import { PurchaseService } from './purchase.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
export declare class PurchaseController {
    private readonly purchaseService;
    private readonly cloudinaryService;
    constructor(purchaseService: PurchaseService, cloudinaryService: CloudinaryService);
    createPurchase(purchaseData: any): Promise<import("mongoose").Document<unknown, {}, import("./purchase.schema").Purchase, {}, {}> & import("./purchase.schema").Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getAllPurchases(): Promise<(import("mongoose").Document<unknown, {}, import("./purchase.schema").Purchase, {}, {}> & import("./purchase.schema").Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    uploadBill(purchaseId: string, file: Express.Multer.File): Promise<(import("mongoose").Document<unknown, {}, import("./purchase.schema").Purchase, {}, {}> & import("./purchase.schema").Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    updatePurchase(id: string, purchaseData: any): Promise<(import("mongoose").Document<unknown, {}, import("./purchase.schema").Purchase, {}, {}> & import("./purchase.schema").Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
    deletePurchase(id: string): Promise<(import("mongoose").Document<unknown, {}, import("./purchase.schema").Purchase, {}, {}> & import("./purchase.schema").Purchase & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }) | null>;
}
