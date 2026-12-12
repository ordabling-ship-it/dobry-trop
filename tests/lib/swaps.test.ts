import { describe, it, expect, vi } from 'vitest'
import { swapPoints } from '@/lib/swaps'
import { ApiError } from '@/lib/api'

vi.mock('next/navigation', () => ({
  unstable_rethrow: (error: unknown) => { throw error },
}))

const start = new Date('2027-01-10T09:00:00Z')
const end = new Date('2027-01-10T12:00:00Z')

describe('swapPoints', () => {
  it('oblicza 1 punkt za godzinę zaokrąglając w górę', () => {
    expect(swapPoints(start, end, 1)).toBe(3)
  })

  it('oblicza punkty według zdefiniowanej stawki', () => {
    expect(swapPoints(start, end, 5)).toBe(15)
  })

  it('odrzuca nieprawidłowy termin kodem 400', () => {
    expect(() => swapPoints(end, start, 1)).toThrow(ApiError)
    expect(() => swapPoints(new Date('2020-01-01T00:00:00Z'), end, 1)).toThrow(ApiError)
  })

  it('odrzuca nieprawidłową stawkę punktów kodem 500', () => {
    expect(() => swapPoints(start, end, 0)).toThrow(ApiError)
    expect(() => swapPoints(start, end, 21)).toThrow(ApiError)
  })
})
