"use client";

import { Calendar } from "lucide-react";
import { useState } from "react";
import { post, formatDate, type Walk, useResource } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, PageIntro, Notice } from "@/components/ui";

export default function WalksPage() {
  const { data, loading, error, reload } = useResource<{ walks: Walk[] }>("/api/walks");
  const [busy, setBusy] = useState(false);
  const [newError, setNewError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ title: "", area: "", startAt: "", description: "" });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNewError("");
    try {
      const result = await post<{ walk: Walk }>("/api/walks", {
        title: form.title,
        area: form.area,
        startAt: form.startAt,
        description: form.description,
      });
      reload();
      setForm({ title: "", area: "", startAt: "", description: "" });
      setSuccess(`Utworzono spacer: ${result.walk.title}`);
    } catch (failure) {
      setNewError(failure instanceof Error ? failure.message : "Nie udało się utworzyć spaceru.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Wspólne spacery"
        title="Idź na spacer razem."
        description="Dołącz do zaplanowanego spaceru albo zaproponuj własną trasę w okolicy."
      />
      {success && <Notice message={success} />}
      <div className="two-column">
        <div className="panel surface" style={{ flex: 1 }}>
          <h2
            style={{
              fontFamily: "Georgia,'Times New Roman',serif",
              fontWeight: 400,
              fontSize: 30,
              letterSpacing: "-.025em",
              color: "var(--deep)",
              margin: "0 0 12px",
            }}
          >
            {data?.walks?.length ? "Nadchodzące spacery" : "Spacerów na razie nie ma"}
          </h2>
          {loading ? (
            <LoadState />
          ) : error ? (
            <ErrorState message={error} retry={reload} />
          ) : data?.walks?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {data.walks.map((walk) => (
                <div className="list-row" key={walk.id}>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{walk.title}</h3>
                  <div className="card-meta" style={{ fontSize: 13 }}>
                    {walk.area} · {formatDate(walk.startAt)}
                  </div>
                  <p style={{ fontSize: 13, color: "var(--muted)", margin: 4, whiteSpace: "pre-wrap" }}>
                    {walk.description}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="card-meta">
                      {walk.organizer?.name || "Organizator"} · Zaplanowany spacer
                    </span>
                    <button className="text-link" style={{ fontSize: 13 }}>
                      Dołącz <Calendar size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nie ma zaplanowanych spacerów"
              description="Zaproponuj własny spacer, a sąsiedzi mogą się dołączyć."
              action="Utwórz spacer"
            />
          )}
        </div>
        <div className="panel surface">
          <form onSubmit={submit} className="form-stack">
            <h2
              style={{
                fontFamily: "Georgia,'Times New Roman',serif",
                fontWeight: 400,
                fontSize: 30,
                letterSpacing: "-.025em",
                color: "var(--deep)",
                margin: "0 0 12px",
              }}
            >
              Utwórz własny spacer
            </h2>
            <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 14px" }}>
              Pomyśl o trasie blisko domu i ustal godzinę, do której mogą dołączyć sąsiedzi.
            </p>
            <Field name="title" label="Tytuł spaceru">
              <input
                id="title"
                name="title"
                type="text"
                minLength={3}
                maxLength={100}
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Spacer nad Odrą"
              />
            </Field>
            <Field name="area" label="Obszar w Szczecinie">
              <input
                id="area"
                name="area"
                type="text"
                minLength={2}
                maxLength={100}
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="np. Jasne Błonia, Centrum"
              />
            </Field>
            <Field name="startAt" label="Kiedy">
              <input
                id="startAt"
                name="startAt"
                type="datetime-local"
                required
                value={form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })}
              />
            </Field>
            <Field name="description" label="Opis trasy i miejsce" hint="Co warto wiedzieć przed dołączeniem?">
              <textarea
                id="description"
                name="description"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Spotykamy się pod pomnikiem, trasa przez bulwary."
              />
            </Field>
            {newError && <p className="notice notice-error">{newError}</p>}
            <button
              type="submit"
              disabled={busy}
              className="button button-dark"
              style={{ width: "auto" }}
            >
              {busy ? "Tworzenie…" : "Utwórz spacer"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
