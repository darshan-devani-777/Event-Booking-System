import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/user.entity';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { HttpStatus } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async signup(
    name: string,
    email: string,
    password: string,
    role: 'ADMIN' | 'ORGANIZER' | 'USER',
  ): Promise<any> {
    try {
      const existingUser = await this.userRepository.findOne({
        where: [{ name }, { email }],
      });
      if (existingUser) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'User with this name or email already exists',
        };
      }

      if (!['ADMIN', 'ORGANIZER', 'USER'].includes(role)) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid role',
        };
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = this.userRepository.create({
        name,
        email,
        password: hashedPassword,
        role,
      });
      await this.userRepository.save(user);

      return {
        statusCode: HttpStatus.CREATED,
        message: 'User registered successfully...',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Internal Server Error',
      };
    }
  }

  async login(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid credentials',
      };
    }

    const roles = [user.role];

    const payload = {
      email: user.email,
      sub: user.id,
      roles,
    };

    console.log('JWT Payload:', payload);
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      statusCode: HttpStatus.OK,
      message: 'User logged in successfully...',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        accessToken,
        refreshToken,
      },
    };
  }
}
