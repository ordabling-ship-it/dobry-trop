"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { api } from "@/components/api";
import { Field, Notice } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [verified] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("verified") === "1");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email: String(form.get("email")).trim(), password: String(form.get("password")) }) });
      const target = new URLSearchParams(window.location.search).get("next");
      router.push(target && /^\/(?!\/)[\w/\-?=&%]+$/.test(target) ? target : "/panel");
      router.refresh();
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Nie udało się zalogować."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><aside className="auth-aside"><div><p className="context-label" style={{ color: "#c1d9bc" }}>Dobrze, że jesteś</p><h2>Znowu na dobrym tropie.</h2><p>Twoje spacery, wiadomości i rezerwacje czekają w jednym miejscu.</p></div><span className="auth-symbol" aria-hidden="true">✳</span></aside><div className="auth-form"><h1>Witaj ponownie.</h1><p>Zaloguj się do swojego konta i ruszaj dalej.</p>{verified && <Notice message="Adres e-mail potwierdzony. Możesz się teraz zalogować." />}<form onSubmit={submit} className="form-stack"><Field name="email" label="Adres e-mail"><input type="email" id="email" name="email" autoComplete="email" required maxLength={254} placeholder="twoj@email.pl" /></Field><Field name="password" label="Hasło"><input type="password" id="password" name="password" autoComplete="current-password" required placeholder="Wpisz hasło" /></Field>{error && <Notice message={error} kind="error" />}<button type="submit" className="button button-dark" disabled={busy}>{busy ? "Logowanie…" : "Zaloguj się"}</button></form><p className="auth-switch">Nie masz konta? <Link href="/rejestracja">Załóż bezpłatne konto</Link></p></div></main>;
}
