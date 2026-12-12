import { db } from '@/lib/db';
import { ApiError, endpoint } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function POST(request: Request, { params }: Ctx) { return endpoint(async () => { const user = await requireUser(); const { id } = await params; const walk = await db.walk.findUnique({ where: { id } }); if (!walk || walk.startAt < new Date()) throw new ApiError(404, 'Spacer nie jest dostępny.'); await db.walkMember.upsert({ where: { walkId_userId: { walkId: id, userId: user.id } }, create: { walkId: id, userId: user.id }, update: {} }); return Response.json({ ok: true }); }, true)(request); }
