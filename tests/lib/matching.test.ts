import { describe, it, expect } from 'vitest'
import { matchScore } from '@/lib/matching'

const base: Parameters<typeof matchScore>[0] = {
  sizes: ['SMALL', 'MEDIUM'],
  services: ['SPACER', 'GODZINOWA'],
  pricePerHour: 3500,
  available: true,
  verified: false,
  rating: 0,
  repeats: 0,
}

describe('matchScore', () => {
  it('zwraca null gdy opiekun jest niedostępny', () => {
    expect(matchScore({ ...base, available: false }, {})).toBeNull()
  })

  it('zwraca null gdy opiekun nie przyjmuje podanego rozmiaru psa (twardy filtr)', () => {
    expect(matchScore({ ...base, sizes: ['LARGE'] }, { size: 'SMALL' })).toBeNull()
  })

  it('zwraca null gdy opiekun nie oferuje wybranej usługi (twardy filtr)', () => {
    expect(matchScore({ ...base, services: ['WIZYTA'] }, { service: 'SPACER' })).toBeNull()
  })

  it('zwraca null gdy cena przekracza budżet (twardy filtr)', () => {
    expect(matchScore({ ...base, pricePerHour: 10000 }, { budgetGrosze: 5000 })).toBeNull()
  })

  it('oblicza wynik 45 dla dostępnego opiekuna bez preferencji', () => {
    const result = matchScore(base, {})
    expect(result).not.toBeNull()
    expect(result!.score).toBe(45)
    expect(result!.reasons).toContain('Dostępny w wybranym zakresie opieki')
  })

  it('dodaje punkty za rozmiar, usługę, weryfikację, bliskość, oceny i budżet, ograniczając wynik do 100', () => {
    const result = matchScore(
      {
        ...base,
        verified: true,
        distanceKm: 3,
        rating: 4.5,
        repeats: 2,
        pricePerHour: 1000,
      },
      { size: 'SMALL', service: 'SPACER', budgetGrosze: 1000 },
    )
    expect(result).not.toBeNull()
    expect(result!.score).toBe(100)
    expect(result!.reasons.length).toBeGreaterThan(0)
  })

  it('dodaje punkty za budżet tylko gdy cena mieści się w budżecie', () => {
    const wBudzecie = matchScore({ ...base, pricePerHour: 2000 }, { budgetGrosze: 3000 })
    expect(wBudzecie!.score).toBe(49) // 45 + 4 za budżet

    const pozaBudzetem = matchScore({ ...base, pricePerHour: 4000 }, { budgetGrosze: 3000 })
    expect(pozaBudzetem).toBeNull() // twardy filtr: cena > budżet
  })
})
