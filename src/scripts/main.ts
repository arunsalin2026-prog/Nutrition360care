/**
 * Page scripts. Each part starts on its own, so one failing part never stops the others.
 *   Phase 1: header, still forest.  Phase 2: hero.  Phase 3: jar.
 *   Phase 4: services bowls, plan links, greenhouse video.
 *   Phase 5: forest bloom, booking form.
 */
import { initHeader } from './header';
import { initHero } from './hero';
import { initJar } from './jar';
import { initForest } from './forest';
import { initGreenhouse } from './greenhouse';
import { initServices } from './services';
import { initPlans } from './plans';
import { initForm } from './form';

for (const [name, init] of [['hero', initHero], ['header', initHeader], ['jar', initJar], ['forest', initForest], ['greenhouse', initGreenhouse], ['services', initServices], ['plans', initPlans], ['form', initForm]] as const) {
  try {
    init();
  } catch (err) {
    console.warn(`[n360] ${name} did not start`, err);
  }
}
