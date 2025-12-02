import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err, user, info) {
    if (err || !user) {
      console.log('Authentication failed');
      throw new UnauthorizedException('Authentication failed, token required');
    }

    if (!user.roles || user.roles.length === 0) {
      user.roles = user.role ? [user.role] : [];
    }

    console.log('Authentication successful');
    console.log('JWT Token:', user);

    return user;
  }
}
