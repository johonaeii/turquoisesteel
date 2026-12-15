# NEEDS

Facts and files the site is still missing. Nothing here shows on the site as a placeholder: until it arrives, the
related item is hidden or the existing copy stays. On/off answers (fee range, lineup, travel radius, signup perk,
what to share by email) are in [`PENDING.md`](PENDING.md).

**Band** = Turquoise Steel / John Harvey. **Jona** = developer.

## Shows to confirm before they are listed

Recently played lists only verified shows ([`src/data/past-shows.json`](src/data/past-shows.json)). These are held back
until the band confirms the details:

| Show | What we have | What's needed | Who |
| --- | --- | --- | --- |
| Oct 11, 2026, "JUNO", with Znora, 1501 1st St NW, Albuquerque | Band's own Bandsintown listing only; the venue name is unclear | Venue name, and OK to list | Band |
| Grace Bowers support slot, Lensic 360, Santa Fe | A Facebook search snippet only | Date, and OK to list | Band |
| "JUNO Presents: Chris Duarte Live!" | A Facebook search snippet only | Date, venue, and OK to list | Band |
| 20th Annual CrawDaddy Blues Fest, Madrid, NM | Listed as "May 2026": Bandsintown says May 16, the festival listing says Sunday May 17 | The actual day | Band |
| Notable 2024–2025 shows | Bandsintown now returns only about 12 months of history | Date, event or venue, city | Band |

To add a confirmed show, add an entry to `src/data/past-shows.json` in date order (newest first), with `date`
(`YYYY-MM-DD`, or `YYYY-MM` if only the month is known), `display`, `city` and `source` (where the fact comes from; not
shown on the site).

## Files

| Item | Where it goes | What's missing | Who |
| --- | --- | --- | --- |
| Press-kit downloads (one-sheet PDF, press photos ZIP, logo ZIP, stage plot PDF, tech rider PDF) | `public/press/`, using the file names in [`src/data/press-files.json`](src/data/press-files.json) | All five files. Each appears on `/booking/` automatically once its file is there; the section stays hidden while none exist. | Band supplies, Jona uploads |
| Band photos | Drop originals in `incoming/photos/` (not committed); derived copies go in `public/images/` | No photo of the band exists on the site. Also needed: photographer credit and permission to use each photo, including as press downloads. | Band supplies, Jona adds |
| Logo as a vector file (SVG, AI or EPS) | `public/press/` (logo ZIP) | Only a 512 px PNG exists | Band |
| Link-preview (share) image | `public/images/` | A 1200×630 image. Being made in Phase 2 from an approved photo, or from the Homeland cover if no photo is approved. | Jona |
| Final Homeland cover | `public/images/` | The current poster still says "Coming 2/20/26". Being replaced in Phase 3 with the official artwork from Apple Music. | Jona |
| `/booking/` hero video | `BOOKING_VIDEO_ID` in `src/BookingPage.jsx` | Set in Phase 3 to a Whisky a Go Go live clip. The Bands of Enchantment performance can replace it once it's public and the band OKs it. | Band (link), Jona |

## Bio facts not yet confirmed

| Fact | Status | Who |
| --- | --- | --- |
| Year the band formed | A calendar listing says 2021; unconfirmed, so it is not used | Band |
| Member names, roles, and how they're related | Not public on the site; only used if the family wants it | Band |
