import { z } from 'zod';
import { db } from '@/lib/db';
import { createSession, passwordMatches, publicUser } from '@/lib/auth';
import { ApiError, endpoint, input, limit } from '@/lib/api';

export const POST = endpoint(async (request) => {
  await limit(`login:${request.headers.get('x-real-ip') ?? 'unknown'}`, 12, 300);
  const data = await input(request, z.object({ email: z.email().transform(v => v.toLowerCase()), password: z.string() }));
  const user = await db.user.findUnique({ where: { email: data.email } });
  if (!user || (process.env.NODE_ENV === 'production' && user.email.endsWith('@demo.invalid')) || !(await passwordMatches(data.password, user.passwordHash))) throw new ApiError(401, 'Nieprawidłowy e-mail lub hasło.');
  if (user.blocked) throw new ApiError(403, 'Konto zostało zablokowane.');
  if (!user.emailVerifiedAt) throw new ApiError(403, 'Najpierw potwierdź adres e-mail.');
  await createSession(user.id);
  return Response.json({ user: publicUser(user) });
}, true);
