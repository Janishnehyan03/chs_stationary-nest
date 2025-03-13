import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Types } from 'mongoose';

export type ClassDocument = Class & Document;

@Schema()
export class Class {
  @Prop({ required: true, type: Number })
  name: number;

  @Prop({ uppercase: true, type: String })
  section: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  teacher: Types.ObjectId;
}

export const ClassSchema = SchemaFactory.createForClass(Class);
