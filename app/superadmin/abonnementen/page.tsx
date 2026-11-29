import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { PlanDialog } from '@/features/platform/plan-dialog';
export const metadata = { title: 'Abonnementen · Cabfiy' };
async function Content() {
  const user = await requireAdmin();
  const plans = await getDb().plan.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { subscriptions: true } } } });
  return <PlatformShell user={{ name: user.name, email: user.email }}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">ABONNEMENTEN</p><h1>Pakketten en mogelijkheden<span className="pf-amber">.</span></h1><p className="pf-muted">Beheer uw pakketten en koppel ze via de tenantdetailpagina. Rechten en limieten gelden direct; facturatie volgt later.</p></div><PlanDialog /></div><div className="pf-plan-grid">{plans.map(({ _count, ...plan }) => <article className="pf-card pf-plan-card" key={plan.id}><header><div><h2>{plan.name}</h2><span className="pf-muted">{plan.code}</span></div><PlanDialog plan={plan} disabled={_count.subscriptions > 0} /></header><ul><li>Chauffeurs: {plan.maxDrivers ?? 'Onbeperkt'}</li><li>Voertuigen: {plan.maxVehicles ?? 'Onbeperkt'}</li><li>Eigen domein: {plan.customDomain ? 'Inbegrepen' : 'Niet inbegrepen'}</li><li>Boekingswidget: {plan.widget ? 'Inbegrepen' : 'Niet inbegrepen'}</li></ul><span className={`pf-status ${plan.isActive ? 'pf-status-active' : ''}`}>{plan.isActive ? 'Beschikbaar' : 'Niet beschikbaar'}</span><p className="pf-helper">{_count.subscriptions} gekoppelde bedrijven{_count.subscriptions > 0 && ' · Bestaande pakketafspraken zijn beschermd.'}</p></article>)}</div>{!plans.length && <div className="pf-card pf-empty"><h3>Uw eerste pakket</h3><p>Voeg bijvoorbeeld Starter, Pro of Enterprise toe met uw eigen mogelijkheden en limieten.</p></div>}</main></PlatformShell>;
}
export default function Page() { return <Suspense fallback={<p>Pakketten laden…</p>}><Content /></Suspense>; }
