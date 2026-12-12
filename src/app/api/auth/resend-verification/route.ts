import { z } from 'zod';
import { db } from '@/lib/db';
import { digest, passwordMatches, token } from '@/lib/auth';
import { sendVerificationEmail, verificationLink } from '@/lib/email';
import { ApiError, endpoint, input, limit } from '@/lib/api';

export const POST = endpoint(async request => {
  await limit(`resend-verification:${request.headers.get('x-real-ip') ?? 'unknown'}`, 5, 3600);
  const { email, password } = await input(request, z.object({ email: z.email().max(254).transform(value => value.toLowerCase()), password: z.string().min(1).max(128) }));
  const user = await db.user.findUnique({ where: { email } });
  if (!user || (process.env.NODE_ENV === 'production' && email.endsWith('@demo.invalid')) || !(await passwordMatches(password, user.passwordHash))) {
    throw new ApiError(401, 'Nieprawidłowy e-mail lub hasło.');
  }
  if (user.emailVerifiedAt) return Response.json({ ok: true, message: 'Ten adres e-mail jest już potwierdzony. Możesz się zalogować.' });
  await limit(`resend-verification-email:${digest(email)}`, 3, 3600);

  const secret = token();
  const link = verificationLink(secret);
  if (!link) throw new ApiError(503, 'Wysyłka wiadomości jest tymczasowo niedostępna. Spróbuj ponownie później.');
  await db.emailVerification.create({ data: { userId: user.id, tokenHash: digest(secret), expiresAt: new Date(Date.now() + 86400_000) } });
  try {
    await sendVerificationEmail(user.email, link);
  } catch (error) {
    console.error('Could not resend verification email:', error);
    throw new ApiError(503, 'Nie udało się wysłać wiadomości. Spróbuj ponownie później.');
  }
  return Response.json({ ok: true, message: 'Wysłaliśmy nowy link potwierdzający na podany adres e-mail.' });
}, true);
