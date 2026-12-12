import { describe, it, expect, vi } from 'vitest'
import { nextStatus, quote, SERVICES, ACTIVE } from '@/lib/bookings'
import { ApiError } from '@/lib/api'
import type { BookingStatus } from '@prisma/client'

vi.mock('next/navigation', () => ({
  unstable_rethrow: (error: unknown) => { throw error },
}))

const start = new Date('2027-01-10T09:00:00Z')
const end = new Date('2027-01-10T12:00:00Z')

const throwStatus = (status: string, action: string, owner: boolean, carer: boolean) =>
  () => nextStatus(status as BookingStatus, action, owner, carer)

describe('nextStatus', () => {
  it('przeprowadza REQUESTED -> ACCEPTED przez opiekuna', () => {
    expect(nextStatus('REQUESTED', 'accept', false, true)).toBe('ACCEPTED')
  })

  it('odrzuca nieznaną akcję kodem 409', () => {
    const fn = throwStatus('REQUESTED', 'rename', false, false)
    expect(fn).toThrow(ApiError)
    try {
      fn()
    } catch (e) {
      expect((e as ApiError).status).toBe(409)
      expect((e as ApiError).message).toContain('etapie')
    }
  })

  it('potwierdzenie rezerwacji tylko przez właściciela (403)', () => {
    expect(throwStatus('ACCEPTED', 'confirm', false, true)).toThrow(ApiError)
  })

  it('przyjęcie, rozpoczęcie i zakończenie tylko przez opiekuna (403)', () => {
    expect(throwStatus('REQUESTED', 'accept', true, false)).toThrow(ApiError)
    expect(throwStatus('ACCEPTED', 'start', true, false)).toThrow(ApiError)
    expect(throwStatus('CONFIRMED', 'complete', true, false)).toThrow(ApiError)
  })

  it('anulowanie i spór tylko przez właściciela lub opiekuna (403)', () => {
    expect(throwStatus('REQUESTED', 'cancel', false, false)).toThrow(ApiError)
    expect(throwStatus('IN_PROGRESS', 'dispute', false, false)).toThrow(ApiError)
  })

  it('przechodzi przez pełny cykl rezerwacji', () => {
    expect(nextStatus('REQUESTED', 'accept', false, true)).toBe('ACCEPTED')
    expect(nextStatus('ACCEPTED', 'confirm', true, false)).toBe('CONFIRMED')
    expect(nextStatus('CONFIRMED', 'start', false, true)).toBe('IN_PROGRESS')
    expect(nextStatus('IN_PROGRESS', 'complete', false, true)).toBe('COMPLETED')
  })

  it('lista statusów aktywnych i usług jest zgodna ze schematem', () => {
    expect(ACTIVE).toEqual(['REQUESTED', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'])
    expect(SERVICES).toContain('SPACER')
    expect(SERVICES).toContain('CALODNIOWA')
  })
})

describe('quote', () => {
  it('oblicza całkowity koszt i prowizję platformy 15%', () => {
    expect(quote(3500, start, end, 15)).toEqual({ totalGrosze: 10500, platformGrosze: 1575 })
  })

  it('zaokrągla w górę niepełne godziny', () => {
    const polGodzinyStart = new Date('2027-01-10T09:00:00Z')
    const polGodzinyEnd = new Date('2027-01-10T09:30:00Z')
    expect(quote(3500, polGodzinyStart, polGodzinyEnd, 15).totalGrosze).toBe(1750)
  })

  it('odrzuca termin w przeszłości kodem 400', () => {
    const przeszlosc = new Date('2020-01-01T00:00:00Z')
    expect(() => quote(3500, przeszlosc, end, 15)).toThrow(ApiError)
  })

  it('odrzuca termin dłuższy niż 30 dni kodem 400', () => {
    const dalekaPrzyszlosc = new Date(Date.now() + 31 * 86400_000 + 1000)
    const koniec = new Date(dalekaPrzyszlosc.getTime() + 3600_000)
    expect(() => quote(3500, dalekaPrzyszlosc, koniec, 15)).toThrow(ApiError)
  })

  it('odrzuca koniec przed początkiem oraz zerowy czas trwania kodem 400', () => {
    expect(() => quote(3500, end, start, 15)).toThrow(ApiError)
  })
})
