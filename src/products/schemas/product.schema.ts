import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })  // ✅ Automatically manages `createdAt` & `updatedAt`
export class Product {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, unique: true, trim: true })
  productCode: string;

  @Prop({ min: 0 })  // Ensures no negative wholesale price
  wholeSalePrice?: number;

  @Prop({ trim: true })
  description?: string;

  @Prop({ default: 0, min: 0 })  // Ensures stock isn't negative
  stock: number;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
