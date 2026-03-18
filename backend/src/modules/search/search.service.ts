import { Injectable } from '@nestjs/common';
import { MockDatabaseService, type PhotoRecord } from '../../database/mock-database.service';

export interface ParsedQuery extends Record<string, unknown> {
  personNames: string[];
  personIds: number[];
  departmentName: string | null;
  eventType: string | null;
  dateRange: { start: string; end: string } | null;
  photoType: 'GROUP' | 'SINGLE' | 'ALL';
  intent: 'SEARCH' | 'DOWNLOAD';
}

export interface StructuredSearchInput {
  personIds?: number[];
  departmentName?: string;
  eventType?: string;
  startDate?: string;
  endDate?: string;
  photoType?: 'GROUP' | 'SINGLE' | 'ALL';
}

@Injectable()
export class SearchService {
  constructor(private readonly db: MockDatabaseService) {}

  private resolveYearRange(year: number) {
    return {
      start: `${year}-01-01T00:00:00.000Z`,
      end: `${year}-12-31T23:59:59.999Z`,
    };
  }

  parseNaturalLanguage(rawQuery: string): ParsedQuery {
    const knownPersonMatches = this.db.persons.filter((person) => rawQuery.includes(person.name));
    const knownDepartment = this.db.departments.find((department) =>
      rawQuery.includes(department.departmentName),
    );
    const eventKeywords = ['培训', '团建', '会议', '年会', '党建', '调研', '接待'];
    const matchedEventType = eventKeywords.find((keyword) => rawQuery.includes(keyword)) ?? null;

    const currentYear = new Date().getFullYear();
    let dateRange: ParsedQuery['dateRange'] = null;
    if (rawQuery.includes('去年')) {
      dateRange = this.resolveYearRange(currentYear - 1);
    }

    const yearMatch = rawQuery.match(/(20\d{2})年/);
    if (yearMatch) {
      dateRange = this.resolveYearRange(Number(yearMatch[1]));
    }

    const photoType = rawQuery.includes('合照')
      ? 'GROUP'
      : rawQuery.includes('单人')
        ? 'SINGLE'
        : 'ALL';

    const intent = rawQuery.includes('下载') ? 'DOWNLOAD' : 'SEARCH';

    return {
      personNames: knownPersonMatches.map((person) => person.name),
      personIds: knownPersonMatches.map((person) => person.id),
      departmentName: knownDepartment?.departmentName ?? null,
      eventType: matchedEventType,
      dateRange,
      photoType,
      intent,
    };
  }

  private photoMatchesStructuredQuery(photo: PhotoRecord, query: StructuredSearchInput) {
    const album = this.db.albums.find((item) => item.id === photo.albumId);
    const albumDepartment = this.db.departments.find((item) => item.id === album?.departmentId);

    if (query.personIds?.length) {
      const allMatched = query.personIds.every((personId) => photo.recognizedPeople.includes(personId));
      if (!allMatched) {
        return false;
      }
    }

    if (query.departmentName && albumDepartment?.departmentName !== query.departmentName) {
      return false;
    }

    if (query.eventType && album?.eventType !== query.eventType) {
      return false;
    }

    if (query.startDate && query.endDate) {
      const shotTime = new Date(photo.shotTime).getTime();
      if (shotTime < new Date(query.startDate).getTime() || shotTime > new Date(query.endDate).getTime()) {
        return false;
      }
    }

    if (query.photoType === 'GROUP' && photo.recognizedPeople.length < 2) {
      return false;
    }

    if (query.photoType === 'SINGLE' && photo.recognizedPeople.length !== 1) {
      return false;
    }

    return true;
  }

  structuredSearch(input: StructuredSearchInput) {
    return this.db.photos
      .filter((photo) => this.photoMatchesStructuredQuery(photo, input))
      .map((photo) => this.db.enrichPhoto(photo));
  }

  naturalLanguageSearch(rawQuery: string, userId: number) {
    const parsedQuery = this.parseNaturalLanguage(rawQuery);
    const results = this.structuredSearch({
      personIds: parsedQuery.personIds,
      departmentName: parsedQuery.departmentName ?? undefined,
      eventType: parsedQuery.eventType ?? undefined,
      startDate: parsedQuery.dateRange?.start,
      endDate: parsedQuery.dateRange?.end,
      photoType: parsedQuery.photoType,
    });

    this.db.createSearchLog({
      userId,
      rawQuery,
      parsedQuery,
      resultCount: results.length,
    });

    return {
      rawQuery,
      parsedQuery,
      results,
      suggestions: [
        '找去年培训中有张三的合照',
        '查一下市场部团建活动的照片',
        '下载 2025 年会议中有王老师的图片',
      ],
    };
  }
}
