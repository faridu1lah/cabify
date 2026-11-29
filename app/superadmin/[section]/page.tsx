import { ChevronRight } from 'lucide-react';
import { effectivePlan } from '@/lib/billing/entitlements';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { DomainLink } from '@/features/platform/domain-dialog';
const sections: Record<string, { title: string; description: string }> = {
  gebruikers: { title: 'Gebruikers', description: 'Bekijk gebruikers, beheer accountgegevens en trek toegang of sessies in.' },
  domeinen: { title: 'Domeinen', description: 'Alle gekoppelde domeinen. Beheer een koppeling via de detailpagina van het bedrijf.' },
  activiteiten: { title: 'Activiteiten', description: 'De meest recente geregistreerde wijzigingen binnen uw bedrijven.' },
};
async function Content({ params }: { params: Promise<{ section: string }> }) {
  const user = await requireAdmin();
  const { section } = await params;
  const config = sections[section]; if (!config) notFound();
  const db = getDb();
  let content: React.ReactNode;
  if (section === 'gebruikers') {
    const users = await db.user.findMany({ orderBy: { createdAt: 'desc' }, take: 200, select: { id: true, name: true, email: true, platformRole: true, disabledAt: true, memberships: { select: { id: true, role: true, status: true, tenant: { select: { id: true, name: true } } } } } });
    const roles: Record<string,string> = { ADMIN: 'Beheerder', OWNER: 'Eigenaar', DRIVER: 'Chauffeur', DISPATCHER: 'Planner' };
    content = <table><thead><tr><th>Gebruiker</th><th>Toegang</th><th>Bedrijven en rollen</th></tr></thead><tbody>{users.map(item => <tr key={item.id}><td><Link className="pf-tenant-name" href={`/superadmin/gebruikers/${item.id}`}>{item.name ?? 'Geen naam'} <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" className="pf-link-icon" /></Link><span className="pf-table-sub">{item.email}</span></td><td>{item.disabledAt ? 'Geblokkeerd' : item.platformRole === 'SUPERADMIN' ? 'Superadmin' : 'Gebruiker'}</td><td>{item.memberships.length ? item.memberships.map(member => <div key={member.id}><Link href={`/superadmin/tenants/${member.tenant.id}`}>{member.tenant.name} <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" className="pf-link-icon" /></Link><span className="pf-table-sub">{roles[member.role] ?? member.role} · {member.status === 'ACTIVE' ? 'Actief' : 'Geen actieve toegang'}</span></div>) : 'Geen bedrijf'}</td></tr>)}</tbody></table>;
  } else if (section === 'domeinen') {
    const domains = await db.tenantDomain.findMany({ orderBy: { createdAt: 'desc' }, take: 200, include: { tenant: { select: { id: true, name: true, status: true, subscription: { include: { plan: true } } } } } });
    content = <table><thead><tr><th>Domein</th><th>Bedrijf</th><th>Status</th></tr></thead><tbody>{domains.map(item => <tr key={item.id}><td>{item.status === 'VERIFIED' && item.tenant.status === 'ACTIVE' && effectivePlan(item.tenant.subscription)?.customDomain ? <DomainLink hostname={item.hostname} /> : item.hostname}</td><td><Link href={`/superadmin/tenants/${item.tenantId}#domeinen`}>{item.tenant?.name ?? 'Platform'} <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" className="pf-link-icon" /></Link></td><td>{item.status === 'PENDING' ? 'Verificatie nodig' : item.status === 'DISABLED' ? 'Uitgeschakeld' : item.tenant.status !== 'ACTIVE' ? 'Bedrijf niet actief' : !effectivePlan(item.tenant.subscription)?.customDomain ? 'Niet toegestaan door pakket' : 'Actief'}</td></tr>)}</tbody></table>;
  } else {
    const events = await db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200, include: { tenant: { select: { name: true } } } });
    content = <table><thead><tr><th>Tijdstip</th><th>Bedrijf</th><th>Gebeurtenis</th><th>Onderdeel</th></tr></thead><tbody>{events.map(item => <tr key={item.id}><td>{new Intl.DateTimeFormat('nl-NL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Amsterdam' }).format(item.createdAt)}</td><td><Link href={`/superadmin/tenants/${item.tenantId}`}>{item.tenant?.name ?? 'Platform'} <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" className="pf-link-icon" /></Link></td><td>{item.action}</td><td>{item.entityType}</td></tr>)}</tbody></table>;
  }
  return <PlatformShell user={{ name: user.name, email: user.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">PLATFORMBEHEER</p><h1>{config.title}<span className="pf-amber">.</span></h1><p className="pf-muted">{config.description}</p></div></div><section className="pf-card pf-tenants"><div className="pf-table-wrap">{content}</div><p className="pf-list-footer">Maximaal de 200 meest recente resultaten.</p></section></main></PlatformShell>;
}
export default function Page(props: { params: Promise<{ section: string }> }) { return <Suspense fallback={<p>Overzicht laden…</p>}><Content {...props} /></Suspense>; }
