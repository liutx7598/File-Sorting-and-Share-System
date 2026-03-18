import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MockDatabaseService } from '../../database/mock-database.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly db: MockDatabaseService,
  ) {}

  login(payload: LoginDto) {
    const user = this.db.users.find(
      (item) => item.username === payload.username && item.password === payload.password,
    );

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const role = this.db.roles.find((item) => item.id === user.roleId);
    const tokenPayload = {
      sub: user.id,
      username: user.username,
      realName: user.realName,
      roleCode: role?.roleCode ?? '',
    };

    return {
      accessToken: this.jwtService.sign(tokenPayload),
      user: this.db.sanitizeUser(user),
    };
  }

  me(userId: number) {
    const user = this.db.users.find((item) => item.id === userId);
    if (!user) {
      throw new UnauthorizedException('登录状态已失效');
    }

    return this.db.sanitizeUser(user);
  }
}
