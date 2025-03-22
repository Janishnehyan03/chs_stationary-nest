import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Purchase extends Document {
    @Prop({ type: Types.ObjectId, ref: 'Shop', required: true })
    shop: Types.ObjectId;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    purchasedBy: string;

    @Prop({ required: true, enum: ['Cash', 'Online'] })
    paymentMethod: string; // Cash, UPI, Bank Transfer

    @Prop({ type: Date, required: true })
    purchaseDate: Date;

    @Prop()
    billUrl: string; // For storing uploaded bill file
}

export const PurchaseSchema = SchemaFactory.createForClass(Purchase);
