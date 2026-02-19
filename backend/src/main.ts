import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Enable CORS
  app.enableCors();
  // Global prefix
  app.setGlobalPrefix('api');
  
  //พอร์ต 3000 เปลี่ยนเป็น 8000 เพื่อไม่ให้ตรงกับพอร์ตของ Next.js ที่ใช้ใน frontend
  await app.listen(8000);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
