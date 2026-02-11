import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ description: 'Username', minLength: 3 })
    @IsString() @MinLength(3) username: string;

    @ApiProperty({ description: 'Email address', example: 'user@example.com' })
    @IsEmail() email: string;

    @ApiProperty({ description: 'Password', minLength: 6 })
    @IsString() @MinLength(6) password: string;
}

export class LoginDto {
    @ApiProperty({ description: 'Username' })
    @IsString() username: string;

    @ApiProperty({ description: 'Password' })
    @IsString() password: string;
}
