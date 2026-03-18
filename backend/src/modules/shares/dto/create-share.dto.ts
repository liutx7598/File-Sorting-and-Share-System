import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateShareDto {
  @ApiProperty({ example: 'ALBUM' })
  @IsString()
  shareType!: 'PHOTO' | 'ALBUM' | 'SEARCH_RESULT';

  @ApiProperty()
  @IsInt()
  targetId!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expiredAt?: string;
}
