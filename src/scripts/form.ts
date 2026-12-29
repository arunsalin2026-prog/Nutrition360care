/**
 * Booking form in the browser.
 * - Checks the fields (same rules as the server), shows each error next to its field and moves
 *   focus to the first one.
 * - Sends to /api/book. On success: the thank-you line and "Continue on WhatsApp" with the details typed.
 * - On failure: keeps what the person typed, says it was not sent, and offers phone or WhatsApp.
 * - Without JavaScript the form still posts to the server, which answers with a small page.
 * - Also hides the phone call bar while the form is on screen.
 */
import { $ } from './util';
import { validate, type FieldError } from '../lib/booking';

interface FormText {
  errors: Record<FieldError, string>;
  sending: string; submit: string; thanks: string; whatsapp: string;
  failed: string; tooMany: string; call: string; message: string;
  tel: string | null; wa: string | null;
}

export function initForm() {
  const form = $<HTMLFormElement>('f');
  if (!form) return;
  const T = JSON.parse(form.dataset.text!) as FormText;
  const msg = $('msg')!;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const fields: Record<FieldError, HTMLInputElement> = {
    name: $<HTMLInputElement>('name')!, phone: $<HTMLInputElement>('phone')!, consent: $<HTMLInputElement>('consent')!,
  };
  const errEl: Record<FieldError, HTMLElement> = { name: $('name-err')!, phone: $('phone-err')!, consent: $('cerr')! };
  const started = performance.now();
  form.noValidate = true;

  const showErrors = (bad: FieldError[]) => {
    (Object.keys(fields) as FieldError[]).forEach((k) => {
      const on = bad.includes(k);
      fields[k].setAttribute('aria-invalid', String(on));
      errEl[k].textContent = on ? T.errors[k] : '';
    });
  };
  const check = () => {
    // The choices (goal, plan, mode) are checked on the server only.
    const r = validate({ name: fields.name.value, phone: fields.phone.value, consent: fields.consent.checked }, { goals: [''], plans: [''], modes: [''] });
    return r.ok ? [] : r.errors;
  };

  // Clear an error as soon as the field is right.
  form.addEventListener('input', (e) => {
    const k = (Object.keys(fields) as FieldError[]).find((x) => fields[x] === e.target);
    if (k && fields[k].getAttribute('aria-invalid') === 'true' && !check().includes(k)) showErrors(check().filter((x) => fields[x].getAttribute('aria-invalid') === 'true'));
  });

  const say = (text: string, links: { href: string; text: string; primary?: boolean }[] = [], bad = false) => {
    msg.replaceChildren();
    msg.classList.toggle('bad', bad);
    msg.append(text);
    if (links.length) {
      const row = document.createElement('div');
      row.className = 'row';
      for (const l of links) {
        const a = document.createElement('a');
        a.className = l.primary ? 'btn' : 'btn alt';
        a.href = l.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = l.text;
        row.append(a);
      }
      msg.append(row);
    }
    msg.focus();
  };
  const contact = () => [T.tel && { href: T.tel, text: T.call }, T.wa && { href: T.wa, text: T.message }].filter(Boolean) as { href: string; text: string }[];

  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const bad = check();
    showErrors(bad);
    if (bad.length) { fields[bad[0]!].focus(); return; }
    busy = true;
    button.disabled = true;
    button.textContent = T.sending;
    msg.replaceChildren();
    const data = new FormData(form);
    data.set('t', String(Math.round(performance.now() - started)));
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { accept: 'application/json' } });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; fields?: FieldError[]; whatsapp?: string | null; error?: string };
      if (res.ok && body.ok) {
        form.reset();
        showErrors([]);
        say(T.thanks, body.whatsapp ? [{ href: body.whatsapp, text: T.whatsapp, primary: true }] : []);
      } else if (res.status === 400 && body.fields?.length) {
        showErrors(body.fields);
        fields[body.fields[0]!].focus();
      } else {
        say(res.status === 429 ? T.tooMany : T.failed, contact(), true);
      }
    } catch {
      say(T.failed, contact(), true);
    } finally {
      busy = false;
      button.disabled = false;
      button.textContent = T.submit;
    }
  });

  // Phones: hide the call bar while the form is on screen.
  const bar = $('callbar');
  if (bar) new IntersectionObserver((e) => bar.classList.toggle('away', e.some((x) => x.isIntersecting))).observe(form);
}
