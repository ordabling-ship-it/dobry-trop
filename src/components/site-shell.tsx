"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { api, type User } from "./api";
import Image from "next/image";

const links = [
  { href: "/opiekunowie", text: "Znajdź opiekę" },
  { href: "/spacery", text: "Spacery" },
  { href: "/wymiana", text: "Wymiana" },
  { href: "/schroniska", text: "Schroniska" },
  { href: "/seniorzy", text: "Dla seniorów" },
];

export function StaticNav() {
  return (
    <header className="site-header static">
      <div className="shell header-inner">
        <Link href="/" className="brand" aria-label="Dobry Trop — strona główna">
          <Image src="/logo.svg" width={172} height={50} alt="Dobry Trop" />
        </Link>
        <nav className="desktop-nav" aria-label="Nawigacja główna">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>{link.text}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="login-link" href="/logowanie">Zaloguj się</Link>
          <Link className="button button-dark header-register" href="/rejestracja">
            Dołącz do nas
          </Link>
          <button className="menu-toggle" type="button" aria-label="Otwórz menu" aria-expanded={false} aria-controls="mobile-menu">
            <Menu size={25} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => {
    let active = true;
    api<{ user: User | null }>("/api/me")
      .then((response) => { if (active) setUser(response.user); })
      .catch(() => { if (active) setUser(null); });
    return () => { active = false; };
  }, [pathname]);
  async function logout() {
    setSigningOut(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
      setUser(null);
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch { window.alert("Nie udało się wylogować. Spróbuj ponownie."); }
    finally { setSigningOut(false); }
  }
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="brand" aria-label="Dobry Trop — strona główna">
          <Image src="/logo.svg" width={172} height={50} alt="Dobry Trop" />
        </Link>
        <nav className="desktop-nav" aria-label="Nawigacja główna">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
              {link.text}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {user ? (
            <Link className="account-link" href="/panel">
              Moje konto <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link className="login-link" href="/logowanie">Zaloguj się</Link>
              <Link className="button button-dark header-register" href="/rejestracja">
                Dołącz do nas
              </Link>
            </>
          )}
          <button className="menu-toggle" type="button" aria-label={menuOpen ? "Zamknij menu" : "Otwórz menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((current) => !current)}>
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav" id="mobile-menu" aria-label="Nawigacja mobilna">
          <div className="shell">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} aria-current={pathname === link.href ? "page" : undefined}>
                {link.text}
              </Link>
            ))}
            <div className="mobile-nav-account">
              {user ? (
                <>
                  <Link href="/panel" onClick={() => setMenuOpen(false)}>Moje konto</Link>
                  <button type="button" onClick={logout} disabled={signingOut}>
                    {signingOut ? "Wylogowywanie…" : "Wyloguj się"}
                  </button>
                </>
              ) : (
                <>
                  <Link href="/logowanie" onClick={() => setMenuOpen(false)}>Zaloguj się</Link>
                  <Link href="/rejestracja" onClick={() => setMenuOpen(false)}>Załóż konto</Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-about">
          <Link href="/" className="brand brand-footer" aria-label="Dobry Trop — strona główna">
            <Image src="/logo.svg" width={172} height={50} alt="Dobry Trop" />
          </Link>
          <p>Dobre spotkania zaczynają się od wspólnej drogi. Opieka, spacery i sąsiedzka pomoc w Szczecinie.</p>
        </div>
        <div className="footer-links">
          <div>
            <strong>Odkrywaj</strong>
            <Link href="/opiekunowie">Znajdź opiekę</Link>
            <Link href="/spacery">Wspólne spacery</Link>
            <Link href="/wymiana">Wymiana punktowa</Link>
          </div>
          <div>
            <strong>Razem</strong>
            <Link href="/seniorzy">Dla seniorów</Link>
            <Link href="/schroniska">Pomóż schroniskom</Link>
            <Link href="/kontakt">Kontakt</Link>
          </div>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© 2026 Dobry Trop</span>
        <span>Projekt lokalny · Szczecin</span>
      </div>
    </footer>
  );
}
