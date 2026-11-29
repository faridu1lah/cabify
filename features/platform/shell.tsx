'use client';
import Link from 'next/link';
import { usePlatformBranding } from './branding-context';
import { Sidebar } from './sidebar';
import { useId, useSyncExternalStore } from 'react';
import { CircleUserRound, LogOut, Moon, Sun } from 'lucide-react';
import { logout } from '@/lib/auth/actions';
import '@/features/booking/booking.css';
import './platform.css';

const themeKey = 'cabfiy-platform-theme';
function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('cabfiy-theme', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('cabfiy-theme', callback);
  };
}
let temporaryTheme = 'dark';
function readTheme() {
  try { return localStorage.getItem(themeKey) ?? temporaryTheme; } catch { return temporaryTheme; }
}

export function PlatformShell({ children, user, company = false }: { children: React.ReactNode; user?: { name: string | null; email: string }; company?: boolean }) {
  const branding = usePlatformBranding();
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => 'dark');
  const menuId = useId();
  const light = theme === 'light';
  function toggleTheme() {
    temporaryTheme = light ? 'dark' : 'light';
    try { localStorage.setItem(themeKey, temporaryTheme); } catch { /* Keep the switch usable without browser storage. */ }
    window.dispatchEvent(new Event('cabfiy-theme'));
  }
  return <div className={`booking-app platform-app${light ? ' bk-light' : ''}`}><header className="pf-header"><Link href={company ? "/company" : "/superadmin"} className="pf-logo" aria-label={`${branding.name} platform`}><span>{branding.name.charAt(0).toLowerCase()}<span>.</span></span>{branding.name}<span className="pf-platform-label">{company ? 'BEDRIJF' : 'PLATFORM'}</span></Link><div className="pf-header-actions">
    <button type="button" className="pf-header-icon" onClick={toggleTheme} aria-label={light ? 'Donker thema inschakelen' : 'Licht thema inschakelen'} title={light ? 'Donker thema' : 'Licht thema'}>{light ? <Moon size={21} /> : <Sun size={21} />}</button>
    {user ? <><button type="button" className="pf-header-icon" popoverTarget={menuId} aria-label="Gebruikersmenu" title="Mijn account"><CircleUserRound size={23} /></button><div id={menuId} popover="auto" className="pf-user-popover"><div className="pf-user-details"><strong>{user.name ?? 'Beheerder'}</strong><span>{user.email}</span><small>{company ? 'Bedrijfsbeheerder' : 'Superadmin'}</small></div><form action={logout}><button type="submit" className="pf-user-logout"><LogOut size={17} />Uitloggen</button></form></div></> : <Link href="/login" className="pf-header-icon" aria-label="Inloggen" title="Inloggen"><CircleUserRound size={23} /></Link>}
  </div></header>{user && !company ? <div className="pf-workspace"><Sidebar /><div className="pf-workspace-content">{children}</div></div> : children}<footer className="pf-footer"><span>© {branding.name}</span><span>{branding.contactEmail ? <a href={`mailto:${branding.contactEmail}`}>{branding.contactEmail}</a> : 'Uw bedrijven. Eén overzicht.'}{branding.contactPhone && <> · <a href={`tel:${branding.contactPhone}`}>{branding.contactPhone}</a></>}</span></footer></div>;
}
