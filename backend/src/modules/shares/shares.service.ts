import { Injectable } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';
import { CreateShareDto } from './dto/create-share.dto';

@Injectable()
export class SharesService {
  constructor(private readonly db: MockDatabaseService) {}

  findAll() {
    return this.db.shares.map((share) => ({
      ...share,
      createdByName: this.db.users.find((item) => item.id === share.createdBy)?.realName ?? '',
    }));
  }

  create(createdBy: number, dto: CreateShareDto) {
    return this.db.createShare({
      createdBy,
      shareType: dto.shareType,
      targetId: dto.targetId,
      shareLink: `https://photo.demo/share/${dto.shareType.toLowerCase()}-${Date.now()}`,
      expiredAt: dto.expiredAt ?? null,
    });
  }

  remove(id: number) {
    this.db.shares = this.db.shares.filter((item) => item.id !== id);
    return { success: true };
  }
}
