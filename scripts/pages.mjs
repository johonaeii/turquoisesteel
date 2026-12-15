// Pages that belong in search results. scripts/sitemap.mjs lists them, and scripts/check-crawl.mjs holds
// them to the indexable checks; every other built HTML page must carry <meta name="robots" content="noindex">.
export const SITE = "https://turquoisesteel.live";
export const INDEXABLE_PAGES = ["/", "/booking/"];
