/**
 * Services: in each colour band the very large bowl turns and drifts slowly with the scroll
 * (taken from the reference). Off with reduced motion. Runs only while a band is on screen.
 */
import { calm } from './util';

export function initServices() {
  if (calm()) return;
  const bands = [...document.querySelectorAll<HTMLElement>('.svc .b')];
  const bowls = bands.map((b) => b.querySelector<HTMLElement>('.bowl'));
  const visible = new Set<number>();
  let req = 0;

  const update = () => {
    req = 0;
    const H = innerHeight;
    for (const i of visible) {
      const q = bands[i]!.getBoundingClientRect();
      const p = (H / 2 - q.top - q.height / 2) / (H / 2 + q.height / 2);
      const bowl = bowls[i];
      if (bowl) bowl.style.transform = `translateY(${p * -70}px) rotate(${(i % 2 ? -1 : 1) * p * 34 - 8}deg)`;
    }
  };
  const kick = () => { if (visible.size && !req) req = requestAnimationFrame(update); };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const i = bands.indexOf(e.target as HTMLElement);
      if (e.isIntersecting) visible.add(i); else visible.delete(i);
    }
    kick();
  });
  bands.forEach((b) => io.observe(b));
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
}
