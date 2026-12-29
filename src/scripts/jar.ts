/**
 * Care, layer by layer. Phase 1: the still layout (first frame, arc, scale and text in place).
 * Phase 3 adds the frames scrubbed by scroll.
 */
import { $, fitCanvas, loadImage } from './util';
import { jarLayout, JX, type JarLayout } from './jar-layout';

interface FrameSet { dir: string; x0: number; share: number }

export function initJar() {
  const care = $('care');
  const cv = $<HTMLCanvasElement>('jar');
  if (!care || !cv) return;
  const cx = cv.getContext('2d');
  if (!cx) return;
  const ring = $('ring')!, deg = $('deg')!, fill = deg.querySelector('i')!, cards = $('cards')!, title = $('ct')!;
  const buttons = [...care.querySelectorAll<HTMLButtonElement>('#arc button')];

  const sets: Record<'desktop' | 'phone', FrameSet> = {
    desktop: { dir: care.dataset.jarD!, x0: 0, share: 1 },
    phone: { dir: care.dataset.jarP!, x0: Number(care.dataset.jarPX0), share: Number(care.dataset.jarPShare) },
  };
  /** The phone set holds only the middle of the frame. Use it when that middle fills the screen. */
  const pick = (L: JarLayout, W: number): FrameSet => {
    const p = sets.phone;
    const left = L.x - L.SW * (JX - p.x0), right = left + L.SW * p.share;
    return L.port && left <= 0 && right >= W ? p : sets.desktop;
  };

  let frame: HTMLImageElement | null = null;
  /** The set we want, and the set the loaded frame came from (they differ while a new set loads). */
  let frameSet: FrameSet | null = null, frameFrom: FrameSet | null = null;
  const P = 0, Ps = 0;
  // Nothing from the jar loads before the hero is ready, and only when the jar is about 2.5 screens away.
  let near = false;

  function place(L: JarLayout) {
    ring.style.cssText = `left:${L.ring.left}px;top:${L.ring.top}px;width:${L.ring.size}px;height:${L.ring.size}px;clip-path:${L.ring.clip};opacity:${L.ring.opacity}`;
    L.buttons.forEach((b, i) => {
      const el = buttons[i]!;
      el.style.transform = `translate(${b.x}px,${b.y}px)`;
      el.style.opacity = String(b.opacity);
      el.style.visibility = b.opacity < 0.05 ? 'hidden' : '';
    });
    if (L.cards) {
      cards.style.width = title.style.width = L.cards.width + 'px';
      cards.style.left = title.style.left = L.cards.left + 'px';
      cards.style.top = L.cards.top + 'px';
      cards.style.opacity = title.style.opacity = String(L.cards.opacity);
    } else {
      for (const q of [cards, title]) { q.style.opacity = '1'; q.style.width = ''; q.style.left = ''; q.style.top = ''; }
    }
    deg.style.cssText = `left:${L.deg.left}px;top:${L.deg.top}px;height:${L.deg.height}px;opacity:${L.deg.opacity}`;
    deg.classList.toggle('l', L.deg.leftSide);
    fill.style.height = L.deg.fill * 100 + '%';
  }

  function draw() {
    const W = cv!.clientWidth, H = cv!.clientHeight;
    if (!W || !H) return;
    const L = jarLayout(W, H, P, Ps);
    place(L);
    care!.classList.add('ready');
    const set = pick(L, W);
    if (near && set !== frameSet) {
      frameSet = set;
      loadImage(`${set.dir}/000.webp`).then((img) => { if (frameSet === set && img) { frame = img; frameFrom = set; draw(); } });
    }
    const { dpr } = fitCanvas(cv!, W, H, L.port ? 2 : 1.5);
    cx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx!.clearRect(0, 0, W, H);
    if (frame && frameFrom) {
      cx!.imageSmoothingQuality = 'high';
      cx!.drawImage(frame, L.x - L.SW * JX + L.SW * frameFrom.x0, L.y, L.SW * frameFrom.share, L.SH);
    }
  }

  new ResizeObserver(() => draw()).observe(cv);
  const start = () => {
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      near = true;
      draw();
    }, { rootMargin: '250% 0px' });
    io.observe(care);
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}
