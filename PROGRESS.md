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
| 7 | Launch help: Vercel preview link, domain, email | ⏳ Later |

Extra, asked by the owner after Phase 5: a soft idle float on the hero bowls (done, pushed).

All 55 Playwright tests pass (`npm test`). One is skipped on purpose (keyboard test runs on the phone layout only).

## Decisions made

- **Violet** changed from `#8369B6` to `#7C64AD` (5% darker) so white text passes 4.5:1 over the hero glow. Lowest measured: 4.60.
- **Short screens** (for example 760×600): the hero art shrinks so the bowl stays above the sentence. A reference bug, fixed with the owner's OK.
- **"How it works" and "Who we help"** (in the PDF, not in the design): not added. Instead the FAQ has a new second question, "What happens after I book?" (draft). The client must confirm (see README).
- **Phone menu** added (the reference had none): a white round button next to "Book".
- **Host: Vercel. Email: Resend.** Only the booking form runs as a function.
- **Desktop images** are made from the original videos (`~/Downloads/nutrition360-kit/sources/`), not from the kit frames.
- **Bowl float:** the small bowl sways downward, so it never covers "FEEL" more than the approved still.

## Open, waiting for the owner

1. **Resend:** create the account, put `RESEND_API_KEY` in `.env` (copy `.env.example`), then test a real email together. Test mode delivers only to the Resend account's own address.
2. **Vercel preview:** a production deploy fails on purpose until the required details are in `src/config/site.ts`. Choose: deploy a preview branch, or let me add a preview switch (allow the build and tell search engines not to index it).
3. **GitHub repository is public** (the owner's choice, to connect Vercel). Make it **private** once Vercel is connected; Vercel keeps working. Until then the code, photos and videos can be seen and copied by anyone.
4. **Missing details** for `src/config/site.ts`: phone, WhatsApp, email, domain, dietitian name, qualification, registration (required). Experience, photo, address, map, hours, social links (optional).
5. **WhatsApp message text** (new, written in Phase 5): check `booking.whatsappText` in `src/content/en/index.ts`.
6. **Bowl float strength:** now 10 px and about 1.5°. Can be made stronger or slower.

## Next step (Phase 6)

- Speed: measure the first load and Lighthouse on mobile. The phone jar set is about 3.4 MB in total (loads step by step); make it smaller if the slow-phone test needs it.
- Accessibility check, focus order, contrast over photos.
- SEO: title, description, Open Graph image from the hero, sitemap, robots, canonical, JSON-LD for the business (real values only).
- `/privacy` and `/terms` in plain English, marked as drafts for a legal check. A static `/404` page.
- Analytics behind one setting, off by default.
- The remaining tests from the brief, and real Lighthouse numbers (target: Performance 85+, Accessibility 95+, SEO 95+).

## Before launch, remember

1. Written permission from hi@motionsites.ai for the photos and videos. Do not copy the four template HTML files into the project.
2. The dietitian approves all health text (list in README).
3. Real qualification and registration on the page.
4. Test on a real iPhone and a real Android phone.
5. Move to the Vercel Pro plan (commercial site).

## How to pick up again

```sh
cd ~/Documents/Nutrition360care
npm run dev        # open http://localhost:4321
npm test           # all tests
```
