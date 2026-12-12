import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const POST = endpoint(async req => { const user = await requireUser(); const { userId } = await input(req, z.object({ userId: z.string().min(1) })); if (userId === user.id) throw new ApiError(400, 'Nie możesz zablokować siebie.'); await db.userBlock.upsert({ where: { blockerId_blockedId: { blockerId: user.id, blockedId: userId } }, create: { blockerId: user.id, blockedId: userId }, update: {} }); return Response.json({ ok: true }); }, true);
