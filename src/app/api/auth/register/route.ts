import { z } from 'zod';
import { db } from '@/lib/db';
import { digest, passwordHash, publicUser, token } from '@/lib/auth';
import { sendVerificationEmail, verificationLink } from '@/lib/email';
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
  const demo = process.env.DEMO_MODE === 'true' && process.env.NODE_ENV !== 'production';
  await limit(`register:${request.headers.get('x-real-ip') ?? 'unknown'}`, demo ? 100 : 5, 3600);
  const data = await input(request, schema);
  const birth = data.dateOfBirth ? new Date(`${data.dateOfBirth}T12:00:00Z`) : null;
  const adult = birth && new Date().getTime() - birth.getTime() >= 18 * 365.2425 * 86400_000;
  if (data.datingOptIn && !adult) return Response.json({ error: 'Funkcja relacji wymaga potwierdzenia pełnoletności.' }, { status: 400 });
  const secret = token();
  const link = demo ? null : verificationLink(secret);
  if (!demo && !link) return Response.json({ error: 'Rejestracja jest tymczasowo niedostępna. Spróbuj ponownie później.' }, { status: 503 });

  const user = await db.user.create({ data: {
    name: data.name, email: data.email, passwordHash: await passwordHash(data.password), role: data.role,
    datingOptIn: data.datingOptIn, dateOfBirth: birth || null,
    caregiver: data.role !== 'OWNER' ? { create: {
      description: 'Nowy opiekun – opis w przygotowaniu.', services: ['SPACER', 'GODZINOWA'],
      sizes: ['SMALL', 'MEDIUM'], available: false,
    } } : undefined,
    verifications: { create: { tokenHash: digest(secret), expiresAt: new Date(Date.now() + 86400_000) } },
  } });

  if (link) {
    try {
      await sendVerificationEmail(user.email, link);
    } catch (error) {
      console.error('Could not send verification email:', error);
      return Response.json({ ok: true, user: publicUser(user), delivered: false, message: 'Konto utworzono, ale nie udało się wysłać wiadomości. Spróbuj ponownie wysłać link z formularza logowania.' }, { status: 201 });
    }
  }
  return Response.json({ ok: true, user: publicUser(user), delivered: Boolean(link), ...(demo ? { verificationUrl: `/api/auth/verify?token=${secret}` } : {}), message: link ? 'Konto utworzono. Wysłaliśmy link potwierdzający na podany adres e-mail.' : 'Konto utworzono. Potwierdź adres e-mail linkiem testowym.' }, { status: 201 });
}, true);
