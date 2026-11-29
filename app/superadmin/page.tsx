import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Building2, CircleCheck, FileClock } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { TenantDialog } from '@/features/platform/tenant-form';
export const metadata = { title: 'Superadmin' };
async function SuperadminPageContent() {
  const admin = await requireAdmin();
  const db = getDb();
  const [tenants, total, active, drafts] = await Promise.all([
    db.tenant.findMany({ take: 5, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: { id: true, name: true, contactEmail: true, status: true, createdAt: true } }),
    db.tenant.count(),
    db.tenant.count({ where: { status: 'ACTIVE' } }),
    db.tenant.count({ where: { status: 'DRAFT' } }),
  ]);
  const statuses: Record<string, string> = { DRAFT: 'Concept', ACTIVE: 'Actief', SUSPENDED: 'Gepauzeerd', ARCHIVED: 'Gearchiveerd' };
  const stats = [{ label: 'Totaal bedrijven', value: total, icon: Building2, note: 'Op uw platform' }, { label: 'Actieve bedrijven', value: active, icon: CircleCheck, note: 'Klaar voor de volgende rit' }, { label: 'In voorbereiding', value: drafts, icon: FileClock, note: 'Nog in te richten' }];
  return <PlatformShell user={{ name: admin.name, email: admin.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">PLATFORMOVERZICHT</p><h1>Alles op één plek<span className="pf-amber">.</span></h1><p className="pf-muted">Welkom, {admin.name ?? 'beheerder'}. Dit zijn de taxibedrijven op Cabfiy.</p></div><TenantDialog /></div><div className="pf-stats">{stats.map(({ label, value, icon: Icon, note }) => <article className="pf-card pf-stat" key={label}><div><p>{label}</p><Icon size={21} /></div><strong>{value}</strong><span>{note}</span></article>)}</div><section className="pf-card"><div className="pf-list-heading"><div><h2>Laatste bedrijven</h2><p className="pf-muted">De vijf laatst toegevoegde bedrijven.</p></div><Link className="pf-primary" href="/superadmin/tenants">Alle bedrijven <ArrowRight size={17} aria-hidden="true" /></Link></div><div className="pf-recent-companies">{tenants.map(tenant => <Link className="pf-recent-company" href={`/superadmin/tenants/${tenant.id}`} key={tenant.id}><span className="pf-company-avatar"><Building2 size={18} aria-hidden="true" /></span><span className="pf-recent-name"><strong>{tenant.name}</strong><small>{tenant.contactEmail ?? 'Geen contactadres'}</small></span><span className={`pf-status pf-status-${tenant.status.toLowerCase()}`}>{statuses[tenant.status]}</span><time className="pf-recent-date" dateTime={tenant.createdAt.toISOString()}>{new Intl.DateTimeFormat('nl-NL', { dateStyle: 'medium', timeZone: 'Europe/Amsterdam' }).format(tenant.createdAt)}</time><ChevronRight size={17} aria-hidden="true" /></Link>)}</div>{!tenants.length && <div className="pf-detail-empty">Nog geen bedrijven toegevoegd.</div>}</section></main></PlatformShell>;
}

export default function SuperadminPage() { return <Suspense fallback={<PlatformShell><main className="pf-dashboard" aria-busy="true">Laden…</main></PlatformShell>}><SuperadminPageContent /></Suspense>; }
