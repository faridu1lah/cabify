'use server';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { lockTenant } from '@/lib/billing/entitlements';
import { revalidatePath } from 'next/cache';
import type { TenantState } from './actions';
export async function changeTenantStatus(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const id = String(form.get('tenantId') ?? '');
  const target = String(form.get('target') ?? '');
  const version = String(form.get('version') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['ACTIVE','SUSPENDED','ARCHIVED'].includes(target)) return { error: 'Ongeldige statuswijziging.' };
  try {
    await getDb().$transaction(async tx => {
      await lockTenant(tx, id);
      const tenant = await tx.tenant.findUnique({ where: { id } });
      if (!tenant || tenant.updatedAt.toISOString() !== version) throw new Error('STALE');
      const allowed = target === 'ACTIVE' ? ['DRAFT','SUSPENDED'] : target === 'SUSPENDED' ? ['ACTIVE'] : ['DRAFT','ACTIVE','SUSPENDED'];
      if (!allowed.includes(tenant.status)) throw new Error('TRANSITION');
      if (target === 'ARCHIVED' && String(form.get('confirmation') ?? '').trim() !== tenant.name) throw new Error('CONFIRM');
      await tx.tenant.update({ where: { id }, data: { status: target as 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED', archivedAt: target === 'ARCHIVED' ? new Date() : null } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId: id, action: target === 'ARCHIVED' ? 'tenant.archived' : target === 'SUSPENDED' ? 'tenant.suspended' : tenant.status === 'DRAFT' ? 'tenant.activated' : 'tenant.resumed', entityType: 'Tenant', entityId: id, metadata: { actorId: admin.id, previousStatus: tenant.status, status: target } } });
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    return { error: message === 'CONFIRM' ? 'Typ de bedrijfsnaam exact over om te archiveren.' : message === 'TRANSITION' ? 'Deze statuswijziging is niet toegestaan.' : 'De gegevens zijn mogelijk gewijzigd. Sluit de popup, vernieuw de pagina en probeer opnieuw.' };
  }
  for (const path of ['/superadmin','/superadmin/tenants','/superadmin/domeinen','/superadmin/activiteiten','/bedrijf',`/bedrijf/${id}`,`/superadmin/tenants/${id}`]) revalidatePath(path);
  return { success: 'Bedrijfsstatus gewijzigd.' };
}
