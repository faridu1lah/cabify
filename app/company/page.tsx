import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
export const metadata = { title: 'Mijn bedrijven' };
async function Companies() {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (user.platformRole === 'SUPERADMIN') redirect('/superadmin');
  const memberships = await getDb().membership.findMany({ where: { userId: user.id, role: { in: ['ADMIN', 'OWNER'] }, status: 'ACTIVE', tenant: { status: { in: ['DRAFT', 'ACTIVE'] } } }, select: { id: true, tenant: { select: { id: true, name: true, slug: true } } }, orderBy: { createdAt: 'asc' } });
  if (memberships.length === 1) redirect(`/company/${memberships[0].tenant.id}`);
  return <PlatformShell company user={{ name: user.name, email: user.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">BEDRIJFSBEHEER</p><h1>Mijn bedrijven.</h1><p className="pf-muted">Kies het bedrijf dat u wilt beheren.</p></div></div>{memberships.length ? <div className="pf-stats">{memberships.map(({ id, tenant }) => <Link className="pf-card pf-stat" key={id} href={`/company/${tenant.id}`}><h2>{tenant.name}</h2><span>{tenant.slug}</span></Link>)}</div> : <div className="pf-card pf-detail-empty"><h2>Geen bedrijfsbeheer beschikbaar</h2><p>Uw toegang of bedrijf is niet actief. Neem contact op met de platformbeheerder.</p></div>}</main></PlatformShell>;
}
export default function CompanyIndex() {
  return <Suspense fallback={<PlatformShell company><main className="pf-dashboard">Bedrijven laden…</main></PlatformShell>}><Companies /></Suspense>;
}
