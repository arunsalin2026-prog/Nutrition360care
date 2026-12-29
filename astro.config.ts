import { defineConfig } from 'astro/config';
import type { AstroIntegration } from 'astro';
// The only host-specific line. To move host, swap this adapter (see README).
import vercel from '@astrojs/vercel';
import { site, missingRequired, strict } from './src/config/site';

/** Stops a production build while required business details are missing. */
const requireDetails = (): AstroIntegration => ({
  name: 'n360-require-details',
  hooks: {
    'astro:build:start': () => {
      if (!strict()) return;
      const missing = missingRequired();
      if (missing.length) {
        throw new Error(
          '\n\nThe production build needs these details in src/config/site.ts:\n' +
            missing.map((m) => `  - ${m}`).join('\n') +
            '\n\nAdd them, or run "npm run build" for a preview build.\n',
        );
      }
    },
  },
});

export default defineConfig({
  site: site.domain ?? undefined,
  // Pages are static. Only routes that say `prerender = false` (the booking form) run as a function.
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  build: { inlineStylesheets: 'always', format: 'file' },
  devToolbar: { enabled: false },
  integrations: [requireDetails()],
});
