import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendVerificationEmail, verificationLink } from '@/lib/email'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('verification email', () => {
  it('does not make links when sending is unconfigured', () => {
    vi.stubEnv('APP_URL', 'https://dobry-trop.onrender.com')
    vi.stubEnv('RESEND_API_KEY', '')
    expect(verificationLink('secret')).toBeNull()
  })

  it('requires HTTPS in production and builds a link from trusted config', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('APP_URL', 'http://dobry-trop.onrender.com')
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('EMAIL_FROM', 'Dobry Trop <sender@example.org>')
    expect(verificationLink('secret')).toBeNull()
    vi.stubEnv('APP_URL', 'https://dobry-trop.onrender.com')
    expect(verificationLink('secret')).toBe('https://dobry-trop.onrender.com/api/auth/verify?token=secret')
  })

  it('sends a plain text link only to the registered address', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('EMAIL_FROM', 'Dobry Trop <sender@example.org>')
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'test-id' }), { status: 200 }))
    vi.stubGlobal('fetch', fetch)

    await sendVerificationEmail('recipient@example.org', 'https://dobry-trop.onrender.com/api/auth/verify?token=secret')
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    expect(options.headers.Authorization).toBe('Bearer test-key')
    expect(JSON.parse(options.body)).toMatchObject({
      from: 'Dobry Trop <sender@example.org>',
      to: ['recipient@example.org'],
      text: expect.stringContaining('https://dobry-trop.onrender.com/api/auth/verify?token=secret'),
    })
  })

  it('reports provider rejection without logging its response body', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.stubEnv('EMAIL_FROM', 'sender@example.org')
    const logger = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('provider-secret', { status: 403 })))

    await expect(sendVerificationEmail('recipient@example.org', 'https://example.org/verify')).rejects.toThrow('Email provider rejected')
    expect(logger).toHaveBeenCalledWith('Email provider rejected verification email:', 403)
    logger.mockRestore()
  })
})
