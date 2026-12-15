import { existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Files present in public/press/ at build time (paths relative to that folder). The booking page lists a
// download only when its file is here, so adding or removing a file needs no code change.
function listPressFiles() {
  const dir = resolve(__dirname, "public/press");
  if (!existsSync(dir)) {
    return [];
  }

  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => resolve(entry.parentPath ?? entry.path, entry.name).slice(dir.length + 1).split("\\").join("/"));
}

export default defineConfig({
  plugins: [react()],
  define: {
    __PRESS_FILES_PRESENT__: JSON.stringify(listPressFiles()),
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear())
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        booking: resolve(__dirname, "booking/index.html"),
        bookingThanks: resolve(__dirname, "booking/thanks/index.html"),
        newsletterThanks: resolve(__dirname, "newsletter/thanks/index.html"),
        contactThanks: resolve(__dirname, "contact/thanks/index.html"),
        notFound: resolve(__dirname, "404.html")
      }
    }
  }
});
