import { test, expect, type Page } from '@playwright/test';

const jump = (page: Page, sel: string, offset = 0) =>
  page.evaluate(([s, o]) => {
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelector(s as string)!;
    scrollTo(0, el.getBoundingClientRect().top + scrollY + (o as number));
  }, [sel, offset] as const);

test('each plan link goes to the form and selects that plan', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const plans = [
    ['Book single', 'Single consultation'],
    ['Book three months', 'Three-month plan'],
    ['Book family', 'Family plan'],
    ['Book group', 'Group or company'],
  ];
  for (const [link, value] of plans) {
    await jump(page, '#plans');
    await page.getByRole('link', { name: link }).click();
    await expect(page.locator('#plan')).toHaveValue(value!);
    await expect.poll(() => page.evaluate(() => document.getElementById('book')!.getBoundingClientRect().top), { timeout: 8000 }).toBeLessThan(200);
  }
});

test('the services bowls turn with the scroll', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const t = () => page.locator('.b.p0 .bowl').evaluate((b) => (b as HTMLElement).style.transform);
  await jump(page, '.b.p0', -400);
  await page.waitForTimeout(300);
  const a = await t();
  await jump(page, '.b.p0', 300);
  await page.waitForTimeout(300);
  const b = await t();
  expect(a).toContain('rotate');
  expect(a).not.toBe(b);
});

test('the greenhouse video loads only when near and plays only while on screen', async ({ page }) => {
  const videos: string[] = [];
  page.on('request', (r) => { if (r.url().endsWith('.mp4')) videos.push(r.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(videos).toEqual([]);
  await jump(page, '#questions', 200);
  await expect.poll(() => page.locator('#gv').evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2), { timeout: 10000 }).toBe(true);
  expect(videos.length).toBeGreaterThan(0);
  await expect(page.locator('#gv')).toHaveClass(/on/);
  await jump(page, '#plans');
  await expect.poll(() => page.locator('#gv').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test('the greenhouse still picture shows even when the video is blocked', async ({ page }) => {
  await page.route(/\.mp4$/, (r) => r.abort());
  await page.goto('/', { waitUntil: 'networkidle' });
  await jump(page, '#questions', 200);
  await page.waitForTimeout(800);
  const bg = await page.locator('#questions .stk').evaluate((e) => getComputedStyle(e).backgroundImage);
  expect(bg).toContain('jungle-');
});

test.describe('no video with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('reduced motion: still picture only', async ({ page }) => {
    const videos: string[] = [];
    page.on('request', (r) => { if (r.url().endsWith('.mp4')) videos.push(r.url()); });
    await page.goto('/', { waitUntil: 'networkidle' });
    await jump(page, '#questions', 200);
    await page.waitForTimeout(1200);
    expect(videos).toEqual([]);
  });
});

test('data saver: still picture only', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  const videos: string[] = [];
  page.on('request', (r) => { if (r.url().endsWith('.mp4')) videos.push(r.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  await jump(page, '#questions', 200);
  await page.waitForTimeout(1200);
  expect(videos).toEqual([]);
});
