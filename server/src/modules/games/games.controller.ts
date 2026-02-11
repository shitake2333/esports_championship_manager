import { Controller, Get, Post, Param, Body, UseGuards, ParseIntPipe } from '@nestjs/common';
import { GamesService } from './games.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * Controller for game-specific operations
 */
@Controller('games')
export class GamesController {
    constructor(private readonly gamesService: GamesService) { }

    /**
     * Get metadata for a game
     */
    @Get(':code/metadata')
    getMetadata(@Param('code') code: string) {
        return this.gamesService.getMetadata(code);
    }

    /**
     * Verify player identity
     */
    @Post(':code/verify-player')
    @UseGuards(JwtAuthGuard)
    verifyPlayer(
        @Param('code') code: string,
        @Body('identity') identity: string,
    ) {
        return this.gamesService.verifyPlayer(code, identity);
    }

    /**
     * Manually trigger match result synchronization
     */
    @Post('sync-match/:gameId')
    @UseGuards(JwtAuthGuard) // Should ideally be AdminOnly
    syncMatchResult(@Param('gameId', ParseIntPipe) gameId: number) {
        return this.gamesService.syncMatchResult(gameId);
    }
}
