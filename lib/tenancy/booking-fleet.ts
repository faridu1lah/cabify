import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { getDb } from '@/lib/db/client';
import type { FleetVehicle } from '@/features/booking/data';

export async function tenantBookingFleet(tenantId: string, db: Prisma.TransactionClient = getDb()): Promise<FleetVehicle[]> {
  const now = new Date();
  const classes = await db.vehicleClass.findMany({
    where: { tenantId, isActive: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { tariffs: { where: { tenantId, publishedAt: { lte: now }, validFrom: { lte: now }, OR: [{ validUntil: null }, { validUntil: { gt: now } }] }, orderBy: { version: 'desc' }, take: 1 } },
  });
  return classes.flatMap(item => {
    const tariff = item.tariffs[0];
    if (!tariff) return [];
    return [{ id: item.id, name: item.name, category: item.description ?? 'Voertuigklasse', passengers: item.passengers, luggage: item.luggage,
      kind: item.passengers > 4 ? 'van' as const : 'sedan' as const,
      hourly: Number(tariff.hourlyAmount) * (1 + Number(tariff.taxRate)), multiplier: 1, currency: tariff.currency,
      tariff: { id: tariff.id, version: tariff.version, baseAmount: Number(tariff.baseAmount), perKmAmount: Number(tariff.perKmAmount), timeAmount: Number(tariff.timeAmount), timeUnit: tariff.timeUnit, hourlyAmount: Number(tariff.hourlyAmount), minimumAmount: Number(tariff.minimumAmount), minimumHours: tariff.minimumHours, taxRate: Number(tariff.taxRate) },
    }];
  });
}
