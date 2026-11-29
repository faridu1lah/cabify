import { tenantBookingFleet } from '@/lib/tenancy/booking-fleet';
import { Suspense } from 'react';
import { BookingStart } from '@/features/booking/booking-start';
import { resolveStorefront } from '@/lib/tenancy/storefront';
async function TenantBooking() {
  const company = await resolveStorefront();
  const vehicles = company ? await tenantBookingFleet(company.id) : undefined;
  return <BookingStart company={company} vehicles={vehicles} />;
}
export default function Page() {
  return <Suspense fallback={<p>Boekingspagina laden…</p>}><TenantBooking /></Suspense>;
}
