import { chromium } from '@playwright/test';
import sharp from 'sharp';
const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 };
const L = ([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
const b = await chromium.launch();
const states = [['berry', '#fff', [255,255,255]], ['peach', '#43200F', [0x43,0x20,0x0f]], ['violet', '#fff', [255,255,255]]];
for (const [label, vp] of [['desktop 1440x900', { width: 1440, height: 900 }], ['phone 390x844', { width: 390, height: 844 }]]) {
  const p = await b.newPage({ viewport: vp });
  await p.goto('http://localhost:4321', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  for (const [name, ink, rgb] of states) {
    const boxes = await p.evaluate(([name, ink]) => {
      document.getElementById('bgA').style.setProperty('--bc', `var(--${name})`);
      document.getElementById('hero').style.setProperty('--t', ink);
      const sel = { 'hero sentence (h1)': '.hero h1', 'state title': '#info .on b', 'state text': '#info .on span', 'See services button': '.hero .btn.alt', 'header links': 'nav.main', 'logo': '.logo' };
      const out = {};
      for (const [k, s] of Object.entries(sel)) { const el = document.querySelector(s); const r = el.getBoundingClientRect(); if (r.width && getComputedStyle(el).display !== 'none') out[k] = { x: r.x, y: r.y, width: r.width, height: r.height }; }
      // hide everything but the background
      document.querySelectorAll('.hero h1,.hero .act,#info,#frame,header').forEach(e => e.style.visibility = 'hidden');
      return out;
    }, [name, ink]);
    await p.waitForTimeout(100);
    const png = await p.screenshot();
    const img = sharp(png);
    const line = [];
    for (const [k, r] of Object.entries(boxes)) {
      const { data, info } = await img.clone().extract({ left: Math.max(0, Math.floor(r.x)), top: Math.max(0, Math.floor(r.y)), width: Math.ceil(r.width), height: Math.ceil(r.height) }).raw().toBuffer({ resolveWithObject: true });
      let worst = Infinity;
      for (let i = 0; i < data.length; i += info.channels) worst = Math.min(worst, cr(rgb, [data[i], data[i + 1], data[i + 2]]));
      line.push(`${k} ${worst.toFixed(2)}`);
    }
    console.log(`${label} | ${name.padEnd(6)} | ` + line.join(' | '));
    await p.evaluate(() => document.querySelectorAll('.hero h1,.hero .act,#info,#frame,header').forEach(e => e.style.visibility = ''));
  }
  await p.close();
}
await b.close();
