import { test, expect } from '@playwright/test'

test('strona główna jest czytelna na desktop i mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('navigation', { name: 'Nawigacja główna' }).getByRole('link', { name: 'Znajdź opiekę' })).toBeVisible()
  await expect(page.getByText('Każdy spacer')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Załóż bezpłatne konto' })).toBeVisible()

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Otwórz menu/ })).toBeVisible()
  await expect(page.getByText('Każdy spacer')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Załóż bezpłatne konto' })).toBeVisible()
})

test('lista opiekunów i filtry działają na desktop i mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/opiekunowie')
  await expect(page.getByRole('heading', { name: 'Znajdź dobrego opiekuna.' })).toBeVisible()
  await expect(page.getByLabel('Rodzaj pomocy')).toBeVisible()
  await expect(page.getByLabel('Wielkość psa')).toBeVisible()

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/opiekunowie')
  await expect(page.getByRole('heading', { name: 'Znajdź dobrego opiekuna.' })).toBeVisible()
  await expect(page.getByLabel('Rodzaj pomocy')).toBeVisible()
  await expect(page.getByLabel('Wielkość psa')).toBeVisible()
})
