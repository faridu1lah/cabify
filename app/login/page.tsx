import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Building2, Layers3, Route } from 'lucide-react';
import { currentUser, loginDestination, demoLoginEnabled } from '@/lib/auth/session';
import { PlatformShell } from '@/features/platform/shell';
import { LoginForm } from '@/features/platform/login-form';
export const metadata = { title: 'Inloggen' };
async function LoginPageContent() {
  const user = await currentUser();
  const destination = user ? await loginDestination(user) : null;
  if (destination) redirect(destination);
  return <PlatformShell><main className="pf-login-layout"><section className="pf-login-story"><span className="pf-eyebrow">HET PLATFORM ACHTER DE RIT</span><h2>Ruimte om<br />vooruit te gaan<span>.</span></h2><p>Van het eerste taxibedrijf tot een groeiend netwerk. Alles begint met één helder overzicht.</p><div className="pf-story-graphic" aria-hidden="true"><div className="pf-orbit pf-orbit-one" /><div className="pf-orbit pf-orbit-two" /><span className="pf-graphic-core">c<span>.</span></span><span className="pf-graphic-node pf-node-one"><Building2 /></span><span className="pf-graphic-node pf-node-two"><Route /></span><span className="pf-graphic-node pf-node-three"><Layers3 /></span></div><div className="pf-story-caption"><span className="pf-small-line" /> Eén platform. Elk bedrijf zijn eigen merk.</div></section><div className="pf-login-form-wrap"><LoginForm enabled={demoLoginEnabled()} /></div></main></PlatformShell>;
}

export default function LoginPage() { return <Suspense fallback={<PlatformShell><main className="pf-dashboard" aria-busy="true">Laden…</main></PlatformShell>}><LoginPageContent /></Suspense>; }
