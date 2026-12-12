import type { DogSize } from '@prisma/client';

export type MatchInput = { sizes: DogSize[]; services: string[]; pricePerHour: number; available: boolean; verified: boolean; rating: number; repeats: number; distanceKm?: number; temperament?: string; housing?: string | null };
export type MatchPreference = { size?: DogSize; service?: string; budgetGrosze?: number };

// Safety-critical incompatibilities are hard filters, not points that popularity can offset.
export function matchScore(c: MatchInput, p: MatchPreference) {
  if (!c.available || (p.size && !c.sizes.includes(p.size)) || (p.service && !c.services.includes(p.service))) return null;
  if (p.budgetGrosze && c.pricePerHour > p.budgetGrosze) return null;
  const reasons: string[] = [];
  let score = 45;
  if (p.size) { score += 15; reasons.push('Opiekun przyjmuje psy tej wielkości'); }
  if (p.service) { score += 12; reasons.push('Oferuje wybraną usługę'); }
  if (c.verified) { score += 10; reasons.push('Tożsamość potwierdzona'); }
  if (c.distanceKm !== undefined && c.distanceKm <= 5) { score += 8; reasons.push('Blisko Twojej okolicy'); }
  if (c.rating >= 4 && c.repeats > 0) { score += 6; reasons.push('Pozytywne opinie z wykonanych rezerwacji'); }
  if (p.budgetGrosze && c.pricePerHour <= p.budgetGrosze) { score += 4; reasons.push('Cena mieści się w budżecie'); }
  return { score: Math.min(score, 100), reasons: reasons.length ? reasons : ['Dostępny w wybranym zakresie opieki'] };
}
