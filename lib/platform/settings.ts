import 'server-only';
import { getDb } from '@/lib/db/client';
export async function getPlatformSettings(){
 const saved=await getDb().platformSettings.findUnique({where:{id:'platform'}});
 return saved ?? {id:'platform',name:'Cabfiy',contactEmail:null,contactPhone:null,defaultBookingPolicy:'REQUEST' as const,minimumLeadTimeMinutes:60,bookingHorizonDays:365,domainTarget:process.env.TENANT_DOMAIN_TARGET??null,domainIps:process.env.TENANT_DOMAIN_IPS??null,updatedAt:null};
}
