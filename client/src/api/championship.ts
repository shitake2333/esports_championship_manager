import axios from 'axios';

// Leagues
export const getGameTypes = () => axios.get('/leagues/game-types').then(res => res.data);
export const createLeague = (data: { name: string, description?: string, gameTypeId: number }) =>
    axios.post('/leagues', data).then(res => res.data);
export const joinLeague = (data: { inviteCode: string }) =>
    axios.post('/leagues/join', data).then(res => res.data);
export const getMyLeagues = () => axios.get('/leagues/my').then(res => res.data);
export const getLeagueDetails = (id: number) => axios.get(`/leagues/${id}`).then(res => res.data);

// Tournaments
export const createTournament = (data: { leagueId: number, title: string, format: string, pairingMethod: string, seriesRules?: any, startDate: string }) =>
    axios.post('/tournaments', data).then(res => res.data);
export const addTournamentTeam = (id: number, data: { name: string, memberUserIds: number[] }) =>
    axios.post(`/tournaments/${id}/teams`, data).then(res => res.data);
export const startTournament = (id: number) => axios.post(`/tournaments/${id}/start`).then(res => res.data);
export const getTournamentDetails = (id: number) => axios.get(`/tournaments/${id}`).then(res => res.data);

// Matches
export const getMatchDetails = (id: number) => axios.get(`/matches/${id}`).then(res => res.data);
export const submitGameResult = (gameId: number, data: { winnerTeamId: number, statsData?: any }) =>
    axios.post(`/matches/games/${gameId}/result`, data).then(res => res.data);
