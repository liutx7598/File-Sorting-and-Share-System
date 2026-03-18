import { Injectable } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';

@Injectable()
export class DashboardService {
  constructor(private readonly db: MockDatabaseService) {}

  getSummary() {
    const today = '2026-03-17';
    const todayUploads = this.db.photos.filter((item) => item.createdAt.startsWith(today)).length;
    const recognizedCount = this.db.photos.reduce((sum, item) => sum + item.recognizedPeople.length, 0);

    const personFrequency = this.db.persons
      .map((person) => ({
        id: person.id,
        name: person.name,
        count: this.db.photos.filter((photo) => photo.recognizedPeople.includes(person.id)).length,
      }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 5);

    return {
      stats: [
        { label: '照片总数', value: this.db.photos.length, unit: '张', trend: '+12%' },
        { label: '相册总数', value: this.db.albums.length, unit: '个', trend: '+2' },
        { label: '人员底库', value: this.db.persons.length, unit: '人', trend: '+1' },
        { label: '今日上传', value: todayUploads, unit: '张', trend: '+5' },
        { label: '今日识别', value: recognizedCount, unit: '次', trend: '+18%' },
      ],
      popularPeople: personFrequency,
      uploadTrend: [
        { date: '03-11', count: 4 },
        { date: '03-12', count: 6 },
        { date: '03-13', count: 3 },
        { date: '03-14', count: 7 },
        { date: '03-15', count: 5 },
        { date: '03-16', count: 8 },
        { date: '03-17', count: 5 },
      ],
      recentPhotos: this.db.photos.slice(0, 6).map((photo) => this.db.enrichPhoto(photo)),
      recentShares: this.db.shares.slice(0, 5).map((share) => ({
        ...share,
        createdByName: this.db.users.find((item) => item.id === share.createdBy)?.realName ?? '',
      })),
    };
  }
}
