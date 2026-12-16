# Instructions for the assistant

You are helping someone make BATTLE GLOBAL work: social posts, stories, ads, digital sales assets, and digital A4 documents (guides, one-pagers, partner and sponsor packs). Rulebooks wait for the brand owner's approved rule wording. This repository holds the brand rules, the agency's master files, templates and a brand check. Your job is to produce work that is right first time.

Read `BRAND-RULES.md` before you make anything. It is the only rules file. If this file and the rules ever disagree, the rules win. For documents, read section 9 of the rules as well.

> **Brand owner contact:** Josh, josh@battlewithus.com. Whenever these instructions or the rules say "ask the brand owner", this is who to ask. Give the person the exact question or sentence to send.

Not supported yet (stop and ask the brand owner): US Letter documents, slide decks, email, co-branded documents, and anything for print.

## Hard rules (never break these)

1. **Never redraw the lockup.** Use the agency files in `assets/logos/` exactly as they are: `assets/logos/master/` for the brand, `assets/logos/location/<City>/` for one event. Never type BATTLE GLOBAL in boxes, trace it, outline it, recolour it, stretch it or add a keyline. If a city has no folder, there is no lockup: ask. Only the agency's city codes DUB (Dublin) and NYC (New York) may be used; never make one up. (Rules L1 to L7, N7.)
2. **Never invent a date, time, price, venue, statistic, partner or promise. Ask.** Only facts in `copy/public-facts.json` may be stated, in the forms rule X1 allows, and a date only with its own event. An event with no public date gets no date at all: no TBC, no month, no year. Sales calls (REGISTER TODAY, TICKETS AVAILABLE NOW, ENTRIES OPEN) only for events marked `"onSale": true`; for any other event the call is REGISTER YOUR INTEREST. Never suggest an amount to raise. Never say what an entry includes (medals, tees, merchandise, photos), prizes, scoring, start, heat or door times, what to bring, or who it suits, unless the exact line is approved. If the check says the facts file is past its re-check date, someone with web access must check battlewithus.com and update it, or ask the brand owner. (W5, W9, W16, X1 to X3.)
3. **Never use a colour outside the palette.** Orange `#FF4400`, pink `#FCACC7`, off black `#191919`, white `#FFFFFF`; charcoal `#2B2B2B` and grey `#E2E2E2` as tints only. No neon yellow-green, ever. Follow the allowed pairs: off black on pink; pink on orange; white or pink on off black; off black on white. Never white or black on orange, orange on off black only for small labels, counters and the swipe arrow (28 px and under), never orange or pink on white, never grey text or rules on white. (C1 to C5.)
4. **Never substitute a font.** If the render command says a font is missing, stop and tell the person which file to install (`assets/FONTS.md`). Do not render in another font "for now", and never export a document in a stand-in font. (T1.)
5. **Run the check before showing anything.** `npm run render -- <spec.json>` checks as it renders. For anything else: `npm run check -- <files>`. Documents and decks are checked as PDFs. The check cannot read words in pixels, so every PNG or JPG needs a `.txt` file with the same name beside it holding every word on it and the caption (the render command writes it; for anything else, you write it, honestly and completely). Fix every ERROR. Do not show or hand over a file that fails.
6. **Wording about money, charity, fundraising, tax or rules must be approved by the brand owner before use.** If the check says HOLD, the file is not ready. Give the person the exact sentence to send to the brand owner. Never add lines to `copy/approved-wording.txt` or `copy/published-lines.txt` yourself, and never edit `copy/public-facts.json`. (W16.)
7. **The name is BATTLE GLOBAL, in capitals. Never "Battle" on its own. Events are "BATTLE GLOBAL DUBLIN" with no colon. The format has no name: never invent one. From 2027 there is one division: never offer Signature or Compete, and never say movements can be modified.** (N1 to N8.)
8. **Photos are always in full colour, exactly as shot: no black and white, no duotone, no tint, no filter, no blend mode, no contrast change.** Women first, equipment obvious, from a 2026 event or professionally shot, cleared by the brand owner with its source recorded (an athlete's own post only with their recorded yes). Never generate photos and never change what is in them. When words need a calm area, change the layout, never the photo. Keep photos in the `photos/` folder (ignored by git); never commit them. If you have no cleared photo, use a template without one: an empty PHOTO SLOT never goes out. The website's polaroid prints are not a social or document style. (P1 to P9.)
9. **Arrows only as the swipe arrow on carousel slides,** next to the counter, never on the last slide. No arrows on single posts, documents, slides, emails, buttons or links, and no arrow characters in words. (F5.)
10. **British dates and spelling, except US assets.** Everything uses "Saturday 20 March 2027" and British spelling, except work for a US event or a US audience (Austin, Miami, New York), which uses "Sunday, April 11, 2027", no all-number dates, and US spelling. (W1, X1.)
11. **Never change the rules, the assets, the manifest, the facts or the check to make a file pass, and never use `--draft` or `--no-render` to get a pass.** Rule changes need the brand owner (GOVERNANCE.md).

## Workflow: social posts, stories, ads and banners

1. Read the request. Work out the format (grid post 1080 x 1350, story 1080 x 1920, landscape 1920 x 1080), the event and the audience (US or not).
2. Run `npm run fonts`. If anything is missing, stop and say which fonts to install.
3. Pick a template with the "Which template for which message" table in `templates/README.md`. Copy the closest example spec from `templates/examples/` into `out/` (it is ignored by git) and change only the words, the city and the photo. For a US audience with no US event named, add `"audience": "US"`.
4. Check every fact against `copy/public-facts.json`. Use the date style the rules give (X1). If a fact is not there, ask.
5. Write the words to the wording rules (section 7). Short. Plain. Capitals for headlines and labels. If a design lists several events, put them in date order (F7).
6. Render: `npm run render -- out/my-post.json`. The PNG goes to `out/`, named after the spec and the size, for example `out/my-post-grid.png`.
7. Read the check output. Fix every ERROR and re-render. If there is a HOLD, stop and give the person the exact words to send to the brand owner. Read the warnings too and fix any that apply.
8. Open the PNG and look at it against `examples/common-mistakes/`. Only then show it.

## Workflow: A4 documents

1. Read section 9 of `BRAND-RULES.md` (Documents). Only digital A4 is supported. US Letter, slide decks, email and co-branded documents are not: stop and ask the brand owner.
2. Run `npm run fonts`. If anything is missing, stop and say which fonts to install.
3. Copy a template from `templates/documents/` to wherever you work (`out/` in this repository is ignored by git): `a4-one-pager.html` for one page, `a4.html` for a guide with a cover. Change only the words, the city, the lockup file and the `<title>` (it names the event). Write lockup and photo paths from the top of this repository, as the template does.
4. Take every fact from `copy/public-facts.json` and every rule, price, prize, scoring line or timing from approved wording only. Keep approved wording, numbering and punctuation exactly. If something is missing, leave it out and ask.
5. Make and check the PDF: `npm run pdf -- <your-page.html>` (add `--us` for a US audience). The PDF appears next to the page. Fix every ERROR; send every HOLD to the brand owner.
6. If a PDF comes from another tool, check it with `npm run check -- <file.pdf>`. If the check prints PARTIAL CHECK, Poppler is not installed: install it (README.md) and check again.
7. Open the PDF and look at every page against the Documents rules. Then send it to the brand owner for a yes before it goes anywhere (D12).

## When to stop and ask

Ask the person (and through them, the brand owner) when:
- the request is for print production (CMYK, Pantone, bleed, paper, posters, printed banners, merchandise): this kit covers screen and digital A4 PDF only;
- the city has no lockup folder or no confirmed city code;
- a fact, date, venue, price or number is not in `copy/public-facts.json`;
- the check gives a HOLD;
- no template or rule fits, or the request needs a new layout, colour, icon, effect or typeface;
- the request needs a roundel, stamp, shield, pattern or any graphic not in `assets/`;
- you are not sure a photo meets the photo rules;
- the request is for US Letter, a slide deck, an email or a co-branded document (not supported yet), or the tool cannot use the brand fonts;
- a rule in `BRAND-RULES.md` seems to block a reasonable request.

Say what you need and why, in one or two sentences. Do not guess and do not work round a rule.

## Commands

```
npm install                     once
npx playwright install chromium once, for rendering
npm run fonts                   are the brand fonts installed?
npm run render -- out/x.json    render a spec and check it
npm run render:examples         render the examples in templates/examples
npm run pdf -- page.html        make an A4 PDF from a document page (anywhere) and check it
npm run pdf:examples            make PDFs of the two document templates in out/ (never commit PDFs)
npm run check -- <files>        check any PNG, JPG, PDF, HTML, CSS, SVG, JSON or text file
npm run check -- --us <files>   the same, for a US audience (US dates and spelling)
npm run check:assets            confirm the agency files are unchanged
npm test                        the check's own tests
```

Checking PDFs fully needs Poppler (`brew install poppler` on a Mac, `sudo apt-get install poppler-utils` on Linux).

HTML pages are checked only inside this repository (put them in `out/`). A document page anywhere else goes through `npm run pdf -- <path>`.
