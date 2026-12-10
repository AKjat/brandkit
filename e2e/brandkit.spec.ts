import { expect, test } from '@playwright/test';
import { publishCafe, randomIp, uniqueName } from './helpers';

test.describe('brand onboarding', () => {
  test('onboard, view the site, edit through the secret link and see the change', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      extraHTTPHeaders: { 'x-forwarded-for': randomIp() },
    });
    const page = await context.newPage();
    const name = uniqueName('E2E Bakery');

    await publishCafe(page, name);
    await expect(page.getByRole('heading', { name: /Your site is live/ })).toBeVisible();
    const editHref = await page.getByTestId('edit-link').getAttribute('href');
    expect(editHref).toMatch(/^\/edit\/e2e-bakery-[a-z0-9-]+\?token=.+/);

    // The public site renders the brand with its catalogue and WhatsApp links.
    await page.getByTestId('site-link').click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Message us on WhatsApp' })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/919000012345/,
    );
    await expect(page.getByRole('link', { name: 'Ask about Flat white' })).toHaveAttribute(
      'href',
      /text=Hi%2C%20I'm%20interested%20in%20Flat%20white/,
    );
    await expect(page.getByRole('note')).toContainText('Demo site');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    // Edit through the secret link.
    await page.goto(editHref!);
    await expect(page.getByRole('heading', { name: `Edit ${name}` })).toBeVisible();
    await expect(page.getByLabel('Site address')).toHaveAttribute('readonly', '');
    await page.getByLabel('Tagline').fill('Now baking rye on Sundays');
    await page.getByRole('button', { name: 'Save now' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toBeVisible();

    await page.goto(editHref!.replace(/^\/edit\/([^?]+).*$/, '/s/$1'));
    await expect(page.getByText('Now baking rye on Sundays')).toBeVisible();

    // A wrong token is refused.
    await page.goto(editHref!.replace(/token=.*/, 'token=wrong'));
    await expect(page.getByRole('heading', { name: /not valid/ })).toBeVisible();
    await context.close();
  });

  test('a reserved slug is rejected', async ({ page }) => {
    await page.goto('/new');
    await page.getByRole('button', { name: /Start blank/ }).click();
    await page.getByLabel('Business name').fill('Admin');
    await expect(page.getByLabel('Site address')).toHaveValue('admin');
    await expect(page.getByText('That address is reserved. Try another.')).toBeVisible();
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'fix the highlighted field' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: /Basics/ })).toBeVisible();

    // The live check also reports taken addresses.
    await page.getByLabel('Site address').fill('kettle-crumb');
    await expect(page.getByText('That address is already taken.')).toBeVisible();
  });

  test('the per-IP create limit kicks in after 3 sites a day', async ({ browser }) => {
    const context = await browser.newContext({
      extraHTTPHeaders: { 'x-forwarded-for': randomIp() },
    });
    const page = await context.newPage();
    for (let i = 0; i < 3; i++) {
      await publishCafe(page, uniqueName(`Limit ${i}`));
      await expect(page.getByRole('heading', { name: /Your site is live/ })).toBeVisible();
    }
    await publishCafe(page, uniqueName('Limit 4'));
    await expect(page.getByRole('alert').filter({ hasText: '3 demo sites a day' })).toBeVisible();
    await context.close();
  });
});

test.describe('site extras', () => {
  test('landing links to the showcase brands', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One codebase, any brand');
    for (const name of ['Kettle & Crumb', 'Voltline', 'Fernwood']) {
      await expect(page.getByRole('link', { name: new RegExp(name) })).toBeVisible();
    }
    await page.getByRole('link', { name: /Voltline/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Voltline' })).toBeVisible();
  });

  test('share image renders as a PNG', async ({ request }) => {
    const res = await request.get('/s/fernwood/opengraph-image');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  });

  test('cron route requires the secret', async ({ request }) => {
    expect((await request.get('/api/cron/expire')).status()).toBe(401);
    const res = await request.get('/api/cron/expire', {
      headers: { authorization: `Bearer ${process.env.CRON_SECRET ?? ''}` },
    });
    expect(res.status()).toBe(process.env.CRON_SECRET ? 200 : 401);
  });

  test('unknown sites return 404', async ({ page }) => {
    const res = await page.goto('/s/does-not-exist-here');
    expect(res?.status()).toBe(404);
  });
});
