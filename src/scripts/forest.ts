/**
 * Night forest: Terrarium motion, taken from the approved reference.
 *
 * - One sticky canvas behind the bloom scene and the booking form.
 * - 49 frames follow the scroll through the bloom scene (300vh): moss, then flowers, then butterflies.
 * - The light beams are added with 'lighter', centred on the glass globe; they grow with the bloom.
 * - When the booking part arrives, the globe glides from the centre to 74.5% of the width and grows a
 *   little, and the headline fades. On phones the globe stays centred and the form scrolls over it.
 * - Loading: about 3 screens away; first and last frame, then every 8th, 4th, 2nd, then the rest.
 *   Far away again, frames are freed (every 8th is kept).
 * - Draws only when something changed, and only while on screen. Reduced motion: no smoothing.
 */
import { $, clamp, mix, sm, fitCanvas, loadImage, calm as prefersCalm } from './util';
import { forestLayout, GX, FOREST_FRAMES } from './forest-layout';
import { Frames, type FrameSet } from './frames';

export function initForest() {
  const night = $('night');
  const cv = $<HTMLCanvasElement>('wood');
  const bl = document.querySelector<HTMLElement>('.bl');
  const book = $('book');
  const bt = $('bt');
  if (!night || !cv || !bl || !book || !bt) return;
  const cx = cv.getContext('2d');
  if (!cx) return;
  const calm = prefersCalm();
  const sets: Record<'desktop' | 'phone', FrameSet> = {
    desktop: { dir: night.dataset.woodD!, x0: 0, share: 1 },
    phone: { dir: night.dataset.woodP!, x0: Number(night.dataset.woodPX0), share: Number(night.dataset.woodPShare) },
  };

  let Q = 0, onScreen = false, req = 0, last = 0, drawnKey = '', want = 0;
  let beams: HTMLImageElement | null = null;
  const frames = new Frames(FOREST_FRAMES, [8, 4, 2], (i) => {
    if (Math.abs(i - want) < 4 || !drawnKey) { drawnKey = ''; onScreen ? kick() : draw(0); }
  });

  /** Draws the current state. Returns true while still easing towards the scroll target. */
  function draw(dt: number) {
    const W = cv!.clientWidth, H = cv!.clientHeight;
    if (!W || !H) return false;
    const b = bl!.getBoundingClientRect();
    const t = clamp((H * 0.35 - b.top) / (b.height - H * 0.75));
    Q = calm || Math.abs(t - Q) > 0.5 || !dt ? t : mix(Q, t, 1 - Math.exp(-dt * 8));
    const k = sm(clamp((H - book!.getBoundingClientRect().top) / (H * 0.85)));
    const L = forestLayout(W, H, Q, k);
    want = L.frame;

    const p = sets.phone;
    const left = L.x - L.SW * (GX - p.x0);
    frames.use(L.port && left <= 0 && left + L.SW * p.share >= W ? p : sets.desktop);
    const f = frames.nearest(want);

    bt!.style.opacity = String(L.headlineOpacity);
    const { dpr, changed } = fitCanvas(cv!, W, H, 1.5);
    const key = [f?.index, f?.set.dir, W, H, k.toFixed(3), Q.toFixed(3), !!beams].join();
    if (changed || key !== drawnKey) {
      drawnKey = key;
      night!.dataset.frame = String(f?.index ?? -1);
      cx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx!.globalCompositeOperation = 'source-over';
      cx!.globalAlpha = 1;
      cx!.fillStyle = '#000';
      cx!.fillRect(0, 0, W, H);
      if (f) cx!.drawImage(f.img, L.x - L.SW * GX + L.SW * f.set.x0, L.y, L.SW * f.set.share, L.SH);
      if (beams) {
        cx!.globalCompositeOperation = 'lighter';
        cx!.globalAlpha = L.beams.alpha;
        cx!.drawImage(beams, L.beams.x, L.beams.y, L.beams.w, L.beams.h);
      }
    }
    return Math.abs(t - Q) > 0.001;
  }

  function tick(now: number) {
    req = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (draw(dt)) kick();
  }
  function kick() { if (onScreen && !req) req = requestAnimationFrame(tick); }

  new IntersectionObserver((e) => {
    onScreen = e.some((x) => x.isIntersecting);
    if (onScreen) { last = performance.now(); kick(); }
  }).observe(night);
  addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(() => { drawnKey = ''; kick(); }).observe(cv);

  // Load about 3 screens away; free when far away again.
  new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    if (!beams) loadImage(night.dataset.beams!).then((img) => { beams = img; drawnKey = ''; kick(); });
    frames.start();
    draw(0);
  }, { rootMargin: '300% 0px' }).observe(night);
  new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting) && frames.isActive) frames.free(8);
  }, { rootMargin: '500% 0px' }).observe(night);
}
