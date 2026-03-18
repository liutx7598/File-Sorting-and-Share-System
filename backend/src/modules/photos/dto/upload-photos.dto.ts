import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UploadPhotosDto {
  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  albumId?: string;

  @ApiPropertyOptional({ example: '会议素材导入' })
  @IsOptional()
  @IsString()
  description?: string;
}
