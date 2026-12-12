import { z } from 'zod';
import { db } from '@/lib/db';
import { endpoint, input, limit } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function POST(request: Request, { params }: Ctx) { return endpoint(async req => { const user = await requireUser(); const { id } = await params; await limit(`comments:${user.id}`, 20, 60); const data = await input(req, z.object({ body: z.string().trim().min(1).max(1000) })); const comment = await db.comment.create({ data: { authorId: user.id, postId: id, body: data.body } }); return Response.json({ comment }, { status: 201 }); }, true)(request); }
