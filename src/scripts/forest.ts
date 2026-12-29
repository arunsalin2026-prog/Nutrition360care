/**
 * Night forest. Phase 1: one still frame with the light beams. Phase 5 adds the bloom by scroll
 * and the globe gliding aside for the form.
 */
import { $, fitCanvas, loadImage } from './util';
import { forestLayout, GX } from './forest-layout';

interface FrameSet { dir: string; x0: number; share: number }

export function initForest() {
  const night = $('night');
  const cv = $<HTMLCanvasElement>('wood');
  if (!night || !cv) return;
  const cx = cv.getContext('2d');
  if (!cx) return;
  const sets: Record<'desktop' | 'phone', FrameSet> = {
    desktop: { dir: night.dataset.woodD!, x0: 0, share: 1 },
    phone: { dir: night.dataset.woodP!, x0: Number(night.dataset.woodPX0), share: Number(night.dataset.woodPShare) },
  };
  let frame: HTMLImageElement | null = null, frameSet: FrameSet | null = null, frameFrom: FrameSet | null = null, beams: HTMLImageElement | null = null;
  let started = false;

  function draw() {
    const W = cv!.clientWidth, H = cv!.clientHeight;
    if (!W || !H) return;
    const L = forestLayout(W, H, 0, 0);
    const p = sets.phone;
    const left = L.x - L.SW * (GX - p.x0);
    const set = L.port && left <= 0 && left + L.SW * p.share >= W ? p : sets.desktop;
    if (set !== frameSet) {
      frameSet = set;
      loadImage(`${set.dir}/000.webp`).then((img) => { if (frameSet === set && img) { frame = img; frameFrom = set; draw(); } });
    }
    const { dpr } = fitCanvas(cv!, W, H, 1.5);
    cx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx!.globalCompositeOperation = 'source-over';
    cx!.globalAlpha = 1;
    cx!.fillStyle = '#000';
    cx!.fillRect(0, 0, W, H);
    if (frame && frameFrom) cx!.drawImage(frame, L.x - L.SW * GX + L.SW * frameFrom.x0, L.y, L.SW * frameFrom.share, L.SH);
    if (beams) {
      cx!.globalCompositeOperation = 'lighter';
      cx!.globalAlpha = L.beams.alpha;
      cx!.drawImage(beams, L.beams.x, L.beams.y, L.beams.w, L.beams.h);
    }
  }

  // Nothing loads until the night part is near (about 3 screens away).
  const io = new IntersectionObserver((e) => {
    if (started || !e.some((x) => x.isIntersecting)) return;
    started = true;
    io.disconnect();
    loadImage(night.dataset.beams!).then((img) => { beams = img; draw(); });
    new ResizeObserver(() => draw()).observe(cv);
  }, { rootMargin: '300% 0px' });
  io.observe(night);
}
