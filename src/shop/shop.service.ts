import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Shop } from './shop.schema';

@Injectable()
export class ShopService {
    constructor(@InjectModel(Shop.name) private shopModel: Model<Shop>) { }

    async createShop(data: Partial<Shop>) {
        return this.shopModel.create(data);
    }

    async findAll() {
        return this.shopModel.find();
    }

    async findById(id: string) {
        return this.shopModel.findById(id);
    }
    async updateShop(id: string, data: Partial<Shop>) {
        return this.shopModel.findByIdAndUpdate
            (id, data, { new: true });
    }
    async deleteShop(id: string) {
        return this.shopModel.findByIdAndDelete(id);
    }
}
