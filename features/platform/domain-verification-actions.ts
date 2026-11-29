'use server';
import { getPlatformSettings } from '@/lib/platform/settings';
import { randomBytes } from 'node:crypto';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { assertTenantWrite } from '@/lib/tenancy/write-access';
import { requireFeature } from '@/lib/billing/entitlements';
import { tokenHash,domainTarget,domainAddresses,inspectDomain } from '@/lib/tenancy/domain-check';
import { isLocalDomain } from '@/lib/tenancy/hostname';
import { revalidatePath } from 'next/cache';
import type { TenantState } from './actions';
export async function verifyDomain(_state:TenantState,form:FormData):Promise<TenantState>{
 const actor=await requireAdmin();const id=String(form.get('id')??'');
 if(!/^[0-9a-f-]{36}$/i.test(id))return {error:'Ongeldig domein.'};
 const db=getDb();const domain=await db.tenantDomain.findUnique({where:{id}});
 if(!domain)return {error:'Domein niet gevonden.'};
 try{
  if(isLocalDomain(domain.hostname))return {error:'Een lokaal domein gebruikt geen publieke DNS of HTTPS. Het werkt alleen in development.'};
  if(domain.status==='DISABLED')return {error:'Schakel het domein eerst in via de tenantdetailpagina.'};
  if(!domain.verificationRecord||!domain.verificationTokenHash){
   await db.$transaction(async tx=>{await assertTenantWrite(tx,domain.tenantId,actor);await requireFeature(tx,domain.tenantId,'customDomain');const record=`cabfiy-verification=${randomBytes(24).toString('hex')}`;const updated=await tx.tenantDomain.updateMany({where:{id,updatedAt:domain.updatedAt},data:{verificationRecord:record,verificationTokenHash:tokenHash(record),status:'PENDING',verifiedAt:null,dnsStatus:'UNCHECKED',httpsStatus:'UNCHECKED',checkedAt:null,certificateExpiresAt:null}});if(updated.count!==1)throw new Error('STALE');});
  }else{
   if(domain.checkedAt&&Date.now()-domain.checkedAt.getTime()<15000)return {error:'Wacht 15 seconden voordat u opnieuw controleert.'};
   // Check access before network activity, then recheck under lock when saving.
   await db.$transaction(async tx=>{await assertTenantWrite(tx,domain.tenantId,actor);await requireFeature(tx,domain.tenantId,'customDomain');});
   const settings=await getPlatformSettings();
   const result=await inspectDomain(domain.hostname,domain.verificationTokenHash,domainTarget(settings.domainTarget??''),domainAddresses(settings.domainIps??''));
   await db.$transaction(async tx=>{
    await assertTenantWrite(tx,domain.tenantId,actor);await requireFeature(tx,domain.tenantId,'customDomain');
    const updated=await tx.tenantDomain.updateMany({where:{id,updatedAt:domain.updatedAt,status:{not:'DISABLED'}},data:{status:result.verified?'VERIFIED':'PENDING',verifiedAt:result.verified?domain.verifiedAt??new Date():null,dnsStatus:result.dnsStatus,httpsStatus:result.httpsStatus,certificateExpiresAt:result.certificateExpiresAt,checkedAt:new Date()}});
    if(updated.count!==1)throw new Error('STALE');
    await tx.auditLog.create({data:{actorUserId:actor.id,actorName:actor.name,actorEmail:actor.email,tenantId:domain.tenantId,action:'domain.checked',entityType:'TenantDomain',entityId:id,metadata:{actorId:actor.id,verified:result.verified,dns:result.dnsStatus,https:result.httpsStatus}}});
   });
  }
 }catch{return {error:'Controle niet opgeslagen. Controleer pakket/toegang en vernieuw de pagina.'};}
 revalidatePath('/superadmin/domeinen');revalidatePath(`/superadmin/tenants/${domain.tenantId}`);
 return {success:domain.verificationRecord?'Controle afgerond. De statussen zijn bijgewerkt.':'TXT-record aangemaakt. Voeg dit toe bij uw DNS-provider en controleer daarna opnieuw.'};
}
