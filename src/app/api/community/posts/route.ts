import { z } from 'zod';
import { db } from '@/lib/db';
import { endpoint, input, limit } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const POST = endpoint(async req => { const user = await requireUser(); await limit(`posts:${user.id}`, 5, 3600); const data = await input(req, z.object({ body: z.string().trim().min(5).max(2000) })); const post = await db.post.create({ data: { authorId: user.id, ...data } }); return Response.json({ post }, { status: 201 }); }, true);
