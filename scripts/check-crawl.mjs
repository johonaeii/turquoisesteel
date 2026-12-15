// Fails the build if the built site would look empty or wrong to search engines and link previews.
// Runs last in `npm run build`; reads only dist/. Indexable pages come from scripts/pages.mjs.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { INDEXABLE_PAGES, SITE } from "./pages.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const DIST = resolve(ROOT, "dist");
const MIN_WORDS = 80;

const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

// "/booking/index.html" -> "/booking/", "/404.html" -> "/404.html"
const routeOf = (file) => `/${relative(DIST, file).split("\\").join("/")}`.replace(/(^|\/)index\.html$/, "$1");

const decode = (text) =>
  text
    .replace(/&(nbsp|#160);/g, " ")
    .replace(/&(rsquo|lsquo|#39|apos);/g, "'")
    .replace(/&(amp|#38);/g, "&")
    .replace(/&[a-z]+;|&#\d+;/gi, " ");

function visibleWords(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? "";
  const text = decode(
    body
      .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
  );
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

const findTag = (html, pattern) => html.match(pattern)?.[0] ?? null;
const attr = (tag, name) => tag?.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"))?.[1] ?? null;

function hasNull(value) {
  if (value === null) return true;
  if (typeof value === "object") return Object.values(value).some(hasNull);
  return false;
}

function listHtml(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => resolve(entry.parentPath ?? entry.path, entry.name))
    .sort();
}

if (!existsSync(DIST)) {
  console.error("check-crawl failed: dist/ does not exist; run the build first");
  process.exit(1);
}

for (const file of ["robots.txt", "sitemap.xml"]) {
  if (!existsSync(resolve(DIST, file))) fail(file, "missing from dist/");
}

const sitemap = existsSync(resolve(DIST, "sitemap.xml")) ? readFileSync(resolve(DIST, "sitemap.xml"), "utf8") : "";
const htmlFiles = listHtml(DIST);
const builtRoutes = new Set(htmlFiles.map(routeOf));

for (const route of INDEXABLE_PAGES) {
  if (!builtRoutes.has(route)) fail(route, "indexable page was not built");
  if (sitemap && !sitemap.includes(`<loc>${SITE}${route}</loc>`)) fail(route, "not listed in sitemap.xml");
}

for (const file of htmlFiles) {
  const route = routeOf(file);
  const html = readFileSync(file, "utf8");
  const robots = findTag(html, /<meta\b[^>]*\bname=["']robots["'][^>]*>/i);
  const noindex = /noindex/i.test(attr(robots, "content") ?? "");

  if (html.includes("[[NEEDS")) fail(route, 'contains "[[NEEDS"');
  if (/\bunavailable\b/i.test(html)) fail(route, 'contains the word "unavailable"');

  const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  blocks.forEach(([, raw], index) => {
    const where = `${route} JSON-LD block ${index + 1}`;
    if (raw.includes("[[")) fail(where, 'contains "[["');
    try {
      if (hasNull(JSON.parse(raw))) fail(where, "contains null");
    } catch (error) {
      fail(where, `does not parse (${error.message})`);
    }
  });

  if (!INDEXABLE_PAGES.includes(route)) {
    if (!noindex) fail(route, 'not an indexable page, so it needs <meta name="robots" content="noindex">');
    continue;
  }

  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1].replace(/<[^>]+>/g, "").trim();
  const words = visibleWords(html);
  const canonical = attr(findTag(html, /<link\b[^>]*\brel=["']canonical["'][^>]*>/i), "href");
  const ogImage = attr(findTag(html, /<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i), "content");

  if (noindex) fail(route, "indexable page carries noindex");
  if (!h1) fail(route, "no <h1> with text");
  if (words < MIN_WORDS) fail(route, `only ${words} visible words without JavaScript (minimum ${MIN_WORDS})`);
  if (canonical !== `${SITE}${route}`) fail(route, `canonical is ${canonical ?? "missing"}, expected ${SITE}${route}`);
  if (!ogImage?.startsWith("https://")) fail(route, `og:image is ${ogImage ?? "missing"}, expected an absolute URL`);
  if (!blocks.length) fail(route, "no application/ld+json block");

  console.log(`check-crawl: ${route} ok (h1 "${h1}", ${words} words, ${blocks.length} JSON-LD block${blocks.length === 1 ? "" : "s"})`);
}

if (problems.length) {
  console.error(`check-crawl failed:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

console.log(`check-crawl: ${htmlFiles.length} HTML files, robots.txt and sitemap.xml ok`);
