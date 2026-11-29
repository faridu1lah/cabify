import { Suspense } from 'react';
import { requireAdmin } from '@/lib/auth/session';
import { getPlatformSettings } from '@/lib/platform/settings';
import { PlatformShell } from '@/features/platform/shell';
import { SettingsForm } from '@/features/platform/settings-form';
async function Content(){
 const admin=await requireAdmin();const settings=await getPlatformSettings();
 return <PlatformShell user={{name:admin.name,email:admin.email}}><main className="pf-dashboard"><div className="pf-page-heading"><div><p className="pf-eyebrow">PLATFORMINSTELLINGEN</p><h1>De basis van uw platform<span className="pf-amber">.</span></h1><p className="pf-muted">Beheer centrale gegevens, standaardwaarden en domeinconfiguratie.</p></div></div><SettingsForm settings={{name:settings.name,contactEmail:settings.contactEmail,contactPhone:settings.contactPhone,defaultBookingPolicy:settings.defaultBookingPolicy,minimumLeadTimeMinutes:settings.minimumLeadTimeMinutes,bookingHorizonDays:settings.bookingHorizonDays,domainTarget:settings.domainTarget,domainIps:settings.domainIps,version:settings.updatedAt?.toISOString()??''}}/></main></PlatformShell>;
}
export default function Page(){return <Suspense fallback={<p>Instellingen laden…</p>}><Content/></Suspense>;}
