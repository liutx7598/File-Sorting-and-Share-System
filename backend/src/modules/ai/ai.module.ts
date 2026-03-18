import { Module } from '@nestjs/common';
import { SearchModule } from '../search/search.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { LocalFaceRecognitionService } from './local-face-recognition.service';

@Module({
  imports: [SearchModule],
  controllers: [AiController],
  providers: [AiService, LocalFaceRecognitionService],
})
export class AiModule {}
