import { test, expect } from '@playwright/test'
import { testDb } from '../lib/testDb'
import { baseURL, signupAndLogin } from './helpers'

test('rejestracja, weryfikacja DEMO_MODE, logowanie, pies, opiekun, rezerwacja, konflikt, wiadomości, anulowanie', async ({ request }) => {
  const db = testDb()
  const email = `flow-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.invalid`
  const password = 'FlowTestHaslo12345'
  let createdUserId: string | null = null
  let dogId: string | null = null
  let bookingId: string | null = null

  try {
    // Rejestracja — w DEMO_MODE odpowiedź zawiera verificationUrl (link testowy).
    const reg = await request.post(`${baseURL}/api/auth/register`, {
      data: { name: 'Flow Użytkownik', email, password, role: 'OWNER' },
      headers: { origin: baseURL },
    })
    expect(reg.ok(), `rejestracja: ${await reg.text()}`).toBeTruthy()
    const regBody = await reg.json()
    createdUserId = regBody.user.id
    expect(regBody.verificationUrl).toBeTruthy()

    // Weryfikacja adresu e-mail przez link zwrócony w trybie demonstracyjnym.
    const verifyUrl = new URL(regBody.verificationUrl, baseURL).toString()
    const verify = await request.get(verifyUrl, { maxRedirects: 0 })
    expect(verify.status()).toBe(302)

    // Logowanie — sesja jest zapisywana w kontekście request (ciasteczko dobry_trop_session).
    const login = await request.post(`${baseURL}/api/auth/login`, { data: { email, password }, headers: { origin: baseURL } })
    expect(login.ok(), `logowanie: ${await login.text()}`).toBeTruthy()

    // Dodanie psa.
    const dogRes = await request.post(`${baseURL}/api/dogs`, {
      data: {
        name: 'Reksio', breed: 'Mieszaniec', age: 3, weight: 12, size: 'MEDIUM',
        temperament: 'Spokojny i przyjazny', notes: 'Testowy pies e2e',
      },
      headers: { origin: baseURL },
    })
    expect(dogRes.ok(), `dodanie psa: ${await dogRes.text()}`).toBeTruthy()
    dogId = (await dogRes.json()).dog.id
    expect(dogId).toBeTruthy()

    // Znalezienie opiekuna oferującego spacer dla małego/średniego psa.
    const caregiversRes = await request.get(`${baseURL}/api/caregivers?service=SPACER&size=MEDIUM`)
    expect(caregiversRes.ok()).toBeTruthy()
    const { caregivers } = await caregiversRes.json()
    expect(caregivers.length).toBeGreaterThan(0)
    const caregiver = caregivers[0]

    // Termin w przyszłości (2 godziny, 90 dni od teraz, o godzinie 23:30) — w limicie 30 dni przekracza, więc käytä 25 dni o godzinie 23:30 — bez kolizji z danymi testowymi i seedowymi.
    const startAt = new Date(Date.now() + 25 * 86400_000 + 23 * 3600_000 + 30 * 60_000)
    const endAt = new Date(startAt.getTime() + 2 * 3600_000)

    // Pierwsza rezerwacja opieki.
    const bookingRes = await request.post(`${baseURL}/api/bookings`, {
      data: { caregiverId: caregiver.id, dogId: dogId, service: 'SPACER', startAt: startAt.toISOString(), endAt: endAt.toISOString() },
      headers: { origin: baseURL },
    })
    expect(bookingRes.ok(), `rezerwacja: ${await bookingRes.text()}`).toBeTruthy()
    bookingId = (await bookingRes.json()).booking.id
    expect(bookingId).toBeTruthy()

    // Konflikt: opiekun ma już zaplanowaną wymianę (swap ACCEPTED) w tym terminie,
    // więc druga rezerwacja tego opiekuna w tym samym terminie musi zostać odrzucona (409).
    const carer = await db.caregiver.findUnique({ where: { id: caregiver.id } })
    expect(carer).not.toBeNull()
    await db.swapRequest.create({
      data: {
        requesterId: createdUserId,
        providerId: carer!.userId,
        caregiverId: caregiver.id,
        dogId: dogId!,
        points: 2,
        status: 'ACCEPTED',
        startAt,
        endAt,
      },
    })
    const conflictRes = await request.post(`${baseURL}/api/bookings`, {
      data: { caregiverId: caregiver.id, dogId: dogId, service: 'SPACER', startAt: startAt.toISOString(), endAt: endAt.toISOString() },
      headers: { origin: baseURL },
    })
    expect(conflictRes.status()).toBe(409)
    const conflictBody = await conflictRes.json()
    expect(conflictBody.error).toContain('wymianę')

    // Wiadomości na rezerwacji — wysłanie i pobranie.
    const msgRes = await request.post(`${baseURL}/api/bookings/${bookingId}/messages`, {
      data: { body: 'Cześć, czy termin pasuje?' },
      headers: { origin: baseURL },
    })
    expect(msgRes.ok(), `wiadomość: ${await msgRes.text()}`).toBeTruthy()
    const msgsRes = await request.get(`${baseURL}/api/bookings/${bookingId}/messages`)
    expect(msgsRes.ok()).toBeTruthy()
    const { messages } = await msgsRes.json()
    expect(messages.some((m: { body: string }) => m.body === 'Cześć, czy termin pasuje?')).toBeTruthy()

    // Anulowanie rezerwacji przez właściciela.
    const cancelRes = await request.patch(`${baseURL}/api/bookings/${bookingId}`, { data: { action: 'cancel' }, headers: { origin: baseURL } })
    expect(cancelRes.ok(), `anulowanie: ${await cancelRes.text()}`).toBeTruthy()
    const cancelled = (await cancelRes.json()).booking
    expect(cancelled.status).toBe('CANCELLED')
  } finally {
    // Sprzątanie — tylko własne, unikalne dane testowe, nigdy danych użytkownika.
    if (bookingId) await db.message.deleteMany({ where: { bookingId } }).catch(() => {})
    if (bookingId) await db.booking.delete({ where: { id: bookingId } }).catch(() => {})
    await db.swapRequest.deleteMany({ where: { dogId: dogId ?? '' } }).catch(() => {})
    if (dogId) await db.dog.delete({ where: { id: dogId } }).catch(() => {})
    if (createdUserId) {
      await db.session.deleteMany({ where: { userId: createdUserId } }).catch(() => {})
      await db.user.delete({ where: { id: createdUserId } }).catch(() => {})
    }
  }
})

test('logowanie przez formularz UI ustawia ciasteczko sesji i umożliwia wywołania API', async ({ page }) => {
  const db = testDb()
  const email = `uilo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.invalid`
  const password = 'UILoginHaslo12345'
  let userId: string | null = null

  try {
    // Rejestracja przez API (konto od razu z hasłem), logowanie przez formularz UI.
    const reg = await (globalThis as unknown as { fetch: typeof fetch }).fetch(`${baseURL}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', origin: baseURL },
      body: JSON.stringify({ name: 'UI Użytkownik', email, password, role: 'OWNER' }),
    })
    if (!reg.ok) throw new Error(`rejestracja: ${await reg.text()}`)
    const regBody = await reg.json()
    userId = regBody.user.id
    // W DEMO_MODE weryfikacja e-mail przez link testowy; ustawiamy zweryfikowane konto (własne dane testowe).
    await db.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } })

    await page.goto('/logowanie')
    await page.getByLabel('Adres e-mail').fill(email)
    await page.getByLabel('Hasło').fill(password)
    await page.getByRole('button', { name: 'Zaloguj się' }).click()
    await expect(page).toHaveURL(/.*\/panel/)

    // Ciasteczko sesji działa — wywołanie API przez kontekst strony.
    const me = await page.request.get(`${baseURL}/api/me`)
    expect(me.ok()).toBeTruthy()
    const meBody = await me.json()
    expect(meBody.user.email).toBe(email)
  } finally {
    if (userId) {
      await db.session.deleteMany({ where: { userId } }).catch(() => {})
      await db.user.delete({ where: { id: userId } }).catch(() => {})
    }
  }
})
