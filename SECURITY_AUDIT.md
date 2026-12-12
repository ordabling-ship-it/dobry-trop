# SECURITY AUDIT — Dobry Trop

## Authentication
- Session cookies: `dobry_trop_session`, httpOnly, SameSite=lax, 14 days expiry
- Token: SHA-256 hash stored in database Session table
- Rate limiting: RateLimit table, 100/hour per endpoint in DEMO_MODE
- CSRF protection: Origin header check via `sameOrigin()` in api.ts
- Password: bcrypt hashed, minimum 12 characters

## Authorization
- Role-based access: OWNER > SENIOR > CAREGIVER > SHELTER > ADMIN
- Advisory locks (`pg_advisory_xact_lock`) for concurrent booking/swap serialization
- Exclusion constraints (btree_gist) for overlapping bookings and swaps
- Block mechanism: users can block each other before API calls

## Data Validation
- All API endpoints validated via Zod schemas (16KB body limit)
- Input sanitization: HTML/XSS prevention through JSON parsing only
- Database constraints: CHECK (endAt > startAt), non-negative amounts
- Point system: integer grosze values, no cash-out (nonCash flag)

## Secrets Management
- No secrets in repository — DATABASE_URL, DEMO_MODE, NEXT_PUBLIC_APP_URL in .env.local (gitignored)
- .env.example template with placeholders
- .demo-credentials file (gitignored, mode 600, contains demo credentials)

## Deprecated / Disabled
- Payment system: DISABLED (payments off, paymentStatus DISABLED in DB)
- Email system: not implemented
- SMS system: not implemented
- S3 storage: not implemented
- Redis/Key Value: not implemented

## Compliance Notes
- RODO: user data stored in PostgreSQL, no automatic profiling
- PAD / consumer requirements: data export available via /api/me/export
- DSA considerations: platform as marketplace connecting users
- Legal entities: "Dobry Trop" is working name, not registered trademark