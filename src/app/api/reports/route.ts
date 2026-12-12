import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input, limit } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const POST = endpoint(async req => { const user = await requireUser(); await limit(`report:${user.id}`, 5, 3600); const data = await input(req, z.object({ reportedId: z.string().optional(), bookingId: z.string().optional(), reason: z.string().trim().min(10).max(1500) })); if (!data.reportedId && !data.bookingId) throw new ApiError(400, 'Wskaż zgłaszaną osobę lub rezerwację.'); if (data.bookingId && !(await db.booking.findFirst({ where: { id: data.bookingId, OR: [{ ownerId: user.id }, { caregiver: { userId: user.id } }] } }))) throw new ApiError(403, 'Brak dostępu do rezerwacji.'); const report = await db.report.create({ data: { reporterId: user.id, ...data } }); return Response.json({ report: { id: report.id, status: report.status } }, { status: 201 }); }, true);
