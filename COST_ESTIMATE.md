# COST_ESTIMATE.md — Dobry Trop (Szczecin)

**Status:** szacunek kosztów, hipotetyczny. Wszystkie ceny usług Render pochodzą z publicznego cennika Render i podlegają zmianie. Jeśli nie można zweryfikować ceny bezpośrednio na stronie Render, podano wartość orientacyjną z zastrzeżeniem.

## 1. Koszty infrastruktury — Render (źródło: cennik Render)

Render rozlicza oddzielnie opłatę za workspace, obliczenia usług internetowych (web services/workers), bazę PostgreSQL, magazyn i transfer wychodzący.

| Element | Stawka (Render, orientacyjna) | Uwagi |
|---|---:|---|
| Web service — 0,5 CPU / 512 MB RAM | 7 USD / miesiąc | Najtańszy płatny plan obliczeniowy. |
| Web service — 1 CPU / 2 GB RAM | 25 USD / miesiąc | Więcej zasobów dla większego ruchu. |
| Web service — 2 CPU / 4 GB RAM | 85 USD / miesiąc | Więcej zasobów dla większego ruchu. |
| Workspace Pro | 25 USD / miesiąc | Opłata za obszar roboczy (Hobby jest darmowy). |
| Managed PostgreSQL — <1 CPU / 256 MB | 6 USD / miesiąc | Najtańsza płatna baza. |
| Managed PostgreSQL — <1 CPU / 1 GB | 19 USD / miesiąc | Więcej pamięci bazy. |
| Magazyn Postgres (expandable storage) | 0,30 USD / GB / miesiąc | Doliczany do ceny instancji bazy. |
| Transfer wychodzący (public internet egress) | 0,15 USD / GB | Powyżej dołączenia: Hobby 5 GB/miesiąc, Pro 25 GB/miesiąc. |
| Baza darmowa (Free Postgres) | 0 USD | Wygaśnie po 30 dniach, bez kopii zapasowych Render; nieodpowiednia do produkcji. |
| Usługa darmowa (Free web service) | 0 USD | Usypia się po 15 minutach bez ruchu; nieodpowiednia do produkcji. |

Źródła: [Render pricing](https://render.com/pricing?utm_source=openai), [Render Outbound Bandwidth](https://render.com/docs/outbound-bandwidth?utm_source=openai), [Render Deploy for Free](https://render.com/docs/free?utm_source=openai).

## 2. Przykładowe miesięczne koszty infrastruktury (PLN, kurs orientacyjny 4,10 PLN/USD)

| Składnik | Start (1 000 użytk.) | Rozwój (10 000 użytk.) | Skala (100 000 użytk.) |
|---|---:|---:|---:|
| Web service (1 CPU / 2 GB) | 102,50 PLN | 102,50 PLN | 348,50 PLN (2 CPU / 4 GB) |
| Workspace Pro | 102,50 PLN | 102,50 PLN | 102,50 PLN |
| PostgreSQL (<1 CPU / 1 GB) | 77,90 PLN | 77,90 PLN | 77,90 PLN |
| Magazyn Postgres (10 GB) | 12,30 PLN | 12,30 PLN | 24,60 PLN (20 GB) |
| Transfer wychodzący (10 GB over Pro) | 0 PLN | 15,30 PLN (10 GB powyżej 25 GB) | 112,50 PLN (75 GB powyżej) |
| **Razem infrastruktura** | **~295 PLN** | **~310 PLN** | **~666 PLN** |

Kurs USD/PLN i ceny Render są orientacyjne; rzeczywiste koszty zależą od utilizacji, liczby instancji i transferu.

## 3. Koszty operacyjne (szacunkowe, PLN / miesiąc)

| Składnik | Start | Rozwój | Skala | Uzasadnienie |
|---|---:|---:|---:|---|
| Infrastructure (Render) | 295 | 310 | 666 | Tabela powyżej. |
| Obsługa klienta i moderacja | 3 000 | 9 000 | 45 000 | Właściciel / część etatu na start, później więcej godzin. |
| Prawne, księgowe, compliance | 1 000 | 2 500 | 10 000 | Regulaminy, RODO, umowy, rozliczenia podatkowe. |
| Marketing (reklamy lokalne, contenu) | 3 000 | 12 000 | 60 000 | Reklamy celowane na Szczecin, później na region. |
| Rezerwa na zwroty i sporządzenie sporów | 63 | 630 | 6 300 | 1% GMV (patrz model przychodowy). |
| **Razem koszty operacyjne** | **~7 358 PLN** | **~24 440 PLN** | **~121 966 PLN** | Bez kosztów własnej pracy założycieli. |

## 4. Model przychodowy — hipotetyczne escenario (1000 / 10 000 / 100 000 użytkowników)

Założenia (wyłącznie ilustracyjne, nie prognoza):

- 40% użytkowników aktywnych miesięcznie (MAU).
- 60% MAU to właściciele psów; 25% z nich rezerwuje opiekę w miesiącu; 1,5 rezerwacji na kupującego.
- Średnia wartość rezerwacji: 70 PLN.
- Prowizja 15% (brutto), rozliczana netto z VAT 23%.
- Premium: 2% MAU × 29,99 PLN/miesiąc.
- Promowanie: 1% MAU × 19,99 PLN.
- Koszt płatności (PSP): 2% GMV + 0,50 PLN za rezerwację + 2% z przychodów subskrypcyjnych/promocji + 0,50 PLN za 3% MAU wsparcia.

| Wskaźnik | 1 000 użytk. | 10 000 użytk. | 100 000 użytk. |
|---|---:|---:|---:|
| MAU | 400 | 4 000 | 40 000 |
| Rezerwacji / miesiąc | 90 | 900 | 9 000 |
| GMV (brutto) | 6 300 PLN | 63 000 PLN | 630 000 PLN |
| Prowizja (brutto) | 945 PLN | 9 450 PLN | 94 500 PLN |
| Przychód premium + promowanie (brutto) | 320 PLN | 3 199 PLN | 31 988 PLN |
| **Przychód netto (po VAT 23%)** | **~1 028 PLN** | **~10 284 PLN** | **~102 836 PLN** |
| Koszty operacyjne | ~7 358 PLN | ~24 440 PLN | ~121 966 PLN |
| **Wynik (hipotetyczny)** | **~-6 330 PLN** | **~-14 156 PLN** | **~-19 130 PLN** |

*Uwaga: w scenariuszu wynik jest ujemny na każdym poziomie, ponieważ koszty osobowe, marketingowe i prawne przewyższają przychody z prowizji i subskrypcji. To oznacza, że przy tych założeniach platforma nie osiąga rentowności operacyjnej bez zwiększenia konwersji, AOV, prowizji lub obniżenia kosztów.*

## 5. Analiza wrażliwości (przy 10 000 użytkowników, stała baza kosztów)

Zmiana jednego założenia przy pozostałych niezmiennych:

| Zmiana | Wynik miesięczny (szac.) |
|---|---|
| Bazowe (konwersja 25%, AOV 70 zł, prowizja 15%) | ~-14 156 PLN |
| Konwersja 16,2% (punkt przerwania rezerwacji) | ~0 PLN (próg rentowności) |
| Konwersja 37,8% | ~-8 500 PLN |
| AOV 50 zł | ~-16 500 PLN |
| AOV 90 zł | ~-12 000 PLN |
| Prowizja 10% | ~-16 600 PLN |
| Prowizja 20% | ~-11 600 PLN |

**Próg rentowności (przy 10 000 użytkownikach):** ok. 5 849 rezerwacji miesięcznie, czyli średnio ok. 9,7 rezerwacji na jednego kupującego w miesiącu, przy stałych kosztach i innych parametrach bazowych. To znacznie powyżej założenia bazowego (1,5 rezerwacji na kupującego).

## 6. Ograniczenia i zastrzeżenia

- Wszystkie liczby użytkowników, konwersji, rezerwacji i przychodów są hipotezami, nie wynikami.
- Płatności w kodzie aplikacji są wyłączone (`DISABLED`); uruchomienie prowizji wymaga integracji płatności i osobnej analizy prawno-podatkowej.
- Ceny Render podlegają zmianie; darmowe plany nie są odpowiednie do produkcji (brak kopii zapasowych, usypianie usług).
- Koszty osobowe szacowane bardzo orientacyjnie; nie obejmują pełnych kosztów zatrudnienia (ZUS, podatek).
- Dokument nie constituye zobowiązania finansowego ani deklaracji uruchomienia usługi.
