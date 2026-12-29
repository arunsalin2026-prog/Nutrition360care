/**
 * Night forest geometry, taken from the approved reference (function wood()).
 *   Q  0 to 1, bloom (smoothed scroll through the bloom scene)
 *   k  0 to 1, how far the booking part has arrived
 */
import { clamp, mix, sm, isPortrait } from './util';

export const FOREST_FRAMES = 49;
/** Globe centre as a share of the frame width. */
export const GX = 0.505;

export function forestLayout(W: number, H: number, Q: number, k: number) {
  const port = isPortrait(W, H);
  const SW = port ? Math.max(W * 1.25, H * 1.3) : Math.max(W * mix(1.16, 1.5, k), H * 1.2);
  const SH = SW * 0.565;
  const x = port ? W * 0.5 : W * mix(0.5, 0.745, k);
  const y = H - SH + SH * 0.012;
  const cy = y + SH * 0.724;
  const bw = SW * 1.25, bh = (bw * 2) / 3;
  const beamAlpha = (0.1 + 0.4 * sm(clamp((Q - 0.35) / 0.6))) * (port ? 1 - 0.6 * k : 1);
  return {
    port, SW, SH, x, y,
    frame: Math.round(Q * (FOREST_FRAMES - 1)),
    beams: { x: x - bw * 0.6556, y: cy - bh * 0.433, w: bw, h: bh, alpha: beamAlpha },
    headlineOpacity: 1 - clamp(k * 2.2),
  };
}
