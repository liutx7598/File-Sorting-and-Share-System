import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { SearchService } from './search.service';

@ApiTags('search')
@ApiBearerAuth()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Post('photos')
  @ApiOperation({ summary: '结构化检索照片' })
  searchPhotos(
    @Body()
    body: {
      personIds?: number[];
      departmentName?: string;
      eventType?: string;
      startDate?: string;
      endDate?: string;
      photoType?: 'GROUP' | 'SINGLE' | 'ALL';
    },
  ) {
    return this.searchService.structuredSearch(body);
  }

  @Post('natural-language')
  @ApiOperation({ summary: '自然语言检索照片' })
  naturalLanguageSearch(
    @Body('query') query: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.searchService.naturalLanguageSearch(query, user.sub);
  }
}
