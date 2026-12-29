/**
 * Sends the enquiry email. Two senders behind one small interface:
 *
 *   Resend  when RESEND_API_KEY is set (see README, "Booking email").
 *   Fake    on your own computer (npm run dev) when there is no key: the email is written to the
 *           .mail/ folder (not committed) so you can read it. Nothing leaves the computer.
 *
 * On the live site without a key, sending fails honestly and the visitor is told.
 * Names and numbers are never written to logs.
 */
import { Resend } from 'resend';

export interface Mail {
  to: string;
  from: string;
  subject: string;
  text: string;
}

export interface Mailer {
  name: 'resend' | 'fake' | 'none';
  send(mail: Mail): Promise<{ ok: true } | { ok: false; reason: string }>;
}

type Env = Record<string, string | undefined>;

export function getMailer(env: Env, dev: boolean): Mailer {
  const key = env.RESEND_API_KEY;
  if (key) {
    const resend = new Resend(key);
    return {
      name: 'resend',
      async send(m) {
        try {
          const { error } = await resend.emails.send({ from: m.from, to: [m.to], subject: m.subject, text: m.text });
          // Only the error name goes to the log, never the content.
          if (error) { console.error('[book] resend error:', error.name); return { ok: false, reason: error.name }; }
          return { ok: true };
        } catch (e) {
          console.error('[book] resend network error');
          return { ok: false, reason: 'network' };
        }
      },
    };
  }
  if (dev || env.MAIL_FAKE === '1') {
    return {
      name: 'fake',
      async send(m) {
        const fs = await import('node:fs/promises');
        const path = await import('node:path');
        if (env.MAIL_FAKE_FAIL === '1') return { ok: false, reason: 'fake-fail' };
        const dir = path.resolve('.mail');
        await fs.mkdir(dir, { recursive: true });
        const file = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.txt`);
        await fs.writeFile(file, `From: ${m.from}\nTo: ${m.to}\nSubject: ${m.subject}\n\n${m.text}\n`);
        console.log('[book] fake email saved in .mail/');
        return { ok: true };
      },
    };
  }
  return { name: 'none', async send() { console.error('[book] no email sender configured (RESEND_API_KEY missing)'); return { ok: false, reason: 'not-configured' }; } };
}
