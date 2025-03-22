import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Purchase } from './purchase.schema';

@Injectable()
export class PurchaseService {
    constructor(@InjectModel(Purchase.name) private purchaseModel: Model<Purchase>) { }

    async createPurchase(data: Partial<Purchase>) {
        return this.purchaseModel.create(data);
    }
    async findAll() {
        return this.purchaseModel.find().populate('shop');
    }


    async findById(id: string) {
        return this.purchaseModel.findById(id).populate('shop');
    }
    async updatePurchase(id: string, data: Partial<Purchase>) {
        return this.purchaseModel.findByIdAndUpdate(id, data,
            { new: true }).populate('shop');
    }
    async deletePurchase(id: string) {
        return this.purchaseModel.findByIdAndDelete(id);
    }
}
