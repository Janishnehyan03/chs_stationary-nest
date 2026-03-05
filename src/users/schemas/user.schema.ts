import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: false })
  password?: string;

  @Prop({
    required: true,
    enum: ['super-admin', 'admin', 'teacher', 'student'],
  })
  role: string;
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Permission' }], default: [] })
  permissions: Types.ObjectId[]; // Reference to Permission documents

  // Fields specific to students
  @Prop({
    unique: true,
    sparse: true, // Allows null/undefined for non-student roles
  })
  admissionNumber?: string;

  @Prop({
    sparse: true, // Allows null/undefined for non-student roles
  })
  rollNumber?: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Class',
  })
  class?: Types.ObjectId;

  @Prop({ type: Number, default: 0 })
  balance?: number;

  @Prop({
    required: function () {
      return this.role === 'teacher'; // Required only for teachers
    },
  })
  phone?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
