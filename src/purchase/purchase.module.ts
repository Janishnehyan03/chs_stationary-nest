import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { PurchaseController } from './purchase.controller';
import { Purchase, PurchaseSchema } from './purchase.schema';
import { PurchaseService } from './purchase.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Purchase.name, schema: PurchaseSchema }])],
  controllers: [PurchaseController,],
  providers: [PurchaseService, CloudinaryService],

})
export class PurchaseModule { }
