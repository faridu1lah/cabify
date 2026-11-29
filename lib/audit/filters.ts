import { pickupInstant } from '@/features/booking/data';
export function auditDateRange(from: string, to: string) {
  const start = from ? pickupInstant(from, '00:00') : null;
  const last = to ? pickupInstant(to, '00:00') : null;
  if ((from && !start) || (to && !last) || (from && to && from > to)) throw new Error('Kies geldige datums; de einddatum mag niet vóór de begindatum liggen.');
  let end: Date | null = null;
  if(to){const day=new Date(`${to}T12:00:00Z`);day.setUTCDate(day.getUTCDate()+1);end=pickupInstant(day.toISOString().slice(0,10),'00:00');if(!end)throw new Error('Ongeldige einddatum.');}
  return {...(start?{gte:start}:{}),...(end?{lt:end}:{})};
}
