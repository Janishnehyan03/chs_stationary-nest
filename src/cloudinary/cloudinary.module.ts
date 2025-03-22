import { Module } from '@nestjs/common';
import { CloudinaryService } from './cloudinary.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule], // Import ConfigModule
  providers: [CloudinaryService],
  exports: [CloudinaryService], // Export to use in other modules
})
export class CloudinaryModule {}
