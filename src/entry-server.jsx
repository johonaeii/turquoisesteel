import { renderToString } from "react-dom/server";
import App from "./App";
import BookingPage from "./BookingPage";

// Pages pre-rendered at build time. Each route's HTML is written into dist/<route>index.html in place
// of <!--app-html--> (see scripts/prerender.mjs). Add a page here when it gets its own React entry.
const PAGES = {
  "/": App,
  "/booking/": BookingPage
};

export const routes = Object.keys(PAGES);

export function render(route) {
  const Page = PAGES[route];
  return renderToString(<Page />);
}
