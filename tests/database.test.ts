import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { config } from 'dotenv';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client';

config({ path: ['.env.local', '.env'], quiet: true });

test('database enforces tenant boundaries, prices and planning', async () => {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
  const rollback = new Error('Rollback test fixtures');
  let checks = 0;
  try {
    await db.$transaction(async (tx) => {
      const a = await tx.tenant.create({ data: { slug: `test-${randomUUID()}`, name: 'Test A' } });
      const b = await tx.tenant.create({ data: { slug: `test-${randomUUID()}`, name: 'Test B' } });
      const cls = await tx.vehicleClass.create({ data: { tenantId: a.id, code: 'comfort', name: 'Comfort', passengers: 4, luggage: 2 } });
      const tariff = await tx.tariffVersion.create({ data: { tenantId: a.id, vehicleClassId: cls.id, version: 1, baseAmount: '3', perKmAmount: '2', timeAmount: '0.4', hourlyAmount: '49', validFrom: new Date('2026-01-01Z'), publishedAt: new Date() } });
      const driver = await tx.driver.create({ data: { tenantId: a.id, name: 'Test driver' } });
      const vehicle = await tx.vehicle.create({ data: { tenantId: a.id, vehicleClassId: cls.id, name: 'Test vehicle', registration: 'TEST-1' } });
      const bookingData = { tenantId: a.id, vehicleClassId: cls.id, tariffVersionId: tariff.id, reference: 'TEST-1', idempotencyKey: 'test-key', passengers: 1, pickupAddress: 'Station', destinationAddress: 'Airport', contactName: 'Test', contactEmail: 'test@example.invalid', contactPhone: '+31000000000', pickupAt: new Date('2027-01-01T10:00:00Z'), estimatedEndAt: new Date('2027-01-01T11:00:00Z') };
      const booking = await tx.booking.create({ data: bookingData });
      async function rejects(work: () => Promise<unknown>, pattern: RegExp) {
        await tx.$executeRawUnsafe('SAVEPOINT invariant_test');
        await assert.rejects(work, pattern);
        await tx.$executeRawUnsafe('ROLLBACK TO SAVEPOINT invariant_test');
        await tx.$executeRawUnsafe('RELEASE SAVEPOINT invariant_test');
        checks++;
      }
      await rejects(() => tx.vehicle.create({ data: { tenantId: b.id, vehicleClassId: cls.id, name: 'Wrong tenant', registration: 'TEST-2' } }), /foreign key/i);
      await rejects(() => tx.booking.create({ data: { ...bookingData, reference: 'TEST-2' } }), /unique constraint/i);
      await rejects(() => tx.vehicleClass.update({ where: { id: cls.id }, data: { passengers: -1 } }), /vehicle_capacity/);
      await rejects(() => tx.tariffVersion.update({ where: { id: tariff.id }, data: { hourlyAmount: '1' } }), /new tariff version/);
      const price = await tx.bookingPriceSnapshot.create({ data: { tenantId: a.id, bookingId: booking.id, tariffVersion: 1, vehicleClassName: 'Comfort', baseCents: 1000, subtotalCents: 1000, taxCents: 0, totalCents: 1000, taxRate: 0 } });
      await rejects(() => tx.bookingPriceSnapshot.update({ where: { id: price.id }, data: { vehicleClassName: 'Altered' } }), /immutable/);
      const assignment = { tenantId: a.id, bookingId: booking.id, driverId: driver.id, vehicleId: vehicle.id, startsAt: bookingData.pickupAt, endsAt: bookingData.estimatedEndAt };
      await tx.assignment.create({ data: assignment });
      await rejects(() => tx.assignment.create({ data: assignment }), /unique constraint/i);
      const second = await tx.booking.create({ data: { ...bookingData, reference: 'TEST-2', idempotencyKey: 'test-key-2' } });
      await rejects(() => tx.assignment.create({ data: { ...assignment, bookingId: second.id } }), /assignment_driver_overlap|assignment_vehicle_overlap/);
      await tx.assignment.create({ data: { ...assignment, bookingId: second.id, startsAt: new Date('2027-01-01T11:00:00Z'), endsAt: new Date('2027-01-01T12:00:00Z') } });
      assert.equal(checks, 7);
      throw rollback;
    }, { timeout: 60000 });
  } catch (error) {
    if (error !== rollback) throw error;
  } finally {
    await db.$disconnect();
  }
});
