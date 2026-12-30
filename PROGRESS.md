# Progress

Last updated: 30 December 2026.
The brief is `~/Downloads/nutrition360-kit/PROMPT.md` (sections 1 to 13). This file says where the work stands.

## Phases

| Phase | What | Status |
|---|---|---|
| 1 | Foundation: project, colours, fonts, asset script, header, all sections as still layouts | ✅ Done |
| 2 | Hero motion (Berrywell): scroll states, autoplay at top, glide-in, reduced motion | ✅ Done |
| 3 | Jar motion (Berrybell): 120 frames by scroll, glide, 0°–360° scale, stage buttons | ✅ Done |
| 4 | Services bowls turn with scroll, plan links pick the plan, greenhouse video | ✅ Done |
| 5 | Forest motion (Terrarium) and booking form with server function | ✅ Done, real email not tested yet (waits for the Resend key) |
| 6 | Quality: speed, accessibility, SEO, legal pages, 404, Lighthouse | ⏳ Next |
| 7 | Launch help: Vercel, domain, email | 🟡 Started: Vercel connected to GitHub, domain and contact details in, Resend not set up yet |

Extras, asked by the owner after Phase 5 (all done and pushed):
- A soft idle float on the hero bowls.
- **Header pills** (`312335e`): no full-width bar any more. The logo and each link have their own rounded, blurred pill, so the jar's 0°–360° scale is no longer covered.
- **"Meet your dietitian" card hidden** (`d5b77a8`): switch `dietitian.show` in `src/config/site.ts`, now `false`.
- **Real contact details and domain** (`943ff63`): phone and WhatsApp +91 73065 95063, email info@nutrition360care.in, domain https://www.nutrition360care.in.
- **Gold logo** (`17f9233`): top bar (name only), footer (with slogan), tab icon (the leaf), home-screen icon, and the link-preview image `public/brand/og.png`. Made by `node tools/make-logo.mjs` from `brand/logo-gold-source.png`.

All 55 Playwright tests pass (`npm test`). One is skipped on purpose (keyboard test runs on the phone layout only).

## Decisions made

- **Violet** changed from `#8369B6` to `#7C64AD` (5% darker) so white text passes 4.5:1 over the hero glow. Lowest measured: 4.60.
- **Short screens** (for example 760×600): the hero art shrinks so the bowl stays above the sentence. A reference bug, fixed with the owner's OK.
- **"How it works" and "Who we help"** (in the PDF, not in the design): not added. Instead the FAQ has a new second question, "What happens after I book?" (draft). The client must confirm (see README).
- **Phone menu** added (the reference had none): a white round button next to "Book".
- **Host: Vercel. Email: Resend.** Only the booking form runs as a function.
- **Desktop images** are made from the original videos (`~/Downloads/nutrition360-kit/sources/`), not from the kit frames.
- **Bowl float:** the small bowl sways downward, so it never covers "FEEL" more than the approved still.
- **Header:** separate pills in the section colour, see-through between them. Over the hero they stay clear, as before.
- **Logo pill is always dark** (`#05080A` at 78%), on every section and over the hero, because the gold does not read on the light pink and peach.
- **Dietitian details are required only while the card is shown** (`dietitian.show`). The production build checks them again once it is `true`.
- **Noindex while placeholders remain:** if phone, WhatsApp, email or domain contains "XXXX", every page gets `noindex` (`hasPlaceholders()` in `site.ts`). It is off now, because the real details are in.
- **www is the main address:** canonical and Open Graph use `https://www.nutrition360care.in` (the non-www address redirects to it).

## Open, waiting for the owner

1. **Resend and Vercel settings:** create the Resend account and verify the domain `nutrition360care.in`. Then in Vercel (Project > Settings > Environment Variables) set `RESEND_API_KEY` and `BOOKING_FROM` (an address on the verified domain). `BOOKING_TO` and `BOOK_RATE_MAX` are optional. Never set `MAIL_FAKE` there. Until then the live form says "not sent" and offers Call and WhatsApp. Then test a real email together.
2. **First production deploy:** check in Vercel that the deploy of `17f9233` succeeded and that the domain points to it.
3. **GitHub repository is still public.** Vercel is connected now, so it can be made **private**; Vercel keeps working. Until then the code, photos, videos and the logo can be seen and copied by anyone.
4. **Dietitian card:** hidden for now. To show it, send name, qualification and registration (required), experience and photo (optional), then set `dietitian.show` to `true`.
5. **Other optional details** for `src/config/site.ts`: address, map, hours, Instagram, Facebook, YouTube.
6. **WhatsApp message text** (new, written in Phase 5): check `booking.whatsappText` in `src/content/en/index.ts`.
7. **Bowl float strength:** now 10 px and about 1.5°. Can be made stronger or slower.
8. **Footer slogan shows twice:** in the logo image and in the line below it. Option: shorten the line to "Kerala, India, and online."
9. **Tab icon:** now the leaves only (cut above the "i" dots). Can be another part of the logo.

## Next step (Phase 6)

- Speed: measure the first load and Lighthouse on mobile. The phone jar set is about 3.4 MB in total (loads step by step); make it smaller if the slow-phone test needs it.
- Accessibility check, focus order, contrast over photos.
- SEO: title, description, sitemap, robots, JSON-LD for the business (real values only). Already done: canonical, Open Graph and Twitter tags, the link-preview image (the gold logo on dark, instead of the hero as first planned), tab and home-screen icons.
- `/privacy` and `/terms` in plain English, marked as drafts for a legal check. A static `/404` page.
- Analytics behind one setting, off by default.
- The remaining tests from the brief, and real Lighthouse numbers (target: Performance 85+, Accessibility 95+, SEO 95+).

## Before launch, remember

1. Written permission from hi@motionsites.ai for the photos and videos. Do not copy the four template HTML files into the project.
2. The dietitian approves all health text (list in README).
3. Real qualification and registration on the page, once the dietitian card is shown again.
4. Test on a real iPhone and a real Android phone.
5. Move to the Vercel Pro plan (commercial site).

## How to pick up again

```sh
cd ~/Documents/Nutrition360care
npm run dev        # open http://localhost:4321
npm test           # all tests
```
