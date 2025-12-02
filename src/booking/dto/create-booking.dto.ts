import { IsInt, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @IsOptional()
  userId: number;

  @IsInt()
  @IsNotEmpty()
  ticketId: number;

  @IsInt()
  @IsNotEmpty()
  quantity: number;
}
