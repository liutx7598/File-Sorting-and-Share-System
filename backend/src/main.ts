import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express from 'express';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { AppModule } from './app.module';
import { resolveLocalAssetDir } from './common/local-asset-paths';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);
  const uploadPath = join(process.cwd(), 'uploads');
  const employeeAssetPath = resolveLocalAssetDir('IT-department employee labeled');
  const eventAssetPath = resolveLocalAssetDir('PhotoOfITdepartment');

  mkdirSync(uploadPath, { recursive: true });

  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  app.use('/uploads', express.static(uploadPath));
  if (employeeAssetPath && existsSync(employeeAssetPath)) {
    app.use('/library/employees', express.static(employeeAssetPath));
  }
  if (eventAssetPath && existsSync(eventAssetPath)) {
    app.use('/library/events', express.static(eventAssetPath));
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('AI 智能照片管理与共享检索平台 API')
    .setDescription('企业内部照片管理、人物识别、自然语言检索与共享下载的 MVP 接口。')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
}
bootstrap();
