import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateAlbumDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsString()
  eventType!: string;

  @ApiProperty()
  @IsString()
  eventDate!: string;

  @ApiProperty()
  @IsString()
  location!: string;

  @ApiProperty()
  @IsInt()
  departmentId!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, example: 'INTERNAL' })
  @IsOptional()
  @IsString()
  visibility?: 'PUBLIC' | 'INTERNAL' | 'DEPARTMENT';

  @ApiProperty({ required: false, example: 1 })
  @IsOptional()
  @IsInt()
  createdBy?: number;
}
