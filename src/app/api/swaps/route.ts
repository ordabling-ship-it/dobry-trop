import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
import { swapPoints } from '@/lib/swaps';

export const GET = endpoint(async () => {
  const user = await requireUser();
  const [transactions, requests] = await Promise.all([
    db.pointTransaction.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 100 }),
    db.swapRequest.findMany({ where: { OR: [{ requesterId: user.id }, { providerId: user.id }] }, include: { dog: { select: { name: true } }, provider: { select: { name: true } }, requester: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }),
  ]);
  return Response.json({ balance: transactions.reduce((sum,t) => sum + t.amount, 0), transactions, requests, nonCash: true });
});
export const POST = endpoint(async req => {
  const user = await requireUser();
  const data = await input(req, z.object({ caregiverId: z.string().min(1), dogId: z.string().min(1), startAt: z.iso.datetime({ offset: true }), endAt: z.iso.datetime({ offset: true }) }));
  const [dog, caregiver, setting] = await Promise.all([
    db.dog.findFirst({ where: { id: data.dogId, ownerId: user.id } }),
    db.caregiver.findFirst({ where: { id: data.caregiverId, available: true, user: { blocked: false } } }),
    db.setting.findUnique({ where: { key: 'points_per_hour' } }),
  ]);
  if (!dog || !caregiver || caregiver.userId === user.id) throw new ApiError(400, 'Nieprawidłowa para wymiany.');
  if (!caregiver.sizes.includes(dog.size)) throw new ApiError(400, 'Opiekun nie przyjmuje psa tej wielkości.');
  const startAt = new Date(data.startAt), endAt = new Date(data.endAt);
  const points = swapPoints(startAt, endAt, Number(setting?.value ?? '1'));
  const request = await db.$transaction(async tx => {
    const [balances, overlap] = await Promise.all([
      tx.$queryRaw<[{balance: number}]>`SELECT COALESCE(SUM(amount),0)::int AS balance FROM "PointTransaction" WHERE "userId" = ${user.id}`,
      tx.swapRequest.findFirst({ where: { caregiverId: caregiver.id, status: { in: ['ACCEPTED','IN_PROGRESS','AWAITING_CONFIRMATION'] }, startAt: { lt: endAt }, endAt: { gt: startAt } } }),
    ]);
    if (overlap) throw new ApiError(409, 'Termin wymiany jest zajęty.');
    if (balances[0].balance < points) throw new ApiError(400, 'Masz za mało punktów na tę wymianę.');
    return tx.swapRequest.create({ data: { requesterId: user.id, providerId: caregiver.userId, caregiverId: caregiver.id, dogId: dog.id, points, startAt, endAt } });
  });
  return Response.json({ request }, { status: 201 });
}, true);
