import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CurrentUser, type AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { UploadPhotosDto } from './dto/upload-photos.dto';
import { PhotosService } from './photos.service';

@ApiTags('photos')
@ApiBearerAuth()
@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Post('upload')
  @UseInterceptors(FilesInterceptor('files', 20, { dest: 'uploads' }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
        albumId: { type: 'string' },
        description: { type: 'string' },
      },
    },
  })
  @ApiOperation({ summary: '上传照片' })
  upload(@UploadedFiles() files: Array<Record<string, unknown>>, @Body() dto: UploadPhotosDto) {
    return this.photosService.createFromUploads(
      files,
      Number(dto.albumId ?? 1),
      dto.description ?? '',
    );
  }

  @Get()
  @ApiOperation({ summary: '获取照片列表' })
  findAll(
    @Query('albumId') albumId?: string,
    @Query('personId') personId?: string,
    @Query('keyword') keyword?: string,
  ) {
    return this.photosService.findAll({
      albumId: albumId ? Number(albumId) : undefined,
      personId: personId ? Number(personId) : undefined,
      keyword,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '获取照片详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.photosService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除照片' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.photosService.remove(id);
  }

  @Post('batch-delete')
  @ApiOperation({ summary: '批量删除照片' })
  batchDelete(@Body('ids') ids: number[]) {
    return this.photosService.batchDelete(ids);
  }

  @Post('batch-download')
  @ApiOperation({ summary: '批量下载照片' })
  batchDownload(@Body('ids') ids: number[], @CurrentUser() user: AuthenticatedUser) {
    return this.photosService.batchDownload(ids, user.sub);
  }
}
