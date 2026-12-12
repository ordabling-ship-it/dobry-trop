"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, BadgeCheck, MapPin } from "lucide-react";
import { formatMoney, post, serviceLabel, sizeLabel, useResource, type Caregiver, type Dog } from "@/components/api";
import { EmptyState, ErrorState, Field, LoadState, Notice } from "@/components/ui";

function CaregiverDetailBody() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const key = encodeURIComponent(String(id));
  const { data: caregiverResult, error, reload } = useResource<{ caregiver: Caregiver }>(`/api/caregivers/${key}`);
  const { data: meResult, error: dogsError } = useResource<{ dogs: Dog[] }>("/api/me");
  const caregiver = caregiverResult?.caregiver ?? null;
  const dogs = meResult?.dogs ?? [];
  const [busy, setBusy] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setBookingError("");
    setSuccess("");
    const form = new FormData(event.currentTarget);
    const startAt = new Date(String(form.get("startAt")));
    const endAt = new Date(String(form.get("endAt")));
    if (
      Number.isNaN(startAt.getTime()) ||
      Number.isNaN(endAt.getTime()) ||
      endAt <= startAt ||
      startAt <= new Date()
    ) {
      setBookingError("Wybierz przyszły termin. Zakończenie musi być później niż początek.");
      setBusy(false);
      return;
    }
    try {
      const result = await post<{ booking: { id: string }; paymentMessage?: string }>("/api/bookings", {
        caregiverId: String(id),
        dogId: form.get("dogId"),
        service: form.get("service"),
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
      });
      setSuccess(`Prośba o rezerwację wysłana. ${result.paymentMessage || "Płatności online są nieaktywne."}`);
      router.push(`/rezerwacje/${encodeURIComponent(result.booking.id)}`);
    } catch (failure) {
      setBookingError(failure instanceof Error ? failure.message : "Nie udało się wysłać prośby.");
    } finally {
      setBusy(false);
    }
  }

  if (error || dogsError) {
    return <ErrorState message={error || dogsError} retry={reload} />;
  }
  if (!caregiver) {
    return <LoadState />;
  }

  return (
    <main className="shell page-wrap">
      <Link href="/opiekunowie" className="text-link" style={{ marginBottom: 26 }}>
        <ArrowLeft size={17} aria-hidden="true" /> Wróć do opiekunów
      </Link>
      <div className="detail-hero surface">
        <span className="avatar" aria-hidden="true">{caregiver.name.charAt(0).toUpperCase()}</span>
        <div>
          <h1>{caregiver.name}</h1>
          <p>
            <MapPin size={14} aria-hidden="true" /> {caregiver.area || "Szczecin"}
          </p>
          <div className="tag-list">
            {caregiver.verified && (
              <span className="pill"><BadgeCheck size={14} aria-hidden="true" /> Zweryfikowany</span>
            )}
            {caregiver.services.map((service) => (
              <span className="pill pill-neutral" key={service}>{serviceLabel(service)}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="two-column">
        <div className="stack">
          <section className="panel surface">
            <h2>Poznajmy się</h2>
            <p style={{ color: "var(--muted)", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
              {caregiver.description}
            </p>
          </section>
          <section className="panel surface">
            <h2>Jaką opiekę oferuje?</h2>
            <div className="stack">
              {caregiver.services.map((service) => (
                <div className="list-row" key={service}>
                  <strong>{serviceLabel(service)}</strong>
                </div>
              ))}
            </div>
            <p className="form-aside">
              Psy: {caregiver.sizes.map(sizeLabel).join(", ")}.
              {caregiver.housing && `Warunki: ${caregiver.housing}.`}
            </p>
          </section>
          <div className="info-banner">
            <h3>Najpierw ustalicie szczegóły</h3>
            <p>
              Termin i zakres opieki warto potwierdzić w rozmowie po wysłaniu prośby o rezerwację. Serwis nie pobiera płatności online.
            </p>
          </div>
        </div>
        <section className="panel surface" id="rezerwacja">
          <h2>Zaproponuj termin</h2>
          <p style={{ fontSize: 14, color: "var(--muted)", margin: "-10px 0 24px" }}>
            Od {formatMoney(caregiver.pricePerHour / 100)} za godzinę. Końcowa kwota zależy od czasu opieki i pojawi się po złożeniu prośby.
          </p>
          {dogs.length === 0 ? (
            <EmptyState title="Najpierw dodaj psa" description="Dodaj profil pupila, aby opiekun wiedział, z kim ma się spotkać." href="/moje-psy" action="Dodaj psa" />
          ) : (
            <form onSubmit={submit} className="form-stack">
              <Field name="dogId" label="Twój pies">
                <select id="dogId" name="dogId" required>
                  <option value="">Wybierz psa</option>
                  {dogs.map((dog) => (
                    <option value={dog.id} key={dog.id} disabled={!caregiver.sizes.includes(dog.size)}>
                      {dog.name} ({sizeLabel(dog.size)}){caregiver.sizes.includes(dog.size) ? "" : " — nieobsługiwana wielkość"}
                    </option>
                  ))}
                </select>
              </Field>
              <Field name="service" label="Rodzaj opieki">
                <select id="service" name="service" required>
                  {caregiver.services.map((service) => (
                    <option key={service} value={service}>{serviceLabel(service)}</option>
                  ))}
                </select>
              </Field>
              <Field name="startAt" label="Początek">
                <input id="startAt" name="startAt" type="datetime-local" required />
              </Field>
              <Field name="endAt" label="Koniec">
                <input id="endAt" name="endAt" type="datetime-local" required />
              </Field>
              <p className="form-aside">Prośba nie oznacza potwierdzenia terminu. Płatności online są wyłączone.</p>
              {bookingError && <Notice message={bookingError} kind="error" />}
              {success && <Notice message={success} />}
              <button type="submit" disabled={busy} className="button button-dark">
                {busy ? "Wysyłanie prośby…" : "Wyślij prośbę o opiekę"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default function CaregiverDetail() {
  return (
    <Suspense fallback={<LoadState />}>
      <CaregiverDetailBody />
    </Suspense>
  );
}
