# LEGAL CHECKLIST — Dobry Trop

> Dokument przygotowany jako lista kontrolna do konsultacji prawnej. **Nie jest poradą prawną.**
> Każdy punkt wymaga potwierdzenia przez prawnika przed uruchomieniem usługi dla użytkowników końcowych.

## 1. Nazwa i znak towarowy — blokada przed premierą

| Sprawa | Status | Działanie |
|---|---|---|
| „Dobry Trop" — nazwa robocza | ⚠️ Istnieje sygnal istniejącej działalności (szkoła szkolenia psów, Chojnice, dobrytrop.pl) | Weryfikacja w UPRP, EUIPO (eSearch), TMview, NASK .pl |
| Rejestracja znaku towarowego | ❌ Nie wykonano | Zgłoszenie w UPRP klasy 41/43 |
| Sprawdzenie domen | ⚠️ Wymaga decyzji | `dobrytrop.pl` i warianty |
| Oznaczenie „demo" na stronie | ✅ Widoczne | Utrzymać do czasu premiery |

**Blokada:** nie publikować materiałów marketingowych pod nazwą „Dobry Trop" jako marki komercyjnej przed rozstrzygnięciem kwestii znaku.

## 2. Spółka i odpowiedzialność

- [ ] Forma prawna (sp. z o.o. / sp.j. / JDG) i adres siedziby
- [ ] REGON, NIP
- [ ] Regulamin platformy marketplace (DSA — obowiązek transparentności)
- [ ] Polityka prywatności (RODO art. 13/14)
- [ ] Polityka cookies i zgody (w tym mapowanie, jeśli dodany)
- [ ] Informacja o punktach (nie są środkiem płatniczym — brak wykupu)
- [ ] Regulamin programu partnerskiego / poleceń

## 3. Marketplace — obowiązki operatora

- [ ] Obowiązek identyfikacji użytkowników (DSA art. 24–28)
- [ ] Weryfikacja opiekunów — proces faktyczny, **nie z seeda**
- [ ] Raportowanie nielegalnych treści i mechanizm zgłoszeń
- [ ] Obowiązek zachowania copy treści w razie wezwań
- [ ] Weryfikacja ogłoszeń (traktowanie przez platformę jako usługę pośrednictwa)

## 4. Opieka nad zwierzętami

- [ ] Umowa o świadczenie usług opieki (wzór)
- [ ] Klauzula odpowiedzialności za szkodę (ubezpieczenie OC)
- [ ] **Nie przedstawiać opieki jako ubezpieczonej** — bez umowy ubezpieczeniowej
- [ ] Wymagania dot. kwalifikacji opiekunów (szkolenia, certyfikaty)
- [ ] Minimalne standardy opieki (woda, temperatura, transport, brak głodzenia)

## 5. Seniorzy i osoby zależne

- [ ] Zgoda opiekuna prawnego przy osobach z ograniczoną sprawnością
- [ ] Profil „senior" — kryteria kwalifikacji (wiek? emerytura? samotność?) i ich uzasadnienie
- [ ] Wyłączenie odpowiedzialności za decyzje użytkownika
- [ ] Ochrona przed wykorzystaniem (scam) — procedura zgłoszeń

## 6. Płatności

- [ ] Stripe Connect w trybie testowym — **nie wolno aktywować prawdziwych płatności bez zgody właściciela**
- [ ] Regulamin płatności i rachunki (faktury, VAT)
- [ ] Kaucja i rozliczenia w razie sporu
- [ ] Obowiązek informacji o cenie (w tym opłatach platformy)

## 7. Dane osobowe

- [ ] Podstawa przetwarzania i klauzule informacyjne
- [ ] Retencja danych — terminy usuwania
- [ ] Rejestr czynności przetwarzania (art. 30 RODO)
- [ ] Procedura realizacji praw (dostęp, usunięcie — dostępne w `/api/me/export` i `/api/me/delete`)
- [ ] Umowy powierzenia z dostawcami (Render, Stripe)

## 8. Dane demonstracyjne

- [x] Seed wyłącznie przy `DEMO_MODE=true`
- [x] Seed blokuje się przy `NODE_ENV=production`
- [x] Dane seedowane oznaczone jako fikcyjne w treści i w interfejsie
- [x] Organizacje demonstracyjne nie publikowane jako prawdziwe partnerzy
- [x] Dane prywatne nieudostępniane publicznie
- [x] Panel administratora chroniony rolam

## 9. Przed premierą — blokada

1. Znak towarowy „Dobry Trop" — rozstrzygnięcie
2. Forma prawna i regulaminy
3. Umowa ubezpieczeniowa OC albo jednoznaczne wyłączenie
4. Proces weryfikacji opiekunów wdrożony na produkcji (nie seed)
5. Zgoda właściciela projektu na aktywację płatności
