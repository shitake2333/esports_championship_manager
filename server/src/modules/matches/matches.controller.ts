import { Controller, Get, Post, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { MatchesService } from './matches.service';
import { SubmitGameResultDto } from './dto/matches.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Matches')
@Controller('matches')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchesController {
    constructor(private readonly matchesService: MatchesService) { }

    @Get(':id')
    @ApiOperation({ summary: 'Get match details' })
    async getDetails(@Param('id', ParseIntPipe) id: number) {
        return this.matchesService.getMatchDetails(id);
    }

    @Post('games/:gameId/result')
    @ApiOperation({ summary: 'Submit result for a specific game' })
    async submitGameResult(
        @Param('gameId', ParseIntPipe) gameId: number,
        @Body() submitDto: SubmitGameResultDto,
    ) {
        return this.matchesService.submitGameResult(gameId, submitDto);
    }
}
