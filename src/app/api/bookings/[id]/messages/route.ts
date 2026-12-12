import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input, limit } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
async function permitted(id: string, userId: string) {
  const booking = await db.booking.findFirst({ where: { id, OR: [{ ownerId: userId }, { caregiver: { userId } }] }, include: { caregiver: true } });
  if (!booking) throw new ApiError(404, 'Nie znaleziono rozmowy.');
  const otherId = booking.ownerId === userId ? booking.caregiver.userId : booking.ownerId;
  if (await db.userBlock.findFirst({ where: { OR: [{ blockerId: userId, blockedId: otherId }, { blockerId: otherId, blockedId: userId }] } })) throw new ApiError(403, 'Rozmowa jest zablokowana.');
  return booking;
}
export async function GET(request: Request, { params }: Ctx) { return endpoint(async () => { const user = await requireUser(); const { id } = await params; await permitted(id, user.id); const messages = await db.message.findMany({ where: { bookingId: id }, include: { author: { select: { name: true } } }, orderBy: { createdAt: 'asc' }, take: 200 }); return Response.json({ messages }); })(request); }
export async function POST(request: Request, { params }: Ctx) { return endpoint(async req => { const user = await requireUser(); const { id } = await params; await permitted(id, user.id); await limit(`msg:${user.id}`, 20, 60); const data = await input(req, z.object({ body: z.string().trim().min(1).max(2000) })); const message = await db.message.create({ data: { bookingId: id, authorId: user.id, body: data.body }, include: { author: { select: { name: true } } } }); return Response.json({ message }, { status: 201 }); }, true)(request); }
