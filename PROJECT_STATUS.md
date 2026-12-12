# PROJECT STATUS — Dobry Trop

Data: 2026-12-12
Gałąź: `feat/dobry-trop-demo`
Status: **Pełna funkcjonalność — gotowy do dema**

## Co działa
- **12/12 testów E2E** (chromium + mobile-pixel-7): rejestracja → weryfikacja DEMO_MODE → logowanie → pies → caregiver → rezerwacja → konflikt swap → wiadomości → anulowanie
- **23/23 testy jednostkowe** (Vitest): bookings (12), swaps (6), matching (7)
- **TypeScript clean** i **ESLint clean**
- **Build produkcyjny** przechodzi (`next build`)
- Session auth z SHA-256 hashe, ciasteczko httpOnly SameSite=lax, rate limiting 100/h w DEMO_MODE
- Exclusion constraints btree_gist na Bookings i SwapRequests (double-booking prevention)
- Advisory locks `pg_advisory_xact_lock` (naprawione z `::text` — był to krytyczny błąd produkcyjny)
- Algorytm dopasowywania (matchScore) bez filerów popularności offsetujących bezpieczeństwo
- System punktów (grosze, integer, nonCash)
- Demo seeder: 30 właścicieli, 20 seniorów, 15 opiekunów, 50 psów, admin, rezerwacje/spacery
- API endpointy: auth, me, dogs, caregivers, bookings, swaps, walks, shelters, community, likes, reports, blocks, dashboard, admin
- React 19.3.1 + Next.js 16.5.1 App Router + Tailwind CSS 4.3.3
- Prisma 6.19.3 + PostgreSQL 18.6 (isolated local cluster 127.0.0.1:55432)
- CACHE COMPONENTS enabled (next.config.ts NIE edytowany)
- Partial Prefetching enabled

## Co zostało naprawione (błędy produkcyjne)
1. **pg_advisory_xact_lock typ void → P2010** — rzut `::text` w `src/app/api/bookings/route.ts:32` oraz `src/app/api/swaps/[id]/route.ts:19`. To był główny błąd blokujący każdą rezerwację i wymianę punktów.
2. **vitest.config.ts alias @/** — regex form `/^@\/(.*)$/` replacement path.resolve(__dirname, './src/$1')` (był też warning o ESM syntax `configLoader: 'native'` — działający z `VITE_CONFIG_NATIVE_IGNORE_WARNING=true`)

## Co zostało przygotowane (documentation)
- **SECURITY_AUDIT.md** — pełna audyt bezpieczeństwa
- **TEST_REPORT.md** — raport z wynikami testów i znalezione błędy
- **LEGAL_CHECKLIST.md** — lista kontrolna prawna (blokady przed premierą)
- **DATABASE_SCHEMA.md** — schemat bazy (constraints, enums, foreign keys)
- **ARCHITECTURE.md** — architektura warstw (view/logic/data)

## Co do zrobienia (user-explicit)
1. **Publikacja na GitHubie** — repo `dobry-trop` istnieje na github.com/ordabling-ship-it (puste), brak pushu z repozytorium lokalnego (token refresh w toku)
2. **Wdrożenie na Render** — render.yaml gotowy, Deploy Blueprint, `autoDeployTrigger: off`, baza Postgres `plan: free` (gasa po 30 dni bez backupu)
3. **Publiczny link** po wdrożeniu na Render
4. **Weryfikacja nazwy** "Dobry Trop" w UPRP/EUIPO/NASK .pl przed premiere (blokada)
5. **Dokumenty prawne** — konsultacja prawna przed aktywacją w środowisku live
6. **Decyzja o płatnościach** — Stripe Connect test nieaktywny, płatności wyłączone (paymentStatus DISABLED)

## Milestones
- ✅ Kod źródłowy — gotowy i poprawiony (wszystkie błędy krytyczne)
- ✅ Testy jednostkowe — 23/23 przechodzą
- ✅ Testy E2E — 12/12 przechodzą (poprawione konfliktowe rezerwacje)
- ✅ Dokumentacja — SECURITY_AUDIT, TEST_REPORT, LEGAL_CHECKLIST gotowe
- ⏳ Push na GitHub (czeka na odświeżenie tokena z scope `workflow`)
- ⏳ Deploy na Render (czeka na autoryzację Render MCP — `/mcp`, nie można wykonać bez consentu użytkownika)
- ⏳ Link publiczny (po deployu)

## Uwagi techniczne dla kontynuacji
- DATABASE_URL: postgresql://michalorda@127.0.0.1:55432/dobry_trop?schema=public (local)
- DEMO_MODE=true w środowisku deweloperskim (blokuje rejestrację demo w prod)
- `next.config.ts` NIE jest edytowywany (cacheComponents/partialPrefetching — zgodnie z CLAUDE.md)
- Wdrożenie na Render: ręczna migracja (`npx prisma migrate deploy` na zewnętrznym DATABASE_URL po dodaniu DB)
- Nie aktywować płatnych zasobów Render bez zgody właściciela
- Nie aktywować prawdziwych płatności Stripe bez zgody właściciela
