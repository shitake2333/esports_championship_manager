import { Injectable } from '@nestjs/common';
import { IGameProvider, GameMetadata, MatchResultData } from '../interfaces/game-provider.interface';

/**
 * Dota 2 Game Provider implementation
 */
@Injectable()
export class Dota2GameProvider implements IGameProvider {
    /**
     * Returns Dota 2 metadata
     */
    getMetadata(): GameMetadata {
        return {
            roles: ['Carry', 'Mid', 'Offlane', 'Soft Support', 'Hard Support'],
            statKeys: ['kills', 'deaths', 'assists', 'gpm', 'xpm', 'hero_damage', 'tower_damage', 'last_hits', 'denies'],
        };
    }

    /**
     * Verifies if the Steam ID is valid (Mock)
     */
    async verifyPlayer(identity: string): Promise<boolean> {
        // In a real implementation, call Steam Web API to verify the profile
        return identity.length > 5;
    }

    /**
     * Syncs Dota 2 match result (Mock)
     */
    async syncMatchResult(externalMatchId: string): Promise<MatchResultData> {
        // In a real implementation, call Steam Web API: /IDOTA2Match_570/GetMatchDetails/v1
        console.log(`Syncing Dota 2 match: ${externalMatchId}`);

        // Return mock data
        return {
            winner: 'team_a', // Radiant
            durationSeconds: 2450,
            statsData: {
                match_id: externalMatchId,
                radiant_win: true,
                duration: 2450,
                players: [
                    { player_slot: 0, hero_id: 1, kills: 10, deaths: 2, assists: 15, gpm: 600, xpm: 700 },
                    { player_slot: 1, hero_id: 2, kills: 5, deaths: 4, assists: 20, gpm: 450, xpm: 550 },
                    { player_slot: 128, hero_id: 3, kills: 2, deaths: 8, assists: 10, gpm: 350, xpm: 400 },
                    // ... more players
                ]
            }
        };
    }
}
