'use client';
import { useActionState, useState } from 'react';
import { Mail, KeyRound, ShieldCheck } from 'lucide-react';
import { requestCode, verifyCode, type LoginState } from '@/lib/auth/actions';

export function LoginForm({ enabled }: { enabled: boolean }) {
  const [request, requestAction, requesting] = useActionState<LoginState, FormData>(requestCode, {});
  const [verify, verifyAction, verifying] = useActionState<LoginState, FormData>(verifyCode, {});
  const [restart, setRestart] = useState(false);
  const showCode = request.challengeId && !restart;
  return <section className="pf-login-card"><div className="pf-icon"><KeyRound size={24} /></div><p className="pf-eyebrow">WELKOM BIJ CABFIY</p><h1>{showCode ? 'Controleer uw code.' : 'Goed u weer te zien.'}</h1><p className="pf-muted pf-intro">{showCode ? `Vul de code in voor ${request.email}.` : 'Log in om uw bedrijf of het platform te beheren. Een wachtwoord is niet nodig.'}</p>
    {showCode ? <><div className="pf-demo-code" role="status"><span>Uw demo-inlogcode</span><strong>{request.demoCode}</strong><small>10 minuten geldig · er is nog geen e-mail verstuurd</small></div><form action={verifyAction} className="pf-form"><input type="hidden" name="challengeId" value={request.challengeId} /><label htmlFor="code">Inlogcode</label><input id="code" name="code" className="pf-code-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="000000" required autoFocus />{verify.error && <p className="pf-error" role="alert">{verify.error}</p>}<button className="pf-primary" disabled={verifying}>{verifying ? 'Inloggen…' : 'Inloggen'}</button><button type="button" className="pf-text-button" onClick={() => setRestart(true)}>Ander e-mailadres of nieuwe code</button></form></> : <form action={data => { setRestart(false); requestAction(data); }} className="pf-form"><label htmlFor="email">E-mailadres</label><div className="pf-input-icon"><Mail size={18} /><input id="email" name="email" type="email" autoComplete="email" defaultValue="" placeholder="naam@bedrijf.nl" required /></div>{request.error && <p className="pf-error" role="alert">{request.error}</p>}<button className="pf-primary" disabled={requesting || !enabled}>{requesting ? 'Code aanvragen…' : 'Ontvang een inlogcode'}</button><p className="pf-helper">{enabled ? 'Gebruik het e-mailadres van uw beheerdersaccount. De code verschijnt voorlopig op het scherm; er wordt geen e-mail verstuurd.' : 'Inloggen is nog niet beschikbaar in deze omgeving.'}</p></form>}
    <div className="pf-login-foot"><ShieldCheck size={16} /> Voor bedrijfsbeheerders en platformbeheerders</div></section>;
}
