# Nutrition 360 Care website

A one-page site for Nutrition 360 Care. It rebuilds the approved design (`nutrition360-kit/reference/index.html`) as a fast, real website. The one goal: a visitor books a consultation.

- **Astro 7** with TypeScript. The pages are static.
- Plain CSS and plain TypeScript. No frameworks, no animation libraries.
- One server function for the booking form (Phase 5). It runs on **Vercel**.

## Work on it

```sh
npm install
npm run dev          # open http://localhost:4321
npm test             # Playwright tests
npm run check        # type check
npm run build        # preview build (missing details show "To be added")
npm run build:production   # the real build: stops if required details are missing
```

## Change the text

All words are in **`src/content/en/index.ts`**. Change a sentence there and the page updates.
The shape of the text is in `src/content/types.ts`. A Malayalam version can be added later as `src/content/ml/` with the same shape, served at `/ml`.

## Add the missing business details

> **Placeholders right now (30 Dec 2026):** `phone`, `whatsapp` and `email` in `src/config/site.ts`
> hold placeholders (`+91 XXXXXXXXXX`, `XXXXX`) so the site could be deployed. While any of them
> contains "XXXX", every page has `<meta name="robots" content="noindex">`, so search engines do not
> list the site. Replace them with the real details and the tag goes away by itself.
> Until then the Call and WhatsApp buttons and the footer email do not work, and booking emails
> cannot be delivered (the visitor is told "not sent").

All details are in **`src/config/site.ts`**. Each one starts as `null`.

| Value | Needed for launch? | What happens while it is `null` |
|---|---|---|
| `phone` or `whatsapp` | yes (at least one) | Footer says "to be added". No call bar. |
| `email` | yes | Footer says "to be added". |
| `domain` | yes | No canonical link or sitemap. |
| `dietitian.show` | no | `false` for now: the "Meet your dietitian" card is hidden and the three details below are not required. |
| `dietitian.name`, `.qualification`, `.registration` | yes, when shown | Shows "To be added". |
| `dietitian.experience`, `.photo` | no | Preview: "To be added". Public site: hidden. |
| `address`, `mapUrl`, `hours` | no | Hidden on the public site. |
| `instagram`, `facebook`, `youtube` | no | Hidden on the public site. |
| `logo` | no | The leaf mark and the name are used. |

- On a preview, a missing value shows **"To be added"**.
- `npm run build:production`, and any Vercel **production** deploy, **stops with a list** of the required values still missing.
- A missing optional value hides its item. The site never shows a dead button.
- When a phone or WhatsApp number is added, phones get a small bottom bar with **Call**, **WhatsApp** and **Book**.

## Text the dietitian must approve

These are drafts. They have `draft: true` in `src/content/en/index.ts`.

- **Services (6):** Weight management, Lifestyle conditions, Women’s nutrition, Child and family nutrition, Sports nutrition, Companies and institutions.
- **Plans (4):** Single, Three months, Family, Group.
- **Questions (6):** Will I have to stop eating rice? · What happens after I book? *(new, added by the owner)* · Can I consult online? · Do I need medical reports? · Should I stop my medicines? · How soon will I see a change?

The line "Draft list for this preview. The dietitian will confirm the final six." shows on previews only. It is never on the public site.

## Left out on purpose (client to confirm)

The requirements PDF lists two sections that are **not** in the approved design:

- **How it works** (four-step consultation journey)
- **Who we help** (goals and conditions served)

They were left out because the six jar stages and the service bands already cover them. The booking steps are explained instead in the new FAQ answer "What happens after I book?". **Please confirm this with the client.**

## Booking email

The form sends one email to the owner through **[Resend](https://resend.com)**, a well-known email API. It's simple, has a free tier (100 emails a day, 3,000 a month), and the key stays on the server. Nothing is stored in a database, and names and numbers are never written to logs.

| Where | What happens |
|---|---|
| Your computer, no key | Each enquiry is written to `.mail/` (not committed). Nothing leaves the computer. |
| Your computer or Vercel, with `RESEND_API_KEY` | Real email through Resend. |
| Vercel, no key | The visitor is told it was not sent and offered phone or WhatsApp. |

Settings are in `.env` (copy `.env.example`), or on Vercel under *Settings, Environment Variables*:
`RESEND_API_KEY`, `BOOKING_TO`, `BOOKING_FROM`, `BOOK_RATE_MAX`.

**Test mode:** leave `BOOKING_FROM` empty. Resend then sends from `onboarding@resend.dev`, and only to the email address of your own Resend account.
**Live:** verify your domain in Resend, then set `BOOKING_FROM` to an address on it.

**Spam protection:** a hidden trap field, a minimum fill time of 3 seconds, 5 tries per IP in 10 minutes inside the function, and the Vercel Firewall rule (see Deploy). No CAPTCHA.

**After sending:** "Thank you. We will call or message you to fix a time." and **Continue on WhatsApp**, which opens `wa.me` with the details already typed. This button appears once `whatsapp` is set in `site.ts`. It needs no paid WhatsApp API.

**Without JavaScript** the form still posts, and the server answers with a small page.

The code: `src/pages/api/book.ts` (the function), `src/lib/booking.ts` (rules shared by the browser and the server), `src/lib/mailer.ts`, `src/lib/rate-limit.ts`, `src/scripts/form.ts`.

## Rebuild images

Every image, frame, video and font is made by `tools/make-assets.mjs` (uses `sharp` and `ffmpeg`). The results are in `public/media/` and are committed. You only need to run it after changing a source or a setting.

1. Put the original files in `~/Downloads/nutrition360-kit/sources/`:
   `n360-bowls.webp`, `n360-jar1.mp4` … `n360-jar6.mp4`, `n360-terra1.mp4` (forest), `n360-jungle.mp4` (greenhouse).
   The fonts and `beams.webp` are read from `~/Downloads/nutrition360-kit/reference/`.
2. Run `npm run assets` (or `npm run assets -- --force` to remake everything).

Other folders: set `N360_KIT` and `N360_SOURCES`.

What it makes:

| Item | Desktop | Phone |
|---|---|---|
| Jar, 120 frames (every 5th frame, first 20 of each clip, 8 px edge cut) | 1904×1080 from the 1920 originals, ~5.9 MB | middle 60% only, 952×900, ~3.4 MB |
| Forest, 49 frames (every 4th) | 2400×1357 from the 3828 original, ~4.4 MB | middle 60% only, 1020×961, ~1.5 MB |
| Bowls | six separate cut-outs, 400 and 668 px wide (668 is the full size in the sheet) | same |
| Greenhouse loop (forward then backward, 20 s) | 1600 wide, ~1.7 MB | middle 9:16 cut, 540×960, ~0.35 MB |
| Fonts | subset to Latin, woff2, 9 to 22 KB each | same |

Every file name has a hash in it, so the files can be cached for a year (`vercel.json`). Frames load only when their section is near.

## Deploy (Vercel)

*Set up in Phase 7. The owner creates the accounts.*

- The site is static. Only `src/pages/api/book.ts` runs as a function (`export const prerender = false`).
- Only two places are specific to Vercel: the adapter line in `astro.config.ts`, and the cache headers in `vercel.json`. To move host, swap the adapter (for example `@astrojs/netlify` or `@astrojs/node`) and copy the headers rule.
- **Rate limit per IP for the form:** in the Vercel dashboard, *Project, Firewall, Configure, New Rule*: If *Request Path* equals `/api/book`, then *Rate Limit*, Fixed Window, 60 s, 10 requests, key IP, action 429. Save, then Publish.
- **About the limit:** a Vercel Firewall (WAF) rule on the path `/api/book`, made in the Vercel dashboard. It needs no code. The Hobby plan allows 1 rate-limit rule and includes 1,000,000 allowed requests. On Pro the requests are billed by usage, by region. The function also has its own small limit in code, so it stays protected on another host.
- **Before launch: move to the Vercel Pro plan.** This is a commercial site. Pro costs $20 a month, with $20 of usage included (Vercel pricing, December 2026).

## Before launch, remember

1. The photos and videos come from free templates on motionsites.ai. Their terms allow using the code, but do not clearly mention images and video. Written permission is being asked for at hi@motionsites.ai. The four template HTML files must not be copied into this project.
2. The dietitian approves all health text (list above).
3. Real qualification and registration are on the page.
4. Test on a real iPhone and a real Android phone.
5. Vercel Pro plan (see above).
