'use server';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { Prisma } from '@/generated/prisma/client';
import { revalidatePath } from 'next/cache';
import type { TenantState } from './actions';
class UserManagementError extends Error {}
export async function manageUser(_state: TenantState, form: FormData): Promise<TenantState> {
  const admin = await requireAdmin();
  const id=String(form.get('id')??''), operation=String(form.get('operation')??'');
  if (!/^[0-9a-f-]{36}$/i.test(id) || !['edit','block','unblock','revoke','revoke-one'].includes(operation)) return {error:'Ongeldige gebruikersactie.'};
  try {
    await getDb().$transaction(async tx=>{
      // Serialize admin changes, including concurrent attempts to block one another.
      await tx.$queryRaw`SELECT id FROM "User" WHERE "platformRole" = 'SUPERADMIN' ORDER BY id FOR UPDATE`;
      const actor=await tx.user.findUnique({where:{id:admin.id}});
      if (!actor || actor.disabledAt || actor.platformRole!=='SUPERADMIN') throw new UserManagementError('Geen beheertoegang.');
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${id}::uuid FOR UPDATE`;
      const user=await tx.user.findUnique({where:{id}});
      if (!user) throw new UserManagementError('Gebruiker niet gevonden.');
      if (user.updatedAt.toISOString()!==String(form.get('version')??'')) throw new UserManagementError('Deze gebruiker is intussen gewijzigd. Vernieuw de pagina.');
      let revoke=false;
      let revokedSessions=0;
      if(operation==='edit') {
        const name=String(form.get('name')??'').trim(), email=String(form.get('email')??'').trim().toLowerCase();
        if(name.length<2 || name.length>160 || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new UserManagementError('Vul een naam en geldig e-mailadres in.');
        if(user.authSubject && email!==user.email) throw new UserManagementError('Het e-mailadres wordt door de externe loginprovider beheerd.');
        if(id===admin.id && email!==user.email) throw new UserManagementError('Uw eigen loginadres kan hier niet worden gewijzigd.');
        revoke=email!==user.email;
        await tx.user.update({where:{id},data:{name,email,...(revoke?{emailVerifiedAt:null}:{})}});
      } else if(operation==='block' || operation==='unblock') {
        if(operation==='block' && id===admin.id) throw new UserManagementError('U kunt uw eigen account niet blokkeren.');
        if(operation==='block' && user.platformRole==='SUPERADMIN' && !user.disabledAt && await tx.user.count({where:{platformRole:'SUPERADMIN',disabledAt:null}})<=1) throw new UserManagementError('De laatste actieve superadmin kan niet worden geblokkeerd.');
        await tx.user.update({where:{id},data:{disabledAt:operation==='block'?new Date():null}}); revoke=operation==='block';
      } else if(operation==='revoke-one') {
        const sessionId=String(form.get('sessionId')??'');
        if(!/^[0-9a-f-]{36}$/i.test(sessionId)) throw new UserManagementError('Ongeldige sessie.');
        revokedSessions=(await tx.authSession.deleteMany({where:{id:sessionId,userId:id}})).count;
      } else revoke=true;
      if(revoke){
        revokedSessions=(await tx.authSession.deleteMany({where:{userId:id}})).count;
        await tx.loginChallenge.updateMany({where:{userId:id,consumedAt:null},data:{consumedAt:new Date()}});
      }
      const after=await tx.user.findUniqueOrThrow({where:{id}});
      await tx.auditLog.create({data:{actorUserId:admin.id,actorName:admin.name,actorEmail:admin.email,action:`user.${operation}`,entityType:'User',entityId:id,metadata:{before:{name:user.name,email:user.email,blocked:!!user.disabledAt},after:{name:after.name,email:after.email,blocked:!!after.disabledAt},revokedSessions}}});
    });
  } catch(error) {
    if(error instanceof Prisma.PrismaClientKnownRequestError) return {error:error.code==='P2002'?'Dit e-mailadres is al in gebruik.':'Opslaan is niet gelukt. Vernieuw de pagina en probeer opnieuw.'};
    return {error:error instanceof UserManagementError?error.message:'Gebruikersactie mislukt. Vernieuw de pagina en probeer opnieuw.'};
  }
  revalidatePath('/superadmin/gebruikers');revalidatePath(`/superadmin/gebruikers/${id}`);
  revalidatePath('/superadmin/tenants');
  return {success:'Gebruiker bijgewerkt.'};
}
