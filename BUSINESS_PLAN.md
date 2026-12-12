# BUSINESS_PLAN.md — Dobry Trop (Szczecin)

**Status:** dokument planistyczny, hipotetyczny. Nie constituye deklaracji wdrożenia ani ukończenia jakiejkolwiek funkcji. Dane rynkowe i kosztowe pochodzą z dostępnych publicznie źródeł i są oznaczone jako szacunki.

## 1. Opis przedsięwzięcia

Dobry Trop to projekt lokalnej platformy internetowej (Next.js, Prisma, PostgreSQL) działającej w Szczecinie, łączącej:

- właścicieli psów z zweryfikowanymi opiekunami (spacery, opieka godzinowa, całodobowa, nocna, wizyty, karmienie, opieka urlopowa),
- seniorów z opieką przyjazną seniorom i wspólnymi spacery z psami,
- schroniska z wolontariuszami i oportunidadami wolontariackimi,
- użytkowników nawzajem w systemie wzajemnej wymiany opieki (swap) bezgotówkowej, opartej na punktach czasowych (1 punkt za godzinę opieki).

Platforma ma charakter sąsiedzkiego rynku usług (marketplace) z lokalnym skupieniem na Szczecinie i możliwością późniejszej ekspansji na inne miasta.

## 2. Model przychodowy (hipotetyczny)

Wszystkie kwoty poniżej to założenia planistyczne, nie ustalone ceny endgültowe.

| Źródło przychodu | Kwota (PLN, brutto) | Uwagi |
|---|---:|---|
| Prowizja platformy z rezerwacji opieki | 15% | Pobierana od łącznej kwoty rezerwacji, zgodnie z ustawieniem `commission_percent` w kodzie (domyślnie 15). |
| Subskrypcja premium | 29,99 PLN / miesiąc | Dla opiekunów lub właścicieli (np. większa widoczność, bezpłatne anulowanie, priorytet wsparcia). |
| Promowanie profilu opiekuna | 19,99 PLN | Jednorazowe lub okresowe podbijanie profilu w wynikach wyszukiwania. |
| Wymiana punktowa (swap) | 0 PLN | Punktowy system czasu opieki nie podlega prowizji ani opłacie gotówkowej; jest to usługa niepieniężna. |

Płatności online w kodzie aplikacji są obecnie oznaczone jako `DISABLED` (`paymentStatus = "DISABLED"`), co oznacza, że rozliczenia są planowane, a nie wdrożone. Każde wdrożenie płatności wymaga osobnej oceny prawnej i technicznej (operator płatności, regulamin, RODO, podatki).

## 3. Cel i misja

Ułatwić mieszkańcom Szczecina bezpieczne znalezienie opieki nad psem, wsparcie dla opiekunów seniorów i pomoc schroniskom, w oparciu o zweryfikowane profile i lokalne zaufanie.

## 4. Segmenty docelowe

1. Właściciele psów w Szczecinie szukający opieki (spacery, opieka dzienna, opieka podczas wyjazdów).
2. Opiekunowie i petsitterzy oferujący usługi opieki nad psami.
3. Osoby starsze (60+) szukające towarzystwa przy spacerach z psami lub pomocy w opiece nad zwierzęciem.
4. Schroniska i organizacje zwierzęce poszukujące wolontariuszy.
5. Administratorzy i moderatorzy platformy.

## 5. Założenia użytkowników i konwersji (hipotetyczne)

Tabela służy wyłącznie ilustracji modelu, nie jest prognozą wyników.

| Wskaźnik | Zakładana wartość |
|---|---|
| Użytkownicy aktywni miesięcznie (MAU) | 40% z déclarowanej liczby zarejestrowanych użytkowników |
| Udział właścicieli psów wśród MAU | 60% |
| Udział właścicieli dokonujących rezerwacji w miesiącu | 25% |
| Średnia liczba rezerwacji na kupującego w miesiącu | 1,5 |
| Średnia wartość rezerwacji (AOV) | 70 PLN |
| Udział MAU wykupujących premium | 2% |
| Udział MAU kupujących promowanie | 1% |
| Średnia cena opieki za godzinę | 35 PLN (dane wzorcowe z profili opiekunów w kodzie: `pricePerHour` domyślnie 3500 groszy) |

## 6. Różnicowanie i przewaga (planowana)

- Skupienie na psach i opiekunach seniorów (segment obecnie niszowy w wyszukiwanych źródłach).
- System wzajemnej wymiany opieki (swap) bez gotówki, oparty na punktach czasu.
- Integracja ze schroniskami i wolontariatem (opportunities, rekordy godzin wolontariatu).
- Lokalne korzenie w Szczecinie i osobny filtr „przyjazne seniorom”.

## 7. Ograniczenia i ryzyko

- Płatności online nie są aktywne w kodzie (`DISABLED`).
- Wymagana jest weryfikacja tożsamości opiekunów przed emitowaniem statusu `verifiedAt` — w kodzie zaznaczone, że weryfikacja odbywa się po rzeczywistej weryfikacji, nie z nasion danych (seed).
- Każda funkcja płatnościowa i prowizyjna wymaga osobnych analiz prawnych i podatkowych (VAT, umowy, RODO, DSA).
- Dokumentacja nie constituye zobowiązania do uruchomienia usługi.

## 8. Źródła i źródłowość

- Liczba psów w Polsce: 8,44 mln (FEDIAF Facts & Figures 2025, dane za 2023 r.). [FEDIAF PDF](https://europeanpetfood.org/wp-content/uploads/2025/06/FEDIAF-Facts-Figures-2025.pdf?utm_source=openai#page=7)
- Liczba mieszkańców Szczecina: 383 800 (31 grudnia 2025, Urząd Statystyczny w Szczecinie). [Szczecin stat.gov.pl](https://szczecin.stat.gov.pl/szczecin/?utm_source=openai)
- Konkurenci lokalni: Petsy, Animalhotels, PawAway, Alvis, Rover, OLX — opis w MARKET_ANALYSIS.md.
- Koszty hostingu: Render (cennik web usług, Postgres, transfer, workspace). [Render pricing](https://render.com/pricing?utm_source=openai)
