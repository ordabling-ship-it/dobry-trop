import { Prisma } from '@prisma/client';
import { unstable_rethrow } from 'next/navigation';
import { ZodError, type ZodType } from 'zod';
import { db } from './db';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function input<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const size = Number(request.headers.get('content-length') ?? 0);
  if (size > 16_384) throw new ApiError(413, 'Za duże żądanie.');
  let body: unknown;
  try { body = await request.json(); } catch { throw new ApiError(400, 'Nieprawidłowy format danych.'); }
  return schema.parse(body);
}

// Browser writes require a same-origin Origin header; SameSite cookies alone do not prevent all CSRF.
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host || new URL(origin).host !== host || !['http:', 'https:'].includes(new URL(origin).protocol)) {
    throw new ApiError(403, 'Żądanie spoza tej witryny zostało odrzucone.');
  }
}

export async function limit(key: string, count = 10, seconds = 60) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + seconds * 1000);
  const entry = await db.rateLimit.upsert({
    where: { key }, create: { key, count: 1, resetAt },
    update: { count: { increment: 1 } },
  });
  if (entry.resetAt <= now) {
    await db.rateLimit.update({ where: { key }, data: { count: 1, resetAt } });
  } else if (entry.count > count) throw new ApiError(429, 'Zbyt wiele prób. Spróbuj ponownie później.');
}

export function handle(error: unknown): Response {
  unstable_rethrow(error);
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError) return Response.json({ error: 'Sprawdź poprawność formularza.', fields: error.issues.map(i => i.path.join('.')) }, { status: 400 });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return Response.json({ error: 'Dane już istnieją lub termin został zajęty.' }, { status: 409 });
    if (error.code === 'P2004' || error.code === 'P2010') return Response.json({ error: 'Ten termin jest już zarezerwowany.' }, { status: 409 });
    if (error.code === 'P2034') return Response.json({ error: 'Konflikt rezerwacji. Spróbuj ponownie.' }, { status: 409 });
  }
  console.error('API error', error);
  return Response.json({ error: 'Nie udało się wykonać operacji.' }, { status: 500 });
}

export function endpoint(handler: (request: Request) => Promise<Response>, write = false) {
  return async (request: Request) => {
    try { if (write) sameOrigin(request); return await handler(request); }
    catch (error) { return handle(error); }
  };
}
