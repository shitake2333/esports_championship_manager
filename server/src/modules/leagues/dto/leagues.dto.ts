import { IsString, IsOptional, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for creating a new league
 */
export class CreateLeagueDto {
    @ApiProperty({ description: 'Name of the league', example: 'Summer Pro League' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Description of the league', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'ID of the game type', example: 1 })
    @IsInt()
    gameTypeId: number;
}

/**
 * DTO for joining a league via invite code
 */
export class JoinLeagueDto {
    @ApiProperty({ description: 'Invite code provided by the administrator' })
    @IsString()
    inviteCode: string;
}
