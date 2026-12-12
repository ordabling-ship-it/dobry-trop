import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, { params }: Ctx) {
  return endpoint(async req => {
    const user = await requireUser();
    const { id } = await params;
    const { action } = await input(req, z.object({ action: z.enum(['accept','start','confirm','cancel','dispute']) }));
    const swap = await db.$transaction(async tx => {
      const existing = await tx.swapRequest.findUnique({ where: { id } });
      if (!existing) throw new ApiError(404, 'Nie znaleziono wymiany.');
      const requester = existing.requesterId === user.id, provider = existing.providerId === user.id;
      if (!requester && !provider) throw new ApiError(403, 'Brak dostępu do wymiany.');
      if (action === 'accept' && existing.status === 'REQUESTED' && provider) {
        // Serialize the wallet and caregiver calendar, including paid bookings.
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${existing.requesterId} FOR UPDATE`;
        // ::text is required — Prisma cannot deserialize the void result of the lock function.
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${existing.caregiverId}))::text`;
        const busy = await tx.booking.findFirst({ where: { caregiverId: existing.caregiverId, status: { in: ['REQUESTED','ACCEPTED','CONFIRMED','IN_PROGRESS'] }, startAt: { lt: existing.endAt }, endAt: { gt: existing.startAt } } });
        if (busy) throw new ApiError(409, 'Opiekun ma już rezerwację w tym terminie.');
        const [{ balance }] = await tx.$queryRaw<[{balance: number}]>`SELECT COALESCE(SUM(amount),0)::int AS balance FROM "PointTransaction" WHERE "userId" = ${existing.requesterId}`;
        if (balance < existing.points) throw new ApiError(409, 'Saldo punktów nie wystarcza.');
        await tx.pointTransaction.create({ data: { userId: existing.requesterId, swapId: id, amount: -existing.points, reason: 'Wymiana — punkty w depozycie' } });
        return tx.swapRequest.update({ where: { id }, data: { status: 'ACCEPTED' } });
      }
      if (action === 'start' && existing.status === 'ACCEPTED' && provider) return tx.swapRequest.update({ where: { id }, data: { status: 'IN_PROGRESS' } });
      if (action === 'confirm' && ['IN_PROGRESS','AWAITING_CONFIRMATION'].includes(existing.status)) {
        const updated = await tx.swapRequest.update({ where: { id }, data: { ...(requester ? { requesterConfirmedAt: new Date() } : { providerConfirmedAt: new Date() }), status: 'AWAITING_CONFIRMATION' } });
        if (updated.requesterConfirmedAt && updated.providerConfirmedAt) {
          await tx.pointTransaction.create({ data: { userId: updated.providerId, swapId: id, amount: updated.points, reason: 'Wykonana opieka' } });
          return tx.swapRequest.update({ where: { id }, data: { status: 'COMPLETED' } });
        }
        return updated;
      }
      if (action === 'cancel' && ['REQUESTED','ACCEPTED'].includes(existing.status)) {
        if (existing.status === 'ACCEPTED') await tx.pointTransaction.create({ data: { userId: existing.requesterId, swapId: id, amount: existing.points, reason: 'Zwrot po anulowaniu' } });
        return tx.swapRequest.update({ where: { id }, data: { status: 'CANCELLED' } });
      }
      if (action === 'dispute' && ['IN_PROGRESS','AWAITING_CONFIRMATION'].includes(existing.status)) {
        await tx.report.create({ data: { reporterId: user.id, reportedId: requester ? existing.providerId : existing.requesterId, reason: `Spór dotyczący wymiany ${id}` } });
        return tx.swapRequest.update({ where: { id }, data: { status: 'DISPUTED' } });
      }
      throw new ApiError(409, 'Ta czynność nie jest dostępna na tym etapie.');
    });
    return Response.json({ request: swap });
  }, true)(request);
}
