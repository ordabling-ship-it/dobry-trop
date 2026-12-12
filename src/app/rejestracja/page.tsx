"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { post, type Role } from "@/components/api";
import { Field, Notice } from "@/components/ui";

export default function RegistrationPage() {
  const [role, setRole] = useState<Role>("OWNER");
  const [dating, setDating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ verificationUrl?: string; delivered?: boolean; message?: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const data = await post<{ ok: boolean; verificationUrl?: string; delivered?: boolean; message?: string }>("/api/auth/register", { name: String(form.get("name")).trim(), email: String(form.get("email")).trim(), password: String(form.get("password")), role, datingOptIn: dating, ...(dating ? { dateOfBirth: String(form.get("dateOfBirth")) } : {}) });
      setResult(data);
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Nie udało się założyć konta."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><aside className="auth-aside"><div><p className="context-label" style={{ color: "#c1d9bc" }}>Dobry początek</p><h2>Trochę bliżej, razem.</h2><p>Zacznij od tego, co Cię tu sprowadza. Resztę odkryjesz po drodze — we własnym tempie.</p></div><span className="auth-symbol" aria-hidden="true">✳</span></aside><div className="auth-form"><h1>Chodź z nami.</h1><p>Załóż konto, by umawiać opiekę, organizować spacery i poznawać sąsiadów.</p>{result ? <div className="stack"><Notice message="Konto zostało utworzone. Przed logowaniem potwierdź adres e-mail." /><p className="form-aside">{result.message}</p>{result.verificationUrl ? <a className="button button-dark" href={result.verificationUrl}>Potwierdź e-mail (tryb testowy)</a> : null}{!result.delivered && !result.verificationUrl ? <Link className="text-link" href="/logowanie">Nie dostałeś wiadomości? Wyślij link ponownie</Link> : null}<Link className="text-link" href="/logowanie">Przejdź do logowania</Link></div> : <form onSubmit={submit} className="form-stack"><Field name="name" label="Jak masz na imię?"><input id="name" name="name" type="text" minLength={2} maxLength={80} required autoComplete="name" placeholder="Twoje imię" /></Field><Field name="email" label="Adres e-mail"><input id="email" name="email" type="email" maxLength={254} required autoComplete="email" placeholder="twoj@email.pl" /></Field><Field name="password" label="Hasło" hint="Minimum 12 znaków."><input id="password" name="password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" aria-describedby="password-hint" placeholder="Utwórz bezpieczne hasło" /></Field><div className="field"><label id="role-label">Jak chcesz korzystać z Dobrego Tropu?</label><div className="radio-options" role="radiogroup" aria-labelledby="role-label">{([{ value: "OWNER", label: "Mam psa" }, { value: "SENIOR", label: "Jestem seniorem" }, { value: "CAREGIVER", label: "Chcę pomagać" }] as const).map((option) => <label className="radio-option" key={option.value}><input type="radio" name="role" value={option.value} checked={role === option.value} onChange={() => setRole(option.value)} /><span>{option.label}</span></label>)}</div></div><label className="checkbox-label"><input type="checkbox" checked={dating} onChange={(event) => setDating(event.target.checked)} /><span>Chcę opcjonalnie korzystać z funkcji poznawania nowych osób (tylko dla pełnoletnich).</span></label>{dating && <Field name="dateOfBirth" label="Data urodzenia" hint="Wymagana wyłącznie do sprawdzenia pełnoletności przy tej opcji."><input id="dateOfBirth" name="dateOfBirth" type="date" required aria-describedby="dateOfBirth-hint" max={new Date().toISOString().slice(0, 10)} /></Field>}{error && <Notice message={error} kind="error" />}<button type="submit" className="button button-dark" disabled={busy}>{busy ? "Tworzenie konta…" : "Załóż konto"}</button><p className="form-aside">Po rejestracji wymagane jest potwierdzenie adresu e-mail. Opiekunowie nie są automatycznie widoczni w wyszukiwarce.</p></form>}<p className="auth-switch">Masz już konto? <Link href="/logowanie">Zaloguj się</Link></p></div></main>;
}
