import { db } from '@/lib/db';
import { endpoint } from '@/lib/api';
import { matchScore } from '@/lib/matching';

export const GET = endpoint(async (request) => {
  const query = new URL(request.url).searchParams;
  const size = query.get('size');
  const service = query.get('service');
  const budget = Number(query.get('budget'));
  const dogs = size && ['SMALL','MEDIUM','LARGE'].includes(size) ? size as 'SMALL'|'MEDIUM'|'LARGE' : undefined;
  const caregivers = await db.caregiver.findMany({ where: { available: true, user: { blocked: false } }, include: { user: { select: { name: true, area: true, identityVerifiedAt: true } }, bookings: { where: { status: 'COMPLETED' }, include: { reviews: true } } }, take: 100 });
  const found = caregivers.flatMap(c => {
    const reviews = c.bookings.flatMap(b => b.reviews);
    const rating = reviews.length ? reviews.reduce((a,r) => a+r.rating, 0)/reviews.length : 0;
    const match = matchScore({ sizes: c.sizes, services: c.services, pricePerHour: c.pricePerHour, available: c.available, verified: !!c.verifiedAt, rating, repeats: c.bookings.length }, { size: dogs, service: service || undefined, budgetGrosze: budget > 0 ? Math.round(budget * 100) : undefined });
    if (!match) return [];
    return [{ id: c.id, name: c.user.name, area: c.user.area, description: c.description, services: c.services, sizes: c.sizes, pricePerHour: c.pricePerHour, rating, completedBookings: c.bookings.length, matchScore: match.score, reasons: match.reasons, photoUrl: null, latitude: c.latitude, longitude: c.longitude, verified: !!c.verifiedAt }];
  }).sort((a,b) => b.matchScore-a.matchScore);
  return Response.json({ caregivers: found });
});
