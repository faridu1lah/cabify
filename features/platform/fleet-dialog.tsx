'use client';
import { startTransition, useActionState, useId, useRef, useState } from 'react';
import { Car, Users, Plus, Pencil, Save, X, ChevronDown } from 'lucide-react';
import { saveDriver, saveVehicle } from './fleet-actions';
import { vehicleIcons } from './vehicle-icons';
import type { TenantState } from './actions';

type VehicleClass = { id: string; name: string; passengers: number; luggage: number };
type FleetRecord = { id: string; name: string; isActive: boolean; phone?: string | null; email?: string | null; registration?: string; vehicleClassId?: string; icon?: string };
type Props = { tenantId: string; kind: 'driver' | 'vehicle'; record?: FleetRecord; classes?: VehicleClass[]; disabled?: boolean };

export function FleetDialog(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const label = props.kind === 'driver' ? 'Chauffeur' : 'Auto';
  return <span onClick={event => event.stopPropagation()}>
    <button type="button" disabled={props.disabled} className={props.record ? 'pf-edit-button' : 'pf-primary'} aria-label={props.record ? `Bewerk ${props.record.name}` : `${label} toevoegen`} onClick={() => { setOpen(true); dialog.current?.showModal(); }}>{props.record ? <Pencil size={17} /> : <><Plus size={17} />{label} toevoegen</>}</button>
    <dialog ref={dialog} className="pf-tenant-dialog" aria-labelledby={titleId} onClose={() => setOpen(false)} onClick={event => {
      if (event.target === event.currentTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.current?.close();
      }
    }}>
      <button type="button" className="pf-dialog-close" aria-label="Popup sluiten" onClick={() => dialog.current?.close()}><X size={20} /></button>
      {open && <FleetForm {...props} titleId={titleId} onSaved={() => dialog.current?.close()} />}
    </dialog>
  </span>;
}
function FleetForm({ tenantId, kind, record, classes = [], titleId, onSaved }: Props & { titleId: string; onSaved: () => void }) {
  const vehicle = kind === 'vehicle';
  const label = vehicle ? 'Auto' : 'Chauffeur';
  const fieldId = useId();
  const [icon, setIcon] = useState(record?.icon ?? 'SEDAN');
  const [classId, setClassId] = useState(record?.vehicleClassId ?? classes[0]?.id ?? 'new');
  const [state, action, pending] = useActionState<TenantState, FormData>(async (previous, form) => {
    const result = await (vehicle ? saveVehicle : saveDriver)(previous, form);
    if (result.success) onSaved();
    return result;
  }, {});
  const selectedIcon = vehicleIcons.find(item => item.value === icon) ?? vehicleIcons[0];
  const SelectedIcon = selectedIcon.Icon;
  const selectedClass = classes.find(item => item.id === classId);
  return <section className="pf-card pf-new-tenant"><div className="pf-section-icon">{vehicle ? <Car size={20} /> : <Users size={20} />}</div><h2 id={titleId}>{label} {record ? 'bewerken' : 'toevoegen'}</h2><p className="pf-muted">{vehicle ? 'Vul de auto in en koppel deze aan een tariefklasse.' : 'Beheer de contactgegevens en beschikbaarheid.'}</p>
    <form className="pf-form" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); startTransition(() => action(data)); }}>
      <input type="hidden" name="tenantId" value={tenantId} /><input type="hidden" name="id" value={record?.id ?? ''} />
      <fieldset className="pf-editor-fields" disabled={pending}>
        <label htmlFor={`${fieldId}-name`}>{vehicle ? 'Auto · merk en model' : 'Naam'}</label>
        <div className={vehicle ? 'pf-vehicle-input-group' : undefined}>
          {vehicle && <div className="pf-icon-prepend" title={`Voertuigicoon: ${selectedIcon.label}`}><SelectedIcon size={30} /><ChevronDown size={12} /><select name="icon" aria-label="Voertuigicoon kiezen" value={icon} onChange={event => setIcon(event.target.value)}>{vehicleIcons.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>}
          <input id={`${fieldId}-name`} name="name" defaultValue={record?.name ?? ''} placeholder={vehicle ? 'Bijv. Mercedes E-Klasse' : 'Voor- en achternaam'} minLength={2} maxLength={vehicle ? 100 : 160} required />
        </div>
        {vehicle ? <><label htmlFor={`${fieldId}-registration`}>Kenteken</label><input id={`${fieldId}-registration`} name="registration" defaultValue={record?.registration ?? ''} maxLength={24} placeholder="AB-123-C" required />
          <div className="pf-class-heading"><span>Tariefklasse</span>{classes.length > 0 && <button type="button" className="pf-class-toggle" onClick={() => setClassId(classId === 'new' ? (record?.vehicleClassId ?? classes[0].id) : 'new')}>{classId === 'new' ? 'Bestaande klasse kiezen' : '+ Nieuwe klasse'}</button>}</div>
          <p className="pf-helper">Een klasse groepeert auto’s met dezelfde capaciteit en tarieven, zoals Comfort of Business.</p>
          {classId !== 'new' ? <><label className="sr-only" htmlFor={`${fieldId}-class`}>Bestaande tariefklasse</label><select id={`${fieldId}-class`} name="vehicleClassId" value={classId} onChange={event => setClassId(event.target.value)}>{classes.map(item => <option key={item.id} value={item.id}>{item.name} · {item.passengers} personen · {item.luggage} koffers</option>)}</select></> : <input type="hidden" name="vehicleClassId" value="new" />}
          {classId === 'new' ? <><label htmlFor={`${fieldId}-class-name`}>Naam nieuwe tariefklasse</label><input id={`${fieldId}-class-name`} name="className" placeholder="Bijv. Comfort" minLength={2} maxLength={100} required /><div className="pf-capacity-fields"><div><label htmlFor={`${fieldId}-passengers`}>Passagiers</label><input id={`${fieldId}-passengers`} name="passengers" type="number" min={1} max={100} step={1} defaultValue={4} required /></div><div><label htmlFor={`${fieldId}-luggage`}>Koffers</label><input id={`${fieldId}-luggage`} name="luggage" type="number" min={0} max={100} step={1} defaultValue={2} required /></div></div><p className="pf-helper">Deze klasse wordt samen met de auto opgeslagen. Stel daarna de prijzen in onder Tarieven.</p></> : <p className="pf-helper">Deze auto gebruikt de capaciteit en tarieven van {selectedClass?.name}.</p>}
        </> : <><label htmlFor={`${fieldId}-email`}>E-mailadres</label><input id={`${fieldId}-email`} name="email" type="email" maxLength={254} defaultValue={record?.email ?? ''} placeholder="chauffeur@bedrijf.nl" autoComplete="email" required /><label htmlFor={`${fieldId}-phone`}>Telefoonnummer <span className="pf-muted">(optioneel)</span></label><input id={`${fieldId}-phone`} name="phone" type="tel" maxLength={32} defaultValue={record?.phone ?? ''} placeholder="+31 6 12345678" /></>}
        <label htmlFor={`${fieldId}-status`}>Status</label><select id={`${fieldId}-status`} name="status" defaultValue={record?.isActive === false ? 'inactive' : 'active'}><option value="active">Actief</option><option value="inactive">Inactief</option></select>
        {!vehicle && <p className="pf-helper">Wordt gekoppeld aan een gebruikersaccount met de rol Chauffeur bij dit bedrijf. Inloggen voor chauffeurs volgt later.</p>}
        {state.error && <p role="alert" className="pf-error">{state.error}</p>}
        <button className="pf-primary" disabled={pending}><Save size={17} />{pending ? 'Opslaan…' : `${label} opslaan`}</button>
      </fieldset>
    </form>
  </section>;
}
