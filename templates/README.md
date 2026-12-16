# Templates

Each template follows one of the agency's social templates. You fill in a small JSON spec; the render command makes the PNG and checks it.

A4 documents have their own templates and command: see `templates/documents/README.md`.

```
npm run render -- out/my-post.json
npm run render -- out/my-folder/ --out out/renders
npm run render:examples
```

Start by copying the nearest spec from `templates/examples/` into `out/` (ignored by git). Rendered examples are in `templates/examples/output/`.

## Which template for which message

| Message | Template | Notes |
|---|---|---|
| A city's event is announced, or entries are open | `location-teaser` | No photo needed. Needs a city code the agency has confirmed: today DUB (Dublin) and NYC (New York) only (BRAND-RULES N7). REGISTER TODAY only if the event is on sale (`onSale` in `copy/public-facts.json`); otherwise set `line1` to REGISTER YOUR INTEREST (BRAND-RULES W5). |
| Tickets are on sale, with a photo | `tickets-on-sale` | Only for events on sale, with a confirmed city code. Needs a cleared photo, shown in full colour in a frame between the lockup and the city code (never under the code). Without one, use `location-teaser`. |
| The date, big | `event-announcement` | Off black, giant charcoal date. |
| Countdown ("ONE WEEK TO GO") | `countdown` | Orange, short pink headline. |
| How it works, format, carousel slides | `photo-cover` then `text` | Counter on every slide; the swipe arrow only on carousel grid slides with a counter, never on the last (BRAND-RULES F5). |
| Banners, slides, YouTube | `banner` | Landscape. |

Render the story size as well (`"sizes": ["grid", "story"]`) when the post will also go to Stories.

## Templates

| Template | Sizes | Field | Required | Optional |
|---|---|---|---|---|
| `location-teaser` | grid, story | pink | `city` | `dateLabel` (only a public date), `line1` (default REGISTER TODAY: on-sale events only; REGISTER YOUR INTEREST for the rest), `line2` (default BATTLEWITHUS.COM) |
| `event-announcement` | grid, story | off-black | `city`, `dateLines` (4 short lines) | `url` |
| `countdown` | grid, story | orange | `headline` (lines) | `city`, `url`, `headlineSize` |
| `tickets-on-sale` | grid, story | pink | `city` | `dateLabel`, `line2` (default TICKETS AVAILABLE NOW), `photo`, `photoBrief` |
| `text` | grid, story | pink, off-black, orange, white | `headline` | `label`, `body` (paragraphs), `counter`, `last`, `arrow` (false to hide it), `headlineFace` ("12" for the narrow face), `headlineSize` |
| `photo-cover` | grid, story | photo | `headline` | `photo`, `photoBrief`, `counter`, `last`, `arrow` (false to hide it) |
| `banner` | landscape | pink, off-black, orange, white | `headline` | `city`, `label`, `body`, `url`, `headlineSize` |

Common keys:

- `template`: one of the names above.
- `size` or `sizes`: `grid` (1080 x 1350), `story` (1080 x 1920), `landscape` (1920 x 1080). Leave it out to render every size the template has.
- `field`: the background colour. Only the fields listed are allowed.
- `city`: must have a folder in `assets/logos/location/`. Templates that show a city code (`location-teaser`, `tickets-on-sale`) also need a code the agency has confirmed: DUB or NYC (BRAND-RULES N7).
- `photo`: a path to a cleared photo in the `photos/` folder (ignored by git), relative to the spec. Without it you get a grey PHOTO SLOT box, and the check holds the file.
- `headline`, `dateLines`, `body`: a list of lines, or one string with line breaks.
- `audience`: `"US"` for work made for a US audience (US dates and spelling, BRAND-RULES X1) when no US event is named; leave it out otherwise.
- `counter`, `last`, `arrow`: carousel slides show a counter ("02 / 04"); the swipe arrow appears only on grid slides that have a counter and are not the last. Single posts, stories and banners never show an arrow.
- `caption`: the post caption. The render command checks it and writes it into the image's `.txt` file with the words on the image.

Dates: take them from `copy/public-facts.json`. Labels use the agency's style `20.03.27`; big dates use `SAT / 20TH / MAR / 2027`. US assets use US style: `APRIL 11, 2027` (never an all-number date) and `SUN / APR / 11TH / 2027`. An event with no public date gets no date: do not write TBC.

## What the render command does

1. Stops if a brand font is missing (it never substitutes).
2. Stops if a spec names a city without an agency lockup or confirmed code, an arrow without a counter, an unknown template, a field the template does not allow, or more than one short line of body text on orange.
3. Places the agency lockup file from `assets/logos/` (never a drawn one).
4. Renders the PNG with Chromium at exact size.
5. Writes the words on the design to a `.txt` file next to the PNG, so the check can read them later.
6. Runs the brand check on the spec, the page and the PNG, and prints PASS or FAIL with reasons.

A file that fails, or has a HOLD, is not ready to use. An empty photo slot is a HOLD. (`npm run render:examples` passes `--draft`, which lets the examples show the slot.)

## Photos

Photos are shown in full colour, exactly as shot (BRAND-RULES P1), with at most a fine 5% grain that does not change the colours. No template changes a photo's colour, and you must not either: no black and white, duotone, tint, filter, blend mode or contrast change. When words need a calm area, the layout keeps them off the photo. Never commit photos: keep them in `photos/` (ignored by git) and point the spec at them.

Pages are rendered with JavaScript off and no network: only local files load. Spec values are checked before anything is rendered.
