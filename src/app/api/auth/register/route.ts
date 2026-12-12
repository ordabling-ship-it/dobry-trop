import { z } from 'zod';
import { db } from '@/lib/db';
import { digest, passwordHash, publicUser, token } from '@/lib/auth';
import { endpoint, input, limit } from '@/lib/api';

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254).transform(v => v.toLowerCase()),
  password: z.string().min(12).max(128),
  role: z.enum(['OWNER', 'SENIOR', 'CAREGIVER']).default('OWNER'),
  datingOptIn: z.boolean().default(false),
  dateOfBirth: z.iso.date().optional(),
});

export const POST = endpoint(async (request) => {
  await limit(`register:${request.headers.get('x-real-ip') ?? 'unknown'}`, process.env.DEMO_MODE === 'true' ? 100 : 5, 3600);
  const data = await input(request, schema);
  const birth = data.dateOfBirth ? new Date(`${data.dateOfBirth}T12:00:00Z`) : null;
  const adult = birth && new Date().getTime() - birth.getTime() >= 18 * 365.2425 * 86400_000;
  if (data.datingOptIn && !adult) return Response.json({ error: 'Funkcja relacji wymaga potwierdzenia pełnoletności.' }, { status: 400 });
  const secret = token();
  const user = await db.user.create({ data: {
    name: data.name, email: data.email, passwordHash: await passwordHash(data.password), role: data.role,
    datingOptIn: data.datingOptIn, dateOfBirth: birth || null,
    caregiver: data.role !== 'OWNER' ? { create: {
      description: 'Nowy opiekun – opis w przygotowaniu.', services: ['SPACER', 'GODZINOWA'],
      sizes: ['SMALL', 'MEDIUM'], available: false,
    } } : undefined,
    verifications: { create: { tokenHash: digest(secret), expiresAt: new Date(Date.now() + 86400_000) } },
  } });
  // Without a configured mail provider sign-ups must not silently become active.
  const demo = process.env.DEMO_MODE === 'true' && process.env.NODE_ENV !== 'production';
  return Response.json({ ok: true, user: publicUser(user), ...(demo ? { verificationUrl: `/api/auth/verify?token=${secret}` } : {}), message: demo ? 'Link testowy w odpowiedzi. Konto pozostaje niezweryfikowane do otwarcia linku.' : 'Konto utworzone. Dostarczanie wiadomości wymaga konfiguracji; nie można się jeszcze zalogować.' }, { status: 201 });
}, true);
