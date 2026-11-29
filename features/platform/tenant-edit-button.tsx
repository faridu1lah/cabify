'use client';
import { useRef, useState } from 'react';
import { Pencil, X } from 'lucide-react';
import { TenantEditor, type TenantDetails } from './tenant-editor';

export function TenantEditButton({ tenant, labeled = false, company = false }: { tenant: TenantDetails; labeled?: boolean; company?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <span onClick={event => event.stopPropagation()}>
    <button type="button" className={labeled ? 'pf-primary' : 'pf-edit-button'} aria-label={`Bewerk ${tenant.name}`} title="Bedrijf bewerken" onClick={() => { setOpen(true); dialog.current?.showModal(); }}><Pencil size={17} />{labeled && 'Bedrijf bewerken'}</button>
    <dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={`edit-title-${tenant.id}`} onClose={() => setOpen(false)} onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }
    }}>
      <span id={`edit-title-${tenant.id}`} className="sr-only">Bewerk {tenant.name}</span>
      <button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>
      {open && <TenantEditor tenant={tenant} company={company} onSaved={() => dialog.current?.close()} />}
    </dialog>
  </span>;
}
