import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AiModule } from './modules/ai/ai.module';
import { AlbumsModule } from './modules/albums/albums.module';
import { AuthModule } from './modules/auth/auth.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { LogsModule } from './modules/logs/logs.module';
import { PersonsModule } from './modules/persons/persons.module';
import { PhotosModule } from './modules/photos/photos.module';
import { SearchModule } from './modules/search/search.module';
import { SharesModule } from './modules/shares/shares.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './database/database.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    DatabaseModule,
    PrismaModule,
    AuthModule,
    DashboardModule,
    UsersModule,
    AlbumsModule,
    PhotosModule,
    PersonsModule,
    SearchModule,
    SharesModule,
    LogsModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
