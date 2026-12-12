"use client";

import { useCallback, useEffect, useState } from "react";

export type Role = "OWNER" | "SENIOR" | "CAREGIVER" | "ADMIN";
export type Dog = { id: string; name: string; breed: string | null; age: number | null; weight: number | null; size: "SMALL" | "MEDIUM" | "LARGE"; temperament: string; notes?: string | null };
export type User = { id: string; name: string; email: string; role: Role; area?: string | null };
export type Caregiver = { id: string; name: string; area: string | null; description: string; services: string[]; sizes: string[]; pricePerHour: number; rating?: number; matchScore?: number; reasons?: string[]; photoUrl?: string | null; latitude?: number | null; longitude?: number | null; verified: boolean; housing?: string | null; otherPets?: boolean | null };
export type Booking = { id: string; status: string; service: string; startAt: string; endAt: string; totalGrosze: number; dog: { name: string }; caregiver: { user: { name: string } }; owner: { name: string } };
export type Walk = { id: string; title: string; area: string; startAt: string; description?: string | null; organizer?: { name: string } };
export type Message = { id: string; body: string; createdAt?: string; author?: { name: string }; authorId?: string };
export type SwapRequest = { id: string; status: string; points: number; startAt: string; endAt: string; requesterId: string; providerId: string; dog: { name: string }; provider: { name: string }; requester: { name: string } };
export type Organization = { id: string; name: string; description: string; area: string | null; verifiedAt?: string | null };
export type Opportunity = { id: string; shelter: { name: string; area?: string | null }; title?: string | null; description?: string | null; area?: string | null };

type ErrorBody = { error?: string | { message?: string }; message?: string; details?: string };

export async function api<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  const payload = await response.json().catch(() => null) as (ErrorBody & T) | null;
  if (!response.ok) {
    const error = payload?.error;
    const message = typeof error === "string" ? error : error?.message || payload?.message || payload?.details;
    throw new Error(message || (response.status === 401 ? "Zaloguj się, aby kontynuować." : response.status === 403 ? "Nie masz dostępu do tej części serwisu." : `Nie udało się wykonać operacji (kod ${response.status}). Spróbuj ponownie.`));
  }
  if (!payload) throw new Error("Serwer nie zwrócił danych. Spróbuj ponownie.");
  return payload;
}

export const post = <T>(url: string, data: unknown) => api<T>(url, { method: "POST", body: JSON.stringify(data) });
export const patch = <T>(url: string, data: unknown) => api<T>(url, { method: "PATCH", body: JSON.stringify(data) });

export function useResource<T>(url: string | null) {
  const [result, setResult] = useState<{ key: string; data: T | null; error: string }>({ key: "", data: null, error: "" });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const key = `${url ?? ""}:${version}`;
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    api<T>(url, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ key, data, error: "" });
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setResult({ key, data: null, error: failure instanceof Error ? failure.message : "Nie udało się pobrać danych." });
    });
    return () => controller.abort();
  }, [url, key]);
  return { data: url && result.key === key ? result.data : null, loading: Boolean(url && result.key !== key), error: url && result.key === key ? result.error : "", reload };
}

export const formatMoney = (value: number) => new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 }).format(value);
export const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short" }).format(date);
};
export const roleLabel = (role: string) => ({ OWNER: "Opiekun psa", SENIOR: "Senior", CAREGIVER: "Opiekun", ADMIN: "Administrator" }[role] || role);
export const sizeLabel = (size: string) => ({ SMALL: "Mały pies", MEDIUM: "Średni pies", LARGE: "Duży pies" }[size] || size);
export const serviceLabel = (service: string) => ({ SPACER: "Spacer", GODZINOWA: "Opieka godzinowa", CALODNIOWA: "Opieka całodniowa", NOCNA: "Opieka na noc", WIZYTA: "Wizyta domowa", URLOP: "Opieka podczas urlopu", KARMIENIE: "Karmienie" }[service] || service);
export const statusLabel = (status: string) => ({ PENDING: "Oczekuje", REQUESTED: "Oczekuje", ACCEPTED: "Zaakceptowana", CONFIRMED: "Potwierdzona", IN_PROGRESS: "W trakcie", AWAITING_CONFIRMATION: "Czeka na potwierdzenie", COMPLETED: "Zakończona", CANCELLED: "Anulowana", DISPUTED: "W trakcie wyjaśniania" }[status.toUpperCase()] || status);
