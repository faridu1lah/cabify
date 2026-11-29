'use client';
import { useState } from 'react';
import { Building2, Search } from 'lucide-react';
import type { TenantDetails } from './tenant-editor';
import { TenantEditButton } from './tenant-edit-button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
const statuses: Record<string, string> = { DRAFT: 'Concept', ACTIVE: 'Actief', SUSPENDED: 'Gepauzeerd', ARCHIVED: 'Gearchiveerd' };
export function TenantList({ tenants }: { tenants: TenantDetails[] }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('ALL');
  const router = useRouter();
  const visible = tenants.filter(t => (status === 'ALL' || t.status === status) && `${t.name} ${t.slug} ${t.contactEmail ?? ''}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="pf-card pf-tenants"><div className="pf-list-heading"><div><h2>Taxibedrijven <span className="pf-count">{tenants.length}</span></h2><p className="pf-muted">Alle bedrijven op uw platform.</p></div><select className="pf-status-filter" aria-label="Filter op bedrijfsstatus" value={status} onChange={event => setStatus(event.target.value)}><option value="ALL">Alle statussen</option>{Object.entries(statuses).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select><div className="pf-search"><Search size={17} /><input aria-label="Zoek taxibedrijven" value={query} onChange={e => setQuery(e.target.value)} placeholder="Zoek een bedrijf…" /></div></div>{visible.length ? <div className="pf-table-wrap"><table><thead><tr><th>Bedrijf</th><th>Status</th><th>Vloot</th><th>Toegevoegd</th><th><span className="sr-only">Bewerken</span></th></tr></thead><tbody>{visible.map(t => <tr key={t.id} className="pf-tenant-row" onClick={() => router.push(`/superadmin/tenants/${t.id}`)}><td><div className="pf-company"><span className="pf-company-avatar">{t.name.slice(0, 2).toUpperCase()}</span><div><Link href={`/superadmin/tenants/${t.id}`} className="pf-tenant-name" onClick={event => event.stopPropagation()}>{t.name}</Link><span>{t.contactEmail ?? t.slug}</span><small>{t.slug}</small></div></div></td><td><span className={`pf-status pf-status-${t.status.toLowerCase()}`}>{statuses[t.status]}</span></td><td><span>{t.vehicles} voertuigen</span><small className="pf-table-sub">{t.drivers} chauffeurs</small></td><td className="pf-date">{new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date(t.createdAt))}</td><td className="pf-edit-cell"><TenantEditButton tenant={t} /></td></tr>)}</tbody></table></div> : <div className="pf-empty"><Building2 size={34} /><h3>{query ? 'Geen bedrijven gevonden' : 'Uw eerste bedrijf begint hier'}</h3><p>{query ? 'Probeer een andere zoekopdracht.' : 'Voeg een taxibedrijf toe. Het verschijnt direct in dit overzicht.'}</p></div>}<div className="pf-list-footer">{visible.length} van {tenants.length} bedrijven</div></section>;
}
