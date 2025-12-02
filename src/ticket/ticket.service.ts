import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Event } from '../event/event.entity';
import { HttpException, HttpStatus } from '@nestjs/common';
import { IsNull } from 'typeorm';

@Injectable()
export class TicketService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async create(createTicketDto: CreateTicketDto) {
    const event = await this.eventRepository.findOne({
      where: { id: createTicketDto.eventId },
    });
    if (!event) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }

    const ticket = this.ticketRepository.create({
      ...createTicketDto,
      event,
    });

    const savedTicket = await this.ticketRepository.save(ticket);

    return {
      statusCode: 201,
      message: 'Ticket created successfully...',
      data: savedTicket,
    };
  }

  async findAll(eventId?: number, all: boolean = false) {
    const whereCondition: any = {
      deletedAt: IsNull(),
    };

    if (!all && eventId) {
      whereCondition.event = { id: eventId };
    }

    const tickets = await this.ticketRepository.find({
      where: whereCondition,
    });

    return {
      statusCode: 200,
      message: eventId
        ? 'Tickets for the specified event fetched successfully...'
        : 'All tickets fetched successfully...',
      data: tickets,
    };
  }

  async findOne(ticketId: number) {
    const ticket = await this.ticketRepository.findOne({
      where: {
        ticketId,
        deletedAt: IsNull(),
      },
    });
    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }
    return {
      statusCode: 200,
      message: 'Ticket fetched successfully...',
      data: ticket,
    };
  }

  async update(ticketId: number, updateTicketDto: UpdateTicketDto) {
    const ticket = await this.ticketRepository.findOne({
      where: {
        ticketId,
        deletedAt: IsNull(),
      },
    });

    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }

    const isUpdateRequired = Object.keys(updateTicketDto).some(
      (key) =>
        updateTicketDto[key] !== ticket[key] && updateTicketDto[key] != null,
    );

    if (!isUpdateRequired) {
      throw new HttpException(
        'At least one field must be provided for update',
        HttpStatus.BAD_REQUEST,
      );
    }

    const updatedTicket = await this.ticketRepository.save({
      ...ticket,
      ...updateTicketDto,
    });

    return {
      statusCode: 200,
      message: 'Ticket updated successfully...',
      data: updatedTicket,
    };
  }

  async remove(ticketId: number) {
    const ticket = await this.ticketRepository.findOne({
      where: {
        ticketId,
        deletedAt: IsNull(),
      },
    });
    if (!ticket) {
      throw new HttpException('Ticket not found', HttpStatus.NOT_FOUND);
    }

    ticket.deletedAt = new Date();
    const deletedTicket = await this.ticketRepository.save(ticket);

    return {
      statusCode: 200,
      message: 'Ticket deleted successfully...',
      data: deletedTicket,
    };
  }
}
