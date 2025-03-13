import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({
    required: function () {
      return this.role === 'admin'; // Required only for students
    },
  })
  password: string;

  @Prop({
    required: true,
    enum: ['super-admin', 'admin', 'teacher', 'student'],
  })
  role: string;

  // Fields specific to students
  @Prop({
    unique: true,
    sparse: true, // Allows null/undefined for non-student roles
    required: function () {
      return this.role === 'student'; // Required only for students
    },
  })
  admissionNumber?: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Class',
    required: function () {
      return this.role === 'student'; // Required only for students
    },
  })
  class?: Types.ObjectId;

  @Prop({ type: Number, default: 0 })
  balance?: number;

  @Prop({
    unique: true,
    required: function () {
      return this.role === 'admin'; // Required only for admin
    },
  })
  email?: string;

  @Prop({
    required: function () {
      return this.role === 'teacher'; // Required only for teachers
    },
  })
  phone?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
