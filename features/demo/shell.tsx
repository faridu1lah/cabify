"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { roles, roleHome, tenant } from "./fixtures";
import { useDemo } from "./store";
import type { Role } from "./types";

const navigation = [
  {
    href: "/boeken",
    label: "Rit boeken",
    roles: ["user", "driver", "planner", "admin"],
  },
  { href: "/account/ritten", label: "Mijn ritten", roles: ["user"] },
  { href: "/chauffeur", label: "Mijn werkdag", roles: ["driver"] },
  { href: "/beheer/planning", label: "Planning", roles: ["planner", "admin"] },
  { href: "/beheer/tarieven", label: "Tarieven", roles: ["admin"] },
  { href: "/beheer/instellingen", label: "Instellingen", roles: ["admin"] },
];
export function DemoShell({ children }: { children: React.ReactNode }) {
  const { state, storageAvailable, setRole, reset } = useDemo();
  const path = usePathname();
  const router = useRouter();
  if (path.startsWith("/boeken") || path.startsWith("/superadmin") || path.startsWith("/bedrijf") || path === "/login") return <>{children}</>;
  return (
    <>
      <a className="skip-link" href="#inhoud">
        Naar inhoud
      </a>
      <div className="demo-bar">
        <div className="page-width demo-controls">
          <span>
            <strong>Demo-omgeving</strong>
            <span className="demo-note">
              {" "}
              · Fictieve gegevens, geen echte ritten
            </span>
          </span>
          <div className="role-control">
            <Label htmlFor="demo-role">Bekijken als</Label>
            <Select
              value={state?.role ?? "user"}
              disabled={!state}
              onValueChange={(value) => {
                if (!value) return;
                const role = value as Role;
                setRole(role);
                router.push(roleHome[role]);
              }}
            >
              <SelectTrigger
                id="demo-role"
                className="w-36 bg-white text-foreground"
              >
                <SelectValue>{roles[state?.role ?? "user"]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {Object.entries(roles).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              disabled={!state}
              onClick={() => {
                reset();
                router.push("/boeken");
              }}
            >
              Demo herstellen
            </Button>
          </div>
        </div>
      </div>
      <header className="site-header">
        <div className="page-width header-inner">
          <Link
            href="/boeken"
            className="brand"
            aria-label={`${tenant.name}, naar boeken`}
          >
            <span className="brand-mark">
              B<span>.</span>
            </span>
            <span>
              {tenant.name}
              <small>Jouw rit. Goed geregeld.</small>
            </span>
          </Link>
          <nav aria-label="Hoofdnavigatie">
            {navigation
              .filter((item) => item.roles.includes(state?.role ?? "user"))
              .map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={path === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
          </nav>
        </div>
      </header>
      <main id="inhoud" className="page-width main-content">
        {!storageAvailable && (
          <p role="status" className="notice">
            Sessieopslag is niet beschikbaar. De demo blijft werken, maar
            wijzigingen verdwijnen na verversen.
          </p>
        )}
        {children}
      </main>
      <footer className="page-width site-footer">
        <span>{tenant.name} · Den Bosch en omgeving</span>
        <span>Demoversie · Betalen bij de chauffeur</span>
      </footer>
    </>
  );
}
export function RoleGate({
  allowed,
  children,
}: {
  allowed: Role[];
  children: React.ReactNode;
}) {
  const { state } = useDemo();
  if (!state)
    return (
      <p role="status" className="notice">
        Demo laden…
      </p>
    );
  if (!allowed.includes(state.role))
    return (
      <section className="empty-state">
        <p className="eyebrow">Demo-toegang</p>
        <h1>Dit scherm hoort bij een andere rol</h1>
        <p>
          Wissel bovenaan naar {allowed.map((role) => roles[role]).join(" of ")}{" "}
          om dit scherm te bekijken. Dit is een demosimulatie, geen echte
          autorisatie.
        </p>
        <Button
          render={<Link href={roleHome[state.role]} />}
          nativeButton={false}
        >
          Naar mijn overzicht
        </Button>
      </section>
    );
  return children;
}
