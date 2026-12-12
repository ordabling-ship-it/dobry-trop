import { db } from '@/lib/db';
import { digest } from '@/lib/auth';
import { ApiError, endpoint } from '@/lib/api';

export const GET = endpoint(async (request) => {
  const value = new URL(request.url).searchParams.get('token');
  if (!value || value.length < 30) throw new ApiError(400, 'Nieprawidłowy link.');
  const result = await db.$transaction(async tx => {
    const verification = await tx.emailVerification.findUnique({ where: { tokenHash: digest(value) } });
    if (!verification || verification.usedAt || verification.expiresAt < new Date()) return false;
    await tx.emailVerification.update({ where: { id: verification.id }, data: { usedAt: new Date() } });
    await tx.user.update({ where: { id: verification.userId }, data: { emailVerifiedAt: new Date() } });
    return true;
  });
  if (!result) throw new ApiError(400, 'Link wygasł lub został już użyty.');
  return Response.redirect(new URL('/logowanie?verified=1', request.url));
});
