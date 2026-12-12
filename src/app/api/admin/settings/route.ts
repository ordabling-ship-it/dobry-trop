import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
const ranges: Record<string,[number,number]> = { commission_percent: [0,30], premium_pln: [0,1000], promoted_pln: [0,1000], points_per_hour: [1,20], regular_care_pln: [0,10000] };
export const PATCH = endpoint(async req => { const admin = await requireUser(['ADMIN']); const { key, value } = await input(req, z.object({ key: z.string(), value: z.union([z.string(),z.number()]) })); const range = ranges[key]; const n = Number(value); if (!range || !Number.isFinite(n) || n < range[0] || n > range[1] || (key === 'points_per_hour' && !Number.isInteger(n))) throw new ApiError(400, 'Nieprawidłowa wartość ustawienia.'); const setting = await db.$transaction(async tx => { const result = await tx.setting.upsert({ where: { key }, create: { key, value: String(n) }, update: { value: String(n) } }); await tx.auditLog.create({ data: { actorId: admin.id, action: 'SETTING_CHANGED', target: key, details: `Nowa wartość: ${n}` } }); return result; }); return Response.json({ setting }); }, true);
