/**
 * Shared frame loader for the jar and the forest.
 *
 * - Loads in passes (for example every 20th frame, then every 5th, then the rest), so the whole
 *   scroll range is covered early and then fills in.
 * - Decodes each image before it is used, so drawing never stalls.
 * - `nearest(i)` gives the closest frame that is ready, so the canvas is never empty.
 * - `free()` drops frames to save memory (iPhone). `start()` loads them again.
 * - Two frame sets (phone and desktop). After a switch, the old set keeps drawing until the
 *   new set has a frame close enough.
 */
export interface FrameSet {
  dir: string;
  /** Which part of the full frame the set holds, as shares of its width. */
  x0: number;
  share: number;
}

export interface Ready { img: HTMLImageElement; index: number; set: FrameSet }

const file = (i: number) => String(i).padStart(3, '0') + '.webp';

export class Frames {
  private store = new Map<FrameSet, (HTMLImageElement | undefined)[]>();
  private queue: number[] = [];
  private gen = 0;
  private active = false;
  set: FrameSet | null = null;

  constructor(
    readonly count: number,
    private readonly steps: number[],
    private readonly onReady: (i: number) => void,
    private readonly parallel = 6,
  ) {}

  /** Choose the set to load and draw. */
  use(set: FrameSet) {
    if (this.set === set) return;
    this.set = set;
    if (!this.store.has(set)) this.store.set(set, []);
    if (this.active) this.load();
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.load();
  }

  /** Stop loading and drop frames. `keepEvery` keeps every n-th frame of the current set (0 keeps none). */
  free(keepEvery = 0) {
    this.active = false;
    this.gen++;
    this.queue = [];
    for (const [set, list] of this.store) {
      if (set !== this.set) { this.store.delete(set); continue; }
      list.forEach((im, i) => { if (im && !(keepEvery && i % keepEvery === 0)) { im.src = ''; list[i] = undefined; } });
    }
  }

  get isActive() { return this.active; }
  loaded(set = this.set) { return set ? (this.store.get(set) ?? []).filter(Boolean).length : 0; }

  /** Closest ready frame to `i`. Prefers the current set; uses an older set if the current one has nothing within 10 frames. */
  nearest(i: number): Ready | null {
    const find = (set: FrameSet, max: number): Ready | null => {
      const list = this.store.get(set) ?? [];
      for (let d = 0; d <= max; d++) {
        const a = list[i - d], b = list[i + d];
        if (a) return { img: a, index: i - d, set };
        if (b) return { img: b, index: i + d, set };
      }
      return null;
    };
    if (!this.set) return null;
    const own = find(this.set, 10);
    if (own) return own;
    for (const set of this.store.keys()) if (set !== this.set) { const r = find(set, this.count); if (r) return r; }
    return find(this.set, this.count);
  }

  private load() {
    const set = this.set;
    if (!set) return;
    const gen = ++this.gen;
    const list = this.store.get(set)!;
    const seen = new Set<number>();
    const order: number[] = [];
    const add = (i: number) => { if (i < this.count && !seen.has(i)) { seen.add(i); order.push(i); } };
    add(0);
    add(this.count - 1);
    for (const st of [...this.steps, 1]) for (let i = 0; i < this.count; i += st) add(i);
    this.queue = order.filter((i) => !list[i]);
    for (let k = 0; k < this.parallel; k++) this.next(gen, set, list);
  }

  private next(gen: number, set: FrameSet, list: (HTMLImageElement | undefined)[]) {
    if (gen !== this.gen) return;
    const i = this.queue.shift();
    if (i === undefined) {
      // the current set is complete: older sets are no longer needed
      if (this.queue.length === 0) for (const s of this.store.keys()) if (s !== set && this.loaded(set) === this.count) this.store.delete(s);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    const done = (ok: boolean) => {
      if (gen !== this.gen) return;
      if (ok) { list[i] = img; this.onReady(i); }
      this.next(gen, set, list);
    };
    img.onload = () => img.decode().then(() => done(true), () => done(true));
    img.onerror = () => done(false);
    img.src = `${set.dir}/${file(i)}`;
  }
}
