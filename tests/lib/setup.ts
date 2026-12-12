import { vi } from 'vitest'

// next/navigation jest modułem klienta Next.js i nie jest potrzebny do testowania
// czystych funkcji lib. Mockujemy go, aby import @/lib/api (które go używa w handle())
// nie rzucał błędu w środowisku Node Vitest.
vi.mock('next/navigation', () => ({
  unstable_rethrow: (error: unknown) => { throw error },
}))
