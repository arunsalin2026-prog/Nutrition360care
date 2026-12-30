/**
 * All business details in one place.
 *
 * Leave a value as `null` until it is known.
 *   - While developing (and on preview links) a missing value shows "To be added".
 *   - A production build stops with a list of the required values that are still missing.
 *   - A missing optional value hides its item. The site never shows a dead button.
 *
 * Phone numbers: write them with the country code, for example "+91 98470 00000".
 */
export interface SiteDetails {
  name: string;
  tagline: string;
  /** Required. Shown in the footer and used for the Call button. */
  phone: string | null;
  /** Required. The WhatsApp number, with country code. Used for wa.me links. */
  whatsapp: string | null;
  /** Required. Where booking enquiries are sent. Also shown in the footer. */
  email: string | null;
  /** Optional. Only if there is a clinic people can visit. */
  address: string | null;
  /** Optional. A Google Maps link to the clinic. */
  mapUrl: string | null;
  /** Optional. For example "Mon to Sat, 9 am to 6 pm". */
  hours: string | null;
  instagram: string | null;
  facebook: string | null;
  youtube: string | null;
  /** Required. The live address, for example "https://nutrition360care.com". */
  domain: string | null;
  /** Optional. Path to the logo file in /public, for example "/logo.svg". */
  logo: string | null;
  dietitian: {
    /** Show the "Meet your dietitian" card. While false, the card is hidden and its details are not required. */
    show: boolean;
    /** Required when shown. */
    name: string | null;
    /** Required when shown. */
    qualification: string | null;
    /** Required when shown. Professional registration, as it should appear on the site. */
    registration: string | null;
    /** Optional. */
    experience: string | null;
    /** Optional. Path to a photo in /public. */
    photo: string | null;
  };
  /** Analytics is off until this is set. See README before turning it on. */
  analytics: null | { provider: string; id: string };
}

export const site: SiteDetails = {
  name: 'Nutrition 360 Care',
  tagline: 'Good nutrition, healthier tomorrow.',
  // PLACEHOLDERS (owner's request, 30 Dec 2026): replace with the real details. While any of
  // these contains "XXXX", every page gets a noindex tag (see hasPlaceholders below).
  phone: '+91 XXXXXXXXXX',
  whatsapp: '+91 XXXXXXXXXX',
  email: 'XXXXX',
  address: null,
  mapUrl: null,
  hours: null,
  instagram: null,
  facebook: null,
  youtube: null,
  domain: 'https://www.nutrition360care.in',
  logo: null,
  dietitian: {
    show: false, // hidden for now, owner's request (30 Dec 2026)
    name: null,
    qualification: null,
    registration: null,
    experience: null,
    photo: null,
  },
  analytics: null,
};

/** Values a production build cannot go without. */
export function missingRequired(s: SiteDetails = site): string[] {
  const missing: string[] = [];
  if (!s.phone && !s.whatsapp) missing.push('phone or whatsapp');
  if (!s.email) missing.push('email');
  if (!s.domain) missing.push('domain');
  if (s.dietitian.show) {
    if (!s.dietitian.name) missing.push('dietitian.name');
    if (!s.dietitian.qualification) missing.push('dietitian.qualification');
    if (!s.dietitian.registration) missing.push('dietitian.registration');
  }
  return missing;
}

/**
 * True while phone, WhatsApp or email still holds a placeholder ("XXXX"). The layout then tells
 * search engines not to list the site. Goes away by itself once the real details are in.
 */
export function hasPlaceholders(s: SiteDetails = site): boolean {
  return [s.phone, s.whatsapp, s.email, s.domain].some((v) => !!v && /XXXX/i.test(v));
}

/** True for the real public build. Local builds and preview links are not strict. */
export const strict = (env: Record<string, string | undefined> = process.env) =>
  env.STRICT_DETAILS === '1' || env.VERCEL_ENV === 'production';

/** Digits only, for tel: and wa.me links. */
export const digits = (n: string) => n.replace(/\D/g, '');
