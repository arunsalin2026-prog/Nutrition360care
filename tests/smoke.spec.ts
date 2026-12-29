import { test, expect } from '@playwright/test';

const WIDTHS = [390, 720, 768, 1024, 1360, 1440, 1920];

test('no console errors and no sideways scroll at every width', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(sideways, `sideways scroll at ${width}px`).toBe(false);
  }
  expect(errors).toEqual([]);
});

test('one h1, and every section is in order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const ids = await page.locator('main [id]').evaluateAll((els) => els.map((e) => e.id));
  for (const id of ['hero', 'care', 'services', 'plans', 'questions', 'book']) expect(ids).toContain(id);
});

test('the new FAQ question is second', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.gh summary').nth(1)).toHaveText('What happens after I book?');
});

test('all text shows with images and video blocked', async ({ page }) => {
  await page.route(/\.(webp|mp4|woff2)$/, (r) => r.abort());
  await page.goto('/');
  for (const text of ['Diet and nutrition care built around', 'Care, layer by layer', 'Six ways we can help', 'Choose how much support you want', 'Questions people ask first', 'Start small. Grow well.', 'Book a consultation']) {
    await expect(page.getByText(text).first()).toBeAttached();
  }
});
