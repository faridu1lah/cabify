import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoShell } from "@/features/demo/shell";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Cabfiy",
  title: {
    default: "Cabfiy · White-label taxiplatform",
    template: "%s · Cabfiy",
  },
  description: "Cabfiy: het white-label boekings- en beheerplatform voor taxibedrijven.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body>
        <Suspense fallback={<main aria-busy="true">Boeking laden…</main>}>
          <DemoShell>{children}</DemoShell>
        </Suspense>
      </body>
    </html>
  );
}
