import { Model } from 'mongoose';
import { ProductDocument } from '../products/schemas/product.schema';
import { ClassDocument } from '../classes/schemas/class.schema';
import { Invoice } from 'src/invoices/schemas/invoice.schema';
import { UserDocument } from 'src/users/schemas/user.schema';
export declare class StatsService {
    private productModel;
    private userModel;
    private classModel;
    private invoiceModel;
    constructor(productModel: Model<ProductDocument>, userModel: Model<UserDocument>, classModel: Model<ClassDocument>, invoiceModel: Model<Invoice>);
    getDashboardStats(): Promise<{
        totalTeachers: number;
        totalStudents: number;
        totalClasses: number;
        totalProducts: number;
        outOfStockItems: number;
        totalPurchases: number;
    }>;
}
