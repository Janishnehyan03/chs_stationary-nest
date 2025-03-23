import { Controller, Post, Put, Body, Param, UploadedFile, UseInterceptors, Get, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PurchaseService } from './purchase.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('purchases')
export class PurchaseController {
    constructor(
        private readonly purchaseService: PurchaseService,
        private readonly cloudinaryService: CloudinaryService,
    ) { }

    // Create purchase without bill
    @Post()
    async createPurchase(@Body() purchaseData: any) {
        return this.purchaseService.createPurchase(purchaseData);
    }

    @Get()
    async getAllPurchases() {
        return this.purchaseService.findAll();
    }
    // Upload bill & update purchase record
    @Put(':id/upload-bill')
    @UseInterceptors(FileInterceptor('bill'))
    async uploadBill(
        @Param('id') purchaseId: string,
        @UploadedFile() file: Express.Multer.File
    ) {
        if (!file) {
            throw new Error('No file uploaded');
        }

        // Upload file to Cloudinary
        const uploadResult = await this.cloudinaryService.uploadFile(file) as { secure_url: string };

        // Update purchase with Cloudinary URL 
        return this.purchaseService.updatePurchase(purchaseId, { billUrl: uploadResult.secure_url });
    }

    @Put(':id')
    async updatePurchase(@Param('id') id: string, @Body() purchaseData: any) {
        return this.purchaseService.updatePurchase(id, purchaseData);
    }
    @Delete(':id')
    async deletePurchase(@Param('id') id: string) {
        return this.purchaseService.deletePurchase(id);
    }
}
