import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError, endpoint, input } from '@/lib/api';
import { requireUser } from '@/lib/auth';
export const GET = endpoint(async () => { await requireUser(['ADMIN']); const reports = await db.report.findMany({ include: { reporter: { select: { name: true } }, reported: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }); return Response.json({ reports }); });
export const PATCH = endpoint(async req => { const admin = await requireUser(['ADMIN']); const { id, status } = await input(req, z.object({ id: z.string(), status: z.enum(['OPEN','REVIEWING','RESOLVED','REJECTED']) })); const report = await db.$transaction(async tx => { const found = await tx.report.findUnique({ where: { id } }); if (!found) throw new ApiError(404, 'Nie znaleziono zgłoszenia.'); const result = await tx.report.update({ where: { id }, data: { status } }); await tx.auditLog.create({ data: { actorId: admin.id, action: 'REPORT_STATUS_CHANGED', target: id, details: status } }); return result; }); return Response.json({ report }); }, true);
