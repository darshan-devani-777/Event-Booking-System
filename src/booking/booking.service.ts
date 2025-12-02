import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Booking } from './booking.entity';
import { Ticket } from '../ticket/ticket.entity';
import { User } from '../user/user.entity';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createBookingDto: CreateBookingDto) {
    const user = await this.userRepository.findOne({
      where: { id: createBookingDto.userId },
    });
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    const ticket = await this.ticketRepository.findOne({
      where: { ticketId: createBookingDto.ticketId },
    });
    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }

    if (ticket.availableCount < createBookingDto.quantity) {
      throw new HttpException(
        'Not enough tickets available',
        HttpStatus.BAD_REQUEST,
      );
    }

    ticket.availableCount -= createBookingDto.quantity;
    await this.ticketRepository.save(ticket);

    const bookingNumber = `BOOK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const booking = this.bookingRepository.create({
      user,
      ticket,
      quantity: createBookingDto.quantity,
      bookingNumber,
    });

    const savedBooking = await this.bookingRepository.save(booking);

    return {
      statusCode: 201,
      message: 'Booking created successfully...',
      data: savedBooking,
    };
  }

  async getMyBookings(userId: number) {
    const bookings = await this.bookingRepository.find({
      where: { user: { id: userId }, deletedAt: IsNull() },
    });
    return {
      statusCode: 200,
      message: 'Bookings fetched successfully...',
      data: bookings,
    };
  }

  async getBookingById(bookingId: number) {
    const booking = await this.bookingRepository.findOne({
      where: { bookingId, deletedAt: IsNull() },
    });
    if (!booking) {
      throw new HttpException('Booking not found', HttpStatus.NOT_FOUND);
    }
    return {
      statusCode: 200,
      message: 'Booking fetched successfully...',
      data: booking,
    };
  }

  async countBookings(userId: number): Promise<number> {
    const count = await this.bookingRepository.count({
      where: { user: { id: userId } },
    });
    return count;
  }
}
