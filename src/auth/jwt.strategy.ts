import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { User } from '../user/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any): Promise<User> {
    console.log('JWT Payload (validate):', payload);

    const role =
      payload.roles && payload.roles.length > 0 ? payload.roles[0] : null;

    return {
      id: payload.sub,
      email: payload.email,
      role: role,
      name: 'Mock Name',
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    } as User;
  }
}
