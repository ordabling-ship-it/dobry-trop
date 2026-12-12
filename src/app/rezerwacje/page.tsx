"use client";

import Link from "next/link";
import { Calendar } from "lucide-react";
import { formatMoney, formatDate, statusLabel, type Booking, useResource } from "@/components/api";
import { EmptyState, ErrorState, LoadState, PageIntro } from "@/components/ui";

export default function BookingsPage() {
  const { data, loading, error, reload } = useResource<{ bookings: Booking[] }>("/api/bookings");
  return <main className="shell page-wrap"><PageIntro label="Moje rezerwacje" title="Opieka nad psem." description="Przeglądaj, potwierdzaj i zarządzaj prośbami o opiekę." /><p className="form-aside" style={{ marginBottom: 19 }}>Lista pokazuje rezerwacje, w których jesteś właścicielem psa lub opiekunem. Zmiany statusu można wysłać wewnątrz wybranej rezerwacji.</p>{loading ? <LoadState /> : error ? <ErrorState message={error} retry={reload} /> : data?.bookings?.length ? <div className="data-table-wrap" style={{ width: "100%" }}><table className="data-table" style={{ width: "100%" }}><thead><tr><th style={{ width: 220 }}>Rezerwacja</th><th>Pies i termin</th><th>Kwota</th><th>Status</th><th style={{ width: 120 }}>Działania</th></tr></thead><tbody>{data.bookings.map((booking) => <tr key={booking.id}><td><h3 style={{ margin: 0, fontSize: 16 }}>{booking.caregiver.user.name}</h3><p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>{booking.service}</p></td><td><div className="card-meta" style={{ fontSize: 13 }}>{booking.dog.name} · {formatDate(booking.startAt)} – {formatDate(booking.endAt)}</div></td><td><div className="card-bottom" style={{ paddingTop: 0, borderTop: 0 }}>{formatMoney(booking.totalGrosze / 100)}</div></td><td><div className="card-meta" style={{ fontSize: 13 }}><span className="pill pill-neutral">{statusLabel(booking.status)}</span></div></td><td><Link className="text-link" style={{ fontSize: 13 }} href={`/rezerwacje/${encodeURIComponent(booking.id)}`}>Szczegóły <Calendar size={15} aria-hidden="true" /></Link></td></tr>)}</tbody></table></div> : <EmptyState title="Nie masz jeszcze rezerwacji" description="Zarezerwuj opiekę dla psa u opiekuna." href="/opiekunowie" action="Znajdź opiekuna" />}</main>;
}
