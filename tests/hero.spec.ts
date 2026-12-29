import { test, expect, type Page } from '@playwright/test';

/** Bowls that a visitor can see right now: shown, not moving, and inside the screen. */
const visibleBowls = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.prods .bowl')].filter((b) => {
      const r = b.getBoundingClientRect();
      return getComputedStyle(b).visibility === 'visible' && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    }).map((b) => b.className),
  );
const state = (page: Page) => page.evaluate(() => document.getElementById('hero')!.dataset.state);
/** Scroll to a share (0 to 1) of the hero's scroll range. */
const scrollHero = (page: Page, share: number) =>
  page.evaluate((s) => {
    const h = document.getElementById('hero')!;
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, Math.max(8, s * (h.offsetHeight - innerHeight)));
  }, share);
/** No change in progress. (The endless idle float is a CSS animation and does not count.) */
const settled = (page: Page) =>
  page.waitForFunction(() => [...document.querySelectorAll('.prods .bowl, #bgB, #w1 span, #w2 span')].every((e) => e.getAnimations().every((a) => a instanceof CSSAnimation)), null, { timeout: 5000 });

test('bowls glide in on load, then exactly two are visible', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await settled(page);
  const b = await visibleBowls(page);
  expect(b).toHaveLength(2);
  expect(b.every((c) => c.includes('s0'))).toBe(true);
});

test('at the very top the states change by themselves', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await state(page)).toBe('0');
  await page.waitForFunction(() => document.getElementById('hero')!.dataset.state === '1', null, { timeout: 6000 });
});

test('scroll picks the state, and back up reverses it', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await settled(page);
  for (const [share, want] of [[0.1, '0'], [0.45, '1'], [0.8, '2'], [0.45, '1'], [0.1, '0']] as const) {
    await scrollHero(page, share);
    await page.waitForTimeout(200);
    await settled(page);
    expect(await state(page), `at ${share}`).toBe(want);
    const b = await visibleBowls(page);
    expect(b, `at ${share}`).toHaveLength(2);
    expect(b.every((c) => c.includes('s' + want))).toBe(true);
  }
});

test('after fast scrolling down and up, exactly two bowls are visible when still', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await settled(page);
  for (let i = 0; i < 12; i++) {
    await scrollHero(page, [0.1, 0.5, 0.9, 0.3, 0.95, 0.05][i % 6]!);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(200);
  await settled(page);
  expect(await visibleBowls(page)).toHaveLength(2);
  // and the same after a wheel storm
  for (let i = 0; i < 20; i++) await page.mouse.wheel(0, i % 2 ? -900 : 1100);
  await page.waitForTimeout(400);
  await settled(page);
  expect(await visibleBowls(page)).toHaveLength(2);
});

test('the bowls float softly when still, and the float pauses off screen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await settled(page);
  const pos = () => page.locator('.prods .big.on').evaluate((b) => getComputedStyle(b).translate);
  const a = await pos();
  await page.waitForTimeout(1500);
  expect(await pos()).not.toBe(a);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.getElementById('plans')!.offsetTop); });
  await expect(page.locator('#hero')).toHaveClass(/away/);
  await expect.poll(() => page.locator('.prods .big.on').evaluate((b) => b.getAnimations().every((x) => x.playState === 'paused'))).toBe(true);
});

test('the header text follows the hero colour', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await scrollHero(page, 0.45);
  await page.waitForTimeout(200);
  await settled(page);
  await expect(page.locator('#hd')).toHaveCSS('color', 'rgb(67, 32, 15)');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no autoplay, no glide, states still follow scroll', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(await visibleBowls(page)).toHaveLength(2);
    expect(await page.locator('.prods .big.on').evaluate((b) => b.getAnimations().length)).toBe(0); // no float
    await page.waitForTimeout(4000);
    expect(await state(page)).toBe('0');
    await scrollHero(page, 0.8);
    await page.waitForTimeout(500);
    expect(await state(page)).toBe('2');
    expect(await visibleBowls(page)).toHaveLength(2);
  });
});
