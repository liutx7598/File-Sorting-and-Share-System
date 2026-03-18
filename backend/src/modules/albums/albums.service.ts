import { Injectable, NotFoundException } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';

@Injectable()
export class AlbumsService {
  constructor(private readonly db: MockDatabaseService) {}

  findAll() {
    return this.db.albums.map((album) => this.db.enrichAlbum(album));
  }

  findOne(id: number) {
    const album = this.db.albums.find((item) => item.id === id);
    if (!album) {
      throw new NotFoundException('相册不存在');
    }

    return {
      ...this.db.enrichAlbum(album),
      photos: this.db.photos
        .filter((photo) => photo.albumId === id)
        .map((photo) => this.db.enrichPhoto(photo)),
    };
  }

  create(dto: CreateAlbumDto) {
    return this.db.createAlbum({
      name: dto.name,
      eventType: dto.eventType,
      eventDate: dto.eventDate,
      location: dto.location,
      departmentId: dto.departmentId,
      description: dto.description ?? '',
      visibility: dto.visibility ?? 'INTERNAL',
      createdBy: dto.createdBy ?? 1,
      coverPhotoId: null,
    });
  }

  update(id: number, dto: UpdateAlbumDto) {
    const album = this.db.albums.find((item) => item.id === id);
    if (!album) {
      throw new NotFoundException('相册不存在');
    }

    Object.assign(album, dto, { updatedAt: new Date().toISOString() });
    return this.db.enrichAlbum(album);
  }

  remove(id: number) {
    this.db.albums = this.db.albums.filter((item) => item.id !== id);
    this.db.photos = this.db.photos.filter((item) => item.albumId !== id);
    return { success: true };
  }
}
