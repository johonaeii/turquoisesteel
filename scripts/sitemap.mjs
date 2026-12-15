// Writes dist/sitemap.xml listing the pages that belong in search results (scripts/pages.mjs), with the
// build date (UTC) as lastmod. Runs at the end of `npm run build`. Exits non-zero if a listed page wasn't built.
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { INDEXABLE_PAGES as PAGES, SITE } from "./pages.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const lastmod = new Date().toISOString().slice(0, 10);
const missing = PAGES.filter((page) => !existsSync(resolve(ROOT, "dist", `.${page}`, "index.html")));

if (missing.length) {
  console.error(`sitemap failed: not built: ${missing.join(", ")}`);
  process.exit(1);
}

const urls = PAGES.map((page) => `  <url>\n    <loc>${SITE}${page}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

writeFileSync(resolve(ROOT, "dist", "sitemap.xml"), xml);
console.log(`sitemap: ${PAGES.length} pages, lastmod ${lastmod}`);
