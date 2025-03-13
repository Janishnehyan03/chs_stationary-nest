import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsArray,
  ValidateNested,
  IsMongoId,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import mongoose from 'mongoose';

export class InvoiceItemDto {
  @IsString()
  @IsNotEmpty()
  product: mongoose.Types.ObjectId;

  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @IsNumber()
  @IsNotEmpty()
  price: number;
  @IsDate()
  @IsNotEmpty()
  startDate: Date;

  @IsDate()
  @IsNotEmpty()
  endDate: Date;
}

export class CreateInvoiceDto {
  @IsMongoId()
  @IsNotEmpty()
  user: mongoose.Types.ObjectId;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  items: InvoiceItemDto[];

  @IsNumber()
  @IsNotEmpty()
  totalAmount: number;

}
