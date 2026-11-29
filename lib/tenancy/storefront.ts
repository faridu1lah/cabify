import 'server-only';
import { effectivePlan } from '@/lib/billing/entitlements';
import { cache } from 'react';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db/client';
import { isLocalDomain, normalizeHostname, platformHosts } from './hostname';

/** Resolve the company independently of its pages: / can later render a website,
 * while /booking remains the booking module on the same domain. Never cache globally. */
export const resolveStorefront = cache(async function resolveStorefront() {
  const host = (await headers()).get('host')?.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '') ?? '';
  if (platformHosts().includes(host)) return null;
  const hostname = normalizeHostname(host);
  if (!hostname || (isLocalDomain(hostname) && process.env.NODE_ENV !== 'development')) notFound();
  const domain = await getDb().tenantDomain.findUnique({ where: { hostname }, include: { tenant: { include: { branding: true, subscription: { include: { plan: true } } } } } });
  if (!domain || domain.status !== 'VERIFIED' || domain.tenant.status !== 'ACTIVE') notFound();
  const { tenant } = domain;
  if (!effectivePlan(tenant.subscription)?.customDomain) notFound();
  return { id: tenant.id, name: tenant.branding?.displayName || tenant.name, email: tenant.contactEmail, phone: tenant.contactPhone };
});
