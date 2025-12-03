import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventService } from './event.service';
import { EventController } from './event.controller';
import { Event } from '../event/event.entity';
import { User } from '../user/user.entity';
import { NotificationsModule } from '../notifications/notifications.module'; 
import { NotificationsService } from '../notifications/notifications.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Event, User]),  
    NotificationsModule
  ],
  controllers: [EventController],
  providers: [EventService, NotificationsService],
})
export class EventModule {}
