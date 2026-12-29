import { test, expect, type Page } from '@playwright/test';

const stage = (page: Page) => page.evaluate(() => document.getElementById('care')!.dataset.stage);
const still = (page: Page) =>
  page.waitForFunction(() => new Promise<boolean>((r) => { const y = scrollY; setTimeout(() => r(Math.abs(scrollY - y) < 1), 250); }), null, { timeout: 10000, polling: 300 });

test('each of the six jar buttons lands on its stage', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.getElementById('care')!.scrollIntoView());
  await still(page);
  for (const order of [[0, 1, 2, 3, 4, 5], [5, 2, 0, 4, 1, 3]]) {
    for (const i of order) {
      // On desktop only nearby circles are shown on the arc, so press the button directly.
      await page.locator(`#arc button[data-stage="${i}"]`).evaluate((b: HTMLButtonElement) => b.click());
      await expect.poll(() => stage(page), { message: `button ${i + 1}`, timeout: 8000 }).toBe(String(i));
      await still(page);
      expect(await stage(page), `button ${i + 1} after scrolling stops`).toBe(String(i));
      await expect(page.locator(`#arc button[data-stage="${i}"]`)).toHaveAttribute('aria-current', 'step');
      await expect(page.locator('#cards > div.on h3')).toHaveText(['Assess', 'Plan', 'Eat', 'Track', 'Adjust', 'Sustain'][i]!);
    }
  }
});

test('the buttons can be used with the keyboard', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'on the phone all six circles are on screen');
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.getElementById('care')!.scrollIntoView());
  await still(page);
  await page.locator('#arc button[data-stage="3"]').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => stage(page), { timeout: 8000 }).toBe('3');
});

test('jar frames load after the page is ready, coarse frames first', async ({ page }) => {
  const jar: { url: string; t: number }[] = [];
  page.on('request', (r) => { if (/\/media\/jar-[dp]\./.test(r.url())) jar.push({ url: r.url(), t: Date.now() }); });
  await page.goto('/', { waitUntil: 'load' });
  const loadedAt = Date.now();
  await page.waitForTimeout(300);
  // nothing is requested before the load event
  expect(jar.every((j) => j.t >= loadedAt - 50)).toBe(true);
  // walk down to the jar so loading starts, then wait
  await page.evaluate(() => document.getElementById('care')!.scrollIntoView());
  await page.waitForFunction(() => Number(document.getElementById('care')!.dataset.frame) >= 0);
  await page.waitForTimeout(500);
  const firstEight = jar.slice(0, 8).map((j) => Number(j.url.match(/(\d{3})\.webp/)![1]));
  for (const f of [0, 119, 20, 40, 60, 80, 100]) expect(firstEight).toContain(f);
});

test('the canvas always shows a frame, even right after a jump', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    const c = document.getElementById('care')!;
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, c.offsetTop + (c.offsetHeight - innerHeight) * 0.9);
  });
  await page.waitForTimeout(100);
  await page.waitForFunction(() => document.getElementById('care')!.dataset.frame !== undefined, null, { timeout: 5000 });
});
