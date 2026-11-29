'use server';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { getPlatformSettings } from '@/lib/platform/settings';
import { revalidatePath } from 'next/cache';
import { requireAdmin, requireTenantManager } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma } from '@/generated/prisma/client';

export type TenantState = { error?: string; success?: string };
export async function createTenant(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const name = String(form.get('name') ?? '').trim();
  const slug = String(form.get('slug') ?? '').trim().toLowerCase();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim();
  if (name.length < 2 || name.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 63 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 32) return { error: 'Controleer de bedrijfsnaam, unieke slug en het e-mailadres.' };
  try {
    await getDb().$transaction(async tx => {
      const defaults = await getPlatformSettings();
      const tenant = await tx.tenant.create({ data: { name, slug, bookingPolicy: defaults.defaultBookingPolicy, minimumLeadTimeMinutes: defaults.minimumLeadTimeMinutes, bookingHorizonDays: defaults.bookingHorizonDays, contactEmail: email, contactPhone: phone || null, branding: { create: { displayName: name } } } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId: tenant.id, action: 'tenant.created', entityType: 'Tenant', entityId: tenant.id, metadata: { platformActorId: admin.id } } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { error: 'Deze slug is al in gebruik. Kies een andere.' };
    return { error: 'Opslaan is niet gelukt. Probeer het opnieuw.' };
  }
  revalidatePath('/superadmin');
  revalidatePath('/superadmin/tenants');
  return { success: `${name} is toegevoegd. Het bedrijf staat klaar als concept.` };
}

export async function updateTenant(_state: TenantState, form: FormData): Promise<TenantState> {
  const id = String(form.get('id') ?? '');
  const admin = await requireTenantManager(id);
  const platform = admin.platformRole === 'SUPERADMIN';
  const name = String(form.get('name') ?? '').trim();
  let slug = String(form.get('slug') ?? '').trim().toLowerCase();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const phone = String(form.get('phone') ?? '').trim();
  
  if (!platform) {
    const tenant = await getDb().tenant.findUniqueOrThrow({ where: { id } });
    slug = tenant.slug;

  }
  if (!/^[0-9a-f-]{36}$/i.test(id) || name.length < 2 || name.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 63 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || phone.length > 32) return { error: 'Controleer de bedrijfsgegevens en de status.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, id, admin);
      const previous = await tx.tenant.findUnique({ where: { id } });
      if (!previous || previous.status === 'ARCHIVED') throw new Error('Unavailable tenant');
      const changed = await tx.tenant.updateMany({ where: { id, updatedAt: previous.updatedAt, status: { not: 'ARCHIVED' } }, data: { name, slug, contactEmail: email, contactPhone: phone || null } });
      if (changed.count !== 1) throw new Error('Concurrent update');
      // Keep the default storefront name in sync, preserving independently customized branding.
      await tx.tenantBranding.updateMany({ where: { tenantId: id, displayName: previous.name }, data: { displayName: name } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId: id, action: 'tenant.updated', entityType: 'Tenant', entityId: id, metadata: { platformActorId: admin.id, previousStatus: previous.status, before: { name: previous.name, slug: previous.slug, contactEmail: previous.contactEmail, contactPhone: previous.contactPhone }, after: { name, slug, contactEmail: email, contactPhone: phone || null } } } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { error: 'Deze slug is al in gebruik. Kies een andere.' };
    return { error: 'Opslaan is niet gelukt. Vernieuw het overzicht en probeer het opnieuw.' };
  }
  revalidatePath('/superadmin');
  revalidatePath('/superadmin/tenants');
  revalidatePath(`/superadmin/tenants/${id}`);
  revalidatePath(`/bedrijf/${id}`);
  return { success: 'Bedrijfsgegevens opgeslagen.' };
}
