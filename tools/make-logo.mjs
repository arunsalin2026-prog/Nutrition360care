#!/usr/bin/env node
/**
 * Makes the logo files from the original gold logo (brand/logo-gold-source.png, 3886×2241).
 *
 *   node tools/make-logo.mjs
 *
 * Output in public/brand/:
 *   logo.webp                        name only, no slogan (top bar), 2× of 48 px high
 *   logo-full.webp                   with the slogan (footer), 2× of 260 px wide
 *   favicon-32.png, favicon-48.png   browser tab: the leaf only
 *   apple-touch-icon.png (180)       phone home screen: the leaf on the night colour
 *   og.png (1200×630)                link preview: the full logo on the night colour
 *
 * Measured in the source: the name ends at row 1927, the slogan starts at row 1988.
 * The leaf sits at x 1948–2813, above the dots of the two "i" (they start near row 430).
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'brand', 'logo-gold-source.png');
const OUT = join(ROOT, 'public', 'brand');
mkdirSync(OUT, { recursive: true });

const NIGHT = { r: 5, g: 8, b: 10, alpha: 1 }; // --night, the forest and footer colour
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const src = () => sharp(SRC);
const name = { left: 0, top: 0, width: 3886, height: 1928 };
const leaf = { left: 1930, top: 0, width: 900, height: 420 };

// Top bar: the name only.
const nameImg = await src().extract(name).resize({ height: 96 }).toBuffer();
await sharp(nameImg).webp({ quality: 90, alphaQuality: 100 }).toFile(join(OUT, 'logo.webp'));

// Footer: with the slogan.
const fullImg = await src().resize({ width: 520 }).toBuffer();
await sharp(fullImg).webp({ quality: 90, alphaQuality: 100 }).toFile(join(OUT, 'logo-full.webp'));

// Leaf on a square: transparent for the tab, night colour for the home screen.
const square = async (size, pad, background) => {
  const inner = Math.round(size * (1 - 2 * pad));
  const l = await src().extract(leaf).resize({ width: inner, height: inner, fit: 'contain', background: clear }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: l, gravity: 'center' }]).png({ compressionLevel: 9 });
};
await (await square(32, 0.02, clear)).toFile(join(OUT, 'favicon-32.png'));
await (await square(48, 0.02, clear)).toFile(join(OUT, 'favicon-48.png'));
await (await square(180, 0.14, NIGHT)).toFile(join(OUT, 'apple-touch-icon.png'));

// Link preview: full logo centred on night.
const og = await src().resize({ width: 820 }).toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: NIGHT } })
  .composite([{ input: og, gravity: 'center' }])
  .flatten({ background: NIGHT })
  .png({ compressionLevel: 9 })
  .toFile(join(OUT, 'og.png'));

console.log('logo files written to public/brand/');
