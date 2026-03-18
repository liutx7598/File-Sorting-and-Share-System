import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { PersonsService } from './persons.service';

@ApiTags('persons')
@ApiBearerAuth()
@Controller('persons')
export class PersonsController {
  constructor(private readonly personsService: PersonsService) {}

  @Get()
  @ApiOperation({ summary: '获取人员底库列表' })
  findAll() {
    return this.personsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取人员详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.personsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建人员底库记录' })
  create(@Body() dto: CreatePersonDto) {
    return this.personsService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新人员底库记录' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePersonDto) {
    return this.personsService.update(id, dto);
  }

  @Post(':id/face-samples')
  @ApiOperation({ summary: '添加底库人脸样本' })
  addFaceSample(@Param('id', ParseIntPipe) id: number, @Body('photoUrl') photoUrl: string) {
    return this.personsService.addFaceSample(id, photoUrl);
  }

  @Post(':id/rebuild-features')
  @ApiOperation({ summary: '重建特征向量' })
  rebuildFeatures(@Param('id', ParseIntPipe) id: number) {
    return this.personsService.rebuildFeatures(id);
  }
}
