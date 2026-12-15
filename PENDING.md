# PENDING: answers needed from the band

Each item below is built into the site but stays hidden until John answers. To turn one on, edit **one value** in
[`src/data/pending.json`](src/data/pending.json), replacing `null` with the answer in the format shown, then redeploy.
Nothing else needs to change. Setting a value back to `null` hides it again.

| ID | Question for John | Key in `src/data/pending.json` | Format | What turns on |
| --- | --- | --- | --- | --- |
| P2-a | What fee or budget ranges should bookers choose from? | `budgetRanges` | List of strings, e.g. `["Range one", "Range two"]` | The booking form's budget field becomes a dropdown with these ranges plus "Prefer to discuss". Until then it is an optional free-text field, "Budget or fee range (optional)". The submitted field name stays `budget` either way. |
| P2-b | How many musicians perform, and are smaller configurations available? | `lineupSize` | One string, e.g. `"Full band; smaller setup available"` | A "Lineup" row in the `/booking/` quick facts, and the band description in the page's structured data. Until then the row is hidden. |
| P2-c | How far will the band travel? | `travelRadius` | One string | Replaces the quick-facts "Travel" text on `/booking/`. Until then it shows the existing copy, "Southwest and regional routing". |
| P5-a | Is there a signup perk (free tickets, an unreleased live track, early announcements…)? | `signupPerk` | One short sentence | A perk line on `/live/`, next to every signup form, and on the newsletter thank-you page. Until then there is no perk line; the signup itself works. |
| P5-b | Besides show announcements and new music, what will the band share by email (family stories, behind-the-scenes, cultural content), and what should stay off email? | `emailTopics` | List of strings, e.g. `["behind-the-scenes stories"]` | Adds those topics to the consent line under each signup. Until then the line promises only "show announcements and new music". |

Missing facts and files that are not toggles (past shows to confirm, press files, photos) are listed in [`NEEDS.md`](NEEDS.md).
