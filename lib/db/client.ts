import 'server-only';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as { cabfiyPrisma?: PrismaClient; cabfiyPrismaConstructor?: typeof PrismaClient };

/** Lazy initialization keeps builds and the UI demo working without a database URL. */
export function getDb(): PrismaClient {
  // A regenerated client has a new constructor after hot reload. Never reuse
  // an instance whose runtime model still describes the previous schema.
  if (globalForPrisma.cabfiyPrisma && globalForPrisma.cabfiyPrismaConstructor === PrismaClient) {
    return globalForPrisma.cabfiyPrisma;
  }
  const previousClient = globalForPrisma.cabfiyPrisma;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is niet ingesteld.');
  const adapter = new PrismaNeon({ connectionString });
  const client = new PrismaClient({ adapter });
  globalForPrisma.cabfiyPrisma = client;
  globalForPrisma.cabfiyPrismaConstructor = PrismaClient;
  if (previousClient) void previousClient.$disconnect().catch(() => {});
  return client;
}
