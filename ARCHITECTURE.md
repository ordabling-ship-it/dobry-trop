# Dobry Trop — architektura (stan faktyczny)

Ten dokument opisuje **rzeczywisty, zaimplementowany stan** kodu. Nie deklaruje usług, których nie ma w repozytorium (brak e-maila, SMS, płatności, S3, kolejki zadań, cache'a Redis, workerów, mikroserwisów).

## Stos technologiczny

- Next.js 16.5.1 (App Router), React 19.3.1, TypeScript 5
- Prisma 6.19.3 + PostgreSQL (datasource `postgresql`, zmienna `DATABASE_URL`)
- bcryptjs 3.0.3 (hasła), zod 4.6.7 (walidacja), lucide-react (ikony), pg 8.23.1
- Komendy: `npm ci`, `npx prisma migrate deploy`, `next start`, `npm run lint`, `npm run test` (vitest), `npm run test:e2e` (playwright — nie skonfigurowane pliki testowe w repozytorium)
- `next.config.ts` zawiera `cacheComponents: true`, `partialPrefetching: true` oraz reguły Turbopack dla Tailwind CSS 4.3.3. Plik **nie jest edytowany** w ramach prac deploymentowych; obraz Next.js uruchamiany jest natively, nie jako standalone.

## Warstwy

### Warstwa widoku (Next.js App Router)

`src/app/` zawiera strony i endpointy API (Route Handlers). UI jest po polsku, aplikacja nastawiona na Szczecin (domyślny `area = "Szczecin"` w modelu `User`).

Kluczowe route'y API (zaimplementowane):
- `api/auth/login`, `api/auth/logout`, `api/auth/register`, `api/auth/verify` — sesje oparte na ciasteczku `dobry_trop_session`, hash SHA-256 tokenu sesji, bcryptjs (koszt 12)
- `api/me`, `api/me/export`, `api/me/delete` — konto użytkownika
- `api/caregivers`, `api/caregivers/me`, `api/caregivers/[id]` — opiekunowie
- `api/dogs`, `api/dogs/[id]` — psy użytkowników
- `api/bookings`, `api/bookings/[id]`, `api/bookings/[id]/reviews`, `api/bookings/[id]/messages`, `api/bookings/[id]/care` — rezerwacje opieki
- `api/swaps`, `api/swaps/[id]` — wymiany opieki (punkty)
- `api/walks`, `api/walks/[id]` — spacery grupowe
- `api/shelters`, `api/shelters/opportunities/[id]/apply` — schroniska i wolontariat
- `api/likes`, `api/blocks` — relacje użytkowników
- `api/posts`, `api/community/posts`, `api/community/posts/[id]/comments` — posty i komentarze społeczności
- `api/dashboard` — statystyki administracyjne
- `api/admin`, `api/admin/users`, `api/admin/reports`, `api/admin/settings` — panel administratora
- `api/reports` — zgłoszenia użytkowników
- `api/contact` — wiadomość kontaktowa
- `api/health` — health check (`SELECT 1` przez Prisma)

### Warstwa logiki biznesowej (`src/lib/`)

- `db.ts` — singleton `PrismaClient` (globalThis w developmentzie)
- `auth.ts` — sesje, hasła (`token`, `digest`, `passwordHash`, `passwordMatches`, `sessionUser`, `requireUser`, `createSession`, `destroySession`), `publicUser`
- `api.ts` — helper `ApiError`
- `bookings.ts` — `SERVICES`, `nextStatus` (maszyna stanów rezerwacji), `quote` (wycena w groszach PLN, prowizja platformy)
- `matching.ts` — `matchScore` (dopasowanie opiekuna do preferencji)
- `swaps.ts` — `swapPoints` (przeliczanie punktów wymiany)
- `site-shell.tsx`, `ui.tsx`, `hero-art.tsx` — komponenty wspólne UI

### Warstwa danych (Prisma)

Schema w `prisma/schema.prisma`, migracje w `prisma/migrations/` (trzy pliki: `init`, `booking_exclusion`, `swap_exclusion`), seed w `prisma/seed.mjs`. Pełny opis w `DATABASE_SCHEMA.md`.

## Co nie istnieje w kodzie (brak deklaracji)

- Brak kolejki zadań ani workerów w tle
- Brak usługi płatności (Stripe i inne nieaktywne; `paymentStatus` w modelu `Booking` ma wartość domyślną `DISABLED`)
- Brak wysyłki e-mail/SMS
- Brak magazynu obiektów (S3) dla plików użytkowników
- Brak cache'a Redis / Key Value
- Brak testów jednostkowych ani integracyjnych w repozytorium (skrypty `test` i `test:e2e` istnieją w `package.json`, ale nie ma plików testowych)
- Brak obrazu Docker standalone; `Dockerfile` i `.dockerignore` są opcjonalne (własne hostowanie / konteneryzacja poza Render)

## Granice systemu

- Język: polski; domyślny obszar: Szczecin
- Role użytkowników: `OWNER`, `SENIOR`, `CAREGIVER`, `SHELTER`, `ADMIN`
- Ceny opiekunów w groszach PLN (`pricePerHour`, domyślnie 3500 groszy = 35 PLN/godzina)
- Rezerwacje i wymiany mają ograniczenia nakładania się terminów na poziomie bazy (ograniczenia `EXCLUDE` z `btree_gist`)
- Tryb demonstracyjny `DEMO_MODE` jest wyłączony w produkcji (`register` blokuje rejestrację demo gdy `DEMO_MODE === true && NODE_ENV !== production`)
