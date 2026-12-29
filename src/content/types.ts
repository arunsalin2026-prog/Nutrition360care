/**
 * Shape of all page text. A Malayalam version later adds src/content/ml/ with the same shape.
 * `draft: true` marks text the dietitian still has to approve (listed in the README).
 */
export type Palette = 'berry' | 'peach' | 'violet';

export interface HeroState {
  /** Giant first word (behind the bowls). */
  w1: string;
  /** Giant second word (in front of the bowls). */
  w2: string;
  title: string;
  text: string;
  colour: Palette;
}

export interface Stage {
  title: string;
  text: string;
}

export interface Service {
  title: string;
  text: string;
  /** Value of the matching option in the form. */
  formValue: string;
  draft: boolean;
}

export interface Plan {
  title: string;
  text: string;
  link: string;
  /** Value of the matching option in the form. */
  formValue: string;
  draft: boolean;
}

export interface Question {
  q: string;
  a: string;
  open?: boolean;
  draft: boolean;
}

export interface Content {
  lang: string;
  meta: { title: string; description: string };
  nav: {
    label: string;
    links: { href: string; label: string }[];
    book: string;
    bookShort: string;
    menu: string;
    close: string;
    home: string;
  };
  hero: {
    h1: string;
    book: string;
    services: string;
    states: HeroState[];
  };
  care: {
    title: string;
    canvasLabel: string;
    stages: Stage[];
    goTo: string;
  };
  services: {
    heading: string;
    draftNote: string;
    items: Service[];
  };
  plans: {
    heading: string;
    items: Plan[];
    fees: string;
  };
  faq: {
    heading: string;
    items: Question[];
  };
  dietitian: {
    heading: string;
    labels: { name: string; qualification: string; registration: string; experience: string };
    photoMissing: string;
    photoAlt: string;
  };
  forest: {
    heading: string;
    text: string;
    canvasLabel: string;
  };
  booking: {
    heading: string;
    intro: string;
    name: string;
    phone: string;
    goal: string;
    goalOther: string;
    plan: string;
    planDefault: string;
    mode: string;
    modes: string[];
    consent: string;
    submit: string;
    sending: string;
    errors: { name: string; phone: string; consent: string };
    thanks: string;
    whatsapp: string;
    failed: string;
    failedCall: string;
    failedWhatsapp: string;
    tooMany: string;
    trap: string;
    /** Message typed for the visitor in WhatsApp after sending. {name} {phone} {goal} {plan} {mode} are filled in. */
    whatsappText: string;
    /** Shown on the small page the server returns when JavaScript is off. */
    page: { thanksTitle: string; failedTitle: string; fixTitle: string; back: string };
    /** Email to the owner. */
    email: { subject: string; intro: string; footer: string };
  };
  footer: {
    brandLine: string;
    contact: string;
    follow: string;
    contactMissing: string;
    followMissing: string;
    disclaimer: string;
    privacy: string;
    terms: string;
    labels: {
      phone: string; whatsapp: string; email: string; hours: string; address: string; map: string;
      instagram: string; facebook: string; youtube: string;
    };
  };
  callBar: { call: string; whatsapp: string; book: string };
  missing: string;
}
