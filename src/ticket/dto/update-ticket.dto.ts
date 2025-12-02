import { IsInt, IsOptional, IsEnum, IsNumber, IsPositive } from 'class-validator';

export class UpdateTicketDto {
  @IsOptional()
  @IsNumber({}, { message: 'Price must be a valid number.' }) 
  @IsPositive({ message: 'Price must be a positive number.' })
  price?: number;

  @IsOptional()
  @IsInt({ message: 'Quantity must be an integer.' })
  @IsPositive({ message: 'Quantity must be a positive number.' })
  quantity?: number;

  @IsOptional()
  @IsInt({ message: 'Available count must be an integer.' })
  @IsPositive({ message: 'Available count must be a positive number.' })
  availableCount?: number;

  @IsOptional()
  @IsEnum(['VIP', 'Regular', 'Free'], { message: 'Type must be one of the following: VIP, Regular, or Free.' })
  type?: 'VIP' | 'Regular' | 'Free';
}
