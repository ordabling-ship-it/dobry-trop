import { db } from '@/lib/db';
import { endpoint } from '@/lib/api';
import { publicUser, requireUser } from '@/lib/auth';
export const GET = endpoint(async () => { const user = await requireUser(); const dogs = await db.dog.findMany({ where: { ownerId: user.id }, select: { id: true, name: true, breed: true, age: true, weight: true, size: true, temperament: true, notes: true } }); return Response.json({ user: publicUser(user), dogs }); });
