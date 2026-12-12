import { db } from '@/lib/db';
import { endpoint } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const GET = endpoint(async () => { const user = await requireUser(); const [dogs, bookings, swaps, walks] = await Promise.all([db.dog.count({ where: { ownerId: user.id } }), db.booking.count({ where: { OR: [{ ownerId: user.id }, { caregiver: { userId: user.id } }] } }), db.pointTransaction.aggregate({ where: { userId: user.id }, _sum: { amount: true } }), db.walkMember.count({ where: { userId: user.id } })]); return Response.json({ stats: { dogs, bookings, points: swaps._sum.amount ?? 0, walks } }); });
