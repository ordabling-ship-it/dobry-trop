import type { Metadata } from "next";
import { SiteFooter, SiteHeader, StaticNav } from "@/components/site-shell";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Dobry Trop — razem po szczecińsku", template: "%s | Dobry Trop" },
  description: "Znajdź opiekę nad psem, umów spacer, wymień się pomocą i wesprzyj schroniska w Szczecinie. Lokalnie, uważnie, razem.",
  applicationName: "Dobry Trop",
  icons: { icon: "/icon.svg" },
  openGraph: { title: "Dobry Trop — razem po szczecińsku", description: "Opieka nad psami, wspólne spacery i sąsiedzka pomoc w Szczecinie.", locale: "pl_PL", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>
        <a className="skip-link" href="#content">Przejdź do treści</a>
        <Suspense fallback={<StaticNav />}>
          <SiteHeader />
        </Suspense>
        <div id="content">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
