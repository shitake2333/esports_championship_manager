import { IsString, IsEnum, IsInt, IsOptional, IsDateString, IsJSON } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum TournamentFormat {
    SINGLE_ELIMINATION = 'single_elimination',
    DOUBLE_ELIMINATION = 'double_elimination',
    SWISS = 'swiss',
}

export enum PairingMethod {
    RANDOM = 'random',
    CAPTAIN_PICK = 'captain_pick',
}

export class CreateTournamentDto {
    @ApiProperty({ description: 'ID of the league', example: 1 })
    @IsInt()
    leagueId: number;

    @ApiProperty({ description: 'Title of the tournament', example: 'Winter Cup 2024' })
    @IsString()
    title: string;

    @ApiProperty({
        description: 'Tournament format',
        enum: TournamentFormat,
        example: TournamentFormat.SINGLE_ELIMINATION
    })
    @IsEnum(TournamentFormat)
    format: TournamentFormat;

    @ApiProperty({
        description: 'Pairing method',
        enum: PairingMethod,
        example: PairingMethod.RANDOM
    })
    @IsEnum(PairingMethod)
    pairingMethod: PairingMethod;

    @ApiProperty({
        description: 'Series rules (BO1, BO3 etc.) in JSON format',
        example: { default: 1, semi_final: 3, grand_final: 5 },
        required: false
    })
    @IsOptional()
    seriesRules?: any;

    @ApiProperty({ description: 'Start date of the tournament', example: '2024-12-01T20:00:00Z' })
    @IsDateString()
    startDate: string;
}

export class AddTeamDto {
    @ApiProperty({ description: 'Name of the team', example: 'Team Liquid' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'User ID of the captain' })
    @IsInt()
    captainId: number;

    @ApiProperty({ description: 'User IDs of the members', type: [Number] })
    @IsInt({ each: true })
    memberIds: number[];
}
