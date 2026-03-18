import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { CreateShareDto } from './dto/create-share.dto';
import { SharesService } from './shares.service';

@ApiTags('shares')
@ApiBearerAuth()
@Controller('shares')
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  @Get()
  @ApiOperation({ summary: '获取共享记录' })
  findAll() {
    return this.sharesService.findAll();
  }

  @Post()
  @ApiOperation({ summary: '创建共享链接' })
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateShareDto) {
    return this.sharesService.create(user.sub, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除共享记录' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sharesService.remove(id);
  }
}
