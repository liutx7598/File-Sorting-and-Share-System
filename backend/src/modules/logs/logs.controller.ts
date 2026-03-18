import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LogsService } from './logs.service';

@ApiTags('logs')
@ApiBearerAuth()
@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get('download')
  @ApiOperation({ summary: '下载日志' })
  downloadLogs() {
    return this.logsService.downloadLogs();
  }

  @Get('search')
  @ApiOperation({ summary: '检索日志' })
  searchLogs() {
    return this.logsService.searchLogs();
  }
}
