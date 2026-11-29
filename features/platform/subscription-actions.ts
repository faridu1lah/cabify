'use server';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { revalidatePath } from 'next/cache';
import { lockTenant, EntitlementError } from '@/lib/billing/entitlements';
import type { TenantState } from './actions';
export async function assignPlan(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const tenantId = String(form.get('tenantId') ?? ''), planId = String(form.get('planId') ?? '');
  const expected = String(form.get('version') ?? '');
  if (![tenantId, planId].every(value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))) return { error: 'Selecteer een geldig pakket.' };
  try {
    await getDb().$transaction(async tx => {
      await tx.$queryRaw`SELECT id FROM "Plan" WHERE id = ${planId}::uuid FOR UPDATE`;
      await lockTenant(tx, tenantId);
      const plan = await tx.plan.findUnique({ where: { id: planId } });
      const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
      if (!plan?.isActive || !tenant || tenant.status === 'ARCHIVED') throw new EntitlementError('Kies een beschikbaar pakket voor een niet-gearchiveerd bedrijf.');
      const previous = await tx.subscription.findUnique({ where: { tenantId } });
      if ((previous?.updatedAt.toISOString() ?? '') !== expected) throw new EntitlementError('Het abonnement is intussen gewijzigd. Sluit de popup en vernieuw de pagina.');
      if (previous?.providerSubscriptionId) throw new EntitlementError('Dit abonnement wordt door een betaalprovider beheerd en kan hier niet handmatig worden vervangen.');
      const drivers = await tx.driver.count({ where: { tenantId } });
      const vehicles = await tx.vehicle.count({ where: { tenantId } });
      if ((plan.maxDrivers !== null && drivers > plan.maxDrivers) || (plan.maxVehicles !== null && vehicles > plan.maxVehicles)) throw new EntitlementError(`Dit pakket is te klein voor ${drivers} chauffeurs en ${vehicles} auto’s. Kies een ruimer pakket.`);
      if (!plan.customDomain && await tx.tenantDomain.count({ where: { tenantId, status: { not: 'DISABLED' } } })) throw new EntitlementError('Dit bedrijf heeft domeinkoppelingen. Schakel deze eerst uit of kies een pakket met eigen domein.');
      const data = { planId, status: 'ACTIVE' as const, trialEndsAt: null, currentPeriodEnd: null, cancelledAt: null };
      const subscription = await tx.subscription.upsert({ where: { tenantId }, create: { tenantId, ...data }, update: data });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId, action: 'subscription.assigned', entityType: 'Subscription', entityId: subscription.id, metadata: { actorId: admin.id, previousPlanId: previous?.planId ?? null, previousStatus: previous?.status ?? null, planId } } });
    });
  } catch (error) {
    return { error: error instanceof EntitlementError ? error.message : 'Pakket koppelen is niet gelukt. Vernieuw de pagina en probeer opnieuw.' };
  }
  for (const path of ['/superadmin/abonnementen', '/superadmin/tenants', `/superadmin/tenants/${tenantId}`, `/bedrijf/${tenantId}`]) revalidatePath(path);
  return { success: 'Pakket gekoppeld.' };
}
