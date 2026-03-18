import { Injectable, NotFoundException } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';

interface PhotoFilter {
  albumId?: number;
  personId?: number;
  keyword?: string;
}

@Injectable()
export class PhotosService {
  constructor(private readonly db: MockDatabaseService) {}

  findAll(filter: PhotoFilter) {
    return this.db.photos
      .filter((photo) => {
        if (filter.albumId && photo.albumId !== filter.albumId) {
          return false;
        }
        if (filter.personId && !photo.recognizedPeople.includes(filter.personId)) {
          return false;
        }
        if (filter.keyword) {
          const keyword = filter.keyword.toLowerCase();
          const haystacks = [
            photo.fileName,
            photo.description,
            ...photo.tags,
            ...(this.db.enrichPhoto(photo).recognizedPeopleNames as string[]),
          ]
            .join(' ')
            .toLowerCase();
          return haystacks.includes(keyword);
        }
        return true;
      })
      .map((photo) => this.db.enrichPhoto(photo));
  }

  findOne(id: number) {
    const photo = this.db.photos.find((item) => item.id === id);
    if (!photo) {
      throw new NotFoundException('照片不存在');
    }

    return this.db.enrichPhoto(photo);
  }

  createFromUploads(files: Array<Record<string, unknown>>, albumId = 1, description = '') {
    return files.map((file) =>
      this.db.createPhoto({
        albumId,
        fileName: String(file.originalname ?? file.filename ?? 'upload.jpg'),
        fileUrl: `http://localhost:${process.env.PORT ?? 3000}/uploads/${String(file.filename)}`,
        thumbnailUrl: `http://localhost:${process.env.PORT ?? 3000}/uploads/${String(file.filename)}`,
        fileSize: Number(file.size ?? 0),
        width: 1600,
        height: 1200,
        shotTime: new Date().toISOString(),
        uploadedBy: 1,
        tags: ['新上传', '待识别'],
        recognizedPeople: [],
        faces: [{ x: 22, y: 24, width: 18, height: 28, matchedPersonId: null, similarityScore: 0.62, confirmStatus: 'PENDING' }],
        description: description || '新上传照片，等待 AI 识别和人工校正',
      }),
    );
  }

  remove(id: number) {
    this.db.photos = this.db.photos.filter((item) => item.id !== id);
    return { success: true };
  }

  batchDelete(ids: number[]) {
    this.db.photos = this.db.photos.filter((item) => !ids.includes(item.id));
    return { success: true, deletedCount: ids.length };
  }

  batchDownload(ids: number[], userId: number) {
    ids.forEach((photoId) => {
      this.db.createDownloadLog({
        userId,
        photoId,
        albumId: null,
        downloadType: ids.length > 1 ? 'BATCH' : 'SINGLE',
      });
    });

    return {
      success: true,
      archiveUrl: 'https://photo.demo/downloads/latest-batch.zip',
      count: ids.length,
    };
  }
}
