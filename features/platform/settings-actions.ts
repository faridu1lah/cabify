'use server';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { getPlatformSettings } from '@/lib/platform/settings';
import { normalizeHostname } from '@/lib/tenancy/hostname';
import { publicAddress } from '@/lib/tenancy/domain-check';
import { isIP } from 'node:net';
import { revalidatePath } from 'next/cache';
import type { TenantState } from './actions';
export async function savePlatformSettings(_state:TenantState,form:FormData):Promise<TenantState>{
 const admin=await requireAdmin();const read=(key:string)=>String(form.get(key)??'').trim();
 const name=read('name'),contactEmail=read('contactEmail').toLowerCase(),contactPhone=read('contactPhone');
 const policy=read('defaultBookingPolicy'),lead=read('minimumLeadTimeMinutes'),horizon=read('bookingHorizonDays');
 const target=read('domainTarget'),ips=read('domainIps').split(/[\s,]+/).filter(Boolean);
 if(name.length<2||name.length>100||contactPhone.length>32||contactEmail.length>254||(contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)))return {error:'Controleer platformnaam en contactgegevens.'};
 if(!['REQUEST','INSTANT'].includes(policy)||!/^\d+$/.test(lead)||!/^\d+$/.test(horizon)||Number(lead)>525600||Number(horizon)<1||Number(horizon)>3650)return {error:'Kies een geldig boekingsbeleid, 0–525600 minuten voorbereiding en 1–3650 dagen vooruitboeken.'};
 if((target&&!normalizeHostname(target))||ips.some(ip=>isIP(ip)!==4||!publicAddress(ip))||ips.join(',').length>500)return {error:'Gebruik een geldige CNAME-hostnaam zonder protocol en uitsluitend publieke IPv4-adressen.'};
 const data={name,contactEmail:contactEmail||null,contactPhone:contactPhone||null,defaultBookingPolicy:policy as 'REQUEST'|'INSTANT',minimumLeadTimeMinutes:Number(lead),bookingHorizonDays:Number(horizon),domainTarget:target?normalizeHostname(target):null,domainIps:[...new Set(ips)].join(',')||null};
 try{
  const initial=await getPlatformSettings();
  await getDb().$transaction(async tx=>{
   await tx.$queryRaw`SELECT pg_advisory_xact_lock(83274191)::text`;
   const previous=await tx.platformSettings.findUnique({where:{id:'platform'}});
   if((previous?.updatedAt.toISOString()??'')!==read('version'))throw new Error('STALE');
   const saved=await tx.platformSettings.upsert({where:{id:'platform'},create:{id:'platform',...data},update:data});
   const old=previous??initial;
   if(old.domainTarget!==data.domainTarget || old.domainIps!==data.domainIps){
    await tx.tenantDomain.updateMany({data:{dnsStatus:'UNCHECKED',httpsStatus:'UNCHECKED',checkedAt:null,certificateExpiresAt:null}});
   }
   const before={name:old.name,contactEmail:old.contactEmail,contactPhone:old.contactPhone,defaultBookingPolicy:old.defaultBookingPolicy,minimumLeadTimeMinutes:old.minimumLeadTimeMinutes,bookingHorizonDays:old.bookingHorizonDays,domainTarget:old.domainTarget,domainIps:old.domainIps};
   await tx.auditLog.create({data:{actorUserId:admin.id,actorName:admin.name,actorEmail:admin.email,action:'platform.settings.updated',entityType:'PlatformSettings',entityId:saved.id,metadata:{before,after:data}}});
  });
 }catch{return {error:'Opslaan is niet gelukt of de instellingen zijn intussen gewijzigd. Vernieuw de pagina en probeer opnieuw.'};}
 revalidatePath('/','layout');return {success:'Platforminstellingen opgeslagen.'};
}
