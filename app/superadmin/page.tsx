import { Suspense } from 'react';
import Link from 'next/link';
import { Building2, CircleCheck, FileClock } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { TenantDialog } from '@/features/platform/tenant-form';
export const metadata = { title: 'Superadmin' };
async function SuperadminPageContent() {
  const admin = await requireAdmin();
  const tenants = await getDb().tenant.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { drivers: true, vehicles: true } } } });
  const stats = [{ label: 'Totaal bedrijven', value: tenants.length, icon: Building2, note: 'Op uw platform' }, { label: 'Actieve bedrijven', value: tenants.filter(t => t.status === 'ACTIVE').length, icon: CircleCheck, note: 'Klaar voor de volgende rit' }, { label: 'In voorbereiding', value: tenants.filter(t => t.status === 'DRAFT').length, icon: FileClock, note: 'Nog in te richten' }];
  return <PlatformShell user={{ name: admin.name, email: admin.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">PLATFORMOVERZICHT</p><h1>Alles op één plek<span className="pf-amber">.</span></h1><p className="pf-muted">Welkom, {admin.name ?? 'beheerder'}. Dit zijn de taxibedrijven op Cabfiy.</p></div><TenantDialog /></div><div className="pf-stats">{stats.map(({ label, value, icon: Icon, note }) => <article className="pf-card pf-stat" key={label}><div><p>{label}</p><Icon size={21} /></div><strong>{value}</strong><span>{note}</span></article>)}</div><section className="pf-card pf-list-heading"><div><h2>Bedrijven beheren</h2><p className="pf-muted">Bekijk bedrijfsgegevens, beheerders, chauffeurs en domeinen.</p></div><Link className="pf-primary" href="/superadmin/tenants">Naar bedrijven →</Link></section></main></PlatformShell>;
}

export default function SuperadminPage() { return <Suspense fallback={<PlatformShell><main className="pf-dashboard" aria-busy="true">Laden…</main></PlatformShell>}><SuperadminPageContent /></Suspense>; }
