/**
 * Hero: Berrywell motion. Taken step by step from the approved reference.
 *
 * - Scroll picks the state: progress x 3, rounded down (EAT WELL, FEEL LIGHT, STAY STRONG).
 * - Going forward, the old bowls leave upwards in 280 ms (p^1.5). The new pair rises from below
 *   in 750 ms with exponential decay (k = 7.5), small bowl after 120 ms, big bowl after 150 ms.
 *   They land at -8 and -12 degrees. The colour fades in after 380 ms, the words slide in after 300 ms.
 *   Going back up, the motion is reversed.
 * - On load, the first bowls and words glide in once.
 * - At the very top (scrollY < 8) the states change by themselves every 3.6 s, until the visitor scrolls.
 * - An interrupted change always finishes cleanly: when still, exactly two bowls are visible.
 * - Reduced motion: no autoplay, no glide-in, no flying bowls; a short fade only.
 */
import { $, clamp, calm as prefersCalm } from './util';

const COL = ['var(--berry)', 'var(--peach)', 'var(--violet)'];
const INK = ['#fff', '#43200F', '#fff'];
const REST = { big: -12, small: -8 };

/** Exponential decay from 1 to 0 over T seconds. */
const decay = (k: number, T: number) => (t: number) => (Math.exp(-k * t) - Math.exp(-k * T)) / (1 - Math.exp(-k * T));
/** 41 keyframes sampled from a function, so the browser runs any curve on its own thread. */
const sampled = (T: number, fn: (t: number) => Keyframe) => {
  const o: Keyframe[] = [];
  for (let i = 0; i <= 40; i++) o.push({ ...fn((T * i) / 40), offset: i / 40 });
  return o;
};
const A = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) => el.animate(k, { fill: 'both', easing: 'linear', ...o });

export function initHero() {
  const hero = $('hero');
  const frame = $('frame');
  const w1 = $('w1'), w2 = $('w2'), info = $('info'), bgA = $('bgA'), bgB = $('bgB');
  if (!hero || !frame || !w1 || !w2 || !info || !bgA || !bgB) return;
  const calm = prefersCalm();
  const bowls = [...hero.querySelectorAll<HTMLImageElement>('.prods .bowl')];
  const pair = (i: number) => [hero.querySelector<HTMLElement>(`.big.s${i}`)!, hero.querySelector<HTMLElement>(`.small.s${i}`)!];

  let cur = 0;
  let busy: null | { end(): void } = null;

  const setInk = (i: number) => {
    hero.style.setProperty('--t', INK[i]!);
    hero.dataset.ink = INK[i]!;
    hero.dataset.state = String(i);
    hero.dispatchEvent(new Event('n360:state'));
  };
  const words = (i: number) => [w1, w2, info].forEach((el) => [...el.children].forEach((s, j) => s.classList.toggle('on', j === i)));
  setInk(0);

  function go(next: number, dir: 1 | -1) {
    if (next === cur) return;
    if (busy) busy.end();
    const olds = pair(cur), news = pair(next);
    const fr = frame!.getBoundingClientRect();
    const u = fr.width / 1440, vh = Math.max(innerHeight, fr.bottom), vw = innerWidth;
    const an: Animation[] = [];
    cur = next;

    if (calm) {
      olds.forEach((b) => b.classList.remove('on'));
      news.forEach((b) => b.classList.add('on'));
      words(next);
      bgA!.style.setProperty('--bc', COL[next]!);
      setInk(next);
      news.forEach((b) => A(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 }));
      return;
    }

    // Old pair leaves (up when going forward, down when going back).
    olds.forEach((b, k) => {
      const r = b.getBoundingClientRect();
      const out = dir > 0 ? -(r.bottom + 40) : vh - r.top + 40;
      const rest = REST[k ? 'small' : 'big'];
      an.push(A(b, sampled(0.28, (t) => {
        const p = t / 0.28, q = p ** 1.5;
        return { transform: `translate(${(k ? -50 : 15) * q}px,${out * q}px) rotate(${rest + (k ? -8 : 10) * p}deg)` };
      }), { duration: 280, delay: k ? 0 : 15 }));
    });

    // New pair arrives (from below going forward, from above going back).
    const e = decay(7.5, 0.75);
    news.forEach((b, k) => {
      b.classList.add('on');
      const r = b.getBoundingClientRect();
      const inn = dir > 0 ? vh - r.top + 10 : -(r.bottom + 10);
      const rest = REST[k ? 'small' : 'big'];
      an.push(A(b, sampled(0.75, (t) => ({
        transform: `translate(${(k ? 53 : -25) * u * e(t)}px,${inn * e(t)}px) rotate(${rest + (k ? 6 : -8) * e(t)}deg)`,
      })), { delay: k ? 120 : 150, duration: 750 }));
    });

    // Colour flood.
    bgB!.style.setProperty('--bc', COL[next]!);
    an.push(A(bgB!, [{ opacity: 0 }, { opacity: 1 }], { delay: 380, duration: 260, easing: 'ease-in-out' }));

    // Words slide in from both sides.
    const g = decay(6, 0.8);
    const t1 = setTimeout(() => {
      words(next);
      setInk(next);
      const a = w1!.querySelector('.on')!, b = w2!.querySelector('.on')!;
      const ar = a.getBoundingClientRect().right;
      A(a, sampled(0.8, (t) => ({ transform: `translateX(${-ar * g(t)}px)` })), { duration: 800 }).finished.then((x) => x.cancel(), () => {});
      A(b, sampled(0.8, (t) => ({ transform: `translateX(${vw * 0.6 * g(t)}px)` })), { duration: 800 }).finished.then((x) => x.cancel(), () => {});
    }, 300);

    const me = (busy = {
      end() {
        if (busy !== me) return;
        busy = null;
        clearTimeout(t1);
        words(next);
        setInk(next);
        bgA!.style.setProperty('--bc', COL[next]!);
        an.forEach((x) => x.cancel());
        bowls.forEach((b) => b.classList.toggle('on', b.classList.contains('s' + cur)));
      },
    });
    Promise.all(an.map((x) => x.finished)).then(() => me.end(), () => {});
  }

  // Scroll picks the state.
  const heroStep = () => {
    const p = clamp(scrollY / (hero.offsetHeight - innerHeight));
    return Math.min(2, Math.floor(p * 3));
  };
  let spin = 0, lastStep = 0, req = 0;
  const tick = () => {
    req = 0;
    if (scrollY > hero.offsetHeight + innerHeight) return; // far below: nothing to do
    const st = heroStep();
    if ((scrollY >= 8 && st !== lastStep) || (scrollY >= 8 && !busy && cur !== st && spin !== st && st > 0)) {
      go(st, st >= lastStep ? 1 : -1);
      lastStep = st;
      spin = st;
    }
  };
  addEventListener('scroll', () => { if (!req) req = requestAnimationFrame(tick); }, { passive: true });

  // Autoplay, at the very top only.
  if (!calm) {
    setInterval(() => {
      if (!document.hidden && scrollY < 8) { spin = (spin + 1) % 3; go(spin, 1); }
    }, 3600);
  }

  // Pause the idle float while the hero is off screen.
  new IntersectionObserver((e) => hero.classList.toggle('away', !e.some((x) => x.isIntersecting))).observe(hero);

  // The other two pairs load once the page is ready.
  const loadRest = () => bowls.forEach((b) => {
    if (b.dataset.srcset) { b.srcset = b.dataset.srcset; delete b.dataset.srcset; }
  });
  if (document.readyState === 'complete') loadRest(); else addEventListener('load', loadRest, { once: true });

  // Glide in once. Animations are made paused (so the bowls wait out of view), then play when the
  // first pair is decoded, or after 1.2 s at most.
  const root = document.documentElement;
  if (calm || scrollY > 8) { root.classList.remove('intro'); tick(); return; }
  const intro: Animation[] = [];
  const e = decay(4.6, 0.95);
  pair(0).forEach((b, k) => intro.push(A(b, sampled(0.95, (t) => ({
    transform: `translate(${(k ? 53 : -25) * e(t)}px,${(innerHeight - (k ? 160 : 60)) * Math.exp(-9 * t) * (1 - t / 0.95) + 90 * e(t)}px) rotate(${REST[k ? 'small' : 'big'] + (k ? 6 : -8) * e(t)}deg)`,
  })), { delay: k ? 250 : 300, duration: 950 })));
  ([[w1, -1], [w2, 1]] as const).forEach(([el, d]) => intro.push(A(el, sampled(1, (t) => ({
    transform: `translateX(${d * innerWidth * 0.8 * decay(5.5, 1)(t)}px)`,
  })), { delay: 120, duration: 1000 })));
  intro.forEach((x) => x.pause());
  root.classList.remove('intro');
  const ready = Promise.all(pair(0).map((b) => (b as HTMLImageElement).decode?.().catch(() => {})));
  const timeout = new Promise((r) => setTimeout(r, 1200));
  Promise.race([ready, timeout]).then(() => {
    intro.forEach((x) => { x.play(); x.finished.then((y) => y.cancel(), () => {}); });
  });
}
