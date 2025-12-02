import { IsEmail, IsString, Length, IsNotEmpty } from 'class-validator';

export class LoginUserDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;

  @IsString({ message: 'Password should be a string.' })
  @Length(6, 100, { message: 'Password should be between 6 and 100 characters.' })
  @IsNotEmpty({ message: 'Password is required.' })
  password: string;
}
