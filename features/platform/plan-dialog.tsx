'use client';
import { startTransition, useActionState, useId, useRef, useState } from 'react';
import { Plus, Pencil, X } from 'lucide-react';
import { savePlan } from './plan-actions';
import type { TenantState } from './actions';
export type PlanData = { id: string; code: string; name: string; maxDrivers: number | null; maxVehicles: number | null; customDomain: boolean; widget: boolean; isActive: boolean };
export function PlanDialog({ plan, disabled = false }: { plan?: PlanData; disabled?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null); const [open, setOpen] = useState(false); const title = useId();
  return <><button className={plan ? 'pf-edit-button' : 'pf-primary'} type="button" disabled={disabled} aria-label={plan ? `Bewerk ${plan.name}` : 'Pakket toevoegen'} onClick={() => { setOpen(true); dialog.current?.showModal(); }}>{plan ? <Pencil size={17} /> : <><Plus size={17} />Pakket toevoegen</>}</button><dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={title} onClose={() => setOpen(false)}><button className="pf-dialog-close" type="button" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>{open && <PlanForm plan={plan} title={title} close={() => dialog.current?.close()} />}</dialog></>;
}
function PlanForm({ plan, title, close }: { plan?: PlanData; title: string; close: () => void }) {
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => { const result = await savePlan(previous, form); if (result.success) close(); return result; }, {});
  const prefix = useId();
  return <section className="pf-card pf-new-tenant"><h2 id={title}>{plan ? 'Pakket bewerken' : 'Nieuw pakket'}</h2><p className="pf-muted">Stel de mogelijkheden van dit pakket samen.</p><form className="pf-form" onSubmit={event => { event.preventDefault(); const form = new FormData(event.currentTarget); startTransition(() => action(form)); }}><input type="hidden" name="id" value={plan?.id ?? ''} /><fieldset className="pf-editor-fields" disabled={pending}>
    <label htmlFor={`${prefix}-name`}>Pakketnaam</label><input id={`${prefix}-name`} name="name" defaultValue={plan?.name} placeholder="Bijvoorbeeld Starter" maxLength={100} required />
    <label htmlFor={`${prefix}-code`}>Unieke pakketcode</label><input id={`${prefix}-code`} name="code" defaultValue={plan?.code} placeholder="starter" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={40} required />
    {(['maxDrivers','maxVehicles'] as const).map(key => <div key={key}><label htmlFor={`${prefix}-${key}`}>{key === 'maxDrivers' ? 'Maximaal aantal chauffeurs' : 'Maximaal aantal voertuigen'}</label><input id={`${prefix}-${key}`} name={key} type="number" min={0} max={1000000} step={1} defaultValue={plan?.[key] ?? ''} placeholder="Onbeperkt" /></div>)}<p className="pf-helper">Leeg betekent onbeperkt. Nul betekent niet inbegrepen.</p>
    {([{ key: 'customDomain', label: 'Eigen domein' }, { key: 'widget', label: 'Boekingswidget' }, { key: 'isActive', label: 'Pakket beschikbaar' }] as const).map(({key,label}) => <label className="pf-domain-toggle" key={key}><input type="checkbox" name={key} defaultChecked={plan ? plan[key] : key === 'isActive'} />{label}</label>)}
    {state.error && <p role="alert" className="pf-error">{state.error}</p>}<button className="pf-primary" disabled={pending}>{pending ? 'Opslaan…' : 'Pakket opslaan'}</button>
  </fieldset></form></section>;
}
