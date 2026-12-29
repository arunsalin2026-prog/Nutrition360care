#!/usr/bin/env node
/**
 * Builds every image, frame, video and font the site uses, from the original sources.
 *
 *   npm run assets            build what is missing
 *   npm run assets -- --force rebuild everything
 *
 * Sources (read only):
 *   N360_KIT     default ~/Downloads/nutrition360-kit
 *   N360_SOURCES default $N360_KIT/sources   (the original videos and the bowl sheet)
 *
 * Output:
 *   public/media/...                 files with a content hash in the name or folder
 *   src/generated/assets.json        the list of paths the site reads
 *
 * Every output name contains a hash of its source file and its settings, so the files can be
 * cached forever. Change a setting below and a new name is made.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, statSync, renameSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KIT = process.env.N360_KIT || join(homedir(), 'Downloads', 'nutrition360-kit');
const SRC = process.env.N360_SOURCES || join(KIT, 'sources');
const OUT = join(ROOT, 'public', 'media');
const MANIFEST = join(ROOT, 'src', 'generated', 'assets.json');
const FORCE = process.argv.includes('--force');
const TMP = join(tmpdir(), 'n360-assets');

/* ------------------------------------------------------------------ settings */
// Jar: 6 clips, 25 fps, 106 frames. We keep every 5th frame, the first 20 of each clip.
const JAR = {
  clips: [1, 2, 3, 4, 5, 6].map((n) => `n360-jar${n}.mp4`),
  every: 5,
  perClip: 20,
  edge: 8, // px cut from left and right of the 1920 frame (hides a thin edge line; the reference cut 5 of 1280)
  centre: 0.4945, // jar centre, as a share of the cut frame width
  desktop: { width: 1904, quality: 74 },
  // Phones only ever see the middle of the frame. Keep 60% of the width around the jar.
  phone: { share: 0.6, height: 900, quality: 70 },
};
// Forest: 24 fps, 193 frames. Every 4th frame gives 49.
const FOREST = {
  clip: 'n360-terra1.mp4',
  every: 4,
  desktop: { width: 2400, quality: 72 },
  centre: 0.505, // globe centre, as a share of the width
  phone: { share: 0.6, width: 1020, quality: 70 }, // width of the kept middle part
};
const JUNGLE = {
  clip: 'n360-jungle.mp4',
  desktop: { width: 1600, crf: 28 },
  phone: { width: 540, height: 960, crf: 27 }, // middle 9:16 cut, object-position 50% 100%
  poster: { quality: 70 },
};
// Bowl sheet: 2600 x 1733, shown with background-size 389.33% and these background-positions.
const BOWLS = {
  sheet: 'n360-bowls.webp',
  size: 3.8933,
  aspect: 445 / 455,
  pos: {
    'big-0': [6.3, 13.19], 'big-1': [49.62, 13.32], 'big-2': [93.09, 13.32],
    'small-0': [6.68, 87.5], 'small-1': [49.46, 87.5], 'small-2': [93.01, 87.77],
  },
  widths: [400, 668], // 668 is the full size in the sheet
  quality: 82,
};
// Fonts: Latin, Latin-1, common punctuation, the degree sign and the rupee sign.
const FONT_TEXT = (() => {
  let s = '';
  const add = (a, b) => { for (let c = a; c <= b; c++) s += String.fromCodePoint(c); };
  add(0x20, 0x7e); add(0xa0, 0xff); add(0x2010, 0x2027); add(0x2030, 0x203a); add(0x20b9, 0x20b9);
  return s;
})();
const FONTS = {
  leagueGothic: 'league-gothic.woff2',
  instrumentSerif: 'instrument-serif.woff2',
  manrope: 'manrope.woff2',
};

/* ------------------------------------------------------------------ helpers */
const log = (...a) => console.log('  ', ...a);
const need = (p, what) => {
  if (!existsSync(p)) {
    console.error(`\nMissing ${what}:\n  ${p}\n\nCopy the original files into ${SRC} (see README, "Rebuild images").\n`);
    process.exit(1);
  }
  return p;
};
const fileHash = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const hashOf = (...parts) => createHash('sha256').update(parts.map(String).join('|')).digest('hex').slice(0, 10);
const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const kb = (n) => `${Math.round(n / 1024)} KB`;
const dirSize = (d) => readdirSync(d).reduce((t, f) => t + statSync(join(d, f)).size, 0);
const fresh = (d) => { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
const pub = (abs) => '/' + abs.slice(join(ROOT, 'public').length + 1).split('\\').join('/');

/** Frame sets are written into a temp folder, then moved into place, so a crash never leaves half a set. */
function buildFile(name, make) {
  const final = join(OUT, name);
  if (existsSync(final) && !FORCE) return { file: final, built: false };
  mkdirSync(dirname(final), { recursive: true });
  make(final);
  return { file: final, built: true };
}
/** Remove old hashed outputs that are not in the new manifest. */
function prune(keep) {
  const walk = (d, rel = '') => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const r = rel ? `${rel}/${f.name}` : f.name;
      const used = [...keep].some((k) => k === r || k.startsWith(r + '/'));
      if (!used) { rmSync(join(d, f.name), { recursive: true, force: true }); log('removed old', r); }
      else if (f.isDirectory() && ![...keep].includes(r)) walk(join(d, f.name), r);
    }
  };
  if (existsSync(OUT)) walk(OUT);
}

/** Extract frames from a clip as PNG files into a temp folder. */
function extract(clip, every, limit, tag) {
  const d = fresh(join(TMP, 'x-' + tag));
  const sel = limit ? `select='not(mod(n\\,${every}))*lt(n\\,${every * limit})'` : `select='not(mod(n\\,${every}))'`;
  ffmpeg(['-i', clip, '-vf', sel, '-fps_mode', 'vfr', join(d, '%03d.png')]);
  return readdirSync(d).filter((f) => f.endsWith('.png')).sort().map((f) => join(d, f));
}

/* ------------------------------------------------------------------ build */
const manifest = { note: 'Made by tools/make-assets.mjs. Do not edit.', fonts: {}, bowls: {}, jar: {}, forest: {}, jungle: {}, beams: '' };
const keep = new Set();
mkdirSync(OUT, { recursive: true });

console.log('Fonts');
for (const [key, file] of Object.entries(FONTS)) {
  const src = need(join(KIT, 'reference', 'fonts', file), 'font');
  const name = `fonts/${file.replace('.woff2', '')}.${hashOf(fileHash(src), FONT_TEXT)}.woff2`;
  const r = buildFile(name, () => {}); // placeholder, real work below (subset-font is async)
  if (r.built || FORCE) {
    const out = await subsetFont(readFileSync(src), FONT_TEXT, { targetFormat: 'woff2' });
    writeFileSync(r.file, out);
  }
  log(name, kb(statSync(r.file).size));
  manifest.fonts[key] = pub(r.file);
  keep.add(name);
}

console.log('Bowls');
{
  const src = need(join(SRC, BOWLS.sheet), 'bowl sheet');
  const meta = await sharp(src).metadata();
  const cw = meta.width / BOWLS.size;
  const ch = cw * BOWLS.aspect;
  const h = hashOf(fileHash(src), JSON.stringify(BOWLS));
  for (const [key, [px, py]] of Object.entries(BOWLS.pos)) {
    const left = Math.round((meta.width - cw) * px / 100);
    const top = Math.round((meta.height - ch) * py / 100);
    const region = { left, top, width: Math.round(cw), height: Math.round(ch) };
    manifest.bowls[key] = [];
    for (const w of BOWLS.widths) {
      const name = `bowls/${key}-${w}.${h}.webp`;
      const r = buildFile(name, () => {});
      if (r.built || FORCE) {
        await sharp(src).extract(region).resize({ width: w }).webp({ quality: BOWLS.quality, alphaQuality: 90, effort: 6 }).toFile(r.file);
      }
      manifest.bowls[key].push({ w, src: pub(r.file) });
      keep.add(name);
    }
    log(key, region, manifest.bowls[key].map((x) => kb(statSync(join(ROOT, 'public', x.src)).size)).join(' / '));
  }
  manifest.bowlSize = { width: Math.round(cw), height: Math.round(ch) };
}

console.log('Jar frames');
{
  const clips = JAR.clips.map((c) => need(join(SRC, c), 'jar clip'));
  const h = hashOf(...clips.map(fileHash), JSON.stringify(JAR));
  const phoneX0 = JAR.centre - JAR.phone.share / 2;
  let frames = null;
  const getFrames = () => {
    if (frames) return frames;
    frames = clips.flatMap((c, i) => extract(c, JAR.every, JAR.perClip, 'jar' + i));
    if (frames.length !== 120) throw new Error(`expected 120 jar frames, got ${frames.length}`);
    return frames;
  };
  for (const [kind, folder] of [['desktop', `jar-d.${h}`], ['phone', `jar-p.${h}`]]) {
    const final = join(OUT, folder);
    if (!existsSync(final) || FORCE || readdirSync(final).length !== 120) {
      const tmp = fresh(join(TMP, 'dir-' + folder));
      const fr = getFrames();
      for (let i = 0; i < fr.length; i++) {
        const meta = await sharp(fr[i]).metadata();
        const cutW = meta.width - 2 * JAR.edge;
        let img = sharp(fr[i]).extract({ left: JAR.edge, top: 0, width: cutW, height: meta.height });
        if (kind === 'desktop') {
          img = img.resize({ width: JAR.desktop.width }).webp({ quality: JAR.desktop.quality, effort: 5 });
        } else {
          const left = Math.round(phoneX0 * cutW);
          const width = Math.round(JAR.phone.share * cutW);
          img = sharp(await img.toBuffer()).extract({ left, top: 0, width, height: meta.height })
            .resize({ height: JAR.phone.height }).webp({ quality: JAR.phone.quality, effort: 5 });
        }
        await img.toFile(join(tmp, String(i).padStart(3, '0') + '.webp'));
      }
      rmSync(final, { recursive: true, force: true });
      renameSync(tmp, final);
    }
    const first = await sharp(join(final, '000.webp')).metadata();
    manifest.jar[kind] = {
      dir: pub(final), count: 120, width: first.width, height: first.height,
      // which part of the full (cut) frame this set holds, as shares of its width
      x0: kind === 'phone' ? phoneX0 : 0, share: kind === 'phone' ? JAR.phone.share : 1,
    };
    keep.add(folder);
    log(folder, `${first.width}x${first.height}`, 'total', kb(dirSize(final)));
  }
}

console.log('Forest frames');
{
  const clip = need(join(SRC, FOREST.clip), 'forest clip');
  const h = hashOf(fileHash(clip), JSON.stringify(FOREST));
  const x0 = FOREST.centre - FOREST.phone.share / 2;
  let frames = null;
  for (const [kind, folder] of [['desktop', `forest-d.${h}`], ['phone', `forest-p.${h}`]]) {
    const final = join(OUT, folder);
    if (!existsSync(final) || FORCE || readdirSync(final).length !== 49) {
      frames ||= extract(clip, FOREST.every, 0, 'forest');
      if (frames.length !== 49) throw new Error(`expected 49 forest frames, got ${frames.length}`);
      const tmp = fresh(join(TMP, 'dir-' + folder));
      for (let i = 0; i < frames.length; i++) {
        const meta = await sharp(frames[i]).metadata();
        let img;
        if (kind === 'desktop') {
          img = sharp(frames[i]).resize({ width: FOREST.desktop.width }).webp({ quality: FOREST.desktop.quality, effort: 5 });
        } else {
          const left = Math.round(x0 * meta.width), width = Math.round(FOREST.phone.share * meta.width);
          img = sharp(frames[i]).extract({ left, top: 0, width, height: meta.height })
            .resize({ width: FOREST.phone.width }).webp({ quality: FOREST.phone.quality, effort: 5 });
        }
        await img.toFile(join(tmp, String(i).padStart(3, '0') + '.webp'));
      }
      rmSync(final, { recursive: true, force: true });
      renameSync(tmp, final);
    }
    const first = await sharp(join(final, '000.webp')).metadata();
    manifest.forest[kind] = {
      dir: pub(final), count: 49, width: first.width, height: first.height,
      x0: kind === 'phone' ? x0 : 0, share: kind === 'phone' ? FOREST.phone.share : 1,
    };
    keep.add(folder);
    log(folder, `${first.width}x${first.height}`, 'total', kb(dirSize(final)));
  }
}

console.log('Light beams');
{
  // No original exists for the beams. The kit file is a soft glow, so its size is enough.
  const src = need(join(KIT, 'reference', 'img', 'beams.webp'), 'beams image');
  const name = `beams.${hashOf(fileHash(src)).slice(0, 10)}.webp`;
  buildFile(name, (f) => writeFileSync(f, readFileSync(src)));
  manifest.beams = pub(join(OUT, name));
  keep.add(name);
  log(name);
}

console.log('Greenhouse video');
{
  const clip = need(join(SRC, JUNGLE.clip), 'greenhouse clip');
  const h = hashOf(fileHash(clip), JSON.stringify(JUNGLE));
  // Forward then backward, so the loop has no jump. The backward half skips its first and
  // last frame, so no frame shows twice at the turns.
  const n = Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', clip]).toString().trim());
  const pingpong = (vf) => `[0:v]${vf},split[a][b];[a]setpts=PTS-STARTPTS[f];[b]reverse,trim=start_frame=1:end_frame=${n - 1},setpts=PTS-STARTPTS[r];[f][r]concat=n=2:v=1[o]`;
  const enc = (crf) => ['-map', '[o]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart'];
  const vd = `greenhouse/jungle-d.${h}.mp4`, vp = `greenhouse/jungle-p.${h}.mp4`;
  buildFile(vd, (f) => ffmpeg(['-i', clip, '-filter_complex', pingpong(`scale=${JUNGLE.desktop.width}:-2`), ...enc(JUNGLE.desktop.crf), f]));
  buildFile(vp, (f) => ffmpeg(['-i', clip, '-filter_complex', pingpong(`crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=${JUNGLE.phone.width}:${JUNGLE.phone.height}`), ...enc(JUNGLE.phone.crf), f]));
  // Posters: the first frame, the same frame the loop starts on.
  const still = join(fresh(join(TMP, 'jungle-still')), 'still.png');
  const pd = `greenhouse/jungle-d.${h}.webp`, pp = `greenhouse/jungle-p.${h}.webp`;
  if (!existsSync(join(OUT, pd)) || !existsSync(join(OUT, pp)) || FORCE) {
    ffmpeg(['-i', clip, '-frames:v', '1', still]);
    await sharp(still).resize({ width: JUNGLE.desktop.width }).webp({ quality: JUNGLE.poster.quality }).toFile(join(OUT, pd));
    const m = await sharp(still).metadata();
    const cw = Math.round(m.height * 9 / 16);
    await sharp(still).extract({ left: Math.round((m.width - cw) / 2), top: 0, width: cw, height: m.height })
      .resize({ width: JUNGLE.phone.width }).webp({ quality: JUNGLE.poster.quality }).toFile(join(OUT, pp));
  }
  manifest.jungle = {
    desktop: { video: pub(join(OUT, vd)), poster: pub(join(OUT, pd)) },
    phone: { video: pub(join(OUT, vp)), poster: pub(join(OUT, pp)) },
  };
  for (const n of [vd, vp, pd, pp]) { keep.add(n); log(n, kb(statSync(join(OUT, n)).size)); }
}

prune(keep);
mkdirSync(dirname(MANIFEST), { recursive: true });
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
rmSync(TMP, { recursive: true, force: true });
console.log('\nWrote', MANIFEST.slice(ROOT.length + 1));
