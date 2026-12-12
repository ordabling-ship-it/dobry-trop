import { destroySession } from '@/lib/auth';
import { endpoint } from '@/lib/api';
export const POST = endpoint(async () => { await destroySession(); return Response.json({ ok: true }); }, true);
