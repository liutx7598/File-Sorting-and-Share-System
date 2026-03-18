import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeController, ApiOperation } from '@nestjs/swagger';
import { MockDatabaseService } from './database/mock-database.service';

@ApiExcludeController()
@Controller()
export class AppController {
  constructor(private readonly db: MockDatabaseService) {}

  @Get()
  @ApiOperation({ summary: '服务健康检查' })
  health() {
    return {
      name: 'AI 智能照片管理与共享检索平台 API',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('bootstrap')
  @ApiBearerAuth()
  bootstrap() {
    return {
      roles: this.db.roles,
      departments: this.db.departments,
      visibilities: [
        { label: '公开', value: 'PUBLIC' },
        { label: '内部可见', value: 'INTERNAL' },
        { label: '部门可见', value: 'DEPARTMENT' },
      ],
      demoAccounts: [
        { username: 'admin', password: 'Admin@123', role: '超级管理员' },
        { username: 'chenyan', password: 'Upload@123', role: '上传人员' },
        { username: 'liwei', password: 'Viewer@123', role: '浏览用户' },
      ],
    };
  }
}
