import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule, InjectConnection } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { User } from './user/user.entity';
import { SeederModule } from './seeders/seeder.module';
import { SeederService } from './seeders/seeder.service';
import { DataSource } from 'typeorm';
import { EventModule } from './event/event.module';
import { Event } from './event/event.entity';
import { TicketModule } from './ticket/ticket.module';
import { Ticket } from './ticket/ticket.entity';
import { BookingModule } from './booking/booking.module';
import { Booking } from './booking/booking.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST'),
        port: +configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: [User, Event, Ticket, Booking],
        synchronize: true,
      }),
      inject: [ConfigService],
    }),
    UserModule,
    AuthModule,
    SeederModule,
    EventModule,
    TicketModule,
    BookingModule    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly seederService: SeederService,
    @InjectConnection() private dataSource: DataSource,
  ) {}

  async onModuleInit() {
    try {
      await this.dataSource.query('SELECT 1');
      console.log('MySQL Connected...');
    } catch (error) {
      console.error('Database connection failed:', error);
    }

    await this.seederService.seed();
  }
}
