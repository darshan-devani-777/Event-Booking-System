import { IsEmail, IsEnum, IsString, Length, IsNotEmpty } from 'class-validator';

export class RegisterUserDto {
  @IsString({ message: 'Name should be a string.' })
  @IsNotEmpty({ message: 'Name is required.' })
  @Length(3, 20, { message: 'Name should be between 3 and 20 characters.' })
  name: string;

  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  email: string;

  @IsString({ message: 'Password should be a string.' })
  @IsNotEmpty({ message: 'Password is required.' })
  @Length(6, 10, { message: 'Password should be between 6 and 10 characters.' })
  password: string;

  @IsEnum(['ADMIN', 'ORGANIZER', 'USER'], { message: 'Role must be one of the following: ADMIN, ORGANIZER, or USER.' })
  @IsNotEmpty({ message: 'Role is required.' })
  role: 'ADMIN' | 'ORGANIZER' | 'USER';
}
