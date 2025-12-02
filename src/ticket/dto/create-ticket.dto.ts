import { IsInt, IsEnum, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class CreateTicketDto {
  @IsNotEmpty({ message: 'Event ID is required.' })
  @IsInt({ message: 'Event ID must be an integer.' })
  eventId: number;

  @IsNotEmpty({ message: 'Price is required.' })
  @IsNumber({}, { message: 'Price must be a valid number.' }) 
  @IsPositive({ message: 'Price must be a positive number.' })
  price: number;

  @IsNotEmpty({ message: 'Quantity is required.' })
  @IsInt({ message: 'Quantity must be an integer.' })
  @IsPositive({ message: 'Quantity must be a positive number.' })
  quantity: number;

  @IsNotEmpty({ message: 'Available count is required.' })
  @IsInt({ message: 'Available count must be an integer.' })
  @IsPositive({ message: 'Available count must be a positive number.' })
  availableCount: number;

  @IsEnum(['VIP', 'Regular', 'Free'], { message: 'Type must be one of the following: VIP, Regular, or Free.' })
  @IsNotEmpty({ message: 'Type is required.' })
  type: 'VIP' | 'Regular' | 'Free';
}
