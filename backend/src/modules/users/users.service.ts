import { Injectable, NotFoundException } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly db: MockDatabaseService) {}

  findAll() {
    return this.db.users.map((user) => this.db.sanitizeUser(user));
  }

  create(dto: CreateUserDto) {
    return this.db.createUser({
      username: dto.username,
      password: dto.password,
      realName: dto.realName,
      departmentId: dto.departmentId,
      roleId: dto.roleId,
      avatarUrl: dto.avatarUrl ?? 'https://placehold.co/160x160/3A86FF/FFFFFF?text=U',
      status: 'ACTIVE',
    });
  }

  update(id: number, dto: UpdateUserDto) {
    const user = this.db.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    Object.assign(user, dto, { updatedAt: new Date().toISOString() });
    return this.db.sanitizeUser(user);
  }

  remove(id: number) {
    this.db.users = this.db.users.filter((item) => item.id !== id);
    return { success: true };
  }

  getOptions() {
    return {
      roles: this.db.roles,
      departments: this.db.departments,
    };
  }
}
