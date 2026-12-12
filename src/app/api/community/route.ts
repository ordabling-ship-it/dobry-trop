import { db } from '@/lib/db';
import { endpoint } from '@/lib/api';
export const GET = endpoint(async () => { const posts = await db.post.findMany({ include: { author: { select: { name: true, area: true } }, comments: { include: { author: { select: { name: true } } }, take: 30 } }, orderBy: { createdAt: 'desc' }, take: 50 }); return Response.json({ posts }); });
