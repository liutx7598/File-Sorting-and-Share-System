import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('face-detect')
  @ApiOperation({ summary: '人脸检测接口' })
  faceDetect(@Body('photoId') photoId: number) {
    return this.aiService.faceDetect(photoId);
  }

  @Post('face-match')
  @ApiOperation({ summary: '人脸匹配结果' })
  faceMatch(@Body('photoId') photoId: number) {
    return this.aiService.faceMatch(photoId);
  }

  @Post('tag-photo')
  @ApiOperation({ summary: '查看照片标签化结果' })
  tagPhoto(@Body('photoId') photoId: number) {
    return this.aiService.tagPhoto(photoId);
  }

  @Post('parse-query')
  @ApiOperation({ summary: 'LLM 意图识别 mock 接口' })
  parseQuery(@Body('query') query: string) {
    return this.aiService.parseQuery(query);
  }

  @Post('recognize-album')
  @ApiOperation({ summary: '对相册执行本地人脸识别' })
  recognizeAlbum(@Body('albumId') albumId: number) {
    return this.aiService.recognizeAlbum(albumId);
  }
}
