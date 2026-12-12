import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { compare, hash } from 'bcryptjs';
import { Role, type User } from '@prisma/client';
import { db } from './db';
import { ApiError } from './api';

const COOKIE = 'dobry_trop_session';
const SESSION_DAYS = 14;
export const token = () => randomBytes(32).toString('base64url');
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const passwordHash = (value: string) => hash(value, 12);
export const passwordMatches = (value: string, hashed: string) => compare(value, hashed);

export const publicUser = (user: User) => ({
  id: user.id, name: user.name, email: user.email, role: user.role, area: user.area,
  emailVerified: Boolean(user.emailVerifiedAt), identityVerified: Boolean(user.identityVerifiedAt),
  datingOptIn: user.datingOptIn,
});

export async function sessionUser() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const session = await db.session.findUnique({ where: { tokenHash: digest(value) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || session.user.blocked || (process.env.NODE_ENV === 'production' && session.user.email.endsWith('@demo.invalid'))) return null;
  return session.user;
}

export async function requireUser(roles?: Role[]) {
  const user = await sessionUser();
  if (!user) throw new ApiError(401, 'Zaloguj się, aby kontynuować.');
  if (roles && !roles.includes(user.role)) throw new ApiError(403, 'Nie masz uprawnień do tej operacji.');
  return user;
}

export async function createSession(userId: string) {
  const secret = token();
  await db.session.create({ data: { userId, tokenHash: digest(secret), expiresAt: new Date(Date.now() + SESSION_DAYS * 86400_000) } });
  (await cookies()).set(COOKIE, secret, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSION_DAYS * 86400 });
}

export async function destroySession() {
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  if (value) await db.session.deleteMany({ where: { tokenHash: digest(value) } });
  store.delete(COOKIE);
}
