import 'server-only';
import type { Prisma, Plan, Subscription } from '@/generated/prisma/client';
export class EntitlementError extends Error {}
export function effectivePlan(subscription: (Subscription & { plan: Plan }) | null, now = new Date()): Plan | null {
  if (!subscription) return null;
  if (subscription.status === 'TRIALING') return subscription.trialEndsAt && subscription.trialEndsAt > now ? subscription.plan : null;
  if (subscription.status !== 'ACTIVE') return null;
  if (subscription.currentPeriodEnd && subscription.currentPeriodEnd <= now) return null;
  return subscription.plan;
}
/** All capacity changes and package assignments lock this same row. */
export async function lockTenant(tx: Prisma.TransactionClient, tenantId: string) {
  await tx.$queryRaw`SELECT id FROM "Tenant" WHERE id = ${tenantId}::uuid FOR UPDATE`;
}
export async function requirePlan(tx: Prisma.TransactionClient, tenantId: string) {
  const subscription = await tx.subscription.findUnique({ where: { tenantId }, include: { plan: true } });
  const plan = effectivePlan(subscription);
  if (!plan) throw new EntitlementError('Dit bedrijf heeft geen geldig pakket. Laat de superadmin een pakket koppelen.');
  return plan;
}
export async function requireCapacity(tx: Prisma.TransactionClient, tenantId: string, kind: 'driver' | 'vehicle') {
  const plan = await requirePlan(tx, tenantId);
  const limit = kind === 'driver' ? plan.maxDrivers : plan.maxVehicles;
  const count = kind === 'driver' ? await tx.driver.count({ where: { tenantId } }) : await tx.vehicle.count({ where: { tenantId } });
  if (limit !== null && count >= limit) throw new EntitlementError(`De pakketlimiet van ${limit} ${kind === 'driver' ? 'chauffeurs' : 'auto’s'} is bereikt. Laat de superadmin het pakket aanpassen.`);
}
export async function requireFeature(tx: Prisma.TransactionClient, tenantId: string, feature: 'customDomain' | 'widget') {
  const plan = await requirePlan(tx, tenantId);
  if (!plan[feature]) throw new EntitlementError(feature === 'customDomain' ? 'Een eigen domein is niet inbegrepen in dit pakket.' : 'De boekingswidget is niet inbegrepen in dit pakket.');
}
