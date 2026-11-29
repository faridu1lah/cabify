'use server';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma } from '@/generated/prisma/client';
import type { TenantState } from './actions';
export async function addManager(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const tenantId = String(form.get('tenantId') ?? '');
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!/^[0-9a-f-]{36}$/i.test(tenantId) || name.length < 2 || name.length > 160 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Vul een naam en geldig e-mailadres in.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, admin);
      const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant || tenant.status === 'ARCHIVED') throw new Error('Unavailable');
      const user = await tx.user.upsert({ where: { email }, create: { email, name }, update: {} });
      if (user.disabledAt || user.platformRole === 'SUPERADMIN') throw new Error('Unavailable user');
      const existing = await tx.membership.findUnique({ where: { tenantId_userId: { tenantId, userId: user.id } } });
      if (existing) throw new Error('Existing membership');
      const membership = await tx.membership.create({ data: { tenantId, userId: user.id, role: 'ADMIN', status: 'ACTIVE' } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId, action: 'manager.created', entityType: 'Membership', entityId: membership.id, metadata: { platformActorId: admin.id, userId: user.id } } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if ((error instanceof Error && error.message === 'Existing membership') || (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) return { error: 'Dit account heeft al een rol bij dit bedrijf. De bestaande rol blijft behouden.' };
    return { error: 'Beheerder toevoegen is niet gelukt. Controleer of het bedrijf en account beschikbaar zijn.' };
  }
  revalidatePath(`/superadmin/tenants/${tenantId}`);
  return { success: 'Beheerder toegevoegd.' };
}

export async function updateManager(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const tenantId = String(form.get('tenantId') ?? '');
  const membershipId = String(form.get('membershipId') ?? '');
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const status = String(form.get('status') ?? '');
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuid.test(tenantId) || !uuid.test(membershipId) || name.length < 2 || name.length > 160 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['ACTIVE', 'DISABLED', 'INVITED'].includes(status)) return { error: 'Controleer de naam, het e-mailadres en de toegang.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, admin);
      const membership = await tx.membership.findUnique({ where: { tenantId_id: { tenantId, id: membershipId } }, include: { tenant: true, user: { include: { _count: { select: { memberships: true } } } } } });
      if (!membership || !['ADMIN', 'OWNER'].includes(membership.role) || membership.tenant.status === 'ARCHIVED') throw new Error('Unavailable');
      if (status === 'INVITED' && membership.status !== 'INVITED') throw new Error('Invalid status');
      const user = membership.user;
      const emailChanged = email !== user.email;
      const identityChanged = emailChanged || name !== (user.name ?? '');
      if (identityChanged && (user._count.memberships > 1 || user.platformRole !== 'USER' || user.authSubject)) throw new Error('Shared identity');
      if (identityChanged) await tx.user.update({ where: { id: user.id }, data: { name, email, ...(emailChanged ? { emailVerifiedAt: null } : {}) } });
      // Block only this company membership. Other companies remain accessible.
      await tx.membership.update({ where: { tenantId_id: { tenantId, id: membershipId } }, data: { status: status as 'ACTIVE' | 'DISABLED' | 'INVITED' } });
      if (emailChanged) {
        await tx.authSession.deleteMany({ where: { userId: user.id } });
        await tx.loginChallenge.updateMany({ where: { userId: user.id, consumedAt: null }, data: { consumedAt: new Date() } });
      }
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId, action: status === 'DISABLED' ? 'manager.blocked' : 'manager.updated', entityType: 'Membership', entityId: membershipId, metadata: { platformActorId: admin.id, userId: user.id, previousStatus: membership.status, status, before: { name: user.name, email: user.email }, after: { name, email } } } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Error && error.message === 'Shared identity') return { error: 'Dit gebruikersaccount wordt ook elders gebruikt. Naam en e-mailadres kunnen hier niet worden gewijzigd; de toegang tot dit bedrijf wel.' };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { error: 'Dit e-mailadres is al in gebruik door een ander account.' };
    return { error: 'Wijzigingen opslaan is niet gelukt. Vernieuw het overzicht en probeer opnieuw.' };
  }
  revalidatePath(`/superadmin/tenants/${tenantId}`);
  revalidatePath(`/bedrijf/${tenantId}`);
  revalidatePath('/bedrijf');
  return { success: 'Beheerder opgeslagen.' };
}
