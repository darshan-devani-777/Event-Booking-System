import { IsString, IsDateString, IsUrl, IsOptional } from 'class-validator';

export class UpdateEventDto {
  @IsString({ message: 'Title must be a string' })
  @IsOptional()
  title?: string;

  @IsString({ message: 'Description must be a string' })
  @IsOptional()
  description?: string;

  @IsString({ message: 'Venue must be a string' })
  @IsOptional()
  venue?: string;

  @IsDateString({}, { message: 'Start date must be a valid date string (ISO 8601 format)' })
  @IsOptional()
  startDate?: string;

  @IsDateString({}, { message: 'End date must be a valid date string (ISO 8601 format)' })
  @IsOptional()
  endDate?: string;

  @IsString({ message: 'Category must be a string' })
  @IsOptional()
  category?: string;

  @IsUrl({}, { message: 'Banner image URL must be a valid URL' })
  @IsOptional()
  bannerImageUrl?: string;
}
