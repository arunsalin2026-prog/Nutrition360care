/**
 * POST /api/book: the only part of the site that runs on the server.
 *
 * - Checks the form again (same rules as the browser).
 * - Spam: a hidden trap field, a minimum fill time, and a per-IP limit.
 * - Sends one email to the owner. Nothing is stored. Names and numbers are never logged.
 * - Answers JSON to the page script, or a small HTML page when JavaScript is off.
 */
import type { APIRoute } from 'astro';
import { en } from '../../content/en';
import { site } from '../../config/site';
import { validate, fill, whatsappLink, LIMITS, type Booking, type FieldError } from '../../lib/booking';
import { getMailer } from '../../lib/mailer';
import { allow } from '../../lib/rate-limit';

export const prerender = false;

const t = en.booking;
const options = {
  goals: [...en.services.items.map((s) => s.formValue), t.goalOther],
  plans: [t.planDefault, ...en.plans.items.map((p) => p.formValue)],
  modes: t.modes,
};
const dev = import.meta.env.DEV;
// On your own computer, read .env (if there is one). On Vercel the settings are already in process.env.
// The key is read at run time only, so it is never copied into the built files.
if (dev) { try { process.loadEnvFile('.env'); } catch { /* no .env: fake sender */ } }
const env = process.env as Record<string, string | undefined>;
const MAX_BODY = 10_000;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const reply = (status: number, body: Record<string, unknown>, html: () => string) =>
    wantsJson
      ? new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
      : new Response(html(), { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

  // Per-IP limit. (On your own computer a test can name its own IP.)
  const ip = (dev && request.headers.get('x-test-ip')) || clientAddress;
  const max = Number(env.BOOK_RATE_MAX ?? 5);
  if (!allow(ip, max)) return reply(429, { ok: false, error: 'rate' }, () => page(t.page.failedTitle, t.tooMany, contactLinks()));

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return reply(413, { ok: false, error: 'size' }, () => page(t.page.failedTitle, t.failed, contactLinks()));
  let form: FormData;
  try { form = await request.formData(); } catch { return reply(400, { ok: false, error: 'bad' }, () => page(t.page.failedTitle, t.failed, contactLinks())); }
  const get = (k: string) => { const v = form.get(k); return typeof v === 'string' ? v : null; };

  // Spam trap and fill time: answer as if it worked, so bots learn nothing. Nothing is sent.
  const elapsed = Number(get('t') || NaN);
  const tooFast = Number.isFinite(elapsed) && elapsed < LIMITS.minFillMs;
  if (get('website') || tooFast) return reply(200, { ok: true }, () => page(t.page.thanksTitle, t.thanks, []));

  const v = validate({ name: get('name'), phone: get('phone'), goal: get('goal'), plan: get('plan'), mode: get('mode'), consent: get('consent') }, options);
  if (!v.ok) return reply(400, { ok: false, error: 'fields', fields: v.errors }, () => page(t.page.fixTitle, v.errors.map((e: FieldError) => t.errors[e]).join(' '), []));

  const to = env.BOOKING_TO || site.email;
  const from = env.BOOKING_FROM || 'Nutrition 360 Care <onboarding@resend.dev>';
  const mailer = getMailer(env, dev);
  if (mailer.name === 'resend' && !to) {
    console.error('[book] no recipient: set BOOKING_TO or site.email');
    return reply(502, { ok: false, error: 'send' }, () => page(t.page.failedTitle, t.failed, contactLinks()));
  }
  const sent = await mailer.send({ to: to || 'owner (email not set yet)', from, subject: fill(t.email.subject, v.data), text: emailText(v.data) });
  if (!sent.ok) return reply(502, { ok: false, error: 'send' }, () => page(t.page.failedTitle, t.failed, contactLinks()));

  const wa = whatsappLink(site.whatsapp, fill(t.whatsappText, v.data));
  return reply(200, { ok: true, whatsapp: wa }, () => page(t.page.thanksTitle, t.thanks, wa ? [{ href: wa, text: t.whatsapp, primary: true }] : []));
};

/** Anything else than POST. */
export const ALL: APIRoute = () => new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });

function emailText(b: Booking) {
  const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date());
  return [
    t.email.intro,
    '',
    `${t.name}: ${b.name}`,
    `${t.phone}: ${b.phone}`,
    `${t.goal} ${b.goal}`,
    `${t.plan}: ${b.plan}`,
    `${t.mode} ${b.mode}`,
    `Consent: yes`,
    `Sent: ${when} (India time)`,
    '',
    t.email.footer,
  ].join('\n');
}

function contactLinks() {
  const l: { href: string; text: string; primary?: boolean }[] = [];
  if (site.phone) l.push({ href: `tel:+${site.phone.replace(/\D/g, '')}`, text: t.failedCall });
  const wa = whatsappLink(site.whatsapp, '');
  if (wa) l.push({ href: wa.replace(/\?text=$/, ''), text: t.failedWhatsapp });
  return l;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** The small page shown when JavaScript is off. Same night colours as the form. */
function page(title: string, text: string, links: { href: string; text: string; primary?: boolean }[]) {
  const back = `<a class="b" href="/#book">${esc(t.page.back)}</a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} | ${esc(site.name)}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#060D1E;color:#F1F5FD;font:17px/1.6 system-ui,sans-serif;padding:24px}main{max-width:520px}h1{font:400 44px/1.05 Georgia,serif;margin:0 0 14px}p{color:#C3CFE6;margin:0 0 26px}a{display:inline-flex;align-items:center;min-height:50px;padding:0 24px;margin:0 10px 10px 0;border-radius:99px;font-weight:600;text-decoration:none;color:#F1F5FD;box-shadow:inset 0 0 0 1.5px currentColor}a.p{background:#F0B64B;color:#1B1204;box-shadow:none}</style></head>
<body><main><h1>${esc(title)}</h1><p>${esc(text)}</p>${links.map((l) => `<a class="${l.primary ? 'p' : ''}" href="${esc(l.href)}" rel="noopener">${esc(l.text)}</a>`).join('')}${back}</main></body></html>`;
}
