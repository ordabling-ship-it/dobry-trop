"use client";

import { useState } from "react";
import { formatDate, post, type SwapRequest, useResource } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, PageIntro, Notice } from "@/components/ui";

export default function SwapsPage() {
  const { data, loading, error, reload } = useResource<{ balance: number; transactions: Array<{ id: string; amount: number; reason: string; createdAt: string }>; requests: SwapRequest[] }>("/api/swaps");
  const [busy, setBusy] = useState(false);
  const [newError, setNewError] = useState("");
  const [form, setForm] = useState({ caregiverId: "", dogId: "", startAt: "", endAt: "" });
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNewError("");
    try {
      await post("/api/swaps", { caregiverId: form.caregiverId, dogId: form.dogId, startAt: form.startAt, endAt: form.endAt });
      reload();
      setForm({ caregiverId: "", dogId: "", startAt: "", endAt: "" });
      setSuccess("Złożyłeś prośbę o wymianę. Punkty są zablokowane do czasu potwierdzenia.");
    } catch (failure) {
      setNewError(failure instanceof Error ? failure.message : "Nie udało się złożyć prośby o wymianę.");
    } finally {
      setBusy(false);
    }
  }
  const [success, setSuccess] = useState("");
  return (
    <main className="shell page-wrap">
      <PageIntro
        label="Wymiana punktowa"
        title="Pomóż dzisiaj, skorzystaj jutro."
        description="Wymień się opieką z sąsiadami bez pieniędzy — za godzinę pomocy otrzymujesz punkt, który możesz wykorzystać sam."
      />
      <div className="metric-grid">
        <div className="metric">
          <small>Twoje punkty</small>
          <strong style={{ color: "var(--deep)" }}>{data?.balance ?? "-"} pkt</strong>
          <span>Za każdą godzinę opieki nad cudzym psem</span>
        </div>
        <div className="metric">
          <small>Twoje prośby o wymianę</small>
          <strong style={{ color: "var(--deep)" }}>{data?.requests?.length ?? "-"} szt.</strong>
          <span>Wszystkie prośby, w których bierzesz udział</span>
        </div>
      </div>
      <div className="two-column" style={{ marginTop: 26 }}>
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
            {data?.requests?.length ? "Twoje wymiany" : "Nie masz jeszcze wymian"}
          </h2>
          {loading ? (
            <LoadState />
          ) : error ? (
            <ErrorState message={error} retry={reload} />
          ) : data?.requests?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {data.requests.map((request: SwapRequest) => (
                <div className="list-row" key={request.id}>
                  <h3 style={{ margin: 0, fontSize: 17 }}>{request.dog.name}</h3>
                  <div className="card-meta" style={{ fontSize: 13 }}>
                    {request.provider.name} · {formatDate(request.startAt)} – {formatDate(request.endAt)}
                  </div>
                  <p style={{ fontSize: 13, color: "var(--muted)", margin: 4 }}>
                    {request.points} punktów · status: {request.status}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Nie masz jeszcze wymian" description="Załóż prośbę o opiekę punktową u opiekuna." />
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
              Złóż prośbę o wymianę
            </h2>
            <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 14px" }}>
              Wybierz opiekuna i czas, w którym możesz opiekować się jego psem, a za to otrzymasz punkty na swoją opiekę.
            </p>
            {success && <Notice message={success} />}
            <Field name="caregiverId" label="Opiekun">
              <input
                id="caregiverId"
                name="caregiverId"
                type="text"
                required
                value={form.caregiverId}
                onChange={(e) => setForm({ ...form, caregiverId: e.target.value })}
                placeholder="ID opiekuna z profilu"
              />
            </Field>
            <Field name="dogId" label="Twój pies">
              <input
                id="dogId"
                name="dogId"
                type="text"
                required
                value={form.dogId}
                onChange={(e) => setForm({ ...form, dogId: e.target.value })}
                placeholder="ID psa z zakładki Moje psy"
              />
            </Field>
            <div className="form-grid">
              <Field name="startAt" label="Początek">
                <input
                  id="startAt"
                  name="startAt"
                  type="datetime-local"
                  required
                  value={form.startAt}
                  onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                />
              </Field>
              <Field name="endAt" label="Koniec">
                <input
                  id="endAt"
                  name="endAt"
                  type="datetime-local"
                  required
                  value={form.endAt}
                  onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                />
              </Field>
            </div>
            {newError && <p className="notice notice-error">{newError}</p>}
            <button type="submit" disabled={busy} className="button button-dark" style={{ width: "auto" }}>
              {busy ? "Wysyłanie…" : "Złóż prośbę o wymianę"}
            </button>
          </form>
        </div>
      </div>
      <div className="section-block" style={{ marginTop: 30 }}>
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
          Historia punktów
        </h2>
        <div className="panel surface" style={{ minHeight: 230 }}>
          {loading ? (
            <LoadState />
          ) : error ? (
            <ErrorState message={error} retry={reload} />
          ) : data?.transactions?.length ? (
            <table className="data-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>Operacja</th>
                  <th>Punkty</th>
                  <th>Kiedy</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.reason}</td>
                    <td>{t.amount > 0 ? "+" : ""}{t.amount} pkt</td>
                    <td>{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState title="Brak transakcji" description="Twoje punkty pojawią się tutaj po pierwszej wymianie." />
          )}
        </div>
      </div>
    </main>
  );
}
