# BATTLE GLOBAL brand kit

The rules, master files, templates and an automatic check for BATTLE GLOBAL work: social posts, stories, digital ads, digital sales assets, and digital A4 documents (guides, one-pagers, partner and sponsor packs).

It is for anyone making BATTLE GLOBAL content, working alone or with an AI assistant. Everything you need to get the lockup, colours, type and wording right is here.

> **Brand owner contact:** Josh, josh@battlewithus.com. Wherever this kit says "ask the brand owner", this is who to ask.

**Not supported yet:** US Letter documents, slide decks, email, co-branded documents and print production (CMYK, bleed, paper). Ask the brand owner before making any of these.

## What is here

| Path | What it is |
|---|---|
| `BRAND-RULES.md` | The rules. One file, numbered, each with its source, a right and a wrong example, and how it is checked. Section 9 covers documents. |
| `CLAUDE.md`, `AGENTS.md` | The same instructions for AI assistants (each tool looks for its own file name). |
| `assets/logos/` | The agency's master lockup files, unchanged: the master and the location lockups the agency has drawn. |
| `assets/colours/` | Colour tokens as CSS and JSON. |
| `assets/FONTS.md` | The four typefaces: names, weights, roles and where to get them. No font files are stored here. |
| `copy/` | Public facts you may state, published lines, and lines the brand owner has approved. |
| `templates/` | Social templates, example specs and their rendered examples. `templates/documents/` holds the A4 document templates and PNG previews of them; `npm run pdf` makes the PDF on your machine. |
| `tools/` | The brand check. |
| `examples/common-mistakes/` | Wrong and right, side by side. |
| `test/` | Tests for the check, with right and wrong samples. |
| `LICENSE`, `NOTICE` | The code is MIT licensed; the brand and its artwork are not (see below). |

## Two minutes with an AI assistant

1. Open this folder in your AI assistant. It reads `CLAUDE.md` or `AGENTS.md` by itself.
2. Ask for what you need in plain words, for example: "Make an Instagram grid post announcing BATTLE GLOBAL DUBLIN entries are open." or "Check this sponsor pack PDF against the brand."
3. The assistant picks a template, fills in only public facts, renders the post and runs the check. For a document, it follows the Documents rules and checks the exported PDF.
4. If it says a font is missing, install the fonts (see `assets/FONTS.md`) and ask again.
5. If it says HOLD, the wording needs the brand owner's approval. Send the exact sentence to the brand owner before using it.
6. Look at the result yourself before you post or send it.

## Set up once

You need Node.js 20 or later.

```
npm install
npx playwright install chromium
npm run fonts
```

`npm run fonts` lists the seven font files and says which are missing. Put licensed copies in `fonts/` (ignored by git) or install them on your computer.

To check PDFs fully you also need Poppler, which draws the pages and reads their fonts and words:

```
brew install poppler                   Mac
sudo apt-get install poppler-utils     Linux
```

Without Poppler the check still reads a PDF's fonts, page sizes and title, but cannot draw the pages or read the words: it holds the PDF and says PARTIAL CHECK. Install Poppler and check again before you send the file.

## Make something

A social post:

```
cp templates/examples/dublin-countdown.json out/my-post.json
# edit the words in out/my-post.json
npm run render -- out/my-post.json
```

The PNGs appear in `out/`. Each one is checked as it is made.

An A4 document:

```
cp templates/documents/a4-one-pager.html ~/Documents/dublin-what-to-expect.html
# edit the words, the <title> and the lockup file
npm run pdf -- ~/Documents/dublin-what-to-expect.html
```

The PDF appears next to the page, checked. See `templates/documents/README.md`. Send every document to the brand owner before it goes out.

## Run the check

```
npm run check -- out/                 everything in a folder
npm run check -- my-poster.png        one file
npm run check -- sponsor-pack.pdf     an A4 document exported as PDF from any tool
npm run check -- caption.txt          words only
npm run check -- --us austin-ad.png   a US asset that names no US event (US dates and spelling)
```

It reads PNG, JPG, PDF, HTML, CSS, SVG, JSON, Markdown and text files. Any other file type stops the check: export documents as PDF, and social designs as PNG or JPG.

HTML pages are checked only inside this repository (for example in `out/`, which git ignores), so a page can load nothing but brand files. For an HTML page that lives somewhere else, use `npm run pdf -- <path/to/page.html>` for a document, or copy a social page into `out/` with its images.

The check cannot read words in pixels. Every PNG or JPG needs a `.txt` file with the same name next to it, holding every word on the image and the caption. The render command writes it for you; for anything else, write it yourself. An image without one is held. A PDF's words are read from the PDF itself.

- **PASS**: no problems found. Still look at it.
- **ERROR**: breaks a rule. Fix it.
- **HOLD**: needs the brand owner's approval of the exact words, or a fact that is not public yet. Do not publish it.
- **warning**: worth a second look. A person decides.

It exits with 0 when everything passes, 1 when anything fails or is held, and 2 when it could not run fully (missing fonts, a missing browser, Poppler missing for a PDF, an unreadable file type, or `--no-render` on HTML). When you check a whole folder, it skips the rules, notes and test files that quote mistakes on purpose, and says so.

### What the check enforces

- **Lockup**: the agency files are unchanged (SHA-256 against `assets/logos/MANIFEST.json`); no look-alike or typed lockups; no styling on the lockup image; no outlined or loose boxes, and no Light lockup on a plain field, in images; minimum size and clear space in rendered designs; the Light lockup only on a dark city code; only the city codes the agency has confirmed.
- **Colour**: only palette colours in CSS, SVG, HTML, flat areas of images and PDF pages; no neon; only the allowed text, rule and field pairs (no orange headings or grey rules on white; orange on off black only for small labels and counters); at most one short line of body text on orange; no gradients, shadows, glows or outlines.
- **Type**: only the four brand typefaces, loaded from real files in pages and embedded in PDFs; no fake bold or italic.
- **Photos**: full colour only: any filter, blend mode or see-through photo is an error; a photo outside `photos/` is refused; an empty photo slot is a HOLD.
- **Arrows**: the swipe arrow only on carousel slides with a counter, never on the last slide; no arrow characters in words.
- **Wording**: the name in capitals and the event-name format, the old name only in its heritage lines, retired names, one division from 2027, banned words, dashes, stock phrases, durations, "singles", tax lines, "nothing to pay", offer end dates, promo code format, "waves" for marketing blocks, superlatives, British or US spelling (a warning).
- **Facts**: teams of four, nine stations, three zones; no equipment counts, weights or loads; dates and venues must be public and belong to the event named, in British style or, in US assets, US style (no all-number, slash or wrong-order big dates); sales calls only for events on sale; money, charity, partners, rules, scoring, statistics, what an entry includes, prizes, timings, advice for the day and benefits held for approval; every date and venue held once the facts file is past its re-check date.
- **Documents (PDF)**: brand fonts only, all embedded; live text (a PDF of pictures fails); A4 only (other sizes are held); a title in the document properties, which names the event; every page drawn and checked for colour pairs; the words checked against the wording and facts rules.
- **Size**: grid, story and landscape formats; nothing in a story's top and bottom bars (except the location teaser's giant city code).

Lockup size and clear space are measured exactly in rendered HTML; in exported pictures and PDF pages the check catches the clear cases only. HTML is opened with JavaScript off and no network.

Some rules can only be checked by eye (photo choice, layout, tone, document type sizes). `BRAND-RULES.md` marks each one.

## Changing the rules

Only the brand owner approves rule changes. See `GOVERNANCE.md` and record changes in `CHANGELOG.md`.

## Licence

The code (the brand check, the render command, the templates' code and the tests) is under the MIT licence: see `LICENSE`. The BATTLE GLOBAL name, the lockups, the city lockups, the colours as a brand palette and the agency artwork are trade marks and brand assets of BATTLE GLOBAL, all rights reserved, for use only on BATTLE GLOBAL work: see `NOTICE`. The fonts are not included and are licensed separately.
