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

All details are in **`src/config/site.ts`**. Each one starts as `null`.

| Value | Needed for launch? | What happens while it is `null` |
|---|---|---|
| `phone` or `whatsapp` | yes (at least one) | Footer says "to be added". No call bar. |
| `email` | yes | Footer says "to be added". |
| `domain` | yes | No canonical link or sitemap. |
| `dietitian.name`, `.qualification`, `.registration` | yes | Shows "To be added". |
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

*Set up in Phase 5 and 7. The owner creates the accounts.*

- The site is static. Only `src/pages/api/book.ts` (Phase 5) runs as a function (`export const prerender = false`).
- Only two places are specific to Vercel: the adapter line in `astro.config.ts`, and the cache headers in `vercel.json`. To move host, swap the adapter (for example `@astrojs/netlify` or `@astrojs/node`) and copy the headers rule.
- **Rate limit per IP for the form:** a Vercel Firewall (WAF) rule on the path `/api/book`, made in the Vercel dashboard. It needs no code. The Hobby plan allows 1 rate-limit rule and includes 1,000,000 allowed requests. On Pro the requests are billed by usage, by region. The function will also have its own small limit in code (Phase 5), so it stays protected on another host.
- **Before launch: move to the Vercel Pro plan.** This is a commercial site. Pro costs $20 a month, with $20 of usage included (Vercel pricing, December 2026).

## Before launch, remember

1. The photos and videos come from free templates on motionsites.ai. Their terms allow using the code, but do not clearly mention images and video. Written permission is being asked for at hi@motionsites.ai. The four template HTML files must not be copied into this project.
2. The dietitian approves all health text (list above).
3. Real qualification and registration are on the page.
4. Test on a real iPhone and a real Android phone.
5. Vercel Pro plan (see above).
