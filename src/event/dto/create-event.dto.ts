import { IsString, IsNotEmpty, IsDateString, IsUrl, IsOptional } from 'class-validator';

export class CreateEventDto {
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title is required' })
  title: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  description: string;

  @IsString({ message: 'Venue must be a string' })
  @IsNotEmpty({ message: 'Venue is required' })
  venue: string;

  @IsDateString({}, { message: 'Start date must be a valid date string (ISO 8601 format)' })
  startDate: string;

  @IsDateString({}, { message: 'End date must be a valid date string (ISO 8601 format)' })
  endDate: string;

  @IsString({ message: 'Category must be a string' })
  @IsNotEmpty({ message: 'Category is required' })
  category: string;

  @IsOptional()
  @IsUrl({}, { message: 'Banner image URL must be a valid URL' })
  bannerImageUrl?: string;
}
