import { ApiError } from './api';

// One point per hour, rounded up. This is time credit, never cash or redeemable money.
export function swapPoints(startAt: Date, endAt: Date, pointsPerHour: number) {
  const duration = (endAt.getTime() - startAt.getTime()) / 3600_000;
  if (!Number.isFinite(duration) || duration <= 0 || duration > 24 * 14 || startAt.getTime() < Date.now() - 60_000) throw new ApiError(400, 'Nieprawidłowy termin wymiany.');
  if (!Number.isInteger(pointsPerHour) || pointsPerHour < 1 || pointsPerHour > 20) throw new ApiError(500, 'Nieprawidłowa konfiguracja punktów.');
  return Math.ceil(duration * pointsPerHour);
}
