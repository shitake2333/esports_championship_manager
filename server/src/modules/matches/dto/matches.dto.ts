import { IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMatchScoreDto {
    @ApiProperty({ description: 'Score for team A', example: 2 })
    @IsInt()
    scoreTeamA: number;

    @ApiProperty({ description: 'Score for team B', example: 1 })
    @IsInt()
    scoreTeamB: number;

    @ApiProperty({ description: 'Force winner team ID', required: false })
    @IsOptional()
    @IsInt()
    winnerTeamId?: number;
}

export class SubmitGameResultDto {
    @ApiProperty({ description: 'Winner team ID', example: 1 })
    @IsInt()
    winnerTeamId: number;

    @ApiProperty({ description: 'Statistical data for the game (JSON)', required: false })
    @IsOptional()
    statsData?: any;
}
