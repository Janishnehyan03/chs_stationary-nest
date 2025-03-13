import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Class, ClassDocument } from '../classes/schemas/class.schema';
import { Invoice } from 'src/invoices/schemas/invoice.schema';
import { User, UserDocument } from 'src/users/schemas/user.schema';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Class.name) private classModel: Model<ClassDocument>,
    @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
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
}
