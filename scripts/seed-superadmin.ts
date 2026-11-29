import { config } from 'dotenv';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client';
config({ path: ['.env.local', '.env'], quiet: true });
async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL ontbreekt');
  const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
  try {
    await db.user.upsert({ where: { email: 'superadmin@cabfiy.demo' }, update: { platformRole: 'SUPERADMIN' }, create: { email: 'superadmin@cabfiy.demo', name: 'Demo beheerder', platformRole: 'SUPERADMIN' } });
    console.log('Demo-superadmin klaar: superadmin@cabfiy.demo');
  } finally { await db.$disconnect(); }
}
main().catch(() => { console.error('Demoaccount aanmaken mislukt. Controleer de databaseverbinding en migraties.'); process.exitCode = 1; });
