import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateLeagueDto, JoinLeagueDto } from './dto/leagues.dto';
import { League, LeagueParticipant, User } from '@prisma/client';

@Injectable()
export class LeaguesService {
    constructor(private prisma: PrismaService) { }

    /**
     * Create a new league
     */
    async createLeague(userId: number, createLeagueDto: CreateLeagueDto): Promise<League> {
        // Check if game type exists
        const gameType = await this.prisma.gameType.findUnique({
            where: { id: createLeagueDto.gameTypeId },
        });

        if (!gameType) {
            throw new NotFoundException(`Game type with ID ${createLeagueDto.gameTypeId} not found`);
        }

        // Create the league
        const league = await this.prisma.league.create({
            data: {
                name: createLeagueDto.name,
                description: createLeagueDto.description,
                gameTypeId: createLeagueDto.gameTypeId,
                ownerId: userId,
                // Invite codes are auto-generated via uuid() in schema
            },
        });

        // Also make the creator a participant with 'captain' role
        await this.prisma.leagueParticipant.create({
            data: {
                leagueId: league.id,
                userId: userId,
                role: 'captain',
            },
        });

        return league;
    }

    /**
     * Join a league via invite code
     */
    async joinLeague(userId: number, joinDto: JoinLeagueDto): Promise<LeagueParticipant> {
        // Find league by code (either captain or player code)
        const league = await this.prisma.league.findFirst({
            where: {
                OR: [
                    { inviteCodeCaptain: joinDto.inviteCode },
                    { inviteCodePlayer: joinDto.inviteCode },
                ],
            },
        });

        if (!league) {
            throw new NotFoundException('Invalid invite code');
        }

        // Determine the role based on which code was used
        const role = league.inviteCodeCaptain === joinDto.inviteCode ? 'captain' : 'player';

        // Check if already a participant
        const existingParticipant = await this.prisma.leagueParticipant.findUnique({
            where: {
                leagueId_userId: {
                    leagueId: league.id,
                    userId: userId,
                },
            },
        });

        if (existingParticipant) {
            throw new ConflictException('You are already a participant of this league');
        }

        return this.prisma.leagueParticipant.create({
            data: {
                leagueId: league.id,
                userId: userId,
                role: role,
            },
        });
    }

    /**
     * Get all leagues for a specific user
     */
    async getUserLeagues(userId: number): Promise<any[]> {
        const participants = await this.prisma.leagueParticipant.findMany({
            where: { userId },
            include: {
                league: {
                    include: {
                        gameType: true,
                    },
                },
            },
        });

        return participants.map((p) => ({
            ...p.league,
            myRole: p.role,
            stats: {
                played: p.matchesPlayed,
                won: p.matchesWon,
                tournamentsWon: p.tournamentsWon,
            },
        }));
    }

    /**
     * Get league details
     */
    async getLeagueDetails(leagueId: number) {
        const league = await this.prisma.league.findUnique({
            where: { id: leagueId },
            include: {
                gameType: true,
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true,
                                avatarUrl: true,
                            },
                        },
                    },
                },
                tournaments: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!league) {
            throw new NotFoundException('League not found');
        }

        return league;
    }

    /**
     * Get all available game types
     */
    async getGameTypes() {
        return this.prisma.gameType.findMany({
            orderBy: { name: 'asc' },
        });
    }
}
