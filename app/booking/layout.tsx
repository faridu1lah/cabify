import { Suspense } from 'react';
import { resolveStorefront } from '@/lib/tenancy/storefront';
async function StorefrontBoundary({ children }: { children: React.ReactNode }) {
  await resolveStorefront();
  return children;
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p>Boekingspagina laden…</p>}><StorefrontBoundary>{children}</StorefrontBoundary></Suspense>;
}
