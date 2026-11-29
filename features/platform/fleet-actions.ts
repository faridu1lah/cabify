'use server';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { requireCapacity, EntitlementError } from '@/lib/billing/entitlements';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { requireTenantManager } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma, VehicleIcon } from '@/generated/prisma/client';
import type { TenantState } from './actions';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
function refresh(tenantId: string) {
  revalidatePath(`/superadmin/tenants/${tenantId}`);
  revalidatePath('/superadmin');
  revalidatePath(`/bedrijf/${tenantId}`);
}
export async function saveDriver(_state: TenantState, form: FormData): Promise<TenantState> {

  const tenantId = text(form, 'tenantId'), id = text(form, 'id'), name = text(form, 'name'), phone = text(form, 'phone'), status = text(form, 'status');
  const admin = await requireTenantManager(tenantId);
  const email = text(form, 'email').toLowerCase();
  if (!uuid.test(tenantId) || (id && !uuid.test(id)) || name.length < 2 || name.length > 160 || phone.length > 32 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !['active', 'inactive'].includes(status)) return { error: 'Vul een naam en geldig e-mailadres in en controleer de overige gegevens.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, admin);
      const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant || tenant.status === 'ARCHIVED') throw new Error('Unavailable tenant');
      const existing = id ? await tx.driver.findUnique({ where: { tenantId_id: { tenantId, id } }, include: { membership: { include: { user: true } } } }) : null;
      if (id && !existing) throw new Error('Unavailable driver');
      if (!id) await requireCapacity(tx, tenantId, 'driver');
      let membership = existing?.membership;
      const memberStatus = status === 'active' ? 'ACTIVE' : 'DISABLED';
      if (membership) {
        if (membership.role !== 'DRIVER') throw new Error('Conflicting role');
        if (membership.user.email !== email) {
          // Changing a shared login here would also change access for other companies.
          const memberships = await tx.membership.count({ where: { userId: membership.userId } });
          if (admin.platformRole !== 'SUPERADMIN' || memberships > 1 || membership.user.platformRole !== 'USER' || membership.user.authSubject) throw new Error('Shared identity');
          await tx.user.update({ where: { id: membership.userId }, data: { email, emailVerifiedAt: null } });
          await tx.authSession.deleteMany({ where: { userId: membership.userId } });
          await tx.loginChallenge.updateMany({ where: { userId: membership.userId, consumedAt: null }, data: { consumedAt: new Date() } });
        }
        await tx.membership.update({ where: { id: membership.id }, data: { status: memberStatus } });
      } else {
        const user = await tx.user.upsert({ where: { email }, update: {}, create: { email, name } });
        const previous = await tx.membership.findUnique({ where: { tenantId_userId: { tenantId, userId: user.id } }, include: { driver: true } });
        if (previous && previous.role !== 'DRIVER') throw new Error('Conflicting role');
        if (previous?.driver) throw new Error('Duplicate driver');
        membership = await tx.membership.upsert({ where: { tenantId_userId: { tenantId, userId: user.id } }, update: { status: memberStatus }, create: { tenantId, userId: user.id, role: 'DRIVER', status: memberStatus }, include: { user: true } });
      }
      const data = { name, phone: phone || null, isActive: status === 'active', membershipId: membership.id };
      const driver = id ? await tx.driver.update({ where: { tenantId_id: { tenantId, id } }, data }) : await tx.driver.create({ data: { tenantId, ...data } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId, action: id ? 'driver.updated' : 'driver.created', entityType: 'Driver', entityId: driver.id, metadata: { platformActorId: admin.id, userId: membership.userId, before: existing ? { name: existing.name, phone: existing.phone, isActive: existing.isActive } : null, after: { name, phone: phone || null, email, isActive: status === 'active' } } } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof EntitlementError) return { error: error.message };
    if (error instanceof Error && error.message === 'Conflicting role') return { error: 'Dit e-mailadres heeft al een andere rol bij dit bedrijf. Deze rol wordt niet overschreven.' };
    if (error instanceof Error && error.message === 'Shared identity') return { error: 'Dit account wordt ook elders gebruikt. Het e-mailadres kan hier niet worden gewijzigd.' };
    if ((error instanceof Error && error.message === 'Duplicate driver') || (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) return { error: 'Dit e-mailadres is al gekoppeld. Gebruik het bestaande chauffeuraccount of kies een ander adres.' };
    return { error: 'Chauffeur opslaan is niet gelukt. Controleer de gegevens en probeer opnieuw.' };
  }
  refresh(tenantId);
  return { success: 'Chauffeur en gebruikersaccount opgeslagen.' };
}
export async function saveVehicle(_state: TenantState, form: FormData): Promise<TenantState> {

  const tenantId = text(form, 'tenantId'), id = text(form, 'id'), name = text(form, 'name'), status = text(form, 'status');
  const admin = await requireTenantManager(tenantId);
  const icon = text(form, 'icon');
  if (!Object.values(VehicleIcon).includes(icon as VehicleIcon)) return { error: 'Kies een voertuigicoon.' };
  const registration = text(form, 'registration').toUpperCase().replace(/[\s-]/g, '');
  const classId = text(form, 'vehicleClassId'), className = text(form, 'className');
  const passengersText = text(form, 'passengers'), luggageText = text(form, 'luggage');
  const passengers = Number(passengersText), luggage = Number(luggageText);
  if (!uuid.test(tenantId) || (id && !uuid.test(id)) || name.length < 2 || name.length > 100 || !/^[A-Z0-9]{2,24}$/.test(registration) || !['active', 'inactive'].includes(status)) return { error: 'Controleer de voertuignaam, het kenteken en de status.' };
  if (classId !== 'new' && !uuid.test(classId)) return { error: 'Kies een voertuigklasse.' };
  if (classId === 'new' && (className.length < 2 || className.length > 100 || !/^\d+$/.test(passengersText) || !/^\d+$/.test(luggageText) || !Number.isSafeInteger(passengers) || passengers < 1 || passengers > 100 || !Number.isSafeInteger(luggage) || luggage < 0 || luggage > 100)) return { error: 'Vul een klassenaam, 1–100 passagiers en 0–100 koffers in.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, admin);
      const tenant = await tx.tenant.findUnique({ where: { id: tenantId } });
      if (!tenant || tenant.status === 'ARCHIVED') throw new Error('Unavailable tenant');
      const previousVehicle = id ? await tx.vehicle.findUnique({ where: { tenantId_id: { tenantId, id } } }) : null;
      if (!id) await requireCapacity(tx, tenantId, 'vehicle');
      const vehicleClass = classId === 'new'
        ? await tx.vehicleClass.create({ data: { tenantId, code: `class-${randomUUID().slice(0, 30)}`, name: className, passengers, luggage } })
        : await tx.vehicleClass.findUnique({ where: { tenantId_id: { tenantId, id: classId } } });
      if (!vehicleClass) throw new Error('Invalid vehicle class');
      const duplicate = await tx.vehicle.findFirst({ where: { tenantId, registration, ...(id ? { id: { not: id } } : {}) } });
      if (duplicate) throw new Error('Duplicate registration');
      const data = { name, registration, icon: icon as VehicleIcon, vehicleClassId: vehicleClass.id, isActive: status === 'active' };
      const vehicle = id ? await tx.vehicle.update({ where: { tenantId_id: { tenantId, id } }, data }) : await tx.vehicle.create({ data: { tenantId, ...data } });
      await tx.auditLog.create({ data: { actorUserId: admin.id, actorName: admin.name, actorEmail: admin.email, tenantId, action: id ? 'vehicle.updated' : 'vehicle.created', entityType: 'Vehicle', entityId: vehicle.id, metadata: { platformActorId: admin.id, vehicleClassId: vehicleClass.id, before: previousVehicle ? { name: previousVehicle.name, registration: previousVehicle.registration, icon: previousVehicle.icon, vehicleClassId: previousVehicle.vehicleClassId, isActive: previousVehicle.isActive } : null, after: data } } });
    });
  } catch (error) {
    if (error instanceof EntitlementError) return { error: error.message };
    const diagnostic = error as { name?: string; code?: string; message?: string };
    console.error('[saveVehicle]', JSON.stringify({
      type: diagnostic?.name,
      code: diagnostic?.code,
      validation: diagnostic?.message?.match(/Unknown argument `[^`]+`/)?.[0],
      timeout: diagnostic?.message?.includes('Transaction'),
    }));
    if ((error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') || (error instanceof Error && error.message === 'Duplicate registration')) return { error: 'Dit kenteken bestaat al bij dit bedrijf.' };
    return { error: 'Auto opslaan is niet gelukt. Controleer de gegevens en probeer opnieuw.' };
  }
  refresh(tenantId);
  return { success: 'Auto opgeslagen.' };
}
