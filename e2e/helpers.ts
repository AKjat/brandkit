import { expect, type Page } from '@playwright/test';

/** A fresh fake client IP per test, so the per-IP create limit is isolated between tests. */
export function randomIp(): string {
  const n = () => Math.floor(Math.random() * 250) + 1;
  return `10.${n()}.${n()}.${n()}`;
}

export function uniqueName(prefix: string): string {
  return `${prefix} ${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
}

/** Walk the wizard with the café template and publish. Returns the outcome page state. */
export async function publishCafe(page: Page, name: string) {
  await page.goto('/new');
  await page.getByRole('button', { name: /Café/ }).click();
  await expect(page.getByRole('heading', { name: /Step 2 of 5: Basics/ })).toBeVisible();
  await page.getByLabel('Business name').fill(name);
  await expect(page.getByTestId('slug-status')).toContainText('is available');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: /Theme/ })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: /Content/ })).toBeVisible();
  await page.getByLabel('WhatsApp number').fill('+91 90000 12345');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { name: /Review/ })).toBeVisible();
  await page.getByRole('button', { name: 'Publish site' }).click();
}
