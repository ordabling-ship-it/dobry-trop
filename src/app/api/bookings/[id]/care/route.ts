import { db } from '@/lib/db';
import { ApiError, endpoint } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
// Medical and emergency fields never appear in search or public profiles.
export async function GET(request: Request, { params }: Ctx) { return endpoint(async () => { const user = await requireUser(); const { id } = await params; const booking = await db.booking.findFirst({ where: { id, status: { in: ['CONFIRMED','IN_PROGRESS'] }, OR: [{ ownerId: user.id }, { caregiver: { userId: user.id } }] }, include: { dog: { select: { name: true, temperament: true, vaccinations: true, conditions: true, allergies: true, feedingSchedule: true, specialNeeds: true, emergencyContact: true, veterinarian: true } } } }); if (!booking) throw new ApiError(403, 'Szczegóły opieki są dostępne dopiero po potwierdzeniu rezerwacji.'); return Response.json({ dog: booking.dog }, { headers: { 'Cache-Control': 'private, no-store' } }); })(request); }
