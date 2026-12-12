# Dobry Trop — schemat bazy danych (Prisma 6.19, PostgreSQL)

Opis rzeczywistego schematu z `prisma/schema.prisma` oraz migracji w `prisma/migrations/`. Nie dotyczy usług, których nie ma w kodzie.

## Źródła

- `prisma/schema.prisma` — definicja modeli, enumów i relacji
- `prisma/migrations/20261212082739_init/migration.sql` — migracja inicjalizacyjna (wszystkie tabele, enumy, indeksy, klucze obce)
- `prisma/migrations/20261212090000_booking_exclusion/migration.sql` — ograniczenie nakładania się terminów opieki (`btree_gist`)
- `prisma/migrations/20261212090100_swap_exclusion/migration.sql` — ograniczenie nakładania się terminów wymian (`btree_gist`)
- `prisma/seed.mjs` — ziarno danych (nie używane w produkcji)

## Enumy

| Enum | Wartości |
|---|---|
| `Role` | `OWNER`, `SENIOR`, `CAREGIVER`, `SHELTER`, `ADMIN` |
| `DogSize` | `SMALL`, `MEDIUM`, `LARGE` |
| `BookingStatus` | `REQUESTED`, `ACCEPTED`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `DISPUTED` |
| `SwapStatus` | `REQUESTED`, `ACCEPTED`, `IN_PROGRESS`, `AWAITING_CONFIRMATION`, `COMPLETED`, `CANCELLED`, `DISPUTED` |

## Modele i kluczowe pola

| Model | Kluczowe pola i relacje |
|---|---|
| `User` | `id` (cuid, PK), `email` (unique), `name`, `passwordHash`, `role` (default OWNER), `area` (default "Szczecin"), `emailVerifiedAt`, `identityVerifiedAt`, `datingOptIn`, `dateOfBirth`, `blocked`, `createdAt`. Relacje: sesje, weryfikacje, psy, opiekun, rezerwacje, wiadomości, wymiany, transakcje, spacery, zgłoszenia, recenzje, logi audytu, schronisko, rekordy wolontariatu, bloki, polubienia, posty, komentarze |
| `Session` | `id`, `userId`, `tokenHash` (unique), `expiresAt`, `createdAt`; `user` (cascade). Indeks na `userId` |
| `EmailVerification` | `id`, `userId`, `tokenHash` (unique), `expiresAt`, `usedAt`; `user` (cascade) |
| `Dog` | `id`, `ownerId`, `name`, `breed`, `age`, `weight`, `size` (DogSize), `temperament` (default "Spokojny"), `sex`, `childrenFriendly`, `dogsFriendly`, `catsFriendly`, `activityLevel`, `notes`, dane medyczne (`vaccinations`, `conditions`, `allergies`, `feedingSchedule`, `specialNeeds`, `emergencyContact`, `veterinarian`), `createdAt`; `owner` (cascade), rezerwacje, wymiany. Indeks na `ownerId` |
| `Caregiver` | `id`, `userId` (unique), `description`, `services` (String[]), `pricePerHour` (Int, grosze PLN, default 3500), `sizes` (DogSize[]), `housing`, `otherPets`, `latitude`, `longitude`, `available` (default true), `verifiedAt`, `createdAt`; `user` (cascade), rezerwacje, wymiany. Indeks na `available` |
| `Booking` | `id`, `ownerId`, `caregiverId`, `dogId`, `service`, `startAt`, `endAt`, `totalGrosze`, `platformGrosze`, `currency` (default "PLN"), `status` (default REQUESTED), `paymentStatus` (default "DISABLED"), `cancelledAt`, `createdAt`, `updatedAt`; `owner` (RESTRICT), `caregiver` (RESTRICT), `dog` (RESTRICT), wiadomości (cascade), recenzje. Indeksy: `(caregiverId, startAt, endAt, status)`, `(ownerId, createdAt)` |
| `Message` | `id`, `bookingId`, `authorId`, `body` (VARCHAR 2000), `createdAt`; `booking` (cascade), `author` (RESTRICT). Indeks `(bookingId, createdAt)` |
| `Review` | `id`, `bookingId`, `authorId`, `recipientId`, `rating`, `body` (VARCHAR 1000), `createdAt`; unikalne `(bookingId, authorId)`. Relacje do `User` jako autor i odbiorca |
| `SwapRequest` | `id`, `requesterId`, `providerId`, `caregiverId`, `dogId`, `startAt`, `endAt`, `points`, `status` (default REQUESTED), `providerConfirmedAt`, `requesterConfirmedAt`, `createdAt`; relacje do użytkowników (requester, provider), opiekuna, psa; transakcje punktowe. Indeks `(providerId, startAt, endAt)` |
| `PointTransaction` | `id`, `userId`, `swapId` (nullable), `amount`, `reason`, `createdAt`; unikalne `(userId, swapId, reason)`. Indeks na `userId` |
| `Walk` | `id`, `organizerId`, `title`, `area`, `description`, `startAt`, `latitude`, `longitude`, `recurring`, `createdAt`; `organizer` (RESTRICT), członkowie (cascade) |
| `WalkMember` | `walkId`, `userId` (composite PK); `walk` (cascade), `user` (cascade) |
| `Shelter` | `id`, `userId` (unique), `name`, `description`, `verifiedAt`, `area`; `user` (RESTRICT), okazje |
| `Opportunity` | `id`, `shelterId`, `type`, `title`, `description`, `area`, `createdAt`; `shelter` (RESTRICT), rekordy wolontariatu |
| `VolunteerRecord` | `id`, `opportunityId`, `userId`, `hours` (default 0), `status` (default "APPLIED"), `createdAt`; unikalne `(opportunityId, userId)` |
| `Report` | `id`, `reporterId`, `reportedId` (nullable), `bookingId` (nullable), `reason` (VARCHAR 1500), `status` (default "OPEN"), `createdAt`; `reporter` (RESTRICT), `reported` (SET NULL). Indeks `(status, createdAt)` |
| `UserBlock` | `blockerId`, `blockedId` (composite PK); obie relacje RESTRICT do `User` |
| `UserLike` | `likerId`, `likedId` (composite PK); obie relacje RESTRICT do `User` |
| `Post` | `id`, `authorId`, `body` (VARCHAR 2000), `createdAt`; `author` (RESTRICT), komentarze (cascade) |
| `Comment` | `id`, `authorId`, `postId`, `body` (VARCHAR 1000), `createdAt`; `author` (RESTRICT), `post` (cascade) |
| `Setting` | `key` (PK), `value`, `updatedAt` |
| `AuditLog` | `id`, `actorId`, `action`, `target`, `details`, `createdAt`; `actor` (RESTRICT). Indeks na `createdAt` |
| `ContactMessage` | `id`, `email`, `name`, `message` (VARCHAR 2000), `createdAt` |
| `RateLimit` | `key` (PK), `count` (default 0), `resetAt` |

## Ograniczenia bazy (z migracji)

- `btree_gist` włączone jako rozszerzenie
- `no_overlapping_care` na `Booking`: wyklucza nakładające się zakresy `[startAt, endAt)` dla tego samego `caregiverId` gdy `status` w (`REQUESTED`, `ACCEPTED`, `CONFIRMED`, `IN_PROGRESS`)
- `booking_positive_interval`: `endAt > startAt`
- `booking_nonnegative_amounts`: `totalGrosze >= 0` i `platformGrosze >= 0`
- `no_overlapping_swaps` na `SwapRequest`: wyklucza nakładanie się terminów dla tego samego `caregiverId` gdy `status` w (`ACCEPTED`, `IN_PROGRESS`, `AWAITING_CONFIRMATION`)
- `swap_positive_interval`: `endAt > startAt` i `points > 0`

## Klucze obce i zachowanie przy usuwaniu

Większość relacji `user`-powiązanych używa `ON DELETE CASCADE` (sesje, weryfikacje, psy, wiadomości, spacery, członkowie spacerów). Relacje rezerwacji (`owner`, `caregiver`, `dog`) oraz powiązania wymian, transakcji, spacerów, schronisk, okazji, rekordów wolontariatu, zgłoszeń, bloków, polubień, postów, komentarzy i audytu używają `ON DELETE RESTRICT` lub `ON DELETE SET NULL` (zgłoszenie `reportedId`, wymiana `swapId` w transakcji).

## Migracje

Trzy pliki migracji SQL są commitmentowe i idempotencyjne w ramach stosowania kolejnego. Produkcyjne wdrożenie uruchamia je poleceniem `npx prisma migrate deploy` po ustawieniu `DATABASE_URL`. Na darmowej usłudze Render `preDeployCommand` jest niedostępne, więc migracje trzeba uruchomić ręcznie przed pierwszym startem aplikacji (patrz `DEPLOYMENT.md`).
