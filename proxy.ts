import { NextResponse, type NextRequest } from 'next/server';
import { getDb } from '@/lib/db/client';
import { effectivePlan } from '@/lib/billing/entitlements';
import { normalizeHostname, platformHosts, isLocalDomain } from '@/lib/tenancy/hostname';

/** Enforce embedding on the HTTP response, not through a bypassable UI check. */
export async function proxy(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
  let allowEmbedding = false;
  if (!platformHosts().includes(host)) {
    const hostname = normalizeHostname(host);
    if (hostname && (!isLocalDomain(hostname) || process.env.NODE_ENV === 'development')) {
      const domain = await getDb().tenantDomain.findUnique({ where: { hostname }, include: { tenant: { include: { subscription: { include: { plan: true } } } } } });
      const plan = effectivePlan(domain?.tenant.subscription ?? null);
      allowEmbedding = domain?.status === 'VERIFIED' && domain.tenant.status === 'ACTIVE' && !!plan?.customDomain && !!plan?.widget;
    }
  }
  const response = NextResponse.next();
  response.headers.set('Content-Security-Policy', `frame-ancestors ${allowEmbedding ? '*' : "'none'"}`);
  if (!allowEmbedding) response.headers.set('X-Frame-Options', 'DENY');
  return response;
}
export const config = { matcher: ['/', '/booking/:path*'] };
