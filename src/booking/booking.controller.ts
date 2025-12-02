import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Req,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { BookingService } from './booking.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('create-booking')
  @UseGuards(JwtAuthGuard)
  async create(@Req() req, @Body() createBookingDto: CreateBookingDto) {
    createBookingDto.userId = req.user.id;

    return this.bookingService.create(createBookingDto);
  }

  @Get('get-all-booking')
  @UseGuards(JwtAuthGuard)
  async getMyBookings(@Req() req) {
    if (!req.user || !req.user.id) {
      throw new HttpException(
        'User ID missing from token',
        HttpStatus.BAD_REQUEST,
      );
    }

    const userId = req.user.id;
    return this.bookingService.getMyBookings(userId);
  }

  @Get('get-specific-booking/:id')
  @UseGuards(JwtAuthGuard)
  async getBookingById(@Param('id') bookingId: number) {
    if (!bookingId) {
      throw new HttpException('Booking ID is required', HttpStatus.BAD_REQUEST);
    }

    return this.bookingService.getBookingById(bookingId);
  }

  @Get('count-booking')
  async countBookings(@Req() req) {
    if (!req.user || !req.user.id) {
      throw new HttpException(
        'User ID missing from token',
        HttpStatus.BAD_REQUEST,
      );
    }

    const userId = req.user.id;
    const count = await this.bookingService.countBookings(userId);
    return {
      statusCode: 200,
      message: `User has ${count} booking(s)`,
      data: { bookingCount: count },
    };
  }
}

