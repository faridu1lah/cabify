'use client';
import { startTransition, useActionState, useId, useRef, useState } from 'react';
import { UserPlus, Pencil, X } from 'lucide-react';
import { addManager, updateManager } from './manager-actions';
import type { TenantState } from './actions';
type Manager = { id: string; name: string | null; email: string; status: string; identityLocked: boolean };
export function ManagerDialog({ tenantId, disabled, manager }: { tenantId: string; disabled: boolean; manager?: Manager }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  return <><button type="button" className={manager ? "pf-edit-button" : "pf-primary"} aria-label={manager ? `Bewerk beheerder ${manager.name ?? manager.email}` : "Beheerder toevoegen"} title={manager ? "Beheerder bewerken" : undefined} disabled={disabled} onClick={() => { setOpen(true); dialog.current?.showModal(); }}>{manager ? <Pencil size={17} /> : <><UserPlus size={17} />Beheerder toevoegen</>}</button><dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={titleId} onClose={() => setOpen(false)}><button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>{open && <ManagerForm manager={manager} tenantId={tenantId} titleId={titleId} close={() => dialog.current?.close()} />}</dialog></>;
}
function ManagerForm({ tenantId, titleId, close, manager }: { tenantId: string; titleId: string; close: () => void; manager?: Manager }) {
  const id = useId();
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => {
    const result = await (manager ? updateManager : addManager)(previous, form);
    if (result.success) close();
    return result;
  }, {});
  return <section className="pf-card pf-new-tenant"><div className="pf-section-icon"><UserPlus size={20} /></div><h2 id={titleId}>{manager ? "Beheerder bewerken" : "Beheerder toevoegen"}</h2><p className="pf-muted">{manager ? "Beheer de gegevens en toegang tot dit bedrijf." : "Geef iemand toegang tot het beheer van dit bedrijf."}</p><form className="pf-form" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); startTransition(() => action(data)); }}><input type="hidden" name="tenantId" value={tenantId} />{manager && <input type="hidden" name="membershipId" value={manager.id} />}<fieldset className="pf-editor-fields" disabled={pending}><label htmlFor={`${id}-name`}>Naam</label><input id={`${id}-name`} name="name" defaultValue={manager?.name ?? ''} readOnly={manager?.identityLocked} minLength={2} maxLength={160} required /><label htmlFor={`${id}-email`}>E-mailadres</label><input id={`${id}-email`} name="email" defaultValue={manager?.email ?? ''} readOnly={manager?.identityLocked} type="email" maxLength={254} required />{manager ? <>{manager.identityLocked && <p className="pf-helper">Dit account wordt ook elders gebruikt. De naam en het e-mailadres zijn hier niet aanpasbaar.</p>}<label htmlFor={`${id}-status`}>Toegang tot dit bedrijf</label><select id={`${id}-status`} name="status" defaultValue={manager.status}><option value="ACTIVE">Actief</option><option value="DISABLED">Geblokkeerd</option>{manager.status === 'INVITED' && <option value="INVITED">Uitgenodigd</option>}</select><p className="pf-helper">Een geblokkeerde beheerder heeft geen toegang meer tot dit bedrijf. Toegang tot eventuele andere bedrijven blijft behouden.</p></> : <p className="pf-helper">Deze gebruiker krijgt de rol Beheerder. Inloggen kan via /login met dit e-mailadres. Voorlopig verschijnt de code op het scherm; er wordt geen uitnodiging verstuurd. Een gepauzeerd bedrijf is niet toegankelijk.</p>}{state.error && <p role="alert" className="pf-error">{state.error}</p>}<button className="pf-primary" disabled={pending}>{pending ? 'Opslaan…' : manager ? 'Wijzigingen opslaan' : 'Beheerder toevoegen'}</button></fieldset></form></section>;
}
