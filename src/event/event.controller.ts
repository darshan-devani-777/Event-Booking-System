import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  Request,
  Query,
} from '@nestjs/common';
import { EventService } from './event.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import * as path from 'path';
import { diskStorage } from 'multer';

@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Post('create-event')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  @UseInterceptors(
    FileInterceptor('bannerImage', {
      storage: diskStorage({
        destination: (req, file, callback) => {
          const uploadDir = path.join(__dirname, '..', '..', 'uploads');
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          callback(null, uploadDir);
        },
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const fileName = `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`;
          callback(null, fileName);
        },
      }),
    }),
  )
  async create(
    @Body() createEventDto: CreateEventDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    const createdBy = req.user.id;

    if (file) {
      const imageUrl = await this.uploadImage(file);
      createEventDto.bannerImageUrl = imageUrl;
    }

    return this.eventService.create(createEventDto, createdBy);
  }

  @Get('get-all-event')
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Query('category') category: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('venue') venue: string,
    @Query('keyword') keyword: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('sort') sort: 'newest' | 'oldest' = 'newest',
  ) {
    return this.eventService.findAll(
      category,
      startDate,
      endDate,
      venue,
      keyword,
      page,
      limit,
      sort,
    );
  }

  @Get('get-specific-event/:id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: number) {
    return this.eventService.findOne(id);
  }

  @Patch('update-event/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  async update(
    @Param('id') id: number,
    @Body() updateEventDto: UpdateEventDto,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (file) {
      const imageUrl = await this.uploadImage(file);
      updateEventDto.bannerImageUrl = imageUrl;
    }

    return this.eventService.update(id, updateEventDto);
  }

  @Delete('delete-event/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'ORGANIZER')
  remove(@Param('id') id: number) {
    return this.eventService.remove(id);
  }

  private async uploadImage(file: Express.Multer.File): Promise<string> {
    if (!file || !file.filename) {
      throw new Error('No file uploaded or filename is missing');
    }

    const filePath = `uploads/${file.filename}`;
    return filePath;
  }
}
