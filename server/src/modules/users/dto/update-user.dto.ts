import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
    @IsOptional() @IsString() avatarUrl?: string;
    @IsOptional() @IsString() oldPassword?: string;
    @IsOptional() @IsString() @MinLength(6) newPassword?: string;
    @IsOptional() @IsString() @MinLength(3) username?: string;
    @IsOptional() @IsString() @IsEmail() email?: string;
}
