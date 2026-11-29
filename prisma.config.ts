import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Match Next's local-first environment precedence without exposing credentials.
config({ path: ['.env.local', '.env'], quiet: true });

function migrationUrl(): string | undefined {
  const explicit = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED;
  if (explicit) return explicit;
  const pooled = process.env.DATABASE_URL;
  if (!pooled) return undefined;
  const url = new URL(pooled);
  if (url.hostname.endsWith('.neon.tech')) {
    url.hostname = url.hostname.replace('-pooler.', '.');
  }
  return url.toString();
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: migrationUrl() },
});
