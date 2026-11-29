'use server';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { revalidatePath } from 'next/cache';
import { requireTenantManager } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma } from '@/generated/prisma/client';
import type { TenantState } from './actions';

export async function saveTariff(_state: TenantState, form: FormData): Promise<TenantState> {
  const tenantId = String(form.get('tenantId') ?? '');
  const user = await requireTenantManager(tenantId);
  const classId = String(form.get('classId') ?? '');
  const expectedVersion = Number(form.get('version'));
  const minimumHours = Number(form.get('minimumHours'));
  const timeUnit = String(form.get('timeUnit'));
  const amountKeys = ['baseAmount', 'perKmAmount', 'timeAmount', 'hourlyAmount', 'minimumAmount'] as const;
  const raw = Object.fromEntries(amountKeys.map(key => [key, String(form.get(key) ?? '').trim().replace(',', '.')])) as Record<typeof amountKeys[number], string>;
  const tax = String(form.get('taxPercent') ?? '').trim().replace(',', '.');
  if (!/^[0-9a-f-]{36}$/i.test(classId) || !Number.isInteger(expectedVersion) || expectedVersion < 0 || !Number.isInteger(minimumHours) || minimumHours < 1 || minimumHours > 168 || !['MINUTE', 'HOUR'].includes(timeUnit) || amountKeys.some(key => !/^\d{1,8}(\.\d{1,4})?$/.test(raw[key])) || !/^\d{1,3}(\.\d{1,2})?$/.test(tax) || Number(tax) > 100) return { error: 'Controleer alle bedragen, de btw en het minimum aantal uren. Gebruik geen negatieve bedragen.' };
  try {
    await getDb().$transaction(async tx => {
      await assertTenantWrite(tx, tenantId, user);
      // Serialize price publication per class so each version has one successor.
      await tx.$queryRaw`SELECT id FROM "VehicleClass" WHERE id = ${classId}::uuid AND "tenantId" = ${tenantId}::uuid FOR UPDATE`;
      const cls = await tx.vehicleClass.findUnique({ where: { tenantId_id: { tenantId, id: classId } }, include: { tenant: true } });
      if (!cls || cls.tenant.status === 'ARCHIVED') throw new Error('Unavailable');
      const latest = await tx.tariffVersion.findFirst({ where: { tenantId, vehicleClassId: classId }, orderBy: { version: 'desc' } });
      if ((latest?.version ?? 0) !== expectedVersion) throw new Error('Stale version');
      const now = new Date();
      if (latest && latest.validFrom >= now) throw new Error('Scheduled tariff');
      await tx.tariffVersion.updateMany({ where: { tenantId, vehicleClassId: classId, publishedAt: { not: null }, validFrom: { lt: now }, OR: [{ validUntil: null }, { validUntil: { gt: now } }] }, data: { validUntil: now } });
      const tariff = await tx.tariffVersion.create({ data: { tenantId, vehicleClassId: classId, version: expectedVersion + 1, currency: cls.tenant.currency, ...raw, timeUnit: timeUnit as 'MINUTE' | 'HOUR', minimumHours, taxRate: new Prisma.Decimal(tax).div(100), validFrom: now, publishedAt: now } });
      await tx.auditLog.create({ data: { actorUserId: user.id, actorName: user.name, actorEmail: user.email, tenantId, action: 'tariff.published', entityType: 'TariffVersion', entityId: tariff.id, metadata: { actorUserId: user.id, vehicleClassId: classId, version: tariff.version, after: { ...raw, minimumHours, timeUnit, taxPercent: tax } } } });
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Stale version') return { error: 'Dit tarief is intussen aangepast. Sluit de popup, vernieuw de pagina en probeer opnieuw.' };
    if (error instanceof Error && error.message === 'Scheduled tariff') return { error: 'Deze klasse heeft een toekomstig tarief. Dit kan hier nog niet worden vervangen.' };
    return { error: 'Tarief opslaan is niet gelukt. Probeer het opnieuw.' };
  }
  revalidatePath(`/superadmin/tenants/${tenantId}`);
  revalidatePath(`/bedrijf/${tenantId}`);
  return { success: 'Tarief opgeslagen.' };
}
