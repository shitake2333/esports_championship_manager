import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { LeaguesService } from './leagues.service';
import { CreateLeagueDto, JoinLeagueDto } from './dto/leagues.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Leagues')
@Controller('leagues')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LeaguesController {
    constructor(private readonly leaguesService: LeaguesService) { }

    @Get('game-types')
    @ApiOperation({ summary: 'Get all available game types' })
    async getGameTypes() {
        return this.leaguesService.getGameTypes();
    }

    @Post()
    @ApiOperation({ summary: 'Create a new league' })
    @ApiResponse({ status: 201, description: 'League successfully created' })
    async create(@Request() req, @Body() createLeagueDto: CreateLeagueDto) {
        return this.leaguesService.createLeague(req.user.sub, createLeagueDto);
    }

    @Post('join')
    @ApiOperation({ summary: 'Join a league via invite code (global)' })
    @ApiResponse({ status: 201, description: 'Successfully joined the league' })
    async joinGlobal(@Request() req, @Body() joinDto: JoinLeagueDto) {
        return this.leaguesService.joinLeague(req.user.sub, joinDto);
    }

    @Post(':id/join')

    @Get('my')
    @ApiOperation({ summary: 'Get all leagues the current user is part of' })
    async getMyLeagues(@Request() req) {
        return this.leaguesService.getUserLeagues(req.user.sub);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get detail information of a league' })
    async getDetails(@Param('id', ParseIntPipe) id: number) {
        return this.leaguesService.getLeagueDetails(id);
    }
}
