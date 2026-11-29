'use client';
import { startTransition, useActionState, useId, useRef, useState } from 'react';
import { Layers3, X } from 'lucide-react';
import { assignPlan } from './subscription-actions';
import type { PlanData } from './plan-dialog';
import type { TenantState } from './actions';
type Props = { tenantId: string; plans: PlanData[]; currentPlanId?: string; version?: string; disabled?: boolean };
export function SubscriptionDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null); const [open, setOpen] = useState(false); const title = useId();
  return <><button type="button" className="pf-primary" disabled={props.disabled} onClick={() => { setOpen(true); dialog.current?.showModal(); }}><Layers3 size={17} />{props.currentPlanId ? 'Pakket wijzigen' : 'Pakket koppelen'}</button><dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={title} onClose={() => setOpen(false)}><button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>{open && <SubscriptionForm {...props} title={title} close={() => dialog.current?.close()} />}</dialog></>;
}
function SubscriptionForm({ tenantId, plans, currentPlanId, version, title, close }: Props & { title: string; close: () => void }) {
  const [selected, setSelected] = useState(plans.some(p => p.id === currentPlanId) ? currentPlanId! : '');
  const plan = plans.find(p => p.id === selected); const field = useId();
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => { const result = await assignPlan(previous, form); if (result.success) close(); return result; }, {});
  return <section className="pf-card pf-new-tenant"><h2 id={title}>Pakket koppelen</h2><p className="pf-muted">De rechten gelden direct na opslaan. Er wordt geen betaling gestart.</p><form className="pf-form" onSubmit={event => { event.preventDefault(); const form = new FormData(event.currentTarget); startTransition(() => action(form)); }}><input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="version" value={version ?? ''} /><fieldset className="pf-editor-fields" disabled={pending}><label htmlFor={field}>Abonnementspakket</label><select id={field} name="planId" value={selected} onChange={event => setSelected(event.target.value)} required><option value="">Kies een pakket</option>{plans.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>{plan && <div className="pf-plan-card"><ul><li>Chauffeurs: {plan.maxDrivers ?? 'Onbeperkt'}</li><li>Auto’s: {plan.maxVehicles ?? 'Onbeperkt'}</li><li>Eigen domein: {plan.customDomain ? 'Ja' : 'Nee'}</li><li>Inbedden boekingspagina: {plan.widget ? 'Ja' : 'Nee'}</li></ul></div>}<p className="pf-helper">Alle opgeslagen chauffeurs en auto’s tellen mee, inclusief inactieve. Een pakket dat te klein is voor het huidige gebruik kan niet worden gekoppeld.</p>{!plans.length && <p className="pf-error">Maak eerst een beschikbaar pakket aan bij Abonnementen.</p>}{state.error && <p className="pf-error" role="alert">{state.error}</p>}<button className="pf-primary" disabled={pending || !selected}>{pending ? 'Opslaan…' : 'Pakket koppelen'}</button></fieldset></form></section>;
}
