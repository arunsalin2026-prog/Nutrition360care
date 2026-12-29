/**
 * Greenhouse. Phase 1: the still picture loads only when the section is near.
 * Phase 4 adds the video (near, visible, not on data saver, not with reduced motion).
 */
import { $ } from './util';

export function initGreenhouse() {
  const gh = $('questions');
  if (!gh) return;
  const io = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    io.disconnect();
    gh.classList.add('near');
  }, { rootMargin: '200% 0px' });
  io.observe(gh);
}
