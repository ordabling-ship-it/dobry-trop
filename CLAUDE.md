# Dobry Trop — reguły pracy (CLAUDE.md)

Ten plik zawiera reguły dla asystenta pracującego nad tym repozytorium. Nie nadpisuje plików UI, API, README ani testów.

## Stos i komendy (stan faktyczny)

- Next.js 16.5.1 (App Router), React 19.3.1, TypeScript 5, Prisma 6.19.3, PostgreSQL
- Komendy: `npm ci`, `npx prisma migrate deploy`, `next start`, `npm run dev`, `npm run build`, `npm run lint`, `npm run test`, `npm run test:e2e`
- `npm run build` = `prisma generate && next build`
- Aplikacja uruchamiana natively przez `next start`. **Brak obrazu standalone; `next.config.ts` NIE jest edytowany.**
- `next.config.ts` zawiera `cacheComponents: true`, `partialPrefetching: true` oraz reguły Turbopack dla Tailwind CSS 4.3.3.

## Pliki objęte pracą deploymentową (wyłącznie te)

Modyfikować **tylko**:
- `Dockerfile` (opcjonalny, własne hostowanie / konteneryzacja poza Render)
- `.dockerignore`
- `render.yaml` (Render Blueprint; nie tworzy automatycznie płatnej bazy ani usługi)
- `.github/workflows/ci.yml` (CI bez żywej bazy; `npm run build` nie wymaga DB)
- `DEPLOYMENT.md`
- `ARCHITECTURE.md`
- `DATABASE_SCHEMA.md`
- `CLAUDE.md`

Nie dotykać: plików UI (`src/app`, `src/components`), API (`src/app/api`), README.md, testów, `next.config.ts`, `prisma/schema.prisma`, migracji.

## Render — ważne fakty (nie deklarować niezaimplementowanych usług)

- `render.yaml`: usługa webowa `plan: free` (0.5 CPU / 512 MB), baza Postgres `plan: free`, `autoDeployTrigger: off`, `previews: generation: off`, `healthCheckPath: /api/health`
- `preDeployCommand` jest dostępne wyłącznie dla usług płatnych — na darmowej usłudze webowej migracje `npx prisma migrate deploy` trzeba uruchomić ręcznie przed pierwszym startem
- Baza Postgres darmowa wygasa 30 dni po utworzeniu i nie ma kopii zapasowych (patrz `DEPLOYMENT.md`)
- Nie wdrażać niczego, nie korzystać z płatnych zasobów Render

## Sekrety i konfiguracja

- `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, `DEMO_MODE` (`false` w produkcji)
- Nie wpisywać twardo sekretów w `render.yaml` ani w repozytorium
- `DEMO_MODE=true` blokuje rejestrację demo w produkcji (`NODE_ENV !== production`)

## Co nie istnieje w kodzie (brak deklaracji)

- Brak kolejki zadań, workerów, Redis/Key Value, płatności, e-mail, SMS, S3, testów w repozytorium, obrazu standalone
- `next.config.ts` nie ruszać
