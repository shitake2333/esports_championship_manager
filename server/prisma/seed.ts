import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// Expecting DATABASE_URL in environment or passed via command line
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
}

const adapter = new PrismaPg({
    connectionString: connectionString,
});
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Seeding game types...');

    const games = [
        { name: 'Dota 2', code: 'dota2', teamSize: 5, description: 'Defense of the Ancients 2', officialSiteUrl: 'https://www.dota2.com' },
        { name: 'League of Legends', code: 'lol', teamSize: 5, description: 'League of Legends', officialSiteUrl: 'https://www.leagueoflegends.com' },
        { name: 'Counter-Strike 2', code: 'cs2', teamSize: 5, description: 'Counter-Strike 2', officialSiteUrl: 'https://www.counter-strike.net' }
    ];

    for (const game of games) {
        await prisma.gameType.upsert({
            where: { code: game.code },
            update: {},
            create: game,
        });
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
