/**
 * Greenhouse: JungleMind background.
 *
 * - The still picture is always behind the video (CSS). It loads when the section is near.
 * - The video loads only when the section is near, plays only while it is on screen, and pauses
 *   when it leaves. It is muted, loops and plays inline.
 * - No video at all with reduced motion or with data saver on. If the phone refuses to play it
 *   (for example iPhone Low Power Mode), the still picture is enough.
 * - Phones and portrait screens get the 9:16 cut; other screens get the wide one.
 */
import { $, isPortrait, calm } from './util';

export function initGreenhouse() {
  const gh = $('questions');
  if (!gh) return;
  const video = gh.querySelector<HTMLVideoElement>('video');
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const noVideo = !video || calm() || saveData;
  let visible = false;

  const source = () => (isPortrait(innerWidth, innerHeight) ? video!.dataset.srcP! : video!.dataset.srcD!);
  const play = () => {
    if (noVideo || !visible || !video!.src) return;
    video!.play().catch(() => { /* refused (Low Power Mode, autoplay rules): the still stays */ });
  };

  const near = new IntersectionObserver((e) => {
    if (!e.some((x) => x.isIntersecting)) return;
    near.disconnect();
    gh.classList.add('near');
    if (noVideo) return;
    video!.addEventListener('playing', () => video!.classList.add('on'), { once: true });
    video!.src = source();
    video!.preload = 'auto';
    play();
  }, { rootMargin: '200% 0px' });
  near.observe(gh);

  if (noVideo) return;
  new IntersectionObserver((e) => {
    visible = e.some((x) => x.isIntersecting);
    if (visible) play(); else if (!video!.paused) video!.pause();
  }).observe(gh);

  document.addEventListener('visibilitychange', () => { if (document.hidden) video!.pause(); else play(); });

  // Turning a tablet or resizing across the phone/desktop line swaps the cut.
  let kind = isPortrait(innerWidth, innerHeight);
  addEventListener('resize', () => {
    const k = isPortrait(innerWidth, innerHeight);
    if (k === kind || !video!.src) return;
    kind = k;
    video!.classList.remove('on');
    video!.addEventListener('playing', () => video!.classList.add('on'), { once: true });
    video!.src = source();
    play();
  });
}
