/**
 * Page scripts. Each part starts on its own, so one failing part never stops the others.
 *   Phase 1: header, still jar, still forest, greenhouse picture when near.
 *   Phase 2: hero motion.
 *   Later phases add: jar and forest scrubbing, greenhouse video, form.
 */
import { initHeader } from './header';
import { initHero } from './hero';
import { initJar } from './jar';
import { initForest } from './forest';
import { initGreenhouse } from './greenhouse';

for (const [name, init] of [['hero', initHero], ['header', initHeader], ['jar', initJar], ['forest', initForest], ['greenhouse', initGreenhouse]] as const) {
  try {
    init();
  } catch (err) {
    console.warn(`[n360] ${name} did not start`, err);
  }
}
