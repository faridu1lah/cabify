'use server';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { requireFeature, EntitlementError } from '@/lib/billing/entitlements';
import { revalidatePath } from 'next/cache';
import { requireTenantManager } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma } from '@/generated/prisma/client';
import { normalizeHostname, isLocalDomain, platformHosts } from '@/lib/tenancy/hostname';
import type { TenantState } from './actions';

export async function saveDomain(_state: TenantState, form: FormData): Promise<TenantState> {
  const tenantId = String(form.get('tenantId') ?? '');
  const actor = await requireTenantManager(tenantId);
  const id = String(form.get('domainId') ?? '');
  const hostname = normalizeHostname(String(form.get('hostname') ?? ''));
  const disabled = form.get('disabled') === 'on';
  if (!hostname || platformHosts().includes(hostname)) return { error: 'Vul een geldig domein in zonder https://, poort of pad, bijvoorbeeld test-taxi.localhost.' };
  const local = isLocalDomain(hostname);
  if (local && process.env.NODE_ENV !== 'development') return { error: '.localhost is alleen beschikbaar in de lokale ontwikkelomgeving.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, actor);
      if (!disabled) await requireFeature(tx, tenantId, 'customDomain');
      const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant || tenant.status === 'ARCHIVED') throw new Error('Unavailable tenant');
      const previous = id ? await tx.tenantDomain.findFirst({ where: { id, tenantId } }) : null;
      if (id && !previous) throw new Error('Unknown domain');
      // Editing a public hostname always resets verification; never trust a form status.
      const verified = local || (previous?.hostname === hostname && previous.status === 'VERIFIED');
      const reset = previous?.hostname !== hostname;
      const data = { ...(reset ? {verificationRecord:null,dnsStatus:'UNCHECKED',httpsStatus:'UNCHECKED',checkedAt:null,certificateExpiresAt:null} : {}), hostname, status: disabled ? 'DISABLED' as const : verified ? 'VERIFIED' as const : 'PENDING' as const, verifiedAt: !disabled && verified ? previous?.verifiedAt ?? new Date() : null, verificationTokenHash: previous?.hostname === hostname ? previous.verificationTokenHash : null };
      const domain = id ? await tx.tenantDomain.update({ where: { id, tenantId }, data }) : await tx.tenantDomain.create({ data: { ...data, tenantId } });
      await tx.auditLog.create({ data: { actorUserId: actor.id, actorName: actor.name, actorEmail: actor.email, tenantId, action: id ? 'domain.updated' : 'domain.created', entityType: 'TenantDomain', entityId: domain.id, metadata: { actorId: actor.id, hostname, status: data.status } } });
    });
  } catch (error) {
    if (error instanceof EntitlementError) return { error: error.message };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { error: 'Dit domein is al gekoppeld aan een bedrijf.' };
    return { error: 'Domein opslaan is niet gelukt. Vernieuw de pagina en probeer opnieuw.' };
  }
  revalidatePath('/superadmin/domeinen');
  revalidatePath(`/superadmin/tenants/${tenantId}`);
  revalidatePath(`/bedrijf/${tenantId}`);
  return { success: 'Domein opgeslagen.' };
}
