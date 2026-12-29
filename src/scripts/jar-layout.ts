/**
 * Where the jar, the arc, the buttons, the scale and the text go, for a screen size and a scroll
 * position. Pure maths, taken line by line from the approved reference (function jar()).
 *
 *   P   0 to 6, the smoothed stage position (stage = floor(P))
 *   Ps  the smoothed stage number, used to turn the arc
 */
import { clamp, mix, sm, isPortrait } from './util';

/** Jar centre as a share of the frame width. */
export const JX = 0.4945;
export const STAGES = 6;
export const FRAMES = 120;

export interface JarLayout {
  port: boolean;
  /** Frame we want for this position. */
  want: number;
  stage: number;
  /** The full frame is drawn at (x - SW*JX, y) with size SW x SH. */
  x: number; y: number; SW: number; SH: number;
  side: 1 | -1;
  vis: number;
  ring: { left: number; top: number; size: number; clip: string; opacity: number };
  buttons: { x: number; y: number; opacity: number }[];
  cards: null | { left: number; top: number; width: number; opacity: number };
  deg: { left: number; top: number; height: number; opacity: number; leftSide: boolean; fill: number };
}

export function jarLayout(W: number, H: number, P: number, Ps: number): JarLayout {
  const port = isPortrait(W, H);
  const f = Math.min(STAGES - 1, Math.floor(P));
  const u = clamp(P - f);
  const q = clamp(u / 0.74);
  const want = Math.min(FRAMES - 1, f * 20 + Math.round(q * 19));

  let SW: number, SH: number, x: number, y: number;
  if (port) {
    SH = H * 0.72; SW = (SH * 16) / 9; x = W * 0.5; y = Math.min(0, H * 0.655 - SH * 0.92);
  } else {
    SW = Math.max(Math.min(W * 1.32, ((H * 1.24 * 16) / 9)), W * 1.04, (H * 16) / 9);
    SH = (SW * 9) / 16;
    const r = Math.min(0.69, (JX * SW) / W - 0.001);
    const l = Math.max(0.31, 1 - ((1 - JX) * SW) / W + 0.001);
    const k = sm(clamp((P - 2.86) / 0.34));
    x = W * mix(r, l, k);
    y = Math.min(0, Math.max(H - SH, H * 0.965 - SH * 0.93));
  }

  const side: 1 | -1 = port ? 1 : P < 3.03 ? 1 : -1;
  const vis = port ? 1 : clamp(Math.abs(P - 3.03) / 0.13 - 0.35);
  const jy = y + SH * 0.57;
  const Rr = Math.min(SW * 0.099 * 3.1, Math.abs(side > 0 ? x : W - x) - Math.max(60, W * 0.05));

  const ring = {
    left: x - Rr, top: jy - Rr, size: 2 * Rr,
    clip: `inset(0 ${side > 0 ? '50% 0 0' : '0 0 50%'})`, opacity: vis,
  };

  const buttons = Array.from({ length: STAGES }, (_, i) => {
    if (port) return { x: W / 2 + (i - 2.5) * Math.min(56, (W - 36) / 6), y: H * 0.69, opacity: 1 };
    const a = ((161 + (i - Ps) * 19) * Math.PI) / 180;
    const off = i - Ps;
    const bx = x + side * Rr * Math.cos(a);
    const by = jy - Rr * Math.sin(a);
    return { x: bx, y: by, opacity: clamp(2.6 - Math.abs(off - 0.6)) * vis * (by > 150 ? 1 : 0) };
  });

  let cards: JarLayout['cards'] = null;
  if (!port) {
    const a = (161 * Math.PI) / 180;
    const bx = x + side * Rr * Math.cos(a);
    const by = jy - Rr * Math.sin(a);
    const e = x - side * SW * 0.122;
    const left = side > 0 ? bx + 48 : e + 14;
    const width = Math.min(340, Math.abs(e - bx) - 60);
    cards = { left, top: by - 30, width, opacity: vis };
  }

  const deg = {
    left: x + SW * 0.118 * (port ? 0.98 : side),
    top: y + SH * 0.24,
    height: SH * 0.593,
    opacity: vis,
    leftSide: side < 0,
    fill: clamp(P / 6),
  };

  return { port, want, stage: f, x, y, SW, SH, side, vis, ring, buttons, cards, deg };
}
