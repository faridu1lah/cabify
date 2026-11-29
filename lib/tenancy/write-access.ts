import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { lockTenant } from '@/lib/billing/entitlements';
/** Recheck after locking: a request authorized before a pause must not write after it. */
export async function assertTenantWrite(tx: Prisma.TransactionClient, tenantId: string, actor: { id: string; platformRole: string }) {
  await lockTenant(tx, tenantId);
  const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant || tenant.status === 'ARCHIVED') throw new Error('Unavailable tenant');
  if (actor.platformRole === 'SUPERADMIN') return;
  if (!['DRAFT','ACTIVE'].includes(tenant.status)) throw new Error('Unavailable tenant');
  const member = await tx.membership.findFirst({ where: { tenantId, userId: actor.id, status: 'ACTIVE', role: { in: ['ADMIN','OWNER'] } } });
  if (!member) throw new Error('Unavailable membership');
}
