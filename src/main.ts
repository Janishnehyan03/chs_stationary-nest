import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import * as morgan from 'morgan';
import * as cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Use middleware
  app.use(morgan('dev'));
  app.use(
    cors({
      origin: [
        'http://localhost:5173',
        'https://chs-stationery-client.vercel.app',
        'https://chsstationery.shop'
      ],
      credentials: true,
    }),
  );

  const PORT = process.env.PORT || 5001;
  await app.listen(PORT);
  Logger.log(`Server running on port ${PORT}`, 'Bootstrap');
}
bootstrap();
