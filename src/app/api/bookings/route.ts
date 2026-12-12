import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { quote, SERVICES } from '@/lib/bookings';

const schema = z.object({ caregiverId: z.string().min(1), dogId: z.string().min(1), service: z.enum(SERVICES), startAt: z.iso.datetime({ offset: true }), endAt: z.iso.datetime({ offset: true }) });
const include = { dog: { select: { name: true } }, caregiver: { select: { user: { select: { name: true } } } }, owner: { select: { name: true } } } as const;

export const GET = endpoint(async () => {
  const user = await requireUser();
  const bookings = await db.booking.findMany({ where: { OR: [{ ownerId: user.id }, { caregiver: { userId: user.id } }] }, include, orderBy: { createdAt: 'desc' }, take: 100 });
  return Response.json({ bookings });
});

export const POST = endpoint(async request => {
  const user = await requireUser();
  const data = await input(request, schema);
  const [dog, caregiver, setting] = await Promise.all([
    db.dog.findFirst({ where: { id: data.dogId, ownerId: user.id } }),
    db.caregiver.findFirst({ where: { id: data.caregiverId, available: true, user: { blocked: false } }, include: { user: true } }),
    db.setting.findUnique({ where: { key: 'commission_percent' } }),
  ]);
  if (!dog || !caregiver) throw new ApiError(404, 'Nie znaleziono psa lub opiekuna.');
  if (caregiver.userId === user.id) throw new ApiError(400, 'Nie możesz zarezerwować własnej usługi.');
  if (!caregiver.services.includes(data.service) || !caregiver.sizes.includes(dog.size)) throw new ApiError(400, 'Opiekun nie oferuje tej usługi dla psa tej wielkości.');
  const startAt = new Date(data.startAt), endAt = new Date(data.endAt);
  const commission = Number(setting?.value ?? '15');
  const amounts = quote(caregiver.pricePerHour, startAt, endAt, Number.isFinite(commission) ? commission : 15);
  const booking = await db.$transaction(async tx => {
    // Shared lock serializes paid bookings and accepted swaps for this caregiver.
    // ::text is required — Prisma cannot deserialize the void result of the lock function.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${caregiver.id}))::text`;
    const swap = await tx.swapRequest.findFirst({ where: { caregiverId: caregiver.id, status: { in: ['ACCEPTED','IN_PROGRESS','AWAITING_CONFIRMATION'] }, startAt: { lt: endAt }, endAt: { gt: startAt } } });
    if (swap) throw new ApiError(409, 'Opiekun ma już zaplanowaną wymianę w tym terminie.');
    return tx.booking.create({ data: { ownerId: user.id, dogId: dog.id, caregiverId: caregiver.id, service: data.service, startAt, endAt, ...amounts }, include });
  });
  return Response.json({ booking, paymentMessage: 'Płatności online są nieaktywne. Nie pobrano żadnych środków.' }, { status: 201 });
}, true);
