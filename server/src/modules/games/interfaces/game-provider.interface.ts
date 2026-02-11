/**
 * Game Metadata interface
 */
export interface GameMetadata {
    /** roles available in the game, e.g. ['Carry', 'Support'] */
    roles: string[];
    /** statistical keys tracked by the game, e.g. ['kda', 'gpm', 'cs'] */
    statKeys: string[];
}

/**
 * Generic match result data structure
 */
export interface MatchResultData {
    /** winner of the match */
    winner: 'unknown' | 'team_a' | 'team_b';
    /** duration in seconds */
    durationSeconds: number;
    /** raw stats data from the game provider */
    statsData: Record<string, any>;
}

/**
 * Interface that all game providers must implement
 */
export interface IGameProvider {
    /** Get game specific metadata */
    getMetadata(): GameMetadata;
    /** Verify if a player identity (e.g. Steam ID) is valid */
    verifyPlayer(identity: string): Promise<boolean>;
    /** Sync match results from an external source (e.g. Steam API) */
    syncMatchResult(externalMatchId: string): Promise<MatchResultData>;
}
