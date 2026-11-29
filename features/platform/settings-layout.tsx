import { Suspense } from 'react';
import { getPlatformSettings } from '@/lib/platform/settings';
import { PlatformBranding } from './branding-context';
async function Branding({children}:{children:React.ReactNode}){const settings=await getPlatformSettings();return <PlatformBranding value={{name:settings.name,contactEmail:settings.contactEmail,contactPhone:settings.contactPhone}}>{children}</PlatformBranding>;}
export function SettingsLayout({children}:{children:React.ReactNode}){return <Suspense fallback={<p>Platform laden…</p>}><Branding>{children}</Branding></Suspense>;}
