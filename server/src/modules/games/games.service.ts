import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { IGameProvider } from './interfaces/game-provider.interface';
import { Dota2GameProvider } from './providers/dota2.provider';
import { PrismaService } from '../../prisma.service';

/**
 * GamesService manages different game providers and provides a unified interface.
 */
@Injectable()
export class GamesService implements OnModuleInit {
    private providers: Map<string, IGameProvider> = new Map();

    constructor(
        private readonly dota2Provider: Dota2GameProvider,
        private readonly prisma: PrismaService,
    ) { }

    onModuleInit() {
        // Register providers
        this.providers.set('dota2', this.dota2Provider);
    }

    /**
     * Get a provider by game code
     * @param code The game code (e.g. 'dota2')
     */
    getProvider(code: string): IGameProvider {
        const provider = this.providers.get(code);
        if (!provider) {
            throw new NotFoundException(`Game provider for ${code} not found`);
        }
        return provider;
    }

    /**
     * Get metadata for a specific game
     * @param code Game code
     */
    async getMetadata(code: string) {
        return this.getProvider(code).getMetadata();
    }

    /**
     * Verify a player's identity for a game
     */
    async verifyPlayer(code: string, identity: string): Promise<boolean> {
        return this.getProvider(code).verifyPlayer(identity);
    }

    /**
     * Sync match result for a specific game game
     * @param gameId Internal MatchGame ID
     */
    async syncMatchResult(gameId: number) {
        const matchGame = await this.prisma.matchGame.findUnique({
            where: { id: gameId },
            include: {
                match: {
                    include: {
                        tournament: {
                            include: {
                                league: {
                                    include: { gameType: true }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!matchGame || !matchGame.externalMatchId) {
            throw new NotFoundException('Match game or external match ID not found');
        }

        const gameCode = matchGame.match.tournament.league.gameType.code;
        const provider = this.getProvider(gameCode);

        const result = await provider.syncMatchResult(matchGame.externalMatchId);

        // Update MatchGame stats
        return this.prisma.matchGame.update({
            where: { id: gameId },
            data: {
                statsData: result.statsData,
                status: 'finished',
                endTime: new Date(),
                // Note: For simplicity, we don't automatically update match winner here
                // as MatchGame usually belongs to a Series (Match)
            }
        });
    }
}
