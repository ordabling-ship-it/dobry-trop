"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import { api, formatMoney, useResource } from "@/components/api";
import { Field, LoadState, PageIntro } from "@/components/ui";

export default function AdminPage() {
  const { data, reload } = useResource<{ stats: Record<string, unknown>; settings: Array<{ key: string; value: string }>; demo: boolean }>("/api/admin");
  const [saving, setSaving] = useState(false);
  const [settingKey, setSettingKey] = useState("");
  const [settingValue, setSettingValue] = useState("");
  const [saveError, setSaveError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      await api(`/api/admin/settings`, { method: "PATCH", body: JSON.stringify({ key: settingKey, value: settingValue }) });
      reload();
      setSettingKey("");
      setSettingValue("");
    } catch (failure) {
      setSaveError(failure instanceof Error ? failure.message : "Nie udało się zapisać ustawienia.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Panel administracyjny"
        title="Zarządzanie serwisem."
        description="Statystyki, ustawienia i raporty dla administratorów. Dane pochodzą z serwisu i mogą zawierać przykładowe rekordy."
      />
      <div className="metric-grid">
        {data?.stats ? (
          Object.entries(data.stats).map(([key, value]) => (
            <div className="metric" key={key}>
              <small style={{ color: "var(--sage)" }}>{key}</small>
              <strong style={{ color: "var(--deep)" }}>
                {typeof value === "number" ? formatMoney(value / 100) : String(value)}
              </strong>
            </div>
          ))
        ) : (
          <LoadState />
        )}
      </div>
      {data?.demo && (
        <p style={{ color: "var(--sage)", fontSize: 12 }}>
          Tryb demonstracyjny — dane nie są traktowane jako prawdziwe partnerstwa.
        </p>
      )}
      <section className="section-block" style={{ marginTop: 34 }}>
        <h2
          style={{
            fontFamily: "Georgia,'Times New Roman',serif",
            fontWeight: 400,
            fontSize: 26,
            letterSpacing: "-.025em",
            color: "var(--deep)",
            margin: "0 0 14px",
          }}
        >
          Ustawienia serwisu
        </h2>
        <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 14px" }}>
          Zmień wartość ustawienia. Niektóre ustawienia mają ograniczone zakresy i są zapisywane tylko w trybie demonstracyjnym.
        </p>
        {saveError && <p className="notice notice-error">{saveError}</p>}
        <form onSubmit={submit} className="form-stack">
          <div className="form-grid">
            <Field name="key" label="Klucz ustawienia">
              <input
                id="key"
                name="key"
                type="text"
                required
                value={settingKey}
                onChange={(e) => setSettingKey(e.target.value)}
                placeholder="np. commission_percent"
              />
            </Field>
            <Field name="value" label="Wartość">
              <input
                id="value"
                name="value"
                type="text"
                required
                value={settingValue}
                onChange={(e) => setSettingValue(e.target.value)}
              />
            </Field>
            <button type="submit" disabled={saving} className="button button-dark" style={{ width: "auto" }}>
              {saving ? "Zapisywanie…" : "Zapisz ustawienie"}
            </button>
          </div>
        </form>
      </section>
      <section className="section-block" style={{ marginTop: 34 }}>
        <h2
          style={{
            fontFamily: "Georgia,'Times New Roman',serif",
            fontWeight: 400,
            fontSize: 26,
            letterSpacing: "-.025em",
            color: "var(--deep)",
            margin: "0 0 14px",
          }}
        >
          <Settings size={20} style={{ marginRight: 8 }} aria-hidden="true" />
          Aktualne ustawienia
        </h2>
        <table className="data-table" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th style={{ width: 220 }}>Klucz</th>
              <th>Wartość</th>
            </tr>
          </thead>
          <tbody>
            {data?.settings ? (
              data.settings.map((setting) => (
                <tr key={setting.key}>
                  <td>{setting.key}</td>
                  <td>{setting.value}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} style={{ color: "var(--muted)" }}>
                  Brak ustawień do wyświetlenia.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
