import { ChevronRight } from 'lucide-react';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/session';
import { getDb } from '@/lib/db/client';
import { PlatformShell } from '@/features/platform/shell';
import { UserDialog } from '@/features/platform/user-dialog';
const roles:Record<string,string>={ADMIN:'Beheerder',OWNER:'Eigenaar',DRIVER:'Chauffeur',DISPATCHER:'Planner'};
async function Content({params}:{params:Promise<{id:string}>}){
 const admin=await requireAdmin();const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))notFound();
 const user=await getDb().user.findUnique({where:{id},include:{memberships:{include:{tenant:{select:{id:true,name:true,status:true}}}},sessions:{where:{expiresAt:{gt:new Date()}},select:{id:true,createdAt:true,expiresAt:true},orderBy:{createdAt:'desc'}}}});
 if(!user)notFound();
 const data={id:user.id,name:user.name,email:user.email,version:user.updatedAt.toISOString(),emailLocked:!!user.authSubject||admin.id===user.id};
 const date=(value:Date)=>new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Amsterdam'}).format(value);
 return <PlatformShell user={{name:admin.name,email:admin.email}}><main className="pf-dashboard"><Link className="pf-back-link" href="/superadmin/gebruikers">Alle gebruikers</Link><div className="pf-page-heading"><div><p className="pf-eyebrow">GEBRUIKERSBEHEER</p><h1>{user.name??user.email}</h1><p className="pf-muted">{user.email} · {user.platformRole==='SUPERADMIN'?'Superadmin':'Gebruiker'}{admin.id===user.id?' · Uw account':''}</p></div><div className="pf-status-actions"><UserDialog user={data} operation="edit"/><UserDialog user={data} operation={user.disabledAt?'unblock':'block'} disabled={admin.id===user.id}/></div></div>
 <section className="pf-card pf-detail-info"><h2>Account en toegang</h2><dl className="pf-detail-fields"><div><dt>Status</dt><dd>{user.disabledAt?`Geblokkeerd sinds ${date(user.disabledAt)}`:'Actief account'}</dd></div><div><dt>Aangemaakt</dt><dd>{date(user.createdAt)}</dd></div><div><dt>Toegang tot bedrijven</dt><dd>Blokkeren geldt voor alle bedrijven. Een actief account heeft daarnaast een actieve bedrijfsrol en een toegankelijk bedrijf nodig.</dd></div><div><dt>Login</dt><dd>{user.authSubject?'Externe loginprovider':'E-mailcode'}</dd></div></dl></section>
 <section className="pf-card pf-tenants pf-detail-section"><div className="pf-list-heading"><h2>Bedrijfsrollen</h2></div>{user.memberships.length?<div className="pf-table-wrap"><table><thead><tr><th>Bedrijf</th><th>Rol</th><th>Toegang</th></tr></thead><tbody>{user.memberships.map(member=><tr key={member.id}><td><Link href={`/superadmin/tenants/${member.tenantId}`}>{member.tenant.name} <ChevronRight size={15} strokeWidth={1.75} aria-hidden="true" className="pf-link-icon" /></Link></td><td>{roles[member.role]??member.role}</td><td>{user.disabledAt?'Account geblokkeerd':member.status!=='ACTIVE'?'Bedrijfsrol niet actief':!['ACTIVE','DRAFT'].includes(member.tenant.status)?'Bedrijf niet toegankelijk':member.role==='DRIVER'?'Chauffeurslogin volgt later':'Actief'}</td></tr>)}</tbody></table></div>:<div className="pf-detail-empty">Geen bedrijfsrollen gekoppeld.</div>}</section>
 <section className="pf-card pf-tenants pf-detail-section"><div className="pf-list-heading"><div><h2>Actieve sessies <span className="pf-count">{user.sessions.length}</span></h2><p className="pf-muted">Intrekken stopt toegang bij het volgende serververzoek.{admin.id===user.id?' Alle sessies intrekken meldt u ook zelf af.':''}</p></div><UserDialog user={data} operation="revoke"/></div>{user.sessions.length?<div className="pf-table-wrap"><table><thead><tr><th>Ingelogd op</th><th>Geldig tot</th><th>Actie</th></tr></thead><tbody>{user.sessions.map(session=><tr key={session.id}><td>{date(session.createdAt)}</td><td>{date(session.expiresAt)}</td><td><UserDialog user={data} operation="revoke-one" sessionId={session.id}/></td></tr>)}</tbody></table></div>:<div className="pf-detail-empty">Geen actieve sessies.</div>}</section>
 </main></PlatformShell>;
}
export default function Page(props:{params:Promise<{id:string}>}){return <Suspense fallback={<p>Gebruiker laden…</p>}><Content {...props}/></Suspense>;}
