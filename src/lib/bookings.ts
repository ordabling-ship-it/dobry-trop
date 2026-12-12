import { type BookingStatus } from '@prisma/client';
import { ApiError } from './api';

export const SERVICES = ['SPACER','GODZINOWA','CALODNIOWA','NOCNA','WIZYTA','URLOP','KARMIENIE'] as const;
export const ACTIVE: BookingStatus[] = ['REQUESTED','ACCEPTED','CONFIRMED','IN_PROGRESS'];
const transitions: Record<BookingStatus, Partial<Record<string, BookingStatus>>> = {
  REQUESTED: { accept: 'ACCEPTED', cancel: 'CANCELLED' },
  ACCEPTED: { confirm: 'CONFIRMED', cancel: 'CANCELLED' },
  CONFIRMED: { start: 'IN_PROGRESS', cancel: 'CANCELLED' },
  IN_PROGRESS: { complete: 'COMPLETED', dispute: 'DISPUTED' },
  COMPLETED: { dispute: 'DISPUTED' }, CANCELLED: {}, DISPUTED: {},
};
export function nextStatus(status: BookingStatus, action: string, isOwner: boolean, isCaregiver: boolean) {
  const next = transitions[status][action];
  if (!next) throw new ApiError(409, 'Ta zmiana nie jest dostępna na obecnym etapie.');
  if (action === 'confirm' && !isOwner) throw new ApiError(403, 'Rezerwację potwierdza właściciel.');
  if (['accept','start','complete'].includes(action) && !isCaregiver) throw new ApiError(403, 'Ten krok wykonuje opiekun.');
  if (['cancel','dispute'].includes(action) && !isOwner && !isCaregiver) throw new ApiError(403, 'Brak uprawnień.');
  return next;
}
export function quote(pricePerHour: number, startAt: Date, endAt: Date, commissionPercent: number) {
  const hours = (endAt.getTime()-startAt.getTime()) / 3600_000;
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24 * 30 || startAt.getTime() < Date.now() - 60_000 || startAt.getTime() > Date.now() + 30 * 86400_000) throw new ApiError(400, 'Wybierz poprawny przyszły termin, maksymalnie 30 dni.');
  const totalGrosze = Math.ceil(hours * pricePerHour);
  return { totalGrosze, platformGrosze: Math.round(totalGrosze * commissionPercent / 100) };
}
