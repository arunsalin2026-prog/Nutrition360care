/**
 * Care, layer by layer: Berrybell motion, taken from the approved reference.
 *
 * - 120 frames follow the scroll. Six stages (Assess, Plan, Eat, Track, Adjust, Sustain), 20 frames each.
 *   In each stage the pour uses the first 74% of the scroll; the rest is a pause for reading.
 * - Desktop: the jar stands right for stages 1 to 3, glides left between 2.86 and 3.20, and stays
 *   left for 4 to 6. Text and the numbered arc sit on the other side and fade while the jar crosses.
 * - A berry line rises on the 0° to 360° scale. The numbered circles are buttons that scroll to a stage.
 * - Smoothing: value += (target - value) * (1 - exp(-dt * 9)).
 * - Loading: nothing before the hero is ready; starts about 2.5 screens away; every 20th frame, then
 *   every 5th, then the rest. Far past the jar, frames are freed (every 20th is kept) and come back on return.
 * - Draws only when something changed, and only while the jar is on screen.
 */
import { $, clamp, mix, fitCanvas, calm as prefersCalm } from './util';
import { jarLayout, JX, STAGES, FRAMES, type JarLayout } from './jar-layout';
import { Frames, type FrameSet } from './frames';

export function initJar() {
  const care = $('care');
  const cv = $<HTMLCanvasElement>('jar');
  if (!care || !cv) return;
  const cx = cv.getContext('2d');
  if (!cx) return;
  const calm = prefersCalm();
  const ring = $('ring')!, deg = $('deg')!, fill = deg.querySelector('i')!, cards = $('cards')!, title = $('ct')!;
  const buttons = [...care.querySelectorAll<HTMLButtonElement>('#arc button')];
  const cardEls = [...cards.children] as HTMLElement[];

  const sets: Record<'desktop' | 'phone', FrameSet> = {
    desktop: { dir: care.dataset.jarD!, x0: 0, share: 1 },
    phone: { dir: care.dataset.jarP!, x0: Number(care.dataset.jarPX0), share: Number(care.dataset.jarPShare) },
  };
  /** The phone set holds only the middle of the frame. Use it when that middle covers the screen. */
  const pick = (L: JarLayout, W: number): FrameSet => {
    const p = sets.phone;
    const left = L.x - L.SW * (JX - p.x0);
    return L.port && left <= 0 && left + L.SW * p.share >= W ? p : sets.desktop;
  };

  let want = 0;
  let P = 0, Ps = 0, shown = -1, onScreen = false;
  let drawnKey = '', drawnIndex = -1;
  let req = 0, last = 0;
  const frames = new Frames(FRAMES, [20, 5], (i) => {
    if (Math.abs(i - want) < 8 || drawnIndex < 0) { drawnKey = ''; onScreen ? kick() : draw(); }
  });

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
    if (L.stage !== shown) {
      shown = L.stage;
      care!.dataset.stage = String(shown);
      buttons.forEach((b, i) => (i === shown ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      cardEls.forEach((c, i) => c.classList.toggle('on', i === shown));
    }
  }

  function draw() {
    const W = cv!.clientWidth, H = cv!.clientHeight;
    if (!W || !H) return;
    const L = jarLayout(W, H, P, Ps);
    want = L.want;
    place(L);
    care!.classList.add('ready');
    frames.use(pick(L, W));
    const f = frames.nearest(want);
    const { dpr, changed } = fitCanvas(cv!, W, H, L.port ? 2 : 1.5);
    const key = [W, H, L.x.toFixed(1), L.y.toFixed(1), f?.index, f?.set.dir].join();
    if (!f || (!changed && key === drawnKey)) return;
    drawnKey = key;
    drawnIndex = f.index;
    care!.dataset.frame = String(f.index);
    cx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx!.imageSmoothingQuality = 'high';
    cx!.clearRect(0, 0, W, H);
    cx!.drawImage(f.img, L.x - L.SW * JX + L.SW * f.set.x0, L.y, L.SW * f.set.share, L.SH);
  }

  function tick(now: number) {
    req = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const r = care!.getBoundingClientRect(), H = innerHeight;
    if (r.top >= H || r.bottom <= 0) return;
    const t = clamp(-r.top / (r.height - H)) * 5.999;
    P = calm || Math.abs(t - P) > 2.5 ? t : mix(P, t, 1 - Math.exp(-dt * 9));
    const g = Math.min(STAGES - 1, Math.floor(P));
    Ps = calm || Math.abs(g - Ps) > 1.5 ? g : mix(Ps, g, 1 - Math.exp(-dt * 7));
    draw();
    if (Math.abs(t - P) > 0.0015 || Math.abs(Ps - g) > 0.002) kick();
  }
  function kick() { if (onScreen && !req) req = requestAnimationFrame(tick); }

  // Buttons scroll to their stage (to 78% of it, after the pour).
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    const h = care!.offsetHeight - innerHeight;
    scrollTo({ top: care!.offsetTop + (h * (i + 0.78)) / STAGES, behavior: calm ? 'auto' : 'smooth' });
  }));

  // Only run while on screen.
  new IntersectionObserver((e) => {
    onScreen = e.some((x) => x.isIntersecting);
    if (onScreen) { last = performance.now(); kick(); }
  }).observe(care);
  addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(() => { drawnKey = ''; if (onScreen) kick(); else draw(); }).observe(cv);

  // Loading: after the page is ready, when about 2.5 screens away. Freed when more than 4 screens away.
  const start = () => {
    new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { frames.start(); draw(); } }, { rootMargin: '250% 0px' }).observe(care);
    new IntersectionObserver((e) => { if (!e.some((x) => x.isIntersecting) && frames.isActive) frames.free(20); }, { rootMargin: '400% 0px' }).observe(care);
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  draw();
}
