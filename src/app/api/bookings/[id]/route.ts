import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { nextStatus } from '@/lib/bookings';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Ctx) {
  return endpoint(async () => { const user = await requireUser(); const { id } = await params; const booking = await db.booking.findFirst({ where: { id, OR: [{ ownerId: user.id }, { caregiver: { userId: user.id } }] }, include: { dog: { select: { name: true, breed: true, size: true, temperament: true } }, caregiver: { select: { user: { select: { name: true } } } }, owner: { select: { name: true } }, messages: { include: { author: { select: { name: true } } }, orderBy: { createdAt: 'asc' } } } }); if (!booking) throw new ApiError(404, 'Nie znaleziono rezerwacji.'); return Response.json({ booking }); })(request);
}
export async function PATCH(request: Request, { params }: Ctx) {
  return endpoint(async req => {
    const user = await requireUser(); const { id } = await params;
    const { action } = await input(req, z.object({ action: z.enum(['accept','confirm','start','complete','cancel','dispute']) }));
    const booking = await db.booking.findUnique({ where: { id }, include: { caregiver: true } });
    if (!booking) throw new ApiError(404, 'Nie znaleziono rezerwacji.');
    const owner = booking.ownerId === user.id, carer = booking.caregiver.userId === user.id;
    if (!owner && !carer) throw new ApiError(403, 'Brak dostępu do rezerwacji.');
    const status = nextStatus(booking.status, action, owner, carer);
    // Compare-and-swap prevents two simultaneous state transitions from overwriting each other.
    const changed = await db.booking.updateMany({ where: { id, status: booking.status }, data: { status, ...(status === 'CANCELLED' ? { cancelledAt: new Date() } : {}) } });
    if (!changed.count) throw new ApiError(409, 'Status rezerwacji zmienił się. Odśwież stronę.');
    return Response.json({ booking: await db.booking.findUnique({ where: { id } }), paymentMessage: 'Rozliczenie online nie jest aktywne.' });
  }, true)(request);
}
