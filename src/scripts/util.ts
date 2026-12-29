export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothstep. */
export const sm = (t: number) => t * t * (3 - 2 * t);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Same test as the CSS: phones and portrait screens. */
export const isPortrait = (W: number, H: number) => W <= 820 || W < H;

/** Load and decode one image. Resolves to null on error, so a missing file never breaks the page. */
export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => img.decode().then(() => resolve(img), () => resolve(img));
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Size a canvas to its box, with a capped pixel ratio. Returns true if it changed. */
export function fitCanvas(cv: HTMLCanvasElement, W: number, H: number, maxDpr: number) {
  const dpr = Math.min(devicePixelRatio || 1, maxDpr);
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  const changed = cv.width !== w || cv.height !== h;
  if (changed) { cv.width = w; cv.height = h; }
  return { dpr, changed };
}
