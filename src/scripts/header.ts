/**
 * Header: transparent over the hero, then blurred pills (logo and links) in the colour of the section under them
 * (the HB table of the reference). Also closes the phone menu after a tap or on Escape.
 */
import { $ } from './util';

/** [bar colour, text colour, clear?] for each data-h value. */
const HB: Record<string, [string, string, boolean?]> = {
  clear: ['transparent', '#fff', true],
  wall: ['#EAD0D4', '#3B2530'],
  berry: ['#BC4A70', '#fff'],
  peach: ['#E8A07A', '#43200F'],
  violet: ['#7C64AD', '#fff'],
  mist: ['#EAF3F0', '#15332F'],
  night: ['#05080A', '#fff'],
};

export function initHeader() {
  const hd = $('hd');
  const hero = $('hero');
  if (!hd || !hero) return;
  const secs = [...document.querySelectorAll<HTMLElement>('[data-h]')];
  let req = 0;
  let last = '';

  const update = () => {
    req = 0;
    let h: HTMLElement = hero;
    for (const s of secs) if (s.getBoundingClientRect().top <= 40) h = s;
    const c = HB[h.dataset.h!] ?? HB.clear!;
    // Over the hero, the text colour follows the hero state (set by the hero script).
    const ink = h === hero ? hero.dataset.ink || '#fff' : c[1];
    const key = c[0] + ink + !!c[2];
    if (key === last) return;
    last = key;
    hd.style.setProperty('--hb', c[0]);
    hd.style.color = ink;
    hd.classList.toggle('clear', !!c[2]);
  };
  const kick = () => { if (!req) req = requestAnimationFrame(update); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  hero.addEventListener('n360:state', kick);
  update();

  // Phone menu
  const menu = $<HTMLDetailsElement>('menu');
  if (menu) {
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary')?.focus(); }
    });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target as Node)) menu.open = false; });
    menu.addEventListener('toggle', () => {
      const sum = menu.querySelector('summary');
      if (sum) sum.setAttribute('aria-label', (menu.open ? sum.dataset.open : sum.dataset.closed) ?? '');
    });
  }
}
