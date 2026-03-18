import { Injectable, NotFoundException } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';
import { SearchService } from '../search/search.service';
import { LocalFaceRecognitionService } from './local-face-recognition.service';

@Injectable()
export class AiService {
  constructor(
    private readonly db: MockDatabaseService,
    private readonly searchService: SearchService,
    private readonly localFaceRecognitionService: LocalFaceRecognitionService,
  ) {}

  faceDetect(photoId: number) {
    const photo = this.db.photos.find((item) => item.id === photoId);
    if (!photo) {
      throw new NotFoundException('照片不存在');
    }

    return {
      photoId,
      faces: photo.faces,
    };
  }

  faceMatch(photoId: number) {
    const photo = this.db.photos.find((item) => item.id === photoId);
    if (!photo) {
      throw new NotFoundException('照片不存在');
    }

    return {
      photoId,
      matches: photo.faces.map((face) => ({
        ...face,
        personName:
          this.db.persons.find((person) => person.id === face.matchedPersonId)?.name ?? '待确认',
      })),
    };
  }

  tagPhoto(photoId: number) {
    const photo = this.db.photos.find((item) => item.id === photoId);
    if (!photo) {
      throw new NotFoundException('照片不存在');
    }

    return {
      photoId,
      recognizedPeople: photo.recognizedPeople
        .map((id) => this.db.persons.find((person) => person.id === id)?.name)
        .filter(Boolean),
      tags: photo.tags,
      pendingFaces: photo.faces.filter((item) => item.confirmStatus === 'PENDING').length,
    };
  }

  parseQuery(query: string) {
    return this.searchService.parseNaturalLanguage(query);
  }

  recognizeAlbum(albumId: number) {
    return this.localFaceRecognitionService.recognizeAlbum(albumId);
  }
}
