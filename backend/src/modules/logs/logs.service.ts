import { Injectable } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';

@Injectable()
export class LogsService {
  constructor(private readonly db: MockDatabaseService) {}

  downloadLogs() {
    return this.db.downloadLogs.map((log) => ({
      ...log,
      userName: this.db.users.find((item) => item.id === log.userId)?.realName ?? '',
      photoName: log.photoId ? this.db.photos.find((item) => item.id === log.photoId)?.fileName ?? '' : '',
      albumName: log.albumId ? this.db.albums.find((item) => item.id === log.albumId)?.name ?? '' : '',
    }));
  }

  searchLogs() {
    return this.db.searchLogs.map((log) => ({
      ...log,
      userName: this.db.users.find((item) => item.id === log.userId)?.realName ?? '',
    }));
  }
}
