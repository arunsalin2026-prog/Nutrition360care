/**
 * Booking rules shared by the browser and the server, so both check the form the same way.
 * No storage, no logging: an enquiry only ever exists in the request and in the email.
 */
export const LIMITS = {
  name: 100,
  phone: 30,
  phoneDigitsMin: 10,
  phoneDigitsMax: 15,
  /** A person needs at least this long to fill the form (spam bots are faster). */
  minFillMs: 3000,
} as const;

export interface BookingInput {
  name?: string | null;
  phone?: string | null;
  goal?: string | null;
  plan?: string | null;
  mode?: string | null;
  consent?: string | boolean | null;
}

export interface Booking {
  name: string;
  phone: string;
  goal: string;
  plan: string;
  mode: string;
}

export type FieldError = 'name' | 'phone' | 'consent';

export interface Options {
  goals: readonly string[];
  plans: readonly string[];
  modes: readonly string[];
}

const clean = (v: unknown, max: number) =>
  String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ') // no control characters or line breaks
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

export const phoneDigits = (p: string) => p.replace(/\D/g, '').length;

/** Checks the form. Unknown choices fall back to the first option, so a changed form never blocks a person. */
export function validate(input: BookingInput, opts: Options): { ok: true; data: Booking } | { ok: false; errors: FieldError[] } {
  const name = clean(input.name, LIMITS.name);
  const phone = clean(input.phone, LIMITS.phone);
  const d = phoneDigits(phone);
  const consent = input.consent === true || input.consent === 'yes' || input.consent === 'on';
  const errors: FieldError[] = [];
  if (!name) errors.push('name');
  if (d < LIMITS.phoneDigitsMin || d > LIMITS.phoneDigitsMax) errors.push('phone');
  if (!consent) errors.push('consent');
  if (errors.length) return { ok: false, errors };
  const pick = (v: unknown, list: readonly string[]) => {
    const s = clean(v, 80);
    return list.includes(s) ? s : list[0]!;
  };
  return {
    ok: true,
    data: { name, phone, goal: pick(input.goal, opts.goals), plan: pick(input.plan, opts.plans), mode: pick(input.mode, opts.modes) },
  };
}

/** Fills {name}, {phone} ... in a template. */
export const fill = (tpl: string, b: Partial<Booking>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String((b as Record<string, string>)[k] ?? ''));

/** wa.me link to the business number, with the details already typed. Null when there is no number. */
export function whatsappLink(number: string | null | undefined, text: string) {
  const n = String(number ?? '').replace(/\D/g, '');
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}
