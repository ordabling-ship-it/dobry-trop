import { db } from '@/lib/db';
import { ApiError, endpoint } from '@/lib/api';
import { requireUser } from '@/lib/auth';
type Ctx = { params: Promise<{ id: string }> };
export async function POST(request: Request, { params }: Ctx) { return endpoint(async () => { const user = await requireUser(); const { id } = await params; const opportunity = await db.opportunity.findFirst({ where: { id, shelter: { verifiedAt: { not: null } } } }); if (!opportunity) throw new ApiError(404, 'Nie znaleziono ogłoszenia.'); const record = await db.volunteerRecord.upsert({ where: { opportunityId_userId: { opportunityId: id, userId: user.id } }, create: { opportunityId: id, userId: user.id }, update: {} }); return Response.json({ record }); }, true)(request); }
