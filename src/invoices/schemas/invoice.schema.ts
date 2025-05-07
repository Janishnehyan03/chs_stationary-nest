import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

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

  @Prop({ type: Number, default: 0 })
  amountPaid: number;

  @Prop({
    type: String,
    default: 'unpaid',
    enum: ['paid', 'unpaid', 'partially_paid'],
  })
  status: 'paid' | 'unpaid' | 'partially_paid';

  @Prop({
    type: [
      {
        _id: {
          type: MongooseSchema.Types.ObjectId,
          default: () => new Types.ObjectId(),
        },
        amount: { type: Number, required: true },
        method: {
          type: String,
          enum: ['cash', 'online', 'balance', 'other'],
          required: true,
        },
        date: { type: Date, default: Date.now },
        corrected: { type: Boolean, default: false },
        correctionRef: {
          type: MongooseSchema.Types.ObjectId,
          ref: 'Invoice.paymentHistory',
        },
      },
    ],
    default: [],
  })
  paymentHistory: {
    amount: number;
    method: 'cash' | 'online' | 'balance' | 'other';
    date: Date;
    corrected: boolean;
    correctionRef?: MongooseSchema.Types.ObjectId;
  }[];

  createdAt: Date;
  updatedAt: Date;
}

export const InvoiceSchema = SchemaFactory.createForClass(Invoice);
