'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { RoleGate } from '@/features/demo/shell';
import { useDemo } from '@/features/demo/store';
import { customer, drivers, vehicles } from '@/features/demo/fixtures';
import type { Booking } from '@/features/demo/types';
import { dayKey, euro, localDate } from '@/lib/format';

const statuses: Record<Booking['status'], string> = { confirmed: 'Bevestigd', assigned: 'Chauffeur toegewezen', picked_up: 'Onderweg', completed: 'Afgerond', cancelled: 'Geannuleerd' };
export function Trips({ mode }: { mode: 'user' | 'driver' | 'planner' }) {
  const { state, setDriver } = useDemo();
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<Booking | null>(null);
  const chosenDate = date || (state ? dayKey(new Date()) : '');
  const bookings = state?.bookings.filter(booking => {
    if (mode === 'user' && booking.customerId !== customer.id) return false;
    if (mode === 'driver' && !state.assignments.some(assignment => assignment.bookingId === booking.id && assignment.driverId === state.driverId)) return false;
    return (mode === 'user' || dayKey(booking.pickupAt) === chosenDate) && (status === 'all' || status === booking.status);
  }).sort((a, b) => a.pickupAt.localeCompare(b.pickupAt)) ?? [];
  return <RoleGate allowed={mode === 'planner' ? ['planner', 'admin'] : [mode]}><div className="page-heading"><p className="eyebrow">{mode === 'user' ? `Welkom, ${customer.name}` : 'Demo-remise · Den Bosch'}</p><h1>{mode === 'user' ? 'Mijn ritten' : mode === 'driver' ? 'Mijn werkdag' : 'Ritplanning'}</h1><p>{mode === 'user' ? 'Al je reizen op één plek.' : 'Overzicht van de ritten en hun huidige status.'}</p></div><div className="filter-bar">{mode !== 'user' && <div><Label htmlFor="trip-date">Dag</Label><Input id="trip-date" type="date" value={chosenDate} onChange={event => setDate(event.target.value)} /></div>}{mode === 'driver' && <div><Label htmlFor="driver">Chauffeur</Label><Select value={state?.driverId} onValueChange={value => { if (value) setDriver(value); }}><SelectTrigger id="driver"><SelectValue>{drivers.find(driver => driver.id === state?.driverId)?.name}</SelectValue></SelectTrigger><SelectContent>{drivers.map(driver => <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>)}</SelectContent></Select></div>}<div><Label htmlFor="status">Status</Label><Select value={status} onValueChange={value => { if (value) setStatus(value); }}><SelectTrigger id="status"><SelectValue>{status === 'all' ? 'Alle statussen' : statuses[status as Booking['status']]}</SelectValue></SelectTrigger><SelectContent><SelectItem value="all">Alle statussen</SelectItem>{Object.entries(statuses).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div><p className="text-sm text-muted-foreground">{bookings.length} {bookings.length === 1 ? 'rit' : 'ritten'}</p></div><div className="trip-list">{bookings.map(booking => <Card key={booking.id}><CardHeader><div className="trip-heading"><CardTitle>{localDate(booking.pickupAt)}</CardTitle><span className="pill">{statuses[booking.status]}</span></div></CardHeader><CardContent className="trip-content"><div><p><strong>A</strong> · {booking.pickup.name}</p><p><strong>B</strong> · {booking.destination.name}</p><p className="text-sm text-muted-foreground">{booking.id} · {vehicles.find(vehicle => vehicle.id === booking.vehicleClassId)?.name} · {booking.passengers} personen</p></div><div className="trip-actions"><strong>{euro(booking.price.totalCents)}</strong><Button variant="outline" onClick={() => setSelected(booking)}>Ritdetails</Button></div></CardContent></Card>)}</div>{!bookings.length && <div className="empty-state"><h2>Geen ritten gevonden</h2><p>{mode === 'user' ? 'Er zijn nog geen ritten met deze status.' : 'Kies een andere dag, chauffeur of status om meer ritten te bekijken.'}</p><Button variant="outline" onClick={() => { setDate(''); setStatus('all'); }}>Filters herstellen</Button></div>}<Sheet open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><SheetContent className="overflow-y-auto"><SheetHeader><SheetTitle>Rit {selected?.id}</SheetTitle><SheetDescription>Fictieve rit · Tijdzone Europe/Amsterdam</SheetDescription></SheetHeader>{selected && <div className="space-y-6 px-4 pb-6"><p className="pill">{statuses[selected.status]}</p><dl className="detail-list"><dt>Ophaaltijd</dt><dd>{localDate(selected.pickupAt)}</dd><dt>Ophaallocatie</dt><dd>{selected.pickup.address}</dd><dt>Bestemming</dt><dd>{selected.destination.address}</dd><dt>Voertuig</dt><dd>{vehicles.find(vehicle => vehicle.id === selected.vehicleClassId)?.name}</dd><dt>Chauffeur</dt><dd>{drivers.find(driver => state?.assignments.some(assignment => assignment.bookingId === selected.id && assignment.driverId === driver.id))?.name ?? 'Nog niet toegewezen'}</dd><dt>Vastgelegd totaal</dt><dd>{euro(selected.price.totalCents)} · Betalen bij de chauffeur</dd></dl><p className="notice">Toewijzen, annuleren en ritstatus wijzigen volgen in de volgende bouwstappen.</p></div>}</SheetContent></Sheet></RoleGate>;
}
