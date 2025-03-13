import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type StatsDocument = Stats & Document;

@Schema()
export class Stats {
  @Prop({ required: true })
  teachers: number;

  @Prop({ required: true })
  students: number;

  @Prop({ required: true })
  classes: number;

  @Prop({ required: true })
  products: number;

  @Prop({ required: true })
  outOfStock: number;

  @Prop({ required: true })
  totalPurchases: number;
}

export const StatsSchema = SchemaFactory.createForClass(Stats);
