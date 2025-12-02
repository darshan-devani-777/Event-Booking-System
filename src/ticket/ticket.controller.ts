import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TicketService } from './ticket.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post('create-ticket')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() createTicketDto: CreateTicketDto) {
    return this.ticketService.create(createTicketDto);
  }

  @Get('get-all-tickets-by-event/:eventId')  
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Param('eventId') eventId: number,
    @Query('all') all: boolean = false,    
  ) {
    return this.ticketService.findAll(eventId, all);
  }

  @Get('get-specific-ticket/:ticketId')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('ticketId') ticketId: number) {
    return this.ticketService.findOne(ticketId);
  }

  @Patch('update-ticket/:ticketId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(
    @Param('ticketId') ticketId: number,
    @Body() updateTicketDto: UpdateTicketDto,
  ) {
    return this.ticketService.update(ticketId, updateTicketDto);
  }

  @Delete('delete-ticket/:ticketId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('ticketId') ticketId: number) {
    return this.ticketService.remove(ticketId);
  }
}
