import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';
import { Request } from 'express';
import { TokenPayload } from '../interfaces/token-payload.interfaces';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return (
            (req?.cookies?.Authentication as string | null) ||
            (req?.['authentication'] as string | null) ||
            (req?.['Authentication'] as string | null) || // ใช้ ['name'] แทน .name เพื่อเลี่ยง TS Property Error
            (req?.headers?.['authentication'] as string | null) || // ปกติ Header จะเป็นตัวพิมพ์เล็กหมด
            (req?.headers?.['Authentication'] as string | null) || // บางกรณีอาจมีตัวพิมพ์ใหญ่
            null
          );
        },
      ]),
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate({ userId }: TokenPayload) {
    return this.usersService.getUser({ _id: userId });
  }
}
