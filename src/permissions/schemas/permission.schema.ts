// permission.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PermissionDocument = Permission & Document;

@Schema({ timestamps: true })
export class Permission {
  @Prop({ required: true, unique: true })
  @Prop({ required: true, unique: true })
  permissionTitle: string; // e.g., "create:invoice"

  @Prop({ required: true })
  description: string; // e.g., "Allows the user to create invoices"
  
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);
