'use client';
import Link from 'next/link';
import { usePlatformBranding } from './branding-context';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { LayoutDashboard, Building2, Layers3, Users, Globe2, History, Settings, Menu, X } from 'lucide-react';
const items = [
  { href: '/superadmin', label: 'Overzicht', icon: LayoutDashboard },
  { href: '/superadmin/tenants', label: 'Bedrijven', icon: Building2 },
  { href: '/superadmin/abonnementen', label: 'Abonnementen', icon: Layers3 },
  { href: '/superadmin/gebruikers', label: 'Gebruikers', icon: Users },
  { href: '/superadmin/domeinen', label: 'Domeinen', icon: Globe2 },
  { href: '/superadmin/activiteiten', label: 'Activiteiten', icon: History },
  { href: '/superadmin/instellingen', label: 'Instellingen', icon: Settings },
];
export function Sidebar() {
  const branding = usePlatformBranding();
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const navigation = <><p className="pf-sidebar-label">PLATFORMBEHEER</p><nav aria-label="Superadminnavigatie">{items.map(({ href, label, icon: Icon }) => {
    const active = href === '/superadmin' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return <Link key={href} href={href} aria-current={active ? 'page' : undefined} onClick={() => dialog.current?.close()}><Icon size={19} /><span>{label}</span></Link>;
  })}</nav><p className="pf-sidebar-note">{branding.name} · Superadmin</p></>;
  return <><aside className="pf-sidebar">{navigation}</aside><button type="button" className="pf-mobile-menu pf-header-icon" aria-label="Navigatie openen" onClick={() => dialog.current?.showModal()}><Menu size={21} /></button><dialog ref={dialog} className="pf-nav-dialog" aria-label="Platformnavigatie"><button type="button" className="pf-header-icon" aria-label="Navigatie sluiten" onClick={() => dialog.current?.close()}><X size={21} /></button>{navigation}</dialog></>;
}
