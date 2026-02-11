import { Controller, Get, Post, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { TournamentsService } from './tournaments.service';
import { CreateTournamentDto, AddTeamDto } from './dto/tournaments.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Tournaments')
@Controller('tournaments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TournamentsController {
    constructor(private readonly tournamentsService: TournamentsService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new tournament' })
    @ApiResponse({ status: 201, description: 'Tournament successfully created' })
    async create(@Body() createDto: CreateTournamentDto) {
        return this.tournamentsService.create(createDto);
    }

    @Post(':id/teams')
    @ApiOperation({ summary: 'Add a team to a tournament' })
    async addTeam(@Param('id', ParseIntPipe) id: number, @Body() addTeamDto: AddTeamDto) {
        return this.tournamentsService.addTeam(id, addTeamDto);
    }

    @Post(':id/start')
    @ApiOperation({ summary: 'Start the tournament and generate bracket' })
    async start(@Param('id', ParseIntPipe) id: number) {
        return this.tournamentsService.startTournament(id);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get tournament details including bracket' })
    async getDetails(@Param('id', ParseIntPipe) id: number) {
        return this.tournamentsService.getDetails(id);
    }
}
