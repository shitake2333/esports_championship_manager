import axios from 'axios';

/**
 * Get game metadata
 */
export const getGameMetadata = (code: string) =>
    axios.get(`/games/${code}/metadata`).then(res => res.data);

/**
 * Verify player identity for a game
 */
export const verifyPlayer = (code: string, identity: string) =>
    axios.post(`/games/${code}/verify-player`, { identity }).then(res => res.data);

/**
 * Manually sync match result
 */
export const syncMatchResult = (gameId: number) =>
    axios.post(`/games/sync-match/${gameId}`).then(res => res.data);
