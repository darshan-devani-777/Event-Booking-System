import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../user/user.entity';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seed() {
    const existingAdmin = await this.userRepository.findOne({
      where: [{ email: 'admin@gmail.com' }, { name: 'Admin' }],
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin@123', 10); 

      const adminUser = this.userRepository.create({
        name: 'Admin',
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'ADMIN',
      });

      await this.userRepository.save(adminUser);
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }
  }
}
