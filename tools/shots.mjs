#!/usr/bin/env node
/**
 * Takes the same screenshots as docs/screens/ so they can be compared side by side.
 *   node tools/shots.mjs [url] [outDir]
 * Default url http://localhost:4321, outDir ./shots
 * Hero states, jar stages and the still sections. Phase 5 adds the forest bloom.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const url = process.argv[2] || 'http://localhost:4321';
const out = process.argv[3] || 'shots';
mkdirSync(out, { recursive: true });

// name -> where to scroll: element id/selector, plus an offset in px (or a function of the page)
const SHOTS = [
  ['01-hero-eat-well', () => 0],
  ['02-hero-feel-light', () => 0.45 * (top('#care') - innerHeight)],
  ['03-hero-stay-strong', () => 0.8 * (top('#care') - innerHeight)],
  // jar: P is the stage position (0 to 6), read from the scale in the approved screenshots
  ['04-jar-1-assess', () => jarAt(0.4)],
  ['05-jar-2-plan', () => jarAt(1.4)],
  ['06-jar-4-track', () => jarAt(3.4)],
  ['07-jar-6-sustain', () => jarAt(5.99)],
  ['08-services-1', () => top('.b.p0')],
  ['09-services-2', () => top('.b.p1')],
  ['10-services-3', () => top('.b.p2')],
  ['11-plans', () => top('#plans')],
  ['12-greenhouse-questions', () => top('#questions')],
  ['13-greenhouse-dietitian', () => (document.querySelector('.gh .dt') ? top('.gh .dt') - 120 : top('#questions') + innerHeight)],
  // forest: share of the bloom scene, read from the approved screenshots
  ['14-forest-start', () => top('.bl')],
  ['15-forest-half', () => bloomAt(0.5)],
  ['16-forest-bloom', () => bloomAt(1)],
  ['17-booking', () => top('#book')],
  ['18-footer', () => document.documentElement.scrollHeight],
];

const browser = await chromium.launch();
for (const [kind, viewport, scale] of [['desktop', { width: 1440, height: 900 }, 1], ['mobile', { width: 390, height: 844 }, 2]]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const [name, fn] of SHOTS) {
    await page.evaluate(`(() => { const top = (s) => document.querySelector(s).getBoundingClientRect().top + scrollY; const bloomAt = (q) => { const b = document.querySelector('.bl'); return top('.bl') - innerHeight * 0.35 + q * (b.offsetHeight - innerHeight * 0.75); }; const jarAt = (P) => { const c = document.querySelector('#care'); return c.offsetTop + P / 5.999 * (c.offsetHeight - innerHeight); }; document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, (${fn})()); })()`);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: join(out, `${kind}-${name}.png`) });
  }
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(kind, 'console errors:', errors.length ? errors : 'none', '| sideways scroll:', sideways);
  await page.close();
}
await browser.close();
