'use server';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@/generated/prisma/client';
import type { TenantState } from './actions';
export async function savePlan(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const id = String(form.get('id') ?? '');
  const name = String(form.get('name') ?? '').trim();
  const code = String(form.get('code') ?? '').trim().toLowerCase();
  const limit = (key: string) => { const value = String(form.get(key) ?? '').trim(); return value === '' ? null : /^\d+$/.test(value) ? Number(value) : NaN; };
  const maxDrivers = limit('maxDrivers'), maxVehicles = limit('maxVehicles');
  if (name.length < 2 || name.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(code) || code.length > 40 || [maxDrivers,maxVehicles].some(value => value !== null && (!Number.isSafeInteger(value) || value < 0 || value > 1000000))) return { error: 'Controleer naam, pakketcode en limieten (0–1.000.000 of leeg voor onbeperkt).' };
  const data = { name, code, maxDrivers, maxVehicles, customDomain: form.get('customDomain') === 'on', widget: form.get('widget') === 'on', isActive: form.get('isActive') === 'on' };
  try {
    await getDb().$transaction(async tx => {
      let saved;
      let before = null;
      if (id) {
        // Until subscription changes have an explicit policy, protect existing customers.
        await tx.$queryRaw`SELECT id FROM "Plan" WHERE id = ${id}::uuid FOR UPDATE`;
        if (await tx.subscription.count({ where: { planId: id } })) throw new Error('IN_USE');
        before = await tx.plan.findUnique({ where: { id } });
        saved = await tx.plan.update({ where: { id }, data });
      } else saved = await tx.plan.create({ data });
      await tx.auditLog.create({data:{actorUserId:admin.id,actorName:admin.name,actorEmail:admin.email,action:id?'plan.updated':'plan.created',entityType:'Plan',entityId:saved.id,metadata:{before,after:data}}});
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'IN_USE') return { error: 'Dit pakket is in gebruik. Maak een nieuw pakket om bestaande afspraken te behouden.' };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { error: 'Deze pakketcode bestaat al.' };
    return { error: 'Opslaan is niet gelukt. Controleer de gegevens en probeer opnieuw.' };
  }
  revalidatePath('/superadmin/abonnementen');
  return { success: 'Pakket opgeslagen.' };
}
