'use client';
import { startTransition, useActionState, useId, useRef, useState } from 'react';
import { ExternalLink, Globe2, Pencil, Plus, X } from 'lucide-react';
import { saveDomain } from './domain-actions';
import type { TenantState } from './actions';
type Domain = { id: string; hostname: string; status: string };
type Props = { tenantId: string; domain?: Domain; disabled?: boolean };
export function DomainDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const title = useId();
  return <><button type="button" className={props.domain ? 'pf-edit-button' : 'pf-primary'} disabled={props.disabled} aria-label={props.domain ? `Bewerk ${props.domain.hostname}` : 'Domein toevoegen'} onClick={() => { setOpen(true); dialog.current?.showModal(); }}>{props.domain ? <Pencil size={17} /> : <><Plus size={17} />Domein toevoegen</>}</button><dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={title} onClose={() => setOpen(false)}><button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>{open && <DomainForm {...props} title={title} close={() => dialog.current?.close()} />}</dialog></>;
}
function DomainForm({ tenantId, domain, title, close }: Props & { title: string; close: () => void }) {
  const id = useId();
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => { const result = await saveDomain(previous, form); if (result.success) close(); return result; }, {});
  return <section className="pf-card pf-new-tenant"><div className="pf-section-icon"><Globe2 size={20} /></div><h2 id={title}>{domain ? 'Domein bewerken' : 'Domein toevoegen'}</h2><p className="pf-muted">Een eigen adres voor de boekingspagina van dit bedrijf.</p><form className="pf-form" onSubmit={event => { event.preventDefault(); const form = new FormData(event.currentTarget); startTransition(() => action(form)); }}><input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="domainId" value={domain?.id ?? ''} /><fieldset className="pf-editor-fields" disabled={pending}><label htmlFor={id}>Domeinnaam</label><input id={id} name="hostname" placeholder="test-taxi.localhost" defaultValue={domain?.hostname ?? ''} maxLength={253} autoCapitalize="none" autoCorrect="off" required /><p className="pf-helper">Zonder https:// of poortnummer. Een .localhost-domein werkt lokaal meteen zodra het bedrijf actief is. Andere domeinen wachten op verificatie; DNS-koppeling volgt later.</p>{domain && <label className="pf-domain-toggle"><input name="disabled" type="checkbox" defaultChecked={domain.status === 'DISABLED'} />Domein uitschakelen</label>}{state.error && <p className="pf-error" role="alert">{state.error}</p>}<button className="pf-primary" disabled={pending}>{pending ? 'Opslaan…' : 'Domein opslaan'}</button></fieldset></form></section>;
}
/** Keep the development server's port without persisting it as part of a domain. */
export function DomainLink({ hostname }: { hostname: string }) {
  return <a href={`${hostname.endsWith('.localhost') ? 'http' : 'https'}://${hostname}`} className="pf-icon-link" aria-label={`${hostname} openen in nieuw tabblad`} target="_blank" rel="noopener noreferrer" onClick={event => { if (hostname.endsWith('.localhost')) { event.currentTarget.href = `${window.location.protocol}//${hostname}${window.location.port ? `:${window.location.port}` : ''}/`; } else { event.currentTarget.href = `https://${hostname}/`; } }}>{hostname}<ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" /></a>;
}
