import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) { }

  // ✅ Get all products
  async findAll(search: string): Promise<Product[]> {
    const searchRegex = new RegExp(search, 'i');
    return this.productModel.find({
      $or: [
        { title: { $regex: searchRegex } },
        { productCode: { $regex: searchRegex } }
      ]
    }).lean();
  }

  // ✅ Get a single product by ID
  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).lean();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  // ✅ Create a new product
  async create(createProductDto: CreateProductDto): Promise<Product> {
    return this.productModel.create(createProductDto);
  }

  // ✅ Create multiple products in bulk
  async createBulkProducts(createProductDtos: CreateProductDto[]): Promise<Product[]> {
    const createdProducts = await this.productModel.insertMany(createProductDtos);
    return createdProducts.map(product => product.toObject() as Product);
  }
  
  // ✅ Update a product by ID
  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.productModel.findByIdAndUpdate(
      id,
      updateProductDto,
      { new: true, runValidators: true },
    );
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  // ✅ Delete a product by ID
  async delete(id: string): Promise<void> {
    const product = await this.productModel.findByIdAndDelete(id);
    if (!product) throw new NotFoundException('Product not found');
  }
}
