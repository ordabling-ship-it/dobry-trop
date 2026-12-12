import { createHash } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

// Baza testowa odizolowana od danych użytkownika. Dane produkcyjne zostają w
// DATABASE_URL z .env.local; testy używają DATABASE_URL_TEST lub osobnej bazy
// dobry_trop_test na tym samym lokalnym Postgresie.
const url =
  process.env.DATABASE_URL ??
  'postgresql://michalorda@127.0.0.1:55432/dobry_trop?schema=public'

let client: PrismaClient | null = null

export function testDb() {
  if (!client) client = new PrismaClient({ datasources: { db: { url } } })
  return client
}

export async function resetDb() {
  const db = testDb()
  await db.$executeRawUnsafe(`TRUNCATE TABLE "User","Session","EmailVerification","Dog","Caregiver","Booking","Message","Review","SwapRequest","PointTransaction","Walk","WalkMember","Shelter","Opportunity","VolunteerRecord","Report","UserBlock","UserLike","Post","Comment","Setting","AuditLog","ContactMessage","RateLimit" RESTART IDENTITY CASCADE`)
}

export async function createTestSession(userId: string, rawToken: string) {
  const db = testDb()
  const tokenHash = createHash('sha256').update(rawToken).digest('hex')
  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 86400_000),
    },
  })
}

export async function createTestUser(overrides: Record<string, unknown> = {}) {
  const db = testDb()
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return db.user.create({
    data: {
      name: 'Użytkownik Test',
      email: `test-${suffix}@example.invalid`,
      passwordHash: 'disabled-test-hash',
      role: 'OWNER',
      emailVerifiedAt: new Date(),
      ...overrides,
    },
  })
}
