import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubmitGameResultDto } from './dto/matches.dto';
import { MatchGame } from '@prisma/client';

@Injectable()
export class MatchesService {
    constructor(private prisma: PrismaService) { }

    /**
     * Submit result for a specific game in a match
     */
    async submitGameResult(gameId: number, submitDto: SubmitGameResultDto): Promise<MatchGame> {
        const game = await this.prisma.matchGame.findUnique({
            where: { id: gameId },
            include: { match: true },
        });

        if (!game) {
            throw new NotFoundException('Game not found');
        }

        return this.prisma.$transaction(async (tx) => {
            const updatedGame = await tx.matchGame.update({
                where: { id: gameId },
                data: {
                    winnerTeamId: submitDto.winnerTeamId,
                    status: 'finished',
                    endTime: new Date(),
                    statsData: submitDto.statsData,
                },
            });

            const match = game.match;
            let newScoreTeamA = match.scoreTeamA;
            let newScoreTeamB = match.scoreTeamB;

            if (submitDto.winnerTeamId === match.teamAId) {
                newScoreTeamA += 1;
            } else if (submitDto.winnerTeamId === match.teamBId) {
                newScoreTeamB += 1;
            }

            const winThreshold = Math.ceil(match.boFormat / 2);
            let matchStatus = 'ongoing';
            let matchWinnerId: number | null = null;

            if (newScoreTeamA >= winThreshold) {
                matchStatus = 'finished';
                matchWinnerId = match.teamAId;
            } else if (newScoreTeamB >= winThreshold) {
                matchStatus = 'finished';
                matchWinnerId = match.teamBId;
            }

            await tx.match.update({
                where: { id: match.id },
                data: {
                    scoreTeamA: newScoreTeamA,
                    scoreTeamB: newScoreTeamB,
                    status: matchStatus,
                    winnerTeamId: matchWinnerId,
                    endTime: matchStatus === 'finished' ? new Date() : undefined,
                },
            });

            return updatedGame;
        });
    }

    /**
     * Get match details
     */
    async getMatchDetails(id: number) {
        const match = await this.prisma.match.findUnique({
            where: { id },
            include: {
                teamA: true,
                teamB: true,
                games: true,
                winnerTeam: true,
            },
        });

        if (!match) {
            throw new NotFoundException('Match not found');
        }

        return match;
    }
}
