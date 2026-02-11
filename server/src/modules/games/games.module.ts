import { Module } from '@nestjs/common';
import { GamesService } from './games.service';
import { GamesController } from './games.controller';
import { Dota2GameProvider } from './providers/dota2.provider';
import { PrismaService } from '../../prisma.service';
import { CommonModule } from '../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [GamesController],
    providers: [
        GamesService,
        Dota2GameProvider,
        PrismaService,
    ],
    exports: [GamesService],
})
export class GamesModule { }
