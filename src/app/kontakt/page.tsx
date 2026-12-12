"use client";

import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { post } from "@/components/api";
import { Field, PageIntro, Notice } from "@/components/ui";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setOk(false);
    try {
      await post<{ ok: boolean; message?: string }>("/api/contact", { name: form.name, email: form.email, message: form.message });
      setOk(true); setForm({ name: "", email: "", message: "" });
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Nie udało się wysłać wiadomości."); }
    finally { setBusy(false); }
  }
  return (
    <main className="shell page-wrap">
      <PageIntro label="Kontakt" title="Napisz do nas." description="Masz pytanie lub uwagę? Chętnie odpowiemy. Wiadomość trafia do zespołu Dobrego Tropu." />
      <div className="two-column" style={{ marginTop: 26 }}>
        <div className="panel surface" style={{ flex: 1 }}>
          <form onSubmit={submit} className="form-stack">
            <h2 style={{ fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 400, fontSize: 30, letterSpacing: "-.025em", color: "var(--deep)", margin: "0 0 14px" }}>Wyślij wiadomość</h2>
            {ok && <Notice message="Wiadomość została wysłana. Odpowiemy jak najszybciej." />}
            <Field name="name" label="Imię i nazwisko"><input id="name" name="name" type="text" minLength={2} maxLength={100} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field name="email" label="Adres e-mail"><input id="email" name="email" type="email" maxLength={254} required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field name="message" label="Wiadomość" hint="Maksymalnie 2000 znaków."><textarea id="message" name="message" rows={5} required minLength={10} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
            {error && <p className="notice notice-error">{error}</p>}
            <button type="submit" disabled={busy} className="button button-dark" style={{ width: "auto" }}>{busy ? "Wysyłanie…" : "Wyślij wiadomość"}</button>
          </form>
        </div>
        <div className="panel surface">
          <div>
            <div style={{ display: "flex", alignItems: "start", gap: 12, marginBottom: 18 }}>
              <MapPin size={20} aria-hidden="true" />
              <div>
                <strong style={{ fontSize: 15 }}>Dobry Trop — Szczecin</strong>
                <p style={{ margin: 2, fontSize: 13, color: "var(--muted)" }}>Lokalna opieka nad psami i sąsiedzka pomoc.</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "start", gap: 12 }}>
              <Mail size={20} aria-hidden="true" />
              <div>
                <strong style={{ fontSize: 15 }}>Kontakt e-mail</strong>
                <p style={{ margin: 2, fontSize: 13, color: "var(--muted)" }}>Wiadomość przez formularz powyżej.</p>
              </div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 22 }}>Wiadomość jest zapisywana w serwisie. Powiadomienia e-mail wymagają konfiguracji.</p>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>Jeśli chcesz pomagać schroniskom, sprawdź ogłoszenia <Link href="/schroniska">tutaj</Link>.</p>
        </div>
      </div>
    </main>
  );
}
