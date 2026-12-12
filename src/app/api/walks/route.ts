import { z } from 'zod';
import { db } from '@/lib/db';
import { endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const GET = endpoint(async () => { const walks = await db.walk.findMany({ where: { startAt: { gte: new Date() } }, include: { organizer: { select: { name: true } }, _count: { select: { members: true } } }, orderBy: { startAt: 'asc' }, take: 100 }); return Response.json({ walks }); });
export const POST = endpoint(async req => { const user = await requireUser(); const data = await input(req, z.object({ title: z.string().trim().min(3).max(100), area: z.string().trim().min(2).max(100), startAt: z.iso.datetime({ offset: true }), description: z.string().max(800).optional() })); const startAt = new Date(data.startAt); if (startAt <= new Date()) return Response.json({ error: 'Wybierz przyszły termin.' }, { status: 400 }); const walk = await db.walk.create({ data: { ...data, startAt, organizerId: user.id, members: { create: { userId: user.id } } } }); return Response.json({ walk }, { status: 201 }); }, true);
