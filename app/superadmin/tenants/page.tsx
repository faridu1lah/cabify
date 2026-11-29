import { Suspense } from 'react';
import { Building2, CircleCheck, FileClock } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { TenantDialog } from '@/features/platform/tenant-form';
import { TenantList } from '@/features/platform/tenant-list';
export const metadata = { title: 'Bedrijven · Cabfiy' };
async function SuperadminPageContent() {
  const admin = await requireAdmin();
  const tenants = await getDb().tenant.findMany({ orderBy: { createdAt: 'desc' }, include: { _count: { select: { drivers: true, vehicles: true } } } });
  const stats = [{ label: 'Totaal bedrijven', value: tenants.length, icon: Building2, note: 'Op uw platform' }, { label: 'Actieve bedrijven', value: tenants.filter(t => t.status === 'ACTIVE').length, icon: CircleCheck, note: 'Klaar voor de volgende rit' }, { label: 'In voorbereiding', value: tenants.filter(t => t.status === 'DRAFT').length, icon: FileClock, note: 'Nog in te richten' }];
  return <PlatformShell user={{ name: admin.name, email: admin.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">BEDRIJVENBEHEER</p><h1>Uw taxibedrijven<span className="pf-amber">.</span></h1><p className="pf-muted">Welkom, {admin.name ?? 'beheerder'}. Dit zijn de taxibedrijven op Cabfiy.</p></div><TenantDialog /></div><div className="pf-stats">{stats.map(({ label, value, icon: Icon, note }) => <article className="pf-card pf-stat" key={label}><div><p>{label}</p><Icon size={21} /></div><strong>{value}</strong><span>{note}</span></article>)}</div><div className="pf-tenant-overview"><TenantList tenants={tenants.map(t => ({ id: t.id, name: t.name, slug: t.slug, contactEmail: t.contactEmail, contactPhone: t.contactPhone, status: t.status, createdAt: t.createdAt.toISOString(), drivers: t._count.drivers, vehicles: t._count.vehicles }))} /></div></main></PlatformShell>;
}

export default function SuperadminPage() { return <Suspense fallback={<PlatformShell><main className="pf-dashboard" aria-busy="true">Laden…</main></PlatformShell>}><SuperadminPageContent /></Suspense>; }
