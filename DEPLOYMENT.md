# Dobry Trop — wdrożenie (Render)

Ten plik opisuje uruchomienie aplikacji Dobry Trop na Render. Nie zawiera ani nie wymusza żadnych płatnych zasobów. Wszystkie kroki można wykonać ręcznie w Render Dashboard bez tworzenia płatnej bazy ani płatnej usługi. Nic w tym pliku nie jest wdrażane automatycznie.

## Stan faktyczny aplikacji

- Next.js 16.5.1, Prisma 6.19.3, PostgreSQL, native `next start` (brak obrazu standalone; `next.config.ts` nie jest edytowany)
- Komendy: `npm ci`, `npx prisma migrate deploy`, `next start`
- Baza danych: PostgreSQL obsługiwana przez Prisma (migracje w `prisma/migrations/`, seed w `prisma/seed.mjs`)
- Endpoint zdrowia: `GET /api/health` (wykonuje `SELECT 1` przez Prisma; zwraca 200 lub 503)
- Sesje: ciasteczko `dobry_trop_session` (httpOnly, sameSite=lax, secure tylko w produkcji), hash SHA-256 tokenu, bcryptjs koszt 12
- Zmienne środowiskowe: `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, `DEMO_MODE` (`false` w produkcji — rejestracja demo zablokowana)
- Brak aktywnych usług zewnętrznych: e-mail, SMS, S3, płatności nie są skonfigurowane
- Brak testów automatycznych w repozytorium

## Render — co jest darmowe, co płatne, co wygasa

Informacje te pochodzą z aktualnej dokumentacji Render (blueprint-spec, compute-plans, free, postgresql-backups, health-checks) i nie są zobowiązaniem do wdrożenia.

| Zasób | Plan darmowy | Uwagi |
|---|---|---|
| Usługa webowa | `free` (0.5 CPU / 512 MB RAM) | Spin-down po 15 minutach bez ruchu; powrót po ok. 1 minucie; brak trwałego dysku; brak skalowania powyżej 1 instancji |
| Render Postgres | `free` (256 MB RAM, 1 GB) | **Wygasa 30 dni po utworzeniu**; po wygaśnięciu dostępny jest 14-dniowy okres gracji, potem baza i dane są usuwane; **brak kopii zapasowych ani PITR** dla planu free |
| Render Key Value | `free` (25 MB) | Nie jest używany przez tę aplikację |
| Przepustowość | 5 GB wyjścia/miesiąc (Hobby) | Powyżej: dopłata $0.15/GB (wymaga metody płatności) |
| Minuty potoku budowania | 500 min/miesiąc (Hobby) | Powyżej: dopłata (wymaga metody płatności lub limitu wydatków) |

## render.yaml — jak czytać ten plik

`render.yaml` w repozytorium definiuje **tylko strukturę** (usługę webową Next.js i opcjonalną bazę Postgres) i **nie tworzy żadnej płatnej bazy ani płatnej usługi sam z siebie**:

- `plan: free` dla usługi webowej i bazy Postgres — oba darmowe, pod warunkiem ręcznego dodania w Render Dashboard
- `autoDeployTrigger: off` — wdrożenia tylko po ręcznym zatwierdzeniu w panelu Render
- `previews: generation: off` — preview środowiska wyłączone (brak nieplanowanych zasobów)
- `healthCheckPath: /api/health` — Render wykona HTTP health check na tym endpointcie (oczekiwany kod 2xx/3xx w ciągu 5 sekund)
- `DATABASE_URL` wiązane z bazą przez `fromDatabase` — wymaga ręcznego dodania bazy o nazwie `dobry-trop-db` w Render i zsynchronizowania blueprintu
- `NEXT_PUBLIC_APP_URL`, `DEMO_MODE` — ustawiane ręcznie w Render Dashboard (nie zawarto twardo w pliku)

**Ważne:** `preDeployCommand` jest dostępne wyłącznie dla usług płatnych (paid web services, private services, background workers). Na darmowej usłudze webowej **nie da się uruchomić migracji automatycznie przed startem**. Migracje `npx prisma migrate deploy` należy wykonać ręcznie przed pierwszym uruchomieniem usługi, np. z lokalnego terminala z `DATABASE_URL` wskazującym na bazę Render, lub podczas osobnej inicjalizacji.

## Kroki wdrożenia ręcznego (bez płatnych zasobów)

1. W Render Dashboard utworzyć nowy Blueprint z tym repozytorium lub ręcznie dodać usługę webową `dobry-trop` (runtime node, plan free, region oregon) oraz bazę Postgres `dobry-trop-db` (plan free, region oregon).
2. W ustawieniach usługi webowej dodać zmienne środowiskowe:
   - `DATABASE_URL` — connection string z bazy Render Postgres (wewnętrzny URL, jeśli usługa i baza są w tym samym regionie)
   - `NEXT_PUBLIC_APP_URL` — publiczny adres usługi (np. `https://dobry-trop.onrender.com`), ustawić przed wdrożeniem
   - `DEMO_MODE` — `false` (w produkcji rejestracja demo jest wyłączona)
   - `NODE_ENV` — `production`
3. Uruchomić migracje ręcznie: `DATABASE_URL=<render-internal-url> npx prisma migrate deploy` (z lokalnego komputera lub z zewnętrznego środowiska z dostępem do bazy).
4. Ręcznie déclencher wdrożenie usługi webowej w Render Dashboard (auto-deploy wyłączony).
5. Sprawdzić `GET /api/health` — oczekiwany wynik `{"status":"ok"}`.

## Sekrety

Nie podawać żadnych wartości tajnych w `render.yaml` ani w repozytorium. `NEXT_PUBLIC_APP_URL` i `DEMO_MODE` są jawnymi ustawieniami konfiguracyjnymi, nie sekretami. `DATABASE_URL` pochodzi z Render Dashboard (po dodaniu bazy) i nie jest zapisywane w plikach repozytorium.

## Zdrowie (health)

Endpoint `GET /api/health` wykonuje zapytanie `SELECT 1` do bazy i zwraca:
- `{"status":"ok"}` z kodem 200 gdy baza odpowiada
- `{"status":"unavailable"}` z kodem 503 gdy baza niedostępna

Render można skonfigurować z `healthCheckPath: /api/health`. Health check powinien odpowiadać kodem 2xx/3xx w ciągu 5 sekund.

## Alerty

Aplikacja nie ma wbudowanego systemu alertów ani monitorowania zewnętrznego. Render Dashboard wysyła powiadomienia e-mail przy zbliżaniu się do limitów darmowego planu (godziny instancji, przepustowość, minuty budowania) oraz przy przekroczeniu. Render automatycznie powiadamia o nieudanych health checkach i restartach instancji zgodnie z ustawieniami workspace.

## Kopie zapasowe i przywracanie (backup / restore)

To jest kluczowa różnica między planem darmowym a płatnym:

- **Plan darmowy Postgres:** Render nie tworzy kopii zapasowych, nie oferuje point-in-time recovery (PITR), ani logicznych eksportów. Baza wygasa po 30 dniach i jest usuwana po 14-dniowym okresie gracji. **Jedyną niezawodną kopią jest własny eksport wykonany ręcznie.**
- **Plan płatny Postgres:** PITR (okno 3 dni na Hobby, 7 dni na Pro/Scale i wyżej), logiczne eksporty (retencja 7 dni), czytelne repliki i wysoka dostępność dla większych instancji.

### Własna kopia zapasowa (zalecana, działa na każdym planie)

Z lokalnego komputera (lub z zewnętrznego środowiska z dostępem sieciowym do bazy Render):

```bash
# Eksplain prosty eksport (plain SQL)
pg_dump --dbname=<EXTERNAL_DATABASE_URL> --schema=public --no-owner > dobry_trop_backup_$(date +%F).sql

# W formacie katalogowym (możliwość równoległego przywracania)
pg_dump --dbname=<EXTERNAL_DATABASE_URL> --schema=public --no-owner --format=directory --jobs=4 --file=dobry_trop_backup_$(date +%F)
```

`EXTERNAL_DATABASE_URL` pobiera się ze strony Info bazy Postgres w Render Dashboard. Połączenia zewnętrzne są zawsze szyfrowane TLS (Render odrzuca `sslmode=disable`; należy użyć `sslmode=require`).

### Przywracanie

Tylko do **pustej bazy** (przywracanie do bazy z danymi może powodować błędy i duplikaty):

```bash
# Plain SQL
psql --dbname=<TARGET_EXTERNAL_DATABASE_URL> < dobry_trop_backup_2026-12-12.sql

# Format katalogowy
pg_restore --dbname=<TARGET_EXTERNAL_DATABASE_URL> --verbose --no-owner --no-privileges --format=directory dobry_trop_backup_2026-12-12
```

Przed usunięciem jakiejkolwiek bazy Render należy pobrać jej kopię — Render nie przechowuje kopii ani migawek usuniętej bazy instance.

### Harmonogram kopii (propozycja, nie wdrożona)

Dla produkcji warto uruchomić cotygodniowy eksport `pg_dump` ze zewnętrznego harmonogramownika (np. cron job na Render lub zewnętrzny serwer) i przechowywać plik kopii poza Render (np. lokalnie lub w zewnętrznym magazynie obiektów). Taki harmonogram **nie jest obecnie zaimplementowany** i wymaga osobnego wdrożenia.

## Uwagi dotyczące kosztów

- Samo wdrożenie na planach darmowych nie wiąże się z opłatą abonamentową (Hobby workspace $0).
- Usługa webowa zużywa z puli 750 darmowych godzin instancji na miesiąc; po wyczerpaniu usługi darmowe są zawieszane do nächsten miesiąca.
- Przekroczenie 5 GB przepustowości lub 500 minut budowania może skutkować dopłatą (lub zawieszeniem, jeśli nie dodano metody płatności ani limitu wydatków).
- Baza Postgres darmowa wygasa po 30 dniach; aby uniknąć utraty danych, należy wykonywać ręczne kopie lub przejść na płatny plan bazy.

## Nie wdrażano niczego

Niniejszy plik oraz `render.yaml`, `Dockerfile`, `.dockerignore`, `.github/workflows/ci.yml` to wyłącznie pliki konfiguracyjne i dokumentacyjne. Nie zostało uruchomione żadne wdrożenie, nie zostały użyte żadne płatne zasoby Render.
