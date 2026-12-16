# Changelog

Every change to the rules, assets, templates or check goes here, newest first. The brand owner approves rule changes (see GOVERNANCE.md).

## 2.0.0

Scope
- The kit now covers digital A4 documents as well as social and digital: guides, one-pagers, and partner and sponsor packs. Rulebooks wait for approved rule wording. Each document goes to the brand owner before it is sent. US Letter, slide decks, email, co-branded documents and print production are not supported yet: ask the brand owner.
- New section 9, Documents (D1 to D12), all working rules built from the existing rules: A4 only, margins, type hierarchy, one field colour per page, tables, page patterns for one-pagers and guides, accessibility, making the PDF, facts, no arrows, what is not supported, owner review.
- A4 templates in `templates/documents/` (one-pager and guide) with PNG previews, and `npm run pdf`, which makes and checks a PDF from a template page wherever it is. PDFs are never committed (they carry pieces of the licensed fonts).
- Every rule shows its source in its first line: Agency, Owner or Working rule. The brand owner's contact is given once at the top of the rules, the README and the assistant instructions.

Rules
- Photos are always in full colour, exactly as shot, everywhere (P1). The tickets-on-sale template shows a full-colour photo in a frame, with the city code below it. Photos from 2026 events, or older photos professionally shot to the same standard (P4). An athlete's own post may be used only with their recorded yes and the source recorded (P5).
- Colour pairs follow the agency combinations (C3): on off black, text is white or pink; orange only for small labels, counters and the swipe arrow. Grey and charcoal are never text, rules or fills on white or pink.
- Arrows only as the swipe arrow on carousel slides, never on the last slide (F5).
- Dates and spelling: British everywhere; US style and US spelling in US assets (W1, X1). New `--us` option and `"audience": "US"` spec key.
- City codes: only DUB and NYC, which the agency has confirmed (N7). Cities with and without agency lockups are listed (L2). No construction measurements for the lockup: only the agency files (L1).
- An event with no public date gets no date. The facts file has a re-check date; after it, dates and venues are held (X1).
- New X3: what an entry includes, prizes, timings, advice for the day, benefits and suitability are held unless the exact line is approved. Scoring, fundraising deadlines and audience numbers are held (W16).
- The Instagram handle and the roundel line have rules (N6, L6).

Check
- PDFs are checked: brand fonts only and embedded, live text (a PDF of pictures fails), A4 only, the title names the event, the words, and every page drawn and checked for colour (needs Poppler).
- Photos: any filter, blend mode or see-through photo is an error.
- Rules and borders are checked against their field; orange on off black is checked by size and face; pure black text and rules in documents are errors.
- US assets: slash, dash and all-number dates and wrong-order big dates are errors.
- Fixes: loose-box detection, yellow-green inside photos, section numbers read as counts, lockup size measured against the page in documents.
- Two more common mistakes: orange headings on a white page, and an arrow on a single post.

Repository
- LICENSE (MIT, code only) and NOTICE (the BATTLE GLOBAL name, lockups, colours and agency artwork are brand assets, all rights reserved; fonts not included).
- CI: read-only permissions, actions pinned to full commit hashes, Poppler installed for the document tests.

## 1.1.0

- One division from 2027 (N5): Signature and Compete retired, no modified movements; the label is CHALLENGE / 3 ZONES / 9 STATIONS.
- Facts checked against battlewithus.com: Austin, Singapore, Madrid and Miami added; weekdays in every date; two more published heritage lines; the published fundraising line "Your team can fundraise for a charity of your choice."
- Lockup (L1): measured box sizes of the agency files and more wrong examples (gaps on the step, a city box off centre or smaller).
- Photos: old name and neon signage in photos (P5); the website's polaroid prints are not a social style (P9).
- Events listed in date order (F7). One name per action: REGISTER YOUR INTEREST for events not on sale (W5). No suggested fundraising amounts (W9). Regional raised totals and year counts held (X2). Equipment counts, weights and loads held (X1).
- Fix: the location teaser no longer fails the image check for cities other than Dublin.

## 1.0.0

- Rules: name, lockup, colour, type, photography, layout, wording, facts and process (`BRAND-RULES.md`).
- Agency master lockups: the master and the location lockups the agency has drawn, RGB, SVG and PNG, with fingerprints in `assets/logos/MANIFEST.json`.
- Colour tokens as CSS and JSON, with the agency's colour combinations. Neon yellow-green retired.
- Templates: location teaser, event announcement, countdown, tickets on sale, text slide, photo cover, landscape banner.
- Brand check for images, HTML, CSS, SVG, JSON and text, with tests. Images need a `.txt` file of their words; the render command writes it. Empty photo slots are a HOLD. Pages are rendered with JavaScript off and no network, and may load only files from this repository, the font files and the photos/ folder.
- Facts: allowed date forms; a date and a venue must belong to the event named; weekdays, team size, station and zone counts checked; sales calls only for events on sale.
- Working rules until the agency gives figures: lockup minimum size and clear space, margins and story bars.
- A CI workflow runs the asset check and the tests.
