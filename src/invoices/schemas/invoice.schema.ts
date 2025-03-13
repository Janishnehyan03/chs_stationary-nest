// invoice.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Invoice extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: MongooseSchema.Types.ObjectId;

  @Prop({
    required: true,
    type: [
      {
        product: { type: MongooseSchema.Types.ObjectId, ref: 'Product' },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],
  })
  items: {
    product: MongooseSchema.Types.ObjectId;
    quantity: number;
    price: number;
  }[];

  @Prop({ required: true, type: Number, default: 0 })
  totalAmount: number;

  // amount paid
  @Prop({ type: Number , default: 0 })
  amountPaid: number;

  @Prop({ type: String, default: 'unpaid' })
  status: 'paid' | 'unpaid';

  createdAt: Date;
  updatedAt: Date;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);
