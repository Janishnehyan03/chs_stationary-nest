import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Shop extends Document {
    @Prop({ required: true, unique: true })
    name: string;

    @Prop()
    contact: string;

    @Prop()
    address: string;
}

export const ShopSchema = SchemaFactory.createForClass(Shop);