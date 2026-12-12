import { test, expect } from '@playwright/test'
import { testDb, createTestSession } from '../lib/testDb'

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

test('administrator widzi listę użytkowników; zwykły użytkownik i niezalogowany nie', async ({ page, request }) => {
  const db = testDb()
  const admin = await db.user.create({
    data: { name: 'Admin E2E', email: `admin-${Date.now()}@example.invalid`, passwordHash: 'x', role: 'ADMIN', emailVerifiedAt: new Date() },
  })
  const owner = await db.user.create({
    data: { name: 'Owner E2E', email: `owner-${Date.now()}@example.invalid`, passwordHash: 'x', role: 'OWNER', emailVerifiedAt: new Date() },
  })

  try {
    // Sesja administratora wstrzykiwana jako ciasteczko (nie znana hasłem — testDb tworzy bez loginu).
    await createTestSession(admin.id, 'admin-privacy-token')
    await page.context().addCookies([{ name: 'dobry_trop_session', value: 'admin-privacy-token', url: baseURL }])

    const adminRes = await page.request.get(`${baseURL}/api/admin/users`)
    expect(adminRes.ok(), `admin users: ${await adminRes.text()}`).toBeTruthy()
    const adminBody = await adminRes.json()
    expect(Array.isArray(adminBody.users)).toBeTruthy()

    // Zwykły użytkownik (zalogowany jako właściciel, nie ADMIN) -> 403.
    await createTestSession(owner.id, 'owner-privacy-token')
    await page.context().addCookies([{ name: 'dobry_trop_session', value: 'owner-privacy-token', url: baseURL }])
    const ownerRes = await page.request.get(`${baseURL}/api/admin/users`)
    expect(ownerRes.status()).toBe(403)

    // Niezalogowany (request bez ciasteczka sesji) -> 401.
    const anonRes = await request.get(`${baseURL}/api/admin/users`)
    expect(anonRes.status()).toBe(401)
  } finally {
    await db.session.deleteMany({ where: { userId: admin.id } }).catch(() => {})
    await db.session.deleteMany({ where: { userId: owner.id } }).catch(() => {})
    await db.user.delete({ where: { id: admin.id } }).catch(() => {})
    await db.user.delete({ where: { id: owner.id } }).catch(() => {})
  }
})

test('właściciel widzi swoją rezerwację, nie widzi rezerwacji innego użytkownika', async ({ page }) => {
  const db = testDb()
  const owner = await db.user.create({
    data: { name: 'Owner2 E2E', email: `o2-${Date.now()}@example.invalid`, passwordHash: 'x', role: 'OWNER', emailVerifiedAt: new Date() },
  })
  const other = await db.user.create({
    data: { name: 'Other E2E', email: `o3-${Date.now()}@example.invalid`, passwordHash: 'x', role: 'OWNER', emailVerifiedAt: new Date() },
  })
  let bookingId: string | null = null

  try {
    const caregiver = await db.caregiver.create({
      data: { userId: owner.id, description: 'opiekun testowy', services: ['SPACER'], pricePerHour: 3000, sizes: ['SMALL'], available: true },
    })
    const dog = await db.dog.create({ data: { ownerId: owner.id, name: 'Pies', size: 'SMALL', temperament: 'spokojny' } })
    const startAt = new Date(Date.now() + 3 * 86400_000)
    startAt.setHours(10, 0, 0, 0)
    const endAt = new Date(startAt.getTime() + 2 * 3600_000)
    const booking = await db.booking.create({
      data: { ownerId: owner.id, caregiverId: caregiver.id, dogId: dog.id, service: 'SPACER', startAt, endAt, totalGrosze: 6000, platformGrosze: 900 },
    })
    bookingId = booking.id

    await createTestSession(owner.id, 'owner-privacy-token')
    await page.context().addCookies([{ name: 'dobry_trop_session', value: 'owner-privacy-token', url: baseURL }])

    const myRes = await page.request.get(`${baseURL}/api/bookings/${bookingId}`)
    expect(myRes.ok(), `własna rezerwacja: ${await myRes.text()}`).toBeTruthy()

    await createTestSession(other.id, 'other-privacy-token')
    await page.context().addCookies([{ name: 'dobry_trop_session', value: 'other-privacy-token', url: baseURL }])

    const otherRes = await page.request.get(`${baseURL}/api/bookings/${bookingId}`)
    expect(otherRes.status()).toBe(404)
  } finally {
    if (bookingId) {
      await db.message.deleteMany({ where: { bookingId } }).catch(() => {})
      await db.booking.delete({ where: { id: bookingId } }).catch(() => {})
    }
    await db.session.deleteMany({ where: { userId: owner.id } }).catch(() => {})
    await db.session.deleteMany({ where: { userId: other.id } }).catch(() => {})
    await db.user.delete({ where: { id: owner.id } }).catch(() => {})
    await db.user.delete({ where: { id: other.id } }).catch(() => {})
  }
})
