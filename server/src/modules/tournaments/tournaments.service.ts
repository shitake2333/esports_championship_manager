import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateTournamentDto, AddTeamDto } from './dto/tournaments.dto';
import { Tournament, Team } from '@prisma/client';

@Injectable()
export class TournamentsService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new tournament
     */
    async create(createDto: CreateTournamentDto): Promise<Tournament> {
        const league = await this.prisma.league.findUnique({
            where: { id: createDto.leagueId },
        });

        if (!league) {
            throw new NotFoundException(`League with ID ${createDto.leagueId} not found`);
        }

        return this.prisma.tournament.create({
            data: {
                leagueId: createDto.leagueId,
                title: createDto.title,
                stage: 'SETUP',
                format: createDto.format,
                pairingMethod: createDto.pairingMethod,
                seriesRules: createDto.seriesRules || { default: 1 },
                startDate: new Date(createDto.startDate),
            },
        });
    }

    /**
     * Add a team to a tournament
     */
    async addTeam(tournamentId: number, addTeamDto: AddTeamDto): Promise<Team> {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id: tournamentId },
        });

        if (!tournament) {
            throw new NotFoundException(`Tournament with ID ${tournamentId} not found`);
        }

        if (tournament.stage !== 'SETUP' && tournament.stage !== 'RECRUITING') {
            throw new BadRequestException('Cannot add teams in current stage');
        }

        return this.prisma.$transaction(async (tx) => {
            const team = await tx.team.create({
                data: {
                    tournamentId,
                    name: addTeamDto.name,
                    captainId: addTeamDto.captainId,
                },
            });

            await tx.teamMember.createMany({
                data: addTeamDto.memberIds.map((userId) => ({
                    teamId: team.id,
                    userId,
                })),
            });

            return team;
        });
    }

    /**
     * Start tournament and generate brackets
     */
    async startTournament(tournamentId: number): Promise<Tournament> {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id: tournamentId },
            include: { teams: true },
        });

        if (!tournament) {
            throw new NotFoundException('Tournament not found');
        }

        if (tournament.teams.length < 2) {
            throw new BadRequestException('Need at least 2 teams to start');
        }

        await this.prisma.tournament.update({
            where: { id: tournamentId },
            data: { stage: 'MATCHES_ONGOING', currentRound: 1 },
        });

        const updatedTournament = await this.prisma.tournament.findUnique({ where: { id: tournamentId } });
        if (!updatedTournament) {
            throw new NotFoundException('Tournament not found after update');
        }
        return updatedTournament;
    }

    /**
     * Get tournament details
     */
    async getDetails(id: number) {
        const tournament = await this.prisma.tournament.findUnique({
            where: { id },
            include: {
                teams: { include: { members: { include: { user: true } } } },
                matches: { include: { teamA: true, teamB: true, games: true } },
            },
        });

        if (!tournament) {
            throw new NotFoundException('Tournament not found');
        }

        return tournament;
    }
}
