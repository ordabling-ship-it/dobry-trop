import { expect } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

export const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

const DEFAULT_PASSWORD = 'TestHaslo12345'

// Rejestruje nowego użytkownika (unikalny e-mail), w DEMO_MODE aktywuje konto przez
// zwrócony verificationUrl i wykonuje logowanie. Ciasteczko sesji zostaje zachowane w
// przekazanym kontekście request, więc kolejne wywołania są uwierzytelnione.
export async function signupAndLogin(
  request: APIRequestContext,
  email: string,
  password = DEFAULT_PASSWORD,
  role: 'OWNER' | 'CAREGIVER' | 'SENIOR' = 'OWNER',
) {
  const reg = await request.post(`${baseURL}/api/auth/register`, {
    data: { name: 'Testowy Użytkownik', email, password, role },
    headers: { origin: baseURL },
  })
  expect(reg.ok(), `rejestracja nieudana: ${reg.status()}`).toBeTruthy()

  const regBody = await reg.json()
  if (regBody.verificationUrl) {
    const verifyUrl = new URL(regBody.verificationUrl, baseURL).toString()
    const verify = await request.get(verifyUrl, { maxRedirects: 0 })
    expect(verify.status()).toBe(302)
  }

  const login = await request.post(`${baseURL}/api/auth/login`, { data: { email, password }, headers: { origin: baseURL } })
  expect(login.ok(), `logowanie nieudane: ${login.status()}`).toBeTruthy()
}
