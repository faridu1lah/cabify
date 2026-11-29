'use client';
import { useActionState } from 'react';
import { verifyDomain } from './domain-verification-actions';
import type { TenantState } from './actions';
export function DomainVerification({id,disabled,record}:{id:string;disabled:boolean;record:boolean}){
 const [state,action,pending]=useActionState<TenantState,FormData>(verifyDomain,{});
 return <form action={action}><input type="hidden" name="id" value={id}/><button className="pf-primary" disabled={disabled||pending}>{pending?'Controleren…':record?'DNS en HTTPS controleren':'Verificatie starten'}</button>{state.error&&<p role="alert" className="pf-error">{state.error}</p>}{state.success&&<p role="status" className="pf-success">{state.success}</p>}</form>;
}
