"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { api, formatDate, formatMoney, statusLabel, useResource, type Booking, type Message } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, Notice } from "@/components/ui";

function BookingDetailBody() {
  const { id } = useParams<{ id: string }>();
  const key = encodeURIComponent(String(id));
  const { data, loading, error, reload } = useResource<{ booking: Booking }>(`/api/bookings/${key}`);
  const booking = data?.booking ?? null;
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageError, setMessageError] = useState("");
  const [messageBusy, setMessageBusy] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [cancelBusy, setCancelBusy] = useState(false);
  const [success, setSuccess] = useState("");

  async function loadMessages() {
    const result = await api<{ messages: Message[] }>(`/api/bookings/${key}/messages`).catch(() => null);
    if (result?.messages) setMessages(result.messages);
  }

  async function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageBusy(true);
    setMessageError("");
    try {
      const result = await api<{ message: Message }>(`/api/bookings/${key}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: newMessage }),
      });
      setMessages([...messages, result.message]);
      setNewMessage("");
    } catch (failure) {
      setMessageError(failure instanceof Error ? failure.message : "Nie udało się wysłać wiadomości.");
    } finally {
      setMessageBusy(false);
    }
  }

  async function changeStatus(action: string) {
    setCancelBusy(true);
    try {
      const result = await api<{ booking: Booking }>(`/api/bookings/${key}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      reload();
      setSuccess(`Zaktualizowano rezerwację: ${statusLabel(result.booking.status)}.`);
      await loadMessages();
    } catch (failure) {
      setMessageError(failure instanceof Error ? failure.message : "Nie udało się zaktualizować statusu.");
    } finally {
      setCancelBusy(false);
    }
  }

  if (error) return <ErrorState message={error} retry={reload} />;
  if (!booking) return <LoadState />;

  return (
    <main className="shell page-wrap">
      <Link href="/rezerwacje" className="text-link" style={{ marginBottom: 26 }}>
        <ArrowLeft size={17} aria-hidden="true" /> Wróć do rezerwacji
      </Link>
      <div className="split-even">
        <div className="stack">
          <section className="panel surface">
            <h2>{booking.caregiver.user.name}</h2>
            <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>{booking.service}</p>
          </section>
          <section className="panel surface" style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 400, fontSize: 26, letterSpacing: "-.025em", color: "var(--deep)", margin: "0 0 12px" }}>Termin i pies</h2>
            <div className="data-table" style={{ marginTop: 13 }}>
              <table style={{ width: "100%" }}>
                <tbody>
                  <tr>
                    <td style={{ width: 120 }}>Pies</td>
                    <td>{booking.dog.name}</td>
                  </tr>
                  <tr>
                    <td>Początek</td>
                    <td>{formatDate(booking.startAt)}</td>
                  </tr>
                  <tr>
                    <td>Koniec</td>
                    <td>{formatDate(booking.endAt)}</td>
                  </tr>
                  <tr>
                    <td>Kwota</td>
                    <td>{formatMoney(booking.totalGrosze / 100)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel surface">
            <h2 style={{ fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 400, fontSize: 26, letterSpacing: "-.025em", color: "var(--deep)", margin: "0 0 12px" }}>Status</h2>
            <div className="stack" style={{ gap: 10 }}>
              <div className="card-meta"><span className="pill pill-neutral">{statusLabel(booking.status)}</span></div>
              {success && <Notice message={success} />}
            </div>
          </section>
        </div>
        <div className="stack" style={{ flex: 1 }}>
          <section className="panel surface">
            <h2 style={{ fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 400, fontSize: 26, letterSpacing: "-.025em", color: "var(--deep)", margin: "0 0 14px" }}>Wiadomości</h2>
            <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 14px" }}>
              Rozmowa między Tobą a opiekunem. Bezpośrednie ustalenia dotyczące terminu i opieki.
            </p>
            <div className="messages-list">
              {loading ? (
                <LoadState />
              ) : messages.length === 0 ? (
                <EmptyState title="Nie ma jeszcze wiadomości" description="Napisz jako pierwszy, aby ustalić szczegóły rezerwacji." />
              ) : (
                messages.map((message) => (
                  <div className="message-bubble" key={message.id}>
                    <strong>{message.author?.name || "Osoba"}</strong>
                    <p>{message.body}</p>
                    <time>{formatDate(message.createdAt ?? "")}</time>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={submitMessage} className="message-form">
              <Field label="Twoja wiadomość" name="body">
                <textarea name="body" id="body" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} required minLength={1} maxLength={2000} placeholder="Napisz wiadomość…" />
              </Field>
              {messageError && (
                <p className="notice notice-error" style={{ margin: "8px 0 0" }}>
                  {messageError}
                </p>
              )}
              <button type="submit" disabled={messageBusy} className="button button-dark">
                {messageBusy ? "Wysyłanie…" : "Wyślij wiadomość"}
              </button>
            </form>
          </section>
        </div>
      </div>
      <section className="panel surface" style={{ marginTop: 22 }}>
        <h2 style={{ fontFamily: "Georgia,'Times New Roman',serif", fontWeight: 400, fontSize: 26, letterSpacing: "-.025em", color: "var(--deep)", margin: "0 0 12px" }}>Zmień status rezerwacji</h2>
        <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 12px" }}>Dostępne akcje zależą od Twojej roli w tej rezerwacji.</p>
        <div className="stack" style={{ gap: 10 }}>
          {["accept", "confirm", "start", "complete", "cancel"].map((action) => (
            <button key={action} type="button" disabled={cancelBusy} className="button button-secondary" style={{ width: "auto" }} onClick={() => changeStatus(action)}>
              {statusLabel(action === "cancel" ? "CANCELLED" : action)}
              {action === "cancel" ? " rezerwację" : ""}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function BookingDetailPage() {
  return (
    <Suspense fallback={<LoadState />}>
      <BookingDetailBody />
    </Suspense>
  );
}
