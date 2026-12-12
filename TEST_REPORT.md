# TEST REPORT — Dobry Trop

Data: 2026-12-12
Gałąź: `feat/dobry-trop-demo`

## Wyniki

| Zestaw | Narzędzie | Wynik |
|---|---|---|
| Testy jednostkowe | Vitest 5.1.2 | **23/23 przeszło** (3 pliki) |
| Testy E2E | Playwright 1.66.0 | **12/12 przeszło** (chromium + mobile-pixel-7) |
| TypeScript | `tsc --noEmit` | bez błędów |
| ESLint | `npm run lint` | bez błędów |
| Build produkcyjny | `next build` | przechodzi |

## Pokrycie testów jednostkowych

`tests/lib/bookings.test.ts` (12) — przejścia statusów rezerwacji, wyliczanie kosztu, walidacja terminu
`tests/lib/swaps.test.ts` (6) — wyliczanie punktów za wymianę, walidacja okresu
`tests/lib/matching.test.ts` (7) — algorytm dopasowania, twarde filtry bezpieczeństwa

## Pokrycie testów E2E

- **reservation-flow.spec.ts** — rejestracja → weryfikacja e-mail (DEMO_MODE) → logowanie → dodanie psa → znalezienie opiekuna → rezerwacja → wykrycie konfliktu (swap) → wiadomości → anulowanie
- **privacy.spec.ts** — panel administratora niedostępny dla zwykłych użytkowników i niezalogowanych; właściciel widzi tylko własne rezerwacje
- **responsive.spec.ts** — strona główna i lista opiekunów na desktop i mobile

## Znalezione i naprawione błędy

**`pg_advisory_xact_lock` — typ `void` nie deserializuje się w Prisma (P2010)**

- **Objaw**: każde utworzenie rezerwacji i każda akceptacja wymiany zwracało HTTP 409 z komunikatem „Ten termin jest już zarezerwowany", niezależnie od terminu.
- **Przyczyna**: `pg_advisory_xact_lock()` zwraca typ `void`, którego sterownik Prisma nie potrafi zdeserializować do obiektu wyniku. Błąd był mapowany na komunikat o kolizji terminu (`api.ts`, kod `P2010`), przez co prawdziwa przyczyna była niewidoczna.
- **Naprawa**: rzut do typu obsługiwanego przez Prisma — `SELECT pg_advisory_xact_lock(hashtext(...))::text` w `src/app/api/bookings/route.ts` oraz `src/app/api/swaps/[id]/route.ts`.
- **Weryfikacja**: 12/12 testów E2E przechodzi; ręczny insert w PostgreSQL potwierdza, że constraint `no_overlapping_care` blokuje rzeczywiste kolizje (błąd `23P01`).

## Środowisko testowe

- PostgreSQL 18.6 — lokalna izolowana instancja `127.0.0.1:55432`, baza `dobry_trop`
- `DEMO_MODE=true` — rejestracja zwraca link weryfikacyjny bezpośrednio w odpowiedzi (bez wysyłki e-mail)
- Dane demonstracyjne są fikcyjne i oznaczone jako demonstracyjne

## Znaki ograniczające

- Testy E2E używają tej samej bazy co aplikacja lokalna — zostawiają po sobie dane demonstracyjne, ale sprzątają własne rekordy testowe
- Brak testów obciążeniowych i testów współbieżności (advisory lock jest testowany pośrednio przez test konfliktu)
- Brak testów na urządzeniach z realnym Safari (testowane Chromium i emulacja Pixel 7)