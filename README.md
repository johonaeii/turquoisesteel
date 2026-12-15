# Turquoise Steel

Website for Turquoise Steel at https://turquoisesteel.live (Vite + React on Netlify; Node 26, see `.nvmrc`).

## Build

`npm run build` builds the site, then `scripts/prerender.mjs` writes each page's HTML into `dist/` so it reads without JavaScript, and `scripts/sitemap.mjs` writes the sitemap.
`scripts/check-crawl.mjs` runs last and fails the build if a page loses its text, H1, canonical, share image, structured data or noindex; the indexable pages are listed in `scripts/pages.mjs`.
