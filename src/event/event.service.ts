import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { User } from '../user/user.entity';
import { HttpException, HttpStatus } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class EventService {
  constructor(
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private notificationsService: NotificationsService,
  ) {}

  async create(createEventDto: CreateEventDto, createdBy: number) {
    try {
      const organizer = await this.userRepository.findOneOrFail({
        where: { id: createdBy },
      });

      const existingEvent = await this.eventRepository.findOne({
        where: { title: createEventDto.title, venue: createEventDto.venue },
      });

      if (existingEvent) {
        throw new HttpException(
          'Event with the same title and venue already exists.',
          HttpStatus.BAD_REQUEST,
        );
      }

      const event = this.eventRepository.create({
        ...createEventDto,
        createdBy: organizer,
      });

      const savedEvent = await this.eventRepository.save(event);

      await this.notificationsService.sendNotification(
        'New Event Posted',
        `A new event, "${savedEvent.title}", has been posted! Check it out!`,
      );

      return {
        statusCode: 201,
        message: 'Event created successfully...',
        data: savedEvent,
      };
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.message.includes('duplicate key value violates unique constraint')
      ) {
        throw new HttpException(
          'Event with the same title and venue already exists.',
          HttpStatus.BAD_REQUEST,
        );
      }

      throw new HttpException(
        error.message || 'Failed to create event',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async findAll(
    category?: string,
    startDate?: string,
    endDate?: string,
    venue?: string,
    keyword?: string,
    page: number = 1,
    limit: number = 10,
    sort: 'newest' | 'oldest' = 'newest',
  ) {
    try {
      const queryBuilder = this.eventRepository.createQueryBuilder('event');

      // Apply category filter
      if (category) {
        queryBuilder.andWhere('event.category = :category', { category });
      }

      // Apply venue filter with COLLATE for case-insensitive search
      if (venue) {
        queryBuilder.andWhere(
          'event.venue LIKE :venue COLLATE utf8mb4_general_ci',
          {
            venue: `%${venue}%`,
          },
        );
      }

      if (startDate && endDate) {
        queryBuilder.andWhere(
          'event.startDate BETWEEN :startDate AND :endDate',
          {
            startDate,
            endDate,
          },
        );
      } else if (startDate) {
        queryBuilder.andWhere('event.startDate >= :startDate', { startDate });
      } else if (endDate) {
        queryBuilder.andWhere('event.startDate <= :endDate', { endDate });
      }

      if (keyword) {
        queryBuilder.andWhere(
          '(event.title LIKE :keyword COLLATE utf8mb4_general_ci OR event.description LIKE :keyword COLLATE utf8mb4_general_ci)',
          { keyword: `%${keyword}%` },
        );
      }

      if (sort === 'newest') {
        queryBuilder.orderBy('event.updatedAt', 'DESC');
      } else if (sort === 'oldest') {
        queryBuilder.orderBy('event.updatedAt', 'ASC');
      }

      const [events, total] = await queryBuilder
        .skip((page - 1) * limit)
        .take(limit)
        .getManyAndCount();

      return {
        statusCode: 200,
        message: 'Events fetched successfully...',
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        data: events,
      };
    } catch (error) {
      console.error('Error fetching events:', error);
      throw new HttpException(
        `Error fetching events: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(id: number) {
    try {
      const event = await this.eventRepository.findOneOrFail({ where: { id } });
      return {
        statusCode: 200,
        message: 'Event fetched successfully...',
        data: event,
      };
    } catch (error) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }
  }

  async update(id: number, updateEventDto: UpdateEventDto) {
    try {
      const event = await this.eventRepository.findOneOrFail({ where: { id } });

      const updatedEvent = await this.eventRepository.save({
        ...event,
        ...(updateEventDto.title && { title: updateEventDto.title }),
        ...(updateEventDto.description && {
          description: updateEventDto.description,
        }),
        ...(updateEventDto.venue && { venue: updateEventDto.venue }),
        ...(updateEventDto.startDate && {
          startDate: updateEventDto.startDate,
        }),
        ...(updateEventDto.endDate && { endDate: updateEventDto.endDate }),
        ...(updateEventDto.category && { category: updateEventDto.category }),
        ...(updateEventDto.bannerImageUrl && {
          bannerImageUrl: updateEventDto.bannerImageUrl,
        }),
      });

      const freshEvent = await this.eventRepository.findOneOrFail({
        where: { id },
      });

      await this.notificationsService.sendNotification(
        'Event Updated',
        `The event "${freshEvent.title}" has been updated. Check the new details!`,
      );

      return {
        statusCode: 200,
        message: 'Event updated successfully...',
        data: freshEvent,
      };
    } catch (error) {
      throw new HttpException(
        'Event not found or failed to update event',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async remove(id: number) {
    try {
      const event = await this.eventRepository.findOneOrFail({ where: { id } });
      event.deletedAt = new Date();
      const deletedEvent = await this.eventRepository.save(event);
      if (!deletedEvent) {
        throw new HttpException(
          'Event not found or failed to delete event',
          HttpStatus.NOT_FOUND,
        );
      }
      return {
        statusCode: 200,
        message: 'Event deleted successfully...',
        data: deletedEvent,
      };
    } catch (error) {
      throw new HttpException(
        'Event not found or failed to delete event',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
