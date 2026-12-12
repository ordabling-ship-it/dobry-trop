import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function POST(request: Request, { params }: Ctx) { return endpoint(async req => { const user = await requireUser(); const { id } = await params; const data = await input(req, z.object({ rating: z.number().int().min(1).max(5), body: z.string().trim().min(10).max(1000) })); const booking = await db.booking.findUnique({ where: { id }, include: { caregiver: true } }); if (!booking || booking.status !== 'COMPLETED') throw new ApiError(403, 'Opinię można dodać po zakończonej opiece.'); const recipientId = booking.ownerId === user.id ? booking.caregiver.userId : booking.caregiver.userId === user.id ? booking.ownerId : null; if (!recipientId) throw new ApiError(403, 'Brak dostępu do tej rezerwacji.'); const review = await db.review.create({ data: { bookingId: id, authorId: user.id, recipientId, ...data } }); return Response.json({ review }, { status: 201 }); }, true)(request); }
