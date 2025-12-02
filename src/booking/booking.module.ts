import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { BookingController } from './booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './booking.entity';
import { Ticket } from '../ticket/ticket.entity';
import { User } from '../user/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, Ticket, User])],
  providers: [BookingService],
  controllers: [BookingController],
  exports: [TypeOrmModule],
})
export class BookingModule {}
