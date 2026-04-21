import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Class, ClassDocument } from '../classes/schemas/class.schema';
import { Invoice } from '../invoices/schemas/invoice.schema';
import { Purchase } from '../purchase/purchase.schema';
import { Shop } from '../shop/shop.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
    @InjectModel(Purchase.name) private purchaseModel: Model<Purchase>,
    @InjectModel(Shop.name) private shopModel: Model<Shop>,
  ) {}

  async getDashboardStats() {
    const totalProducts = await this.productModel.countDocuments();
    const totalTeachers = await this.userModel.countDocuments({ role: 'teacher' });
    const totalStudents = await this.userModel.countDocuments({ role: 'student' });
    const totalClasses = await this.classModel.countDocuments();
    const outOfStockItems = await this.productModel.countDocuments({
      stock: 0,
    });
    const totalPurchases = await this.invoiceModel.countDocuments();

    return {
      totalTeachers,
      totalStudents,
      totalClasses,
      totalProducts,
      outOfStockItems,
      totalPurchases,
    };
  }

  async deleteAllStudents() {
    const [studentsResult, invoicesResult] = await Promise.all([
      this.userModel.deleteMany({ role: 'student' }),
      this.invoiceModel.deleteMany({}),
    ]);

    return {
      message: 'All student records and related invoices deleted successfully',
      deletedStudents: studentsResult.deletedCount ?? 0,
      deletedInvoices: invoicesResult.deletedCount ?? 0,
    };
  }

  async deleteAllAcademicData() {
    const [
      usersResult,
      classesResult,
      invoicesResult,
      productsResult,
      purchasesResult,
      shopsResult,
    ] = await Promise.all([
      this.userModel.deleteMany({ role: { $in: ['student', 'teacher'] } }),
      this.classModel.deleteMany({}),
      this.invoiceModel.deleteMany({}),
      this.productModel.deleteMany({}),
      this.purchaseModel.deleteMany({}),
      this.shopModel.deleteMany({}),
    ]);

    return {
      message: 'Academic year data deleted successfully',
      deletedUsers: usersResult.deletedCount ?? 0,
      deletedClasses: classesResult.deletedCount ?? 0,
      deletedInvoices: invoicesResult.deletedCount ?? 0,
      deletedProducts: productsResult.deletedCount ?? 0,
      deletedPurchases: purchasesResult.deletedCount ?? 0,
      deletedShops: shopsResult.deletedCount ?? 0,
    };
  }
}
