// Writes each page's server-rendered HTML into its built file, so the content is there without JavaScript.
// Runs after `vite build` and `vite build --ssr src/entry-server.jsx --outDir dist-ssr` (see "build" in
// package.json). Any problem exits non-zero, so a broken render fails the build instead of shipping an
// empty page.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const SSR_DIR = resolve(ROOT, "dist-ssr");
const MARKER = "<!--app-html-->";

let failed = false;

try {
  const { render, routes } = await import(pathToFileURL(resolve(SSR_DIR, "entry-server.js")).href);

  for (const route of routes) {
    const file = resolve(ROOT, "dist", `.${route}`, "index.html");

    if (!existsSync(file)) {
      throw new Error(`${route}: ${file} does not exist`);
    }

    const template = readFileSync(file, "utf8");
    const markers = template.split(MARKER).length - 1;

    if (markers !== 1) {
      throw new Error(`${route}: expected one ${MARKER} in ${file}, found ${markers}`);
    }

    const html = render(route);

    if (!html.trim()) {
      throw new Error(`${route}: render returned no HTML`);
    }

    // A function replacement, so "$" sequences in the page text are inserted as-is.
    writeFileSync(file, template.replace(MARKER, () => html));
    console.log(`prerender: ${route} -> ${file.slice(ROOT.length + 1)} (${html.length} characters)`);
  }
} catch (error) {
  failed = true;
  console.error(`prerender failed: ${error.stack || error}`);
} finally {
  rmSync(SSR_DIR, { recursive: true, force: true });
}

if (failed) {
  process.exit(1);
}
