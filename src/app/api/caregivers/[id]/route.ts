import { db } from '@/lib/db';
import { ApiError, endpoint } from '@/lib/api';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Ctx) {
  return endpoint(async () => { const { id } = await params; const caregiver = await db.caregiver.findFirst({ where: { id, available: true, user: { blocked: false } }, select: { id: true, description: true, services: true, sizes: true, pricePerHour: true, housing: true, otherPets: true, verifiedAt: true, latitude: true, longitude: true, user: { select: { name: true, area: true } }, bookings: { where: { status: 'COMPLETED' }, select: { reviews: { select: { rating: true, body: true, createdAt: true, author: { select: { name: true } } } } } } } }); if (!caregiver) throw new ApiError(404, 'Nie znaleziono opiekuna.'); return Response.json({ caregiver: { ...caregiver, name: caregiver.user.name, area: caregiver.user.area, verified: !!caregiver.verifiedAt, verifiedAt: undefined } }); })(request);
}
