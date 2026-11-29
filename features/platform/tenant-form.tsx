'use client';
import { useActionState, useRef, useState } from 'react';
import { Building2, Plus, X } from 'lucide-react';
import { createTenant, type TenantState } from './actions';
function TenantForm({ onSaved }: { onSaved: () => void }) {
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => {
    const result = await createTenant(previous, form);
    if (result.success) onSaved();
    return result;
  }, {});
  return <section className="pf-card pf-new-tenant" ><div className="pf-section-icon"><Building2 size={20} /></div><h2 id="tenant-dialog-title">Een nieuw bedrijf</h2><p className="pf-muted" id="tenant-dialog-description">Geef een taxibedrijf een eigen plek op Cabfiy.</p><form action={action} className="pf-form"><label htmlFor="company-name">Bedrijfsnaam</label><input id="company-name" name="name" placeholder="Bijv. Amstel Cabs" minLength={2} maxLength={160} required /><label htmlFor="company-slug">Unieke slug</label><input id="company-slug" name="slug" placeholder="amstel-cabs" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={63} required /><p className="pf-helper">Kleine letters, cijfers en streepjes. De unieke naam binnen het platform.</p><label htmlFor="company-email">Contact e-mailadres</label><input id="company-email" name="email" type="email" placeholder="info@amstelcabs.nl" maxLength={254} required /><label htmlFor="company-phone">Telefoonnummer <span className="pf-muted">(optioneel)</span></label><input id="company-phone" name="phone" type="tel" placeholder="+31 6 12345678" maxLength={32} />{state.error && <p className="pf-error" role="alert">{state.error}</p>}{state.success && <p className="pf-success" role="status">{state.success}</p>}<button className="pf-primary" disabled={pending}><Plus size={18} />{pending ? 'Bedrijf toevoegen…' : 'Bedrijf toevoegen'}</button><p className="pf-helper">Het bedrijf start als concept. Er wordt nog geen uitnodiging verstuurd.</p></form></section>;
}

export function TenantDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formVersion, setFormVersion] = useState(0);
  return <>
    <button type="button" className="pf-primary" onClick={() => {
      setFormVersion(value => value + 1);
      dialog.current?.showModal();
    }}><Plus size={18} /> Bedrijf toevoegen</button>
    <dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby="tenant-dialog-title" aria-describedby="tenant-dialog-description" onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }
    }}>
      <button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>
      <TenantForm key={formVersion} onSaved={() => dialog.current?.close()} />
    </dialog>
  </>;
}
