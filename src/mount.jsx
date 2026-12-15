import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

// The build pre-renders each page into #root (see scripts/prerender.mjs), so take over that markup.
// In dev, #root holds only the <!--app-html--> marker comment, so render from scratch.
export function mount(page) {
  const container = document.getElementById("root");
  const app = <StrictMode>{page}</StrictMode>;

  if (container.firstElementChild) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
}
