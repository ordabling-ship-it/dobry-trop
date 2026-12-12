import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Ctx) {
  return endpoint(async () => { const user = await requireUser(); const { id } = await params; const dog = await db.dog.findFirst({ where: { id, ownerId: user.id } }); if (!dog) throw new ApiError(404, 'Nie znaleziono psa.'); return Response.json({ dog }); })(request);
}
export async function PATCH(request: Request, { params }: Ctx) {
  return endpoint(async req => { const user = await requireUser(); const { id } = await params; const data = await input(req, z.object({ name: z.string().min(1).max(60).optional(), temperament: z.string().max(120).optional(), notes: z.string().max(1000).optional(), vaccinations: z.string().max(1000).optional(), conditions: z.string().max(1000).optional(), allergies: z.string().max(1000).optional(), emergencyContact: z.string().max(250).optional(), veterinarian: z.string().max(250).optional() })); const result = await db.dog.updateMany({ where: { id, ownerId: user.id }, data }); if (!result.count) throw new ApiError(404, 'Nie znaleziono psa.'); return Response.json({ ok: true }); }, true)(request);
}
