const endpoint = 'https://api.resend.com/emails';

export function verificationLink(secret: string) {
  const base = process.env.APP_URL;
  if (!base || !process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return null;
  try {
    const url = new URL(base);
    if (url.protocol !== 'https:' && !(process.env.NODE_ENV !== 'production' && url.hostname === 'localhost')) return null;
    return new URL(`/api/auth/verify?token=${encodeURIComponent(secret)}`, url).toString();
  } catch {
    return null;
  }
}

export async function sendVerificationEmail(to: string, verificationUrl: string) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject: 'Potwierdź adres e-mail — Dobry Trop',
      text: `Potwierdź adres e-mail, aby zalogować się do Dobrego Tropu:\n${verificationUrl}\n\nLink jest ważny przez 24 godziny. Jeśli nie zakładano konta, zignoruj tę wiadomość.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error('Email provider rejected verification email:', response.status);
    throw new Error('Email provider rejected verification email.');
  }
}
