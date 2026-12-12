import { z } from 'zod';
import { db } from '@/lib/db';
import { endpoint, input, limit } from '@/lib/api';
export const POST = endpoint(async req => { await limit(`contact:${req.headers.get('x-real-ip') ?? 'unknown'}`, 5, 3600); const data = await input(req, z.object({ name: z.string().trim().min(2).max(100), email: z.email().max(254), message: z.string().trim().min(10).max(2000) })); await db.contactMessage.create({ data }); return Response.json({ ok: true, message: 'Wiadomość została zapisana. Powiadomienia e-mail wymagają konfiguracji.' }); }, true);
