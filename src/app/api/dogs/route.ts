import { z } from 'zod';
import { db } from '@/lib/db';
import { endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
const schema = z.object({ name: z.string().trim().min(1).max(60), breed: z.string().trim().max(80).optional(), age: z.coerce.number().int().min(0).max(30).optional(), weight: z.coerce.number().positive().max(130).optional(), size: z.enum(['SMALL','MEDIUM','LARGE']), temperament: z.string().trim().min(2).max(120), notes: z.string().trim().max(1000).optional() });
export const GET = endpoint(async () => { const user = await requireUser(); return Response.json({ dogs: await db.dog.findMany({ where: { ownerId: user.id }, select: { id: true, name: true, breed: true, age: true, weight: true, size: true, temperament: true, notes: true } }) }); });
export const POST = endpoint(async (request) => { const user = await requireUser(); const data = await input(request, schema); const dog = await db.dog.create({ data: { ...data, ownerId: user.id }, select: { id: true, name: true, breed: true, age: true, weight: true, size: true, temperament: true, notes: true } }); return Response.json({ dog }, { status: 201 }); }, true);
