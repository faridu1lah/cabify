import 'server-only';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@/generated/prisma/client';

// A new cache slot deliberately avoids clients that the previous hot-reload
// implementation may already have disconnected.
const globalForPrisma = globalThis as unknown as { cabfiyDbV2?: PrismaClient };

/** One client per server process, including across Next.js hot reloads. */
export function getDb(): PrismaClient {
  if (globalForPrisma.cabfiyDbV2) return globalForPrisma.cabfiyDbV2;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is niet ingesteld.');
  const client = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
  globalForPrisma.cabfiyDbV2 = client;
  // Never disconnect a shared client during requests or module replacement:
  // outstanding requests may still hold it. Restart the dev server after
  // prisma generate when the schema changes, so its runtime model is refreshed.
  return client;
}
