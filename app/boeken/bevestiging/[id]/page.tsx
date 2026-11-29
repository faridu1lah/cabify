import { resolveStorefront } from "@/lib/tenancy/storefront";
import { Suspense } from "react";
import { Confirmation } from "@/features/booking/confirmation";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Bevestiging laden…</p>}>
      <BookingConfirmation params={params} />
    </Suspense>
  );
}
async function BookingConfirmation({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const company = await resolveStorefront();
  return <Confirmation id={id} tenantId={company?.id} />;
}
