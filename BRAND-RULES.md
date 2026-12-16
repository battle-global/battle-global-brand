# BATTLE GLOBAL brand rules

This is the one rules file. Every other file in this repository points here. If something here conflicts with an older guide, this file wins. If something is not covered here, stop and ask the brand owner (rule A3).

> **Brand owner contact:** Josh, josh@battlewithus.com. Wherever these rules say "ask the brand owner", this is who to ask.

**Scope.** Everything BATTLE GLOBAL puts out on screen or as a PDF:
- social posts, stories and Reel covers;
- digital ads and digital sales assets;
- digital A4 documents: guides, one-pagers, and partner and sponsor packs (section 9). Each one goes to the brand owner before it is sent (D12). Rulebooks wait for the brand owner's approved rule wording (D9).

**Not supported yet: stop and ask the brand owner.** US Letter documents, slide decks, email, co-branded documents (with a partner's or sponsor's logo), and print production (CMYK colour, Pantone matching, bleed, paper, finishing, posters, printed banners, merchandise). There are no templates or checked rules for these yet. The website has its own build rules.

**Where rules come from.** Every rule carries its source in its first line:
- *[Agency]*: the agency's current brand guidelines and social templates (these replace the older brand toolkit).
- *[Owner]*: a decision by the brand owner. Where it differs from the agency guidelines, the owner's decision wins.
- *[Working rule]*: ours, made where neither gives a figure. It stands until the brand owner replaces it.

A rule with two sources names the part each covers, for example *[Agency; margins: Working rule]*.

Each rule has a number, the rule, a right and a wrong example, and how it is checked:

- **check: error** the brand check fails the file. Fix it.
- **check: hold** the brand check stops the file until the brand owner approves the exact words (or the fact is public). Do not publish it.
- **check: warning** the brand check flags it. A person decides.
- **check: eye** not automated. Look for it before you show anyone.

Run the check with `npm run check` (see README.md). It reads PNG, JPG, PDF, HTML, CSS, SVG, JSON, Markdown and text files.

**The check cannot catch every invented claim.** Use only the facts in `copy/public-facts.json` and the lines in `copy/published-lines.txt` and `copy/approved-wording.txt`, and ask the brand owner for anything else.

---

## 1. Name

**N1. The brand is BATTLE GLOBAL, in capitals, in all copy.** *[Owner]* Body text included. Title Case ("Battle Global") only in web page titles and metadata, which are not made here.
- Right: "Train with your team for BATTLE GLOBAL DUBLIN."
- Wrong: "Train with your team for Battle Global Dublin.", "battle global".
- Check: error.

**N2. Never "Battle" on its own.** *[Owner]* Not as a short name, not in names of things, not as a slogan word. "Battle Events" is a retired name.
- Right: "your team's score", "See you at BATTLE GLOBAL."
- Wrong: "BATTLE SCORE", "See you at Battle.", "Battle Events", "Join the battle."
- Check: error.

**N3. Event names are BATTLE GLOBAL and the city, with no colon or dash.** *[Owner]*
- Right: "BATTLE GLOBAL DUBLIN"
- Wrong: "BATTLE GLOBAL: DUBLIN", "BATTLE GLOBAL - DUBLIN", "BATTLE GLOBAL | DUBLIN"
- Check: error.

**N4. The old name "Battle Cancer" appears only as heritage.** *[Owner]* The brand was born as Battle Cancer. Use only the heritage lines in `copy/public-facts.json` (today: "Battle Cancer is now BATTLE GLOBAL.", "Born as Battle Cancer.", "BATTLE GLOBAL was born as Battle Cancer.", "Battle Cancer events now run as BATTLE GLOBAL.", "Battle Cancer Dublin now runs as BATTLE GLOBAL DUBLIN."), or a past event (2026 or earlier) by its old name with its year, such as "Battle Cancer Glasgow 2026". Any other heritage line needs the brand owner.
- Right: "Born as Battle Cancer."
- Wrong: "Sign up for Battle Cancer Dublin 2027.", "Battle Cancer Paris now runs as BATTLE GLOBAL PARIS." (not a published line)
- Check: error.

**N5. From 2027 there is one division.** *[Owner]* Every team of four takes on the same format. Do not offer a choice of division or level. Where a design needs a label for it, use the website's: CHALLENGE, with 3 ZONES / 9 STATIONS. Signature and Compete are retired names, and so is every line about modifying movements. "Hybrid 3|20" ran in 2026 only. A past event (2026 or earlier) keeps the divisions it had, on its own page only.
- Right: "CHALLENGE / 3 ZONES / 9 STATIONS"; "First-timers are welcome."
- Wrong: "Choose Signature or Compete.", "Choose Challenge or Compete.", "Two divisions", "Compete division", "Go at your own pace and modify movements where needed.", "Enter Hybrid 3|20."
- Check: error; "division" on its own is a warning.

**N6. The web address is battlewithus.com; the Instagram handle is @battleglobal.** *[Owner; the handle's use: Working rule]* Lower case in sentences, captions and the serif address line. Capitals are fine inside a Violet Sans label. The handle may go in captions, on social designs and in documents, as text; never in a box or as a logo. No other handles.
- Right: "battlewithus.com", "BATTLEWITHUS.COM" (label), "Follow @battleglobal."
- Wrong: "battlecancer.com", "battle.fit", "@battlecancer".
- Check: error for the old addresses and handles.

**N7. City codes: only the codes the agency has confirmed.** *[Agency]* Confirmed: **DUB** Dublin and **NYC** New York (agency templates). The agency lockup files spell every city name in full and hold no codes, so a code cannot be taken from them. LDN (London), BLN (Berlin) and BCN (Barcelona) appear in earlier material but the agency has not confirmed them: do not use them, ask the brand owner. Every other city has no code. Never make one up.
- Right: "DUB" for Dublin; "NYC" for New York.
- Wrong: "DBL"; "PAR" for Paris; "LDN" for London before the agency confirms it.
- Check: error (the render command stops for a city without a confirmed code); hold for LDN, BLN and BCN in words.

**N8. The event format has no name yet.** *[Owner]* Call it "the format", or "a BATTLE GLOBAL event". Never invent a name for it, for the division, the zones, the score or anything else.
- Right: "The format: nine stations in three zones."
- Wrong: "THE GLOBAL NINE", "BATTLE GLOBAL SCORE".
- Check: eye (bare "Battle" names are an error under N2).

## 2. Lockup

The lockup is the boxed BATTLE GLOBAL mark: white capitals in tight black boxes, stepped. Location lockups add the city in a third box.

**L1. Use only the agency files in `assets/logos/`. Never redraw, retype, outline, recolour, stretch, squash, rotate, crop, filter or rebuild the lockup.** *[Agency]* Place the exact agency export, scaled evenly; its fingerprint must match `assets/logos/MANIFEST.json`. There are no construction measurements to build from: only the files. Boxed type is for the lockup only: never put other words, charities, partners or venues in boxes.
- Right: `<img src="assets/logos/location/Dublin/BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg">` at its own proportions.
- Wrong: typing BATTLE / GLOBAL / DUBLIN in a font and drawing boxes behind it; a white keyline round the boxes; loose boxes with padding; gaps or overlaps on the step; a city box pushed to one side or set smaller; the lockup in a different place on each slide of a set; an SVG traced from a screenshot.
- Check: error. The check hashes every lockup file against `assets/logos/MANIFEST.json`, rejects lockup look-alike SVGs and typed lockups in HTML, rejects styling on the lockup image, and finds outlined or loose boxes in PNG and JPG files.

**L2. Pick the right file.** *[Agency]* For one event, use that city's location lockup. For the brand as a whole, use the master. Stacked is the default for social posts and document covers. Linear is for narrow horizontal bars.
- Cities with an agency location lockup: Amsterdam, Barcelona, Berlin, Birmingham, Dubai, Dublin, London, New York, Paris, Stockholm.
- Events with no agency lockup yet: Austin, Edinburgh, Madrid, Manchester, Miami, Singapore. For these, and any city without a folder in `assets/logos/location/`, there is no lockup: ask the brand owner. Never build one.
- Right: a Dublin post uses `location/Dublin/BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg`.
- Wrong: the master lockup with "DUBLIN" typed underneath; a Dublin lockup on a London post; an Austin lockup made from the master.
- Check: error (the render command stops); eye.

**L3. Dark or Light.** *[Agency]* Dark (white letters in off black boxes) goes on pink, white, orange, off black and photos. Light (off black letters in white boxes) goes only on top of a big off black city code or another large off black shape, as in the agency location teaser.
- Right: Light lockup sitting on the middle "DUB" of the location teaser.
- Wrong: Light lockup on plain pink.
- Check: error (rendered HTML); eye.

**L4. Minimum size.** *[Working rule]* Each box of the lockup is at least 1/45 of the design's width: 24 px on a 1080 px wide post, 43 px on a 1920 px wide banner, 4.7 mm on an A4 page.
- Right: a Stacked lockup with 44 px boxes on a 1080 x 1350 post.
- Wrong: a lockup with 15 px boxes in a corner.
- Check: error (rendered HTML).

**L5. Clear space.** *[Working rule]* Keep at least half a box height of empty space between the lockup and the edge of the design and any other text. The only exception is the big city code the lockup sits on (L3).
- Right: lockup 72 px in from the edge with nothing else nearby.
- Wrong: a headline running into the lockup; the lockup touching the edge.
- Check: error (rendered HTML and images).

**L6. The roundel, stamp and shield are not in this repository yet.** *[Owner; the roundel line: Working rule]* Do not draw them, trace them or take them from screenshots. If a design needs one, ask the brand owner for the agency file. The roundel's words, "OUR CHALLENGE. YOUR CAUSE." (`roundelLine` in `copy/public-facts.json`), belong to the roundel: do not use them as a headline or a line of their own until the roundel is supplied.
- Check: eye; the roundel line in words is held.

**L7. One lockup per design.** *[Agency]* In a carousel, content slides may have none. In a document or deck, the lockup goes on the cover and may go on the closing page; inside pages carry a running header in words instead (D6).
- Check: eye.

## 3. Colour

**C1. Use only these colours.** *[Agency; neon retired: Owner]* Exact values, no near matches.

| Name | Hex | Use |
|---|---|---|
| Orange | `#FF4400` | Field colour; big display type and graphics on pink; small details on off black (small labels, counters, the swipe arrow). |
| Pink | `#FCACC7` | Field colour; text on orange and on off black. |
| Off black | `#191919` | Field colour; text, rules and table lines on pink and white; lockup boxes. |
| White | `#FFFFFF` | Field colour; text on off black and on photos. |
| Charcoal | `#2B2B2B` | Tint only: giant background type on off black; empty photo slots. |
| Grey | `#E2E2E2` | Tint only: empty photo slots. Never text, rules or fills on white or pink. |

Tokens: `assets/colours/tokens.css` and `assets/colours/tokens.json`. Pure black `#000000` is not a brand colour. Print values (Pantone, CMYK) belong to print production, which is not covered: ask the brand owner before ordering print.
- Right: `background: var(--bg-orange)`.
- Wrong: `#FF5A1F`, `#F9A8C4`, `#000000`.
- Check: error (CSS, SVG, HTML, flat areas in images, PDF pages); pure black in images is a warning, and an error for text and rules in documents.

**C2. Neon yellow-green is retired.** *[Owner]* `#EBFF7B` was in the old toolkit. It is not part of the brand. Never use it, not even as an accent.
- Check: error; yellow-green inside a photo is a warning (P5).

**C3. Only these text and graphic colours on each field.** *[Agency; grey and charcoal limits: Working rule]* These are the agency's colour combinations.

| Field | Text and graphics | Contrast |
|---|---|---|
| Pink | Off black. Orange for big display type (60 px and up) and graphics only. | 9.93:1 off black; 1.95:1 orange |
| Orange | Pink: headlines, labels, the address and one short line (C5) | 1.95:1 |
| Off black | White or pink for text. Orange only for the agency's small details: small labels, counters and the swipe arrow, 28 px and under (in Violet Sans). Charcoal only for giant background type. | 17.58:1 white; 9.93:1 pink |
| White | Off black, for text, rules, table lines and borders | 17.58:1 |
| Photo | White | depends on the photo |

Nothing else. In particular: no white or off black type on orange (the lockup keeps its own boxes), no white type on pink, no pink or orange on white (headings, numbers, bars or rules), no grey or charcoal text, rules or fills on white or pink, no large orange type and no orange body text or headlines on off black.
- Right: pink "ONE WEEK TO GO" on orange; an orange "HOW IT WORKS" label and counter on off black; off black headings and table rules on a white page.
- Wrong: white or black headline on orange; orange body text on pink; an orange headline or orange body text on off black; orange headings or grey rules on a white page.
- Check: error (rendered HTML, images and PDF pages).

**C4. No gradients, shadows, glows, outlines or blend effects.** *[Working rule]* Flat colour only. The agency guidelines show none of these.
- Wrong: a drop shadow under a headline; a gradient field; outlined text; a blurred see-through panel.
- Check: error.

**C5. On orange: a headline, labels, the address and at most one short line.** *[Agency pair; length: Working rule]* Pink on orange is 1.95:1. The one short line is up to 60 characters. Two or more lines of body text go on a pink, white or off black field.
- Right: "ONE / WEEK / TO GO" on orange; "Your team picks the charity." under a headline.
- Wrong: two sentences of body text on orange.
- Check: error (the render command and the rendered HTML).

## 4. Type

Four typefaces only. The font files are licensed and are not in this repository: see `assets/FONTS.md`.

**T1. Only Midnight Sans ST, Violet Sans, TT Commons Pro and Instrument Serif. Never a fallback.** *[Agency]* If a font is missing, stop. The render command refuses to run without them, and the check fails any other font in a page or a PDF.
- Right: the render command prints "STOPPED: brand fonts are not installed" and you install them.
- Wrong: rendering in Arial, Inter, Helvetica, Bebas, Anton, Arial Narrow or any "close enough" condensed font.
- Check: error.

**T2. Midnight Sans ST Pro 12 Black: city codes and section headlines.** *[Agency]* Capitals, tracking -1%, line height about 0.82.
- Check: eye.

**T3. Midnight Sans ST Pro 60 Black (the wide face): statement headlines and big dates.** *[Agency]* Capitals, two or three short lines. Never fake the wide face by stretching the narrow one. In documents and decks, only on the cover and the closing statement (D3).
- Right: "TEAMS / OF FOUR".
- Check: eye.

**T4. Violet Sans Regular: labels.** *[Agency]* Capitals, tracking 20 to 40%. Dates, counters, page numbers, running headers, short calls to action.
- Right: "REGISTER TODAY", "20.03.27", "02 / 04".
- Check: eye.

**T5. TT Commons Pro: body.** *[Agency]* Light, Regular or DemiBold, sentence case, line height 140%. DemiBold capitals for short item titles and table headings.
- Check: eye.

**T6. No fake styles.** *[Agency]* No synthetic bold or italic, no stretching, no outlined type.
- Check: error (rendered HTML).

**T7. Instrument Serif Regular: the web address line, the strapline and quotes only.** *[Agency]* Tracking -2%.
- Right: "battlewithus.com" under the lockup.
- Check: eye.

## 5. Photography

**P1. Photos are always in full colour, exactly as shot.** *[Owner]* Everywhere, in everything this kit covers, as on the website. No black and white, no duotone, no tint or colour wash, no colour filter, no blend mode (multiply, screen, overlay), no contrast, brightness or saturation change, and no photo laid see-through over a colour. The one addition allowed is a fine 5% grain (grey noise that does not change the colours), only where a template already adds it. When words need a calm area, change the layout (put the photo in a frame beside the words, or choose a calmer photo), never the photo's colour.
- Right: the tickets template's full-colour photo in a frame, with the city code below it on pink.
- Wrong: a black and white photo; a pink or orange duotone; a photo multiplied over orange; contrast turned up; a sepia or blue tint; a photo faded under a headline.
- Check: error for filters, blend modes and see-through photos (CSS, SVG and rendered HTML); eye for photos edited before they were placed.

**P2. Women first.** *[Owner]* Lead with women athletes. Mix teams, ages and cities across a set.
- Check: eye.

**P3. The equipment is obvious.** *[Owner]* A bike, ski, rower, sandbag, dumbbell or wall ball is clearly in frame. No celebration-only shots and no shots where the machine is hidden.
- Check: eye.

**P4. Photos from 2026 events; older photos only if they are professionally shot to the same standard.** *[Owner]* Amateur-looking or dated photos are rejected.
- Check: eye.

**P5. Only photos the brand owner has cleared, with their source recorded.** *[Working rule; athletes' own posts: Owner]* Photos come from BATTLE GLOBAL's own event galleries and photographers. An athlete's own social post that tags @battleglobal may be used only when the athlete's yes to reuse and the source are recorded in the brand owner's photo register, and the post credits the account; a social photo without a recorded yes is never used. No stock photos and no photos with other brands' logos in focus. Photos are never committed to this repository (the `photos/` folder is ignored). Avoid photos where the old name is readable (a BATTLE CANCER arch, banner or tee in focus) or where old neon yellow-green signage stands out, unless the post is about that past event. If the best photo has one, ask the brand owner.
- Check: eye; yellow-green inside a photo is a warning.

**P6. A photo appears once per set.** *[Working rule]* No repeats across slides of one carousel, one campaign drop or one document.
- Check: eye.

**P7. Empty photo slots never go out.** *[Working rule]* Templates show a grey "PHOTO SLOT" box until a cleared photo is added. The rendered examples in `templates/examples/output/` show the slot on purpose.
- Check: hold.

**P8. Photos are never AI-generated or edited to change who or what is in them.** *[Working rule]*
- Check: eye.

**P9. The polaroid prints are for the website only.** *[Owner]* The website's home and event pages show a pile of polaroid-style prints (tilted white frames with shadows, handwritten year captions). It is a website exception: the handwriting is not a brand typeface (T1) and the shadows break C4. Do not copy it into social posts, stories, ads, sales assets or documents.
- Check: eye; a handwriting font fails T1.

## 6. Layout and sizes

**F1. Three social sizes.** *[Agency; margins and story bars: Working rule]* The agency sets posts at 1080 x 1350 and stories at 1080 x 1920. Document and slide sizes are in D1.

| Format | Size | Safe area |
|---|---|---|
| Grid post (Instagram 4:5) | 1080 x 1350 | 72 px margin |
| Story and Reel cover | 1080 x 1920 | 72 px margin; no words or lockup in the top 250 px or the bottom 280 px |
| Landscape (banners, YouTube) | 1920 x 1080 | 96 px margin |

One exception to the story bars: the giant city code of the location teaser runs off the top and bottom on purpose, as in the agency template. It is decoration; nothing else may sit in the bars. Square 1080 x 1080 (from the older toolkit) is no longer a format.
- Check: warning for other sizes; error for words or the lockup in a story's bars (rendered HTML).

**F2. Start from a template in `templates/`.** *[Agency]* They follow the agency's own social templates: location teaser, event announcement, countdown, tickets on sale, text slide, photo cover and landscape banner. Each post has a cover, and content slides can follow it; slides are interchangeable between posts. Do not invent a new layout without the brand owner. A4 documents have their own templates in `templates/documents/` (section 9).
- Check: eye.

**F3. One field colour per slide or page.** *[Agency]* No split backgrounds, no colour bands, no colour blocks behind headlines.
- Check: eye.

**F4. Keep it simple, and use only supplied devices.** *[Agency]* One headline, one short line or two, the lockup, the address. The only graphic devices are the ones the templates already use (the lockup, the city code, the carousel arrow in F5). The agency also uses a roundel and QR codes; they are not supplied here, so ask. No icons, emoji, stickers, badges or drawn shapes.
- Check: error for drawn shapes and icons in rendered HTML; eye.

**F5. Arrows: the swipe arrow on carousel slides only.** *[Agency; no arrows elsewhere: Owner]* A carousel slide (a 1080 x 1350 grid post in a set) has a counter ("02 / 04") bottom left in Violet Sans and the agency's small swipe arrow bottom right. No arrow on the last slide. No arrows anywhere else: not on single posts, stories, banners, ads, documents, slides, emails, buttons or links. No arrow characters in words (→, ➜, ->, =>, >>).
- Right: "02 / 04" and the swipe arrow on the second slide of a four-slide carousel.
- Wrong: "REGISTER TODAY →"; an arrow on a single post; an arrow on a button or link; an arrow on the last slide.
- Check: error (words, HTML and the render command).

**F6. Vary the grid.** *[Agency]* Mix post types, field colours and photos so that no two neighbouring posts in the grid look alike. A series starts with a cover; content slides follow it.
- Right: location teaser (pink), then a photo cover, then a countdown (orange).
- Wrong: three pink text slides in a row.
- Check: eye.

**F7. Events in date order.** *[Owner]* When a design lists more than one event, list them by event date, soonest first, in every country. Never group by country or put one country's events first.
- Right: Dublin (20 March), Austin (11 April), Manchester (5 June).
- Wrong: "Events in the UK" first, then the rest.
- Check: eye.

## 7. Wording

**W1. Plain English, short sentences, British spelling (US spelling in US assets).** *[Owner]* Write for the most common reader: a woman entering with her team. Talk to her as "you" and "your team". Call people athletes: never participants, users or customers. Active verbs, present tense. Facts and numbers, not feelings: most sentences carry one fact. Fitness and fundraising are one story: the training and the cause belong in the same post. The test: would someone on the team say this sentence out loud to an athlete at registration? If not, cut it or say the plain thing. A US asset (one made for a US event or a US audience, such as Austin, Miami or New York) uses US spelling and US dates (X1); everything else uses British spelling.
- Right: "Your team of four takes on nine stations."; "favourite colour" (British), "favorite color" (US asset).
- Wrong: "Participants will embark on an unforgettable journey."
- Check: warning for common spellings of the other kind; eye.

**W2. Banned words.** *[Owner]* journey, inspire, empower, synergy, participant, race against cancer, elevate, unlock, redefine, passion, at its core, at the heart of, built for everyone, game-changer, game changer, next level, seamless, unleash, embark, delve, testament, tapestry, look no further, only game in town, rich with, here is the rundown, the bottom line, before the list, worth a hard look, learn more, click here, find out more, read more (and other endings of the same words: inspiring, empowered, journeys). Words to question: experience, community, vibe, designed to, designed for, users, customers, truly, ultimate.
- Check: error for banned words; warning for words to question.

**W3. No em dashes. En dashes only between numbers.** *[Owner]*
- Right: "Train hard. Raise more."
- Wrong: "Train hard — raise more."
- Check: error.

**W4. No stock phrases or tells of machine writing.** *[Owner]*
- No "not just X, it's Y" and no "it's not about X, it's about Y". Say Y. *(error)*
- No "whether you're A or B". Pick who you are talking to. *(error)*
- No "more than a ...", "at its core", "built for everyone". *(error)*
- No sentence that sums up or announces: "In short", "Ultimately", "Here's the thing", "Two things." *(error)*
- No question that the next sentence answers. *(warning)*
- No lists of three for rhythm. Three real things are fine (three zones). *(warning)*
- No stacked abstract nouns ("format, community and purpose"). Name the thing. *(eye)*
- No slogan headings with a colon or a dash. A heading names what is under it. *(dash: error; colon: eye)*
- No claims about other events or brands. *(eye)*
- Check: as marked.

**W5. Calls to action are short and direct, and one name per action.** *[Owner]* For an event on sale: "REGISTER TODAY", "TICKETS AVAILABLE NOW" or "BUY TICKETS". For an event not on sale yet, the call is "REGISTER YOUR INTEREST"; "JOIN THE LIST" is only the button of a sign-up form. No arrows next to a call to action (F5).
- Right: "REGISTER TODAY", "TICKETS AVAILABLE NOW"; "REGISTER YOUR INTEREST" for BATTLE GLOBAL PARIS while it is not on sale.
- Wrong: "REGISTER TODAY" for an event that is not on sale (X2); "Sign up for updates", "Notify me".
- Check: eye; sales calls for events not on sale are held (X2).

**W6. Never state the total duration.** *[Owner]* Work and rest timings are fine: "5 minutes work, 4 minutes rest."
- Wrong: "81 minutes", "a 90-minute challenge".
- Check: error.

**W7. "Max effort at every station." Never "max reps".** *[Owner]*
- Check: error.

**W8. "Individuals", never "singles".** *[Owner]*
- Check: error.

**W9. The charity line is "a charity of your choice".** *[Owner]* Teams pick the charity. Do not name charities or partners unless the brand owner gives you the line. Fundraising is optional: never set, suggest or imply an amount to raise; teams raise what they can.
- Right: "Your team can fundraise for a charity of your choice.", "Your team raises money for a charity of your choice."
- Wrong: "Raise money for our charity partner.", "any registered Irish charity", "Aim to raise £500 as a team.", "Every team must raise..."
- Check: hold, unless the sentence is a published or approved line (W16).

**W10. No tax lines.** *[Owner]* No tax relief, Gift Aid or deductibility lines, anywhere.
- Check: error.

**W11. Never say there is nothing to pay.** *[Owner]* No "free entry", "no cost" or "nothing to pay" lines about entering. ("Free to watch" for spectators is a published line.)
- Check: error.

**W12. No end dates or urgency for offers.** *[Owner]* An offer may end early. No "ends Friday", "last chance", "until 31 January". Say nothing about when an offer ends.
- Check: error.

**W13. Promo codes are written "CODE: 25DG".** *[Owner]* The word CODE, a colon, a space, the code in capitals.
- Wrong: "Use code 25dg", "Promo: 25DG".
- Check: error.

**W14. Marketing blocks are "phases"** (Early Bird Phase, Final Phase). *[Owner]* "Wave" means an event-day start group only.
- Wrong: "Early bird wave", "Final wave pricing".
- Check: error.

**W15. No superlative claims.** *[Owner]* The only one is the strapline, exactly: "The world's most impactful hybrid fitness challenge." (no hyphen).
- Wrong: "the world's biggest hybrid race", "hybrid-fitness".
- Check: error.

**W16. Wording about money, charity, fundraising, tax, rules or statistics needs the brand owner's word-for-word approval.** *[Owner]* This includes prices, discounts, refunds, fundraising amounts and deadlines, raised totals, rules, scoring (how stations are scored, points, results, rankings), age limits, numbers of athletes, and audience numbers (followers, views, visitors). Lines already published on battlewithus.com are in `copy/published-lines.txt` and pass. Lines the brand owner has approved go in `copy/approved-wording.txt`; only the brand owner adds to it.
- Right: "Fundraising is optional." (published)
- Wrong: any new line about prices or fundraising targets, sent out without approval; a price with a gym code; team matching ("we'll match you into a team"); which charities qualify; tee or kit deadlines; how long fundraising stays open after the event; "our posts reach 100,000 followers".
- Check: hold.

**W17. No middle dots as separators.** *[Owner]* Use "/" or a line break.
- Check: warning.

## 8. Facts

**X1. State only public facts from `copy/public-facts.json`.** *[Owner]* These are on battlewithus.com today: teams of four; nine stations in three zones (Endurance, Power, Burn); 5 minutes work, 4 minutes rest; one division (CHALLENGE); teams all women, all men or mixed; each event's date, venue and sales status. The zones and station names are the only details of the format: no equipment counts, weights, loads, movement standards or scoring. The live site wins: if it differs from the facts file, ask the brand owner.

The facts file is trusted until its `recheckAfter` day (14 days after `checked`). Until then use it as it is; you do not need to open the site. After that day the check holds every date and venue: someone with web access checks battlewithus.com/events/<city> and updates the file, or ask the brand owner.

Allowed ways to write a fact:
- **Dates, British style (everything that is not a US asset):** as written in `dateText` ("Saturday 20 March 2027"), in capitals ("SATURDAY 20 MARCH 2027"), or in the agency styles "20.03.27" (labels) and "SAT / 20TH / MAR / 2027" (big dates). Day first.
- **Dates, US style (US assets: a design whose events are all US events, or one made for a US audience):** "Sunday, April 11, 2027", "SUNDAY, APRIL 11, 2027", "APRIL 11", big dates "SUN / APR / 11TH / 2027". Month first. Never an all-number date in a US asset, with dots, slashes or dashes ("04.11.27", "4/11/2027" and "2027-04-11" read differently either side of the Atlantic). A design that lists US and other events together is British. Check a US asset that names no US event with `npm run check -- --us <files>`, or set `"audience": "US"` in a template spec.
- **Every date:** the weekday must be right. A shorter form is fine when every part of it is right: "20 MARCH" or "2027" with BATTLE GLOBAL DUBLIN, "AUGUST 2027" with BATTLE GLOBAL STOCKHOLM. A date is stated only when the site shows it: an event with no public date (`"dateText": null`) gets no date at all, not a month, not even the year (X2). A date only goes with its own event, named on the same design. Years before 2027 belong only to the heritage lines and past events ("Battle Cancer Glasgow 2026").
- **Venues:** exactly as written, capitals allowed, only with their own event. The name without the bracket is fine ("RDS Simmonscourt"); a shortened name ("the RDS") is not.
- **Numbers of the format:** as words or figures ("nine stations", "9 STATIONS"; "three stations in each zone").
- **The format lines** in `copy/public-facts.json` ("Teams of four.", "5 minutes work, 4 minutes rest.", "Free to watch." and the rest) may be used word for word.
- Anything else: as written.
- Right: "SATURDAY 20 MARCH 2027" with BATTLE GLOBAL DUBLIN; "SUNDAY, APRIL 11, 2027" with BATTLE GLOBAL AUSTIN.
- Wrong: Dublin's date on a Paris post; a date with no event; "March 20, 2027" for Dublin; "11 April 2027" or "04.11.27" for Austin; "teams of five"; "three stations"; "two dumbbells"; "power loads are your choice".
- Check: error for wrong format numbers, date styles and weekdays; hold for dates and venues that are not public, belong to another event, have no event named, or come from a facts file past its `recheckAfter` day.

**X2. Never invent or guess a date, time, price, venue, statistic, partner or promise. Ask.** *[Owner]*
- An event with no public date or venue: say nothing about the date or venue. Never write TBC or TBA on a design.
- Sales calls ("REGISTER TODAY", "TICKETS AVAILABLE NOW", "ENTRIES OPEN", "BOOK NOW") only with an event named that has `"onSale": true`. For any other event the call is "REGISTER YOUR INTEREST" (W5).
- No raised totals, fundraising targets or suggested amounts, athlete numbers, wave or heat times, prize details, partners or team matching unless the brand owner gives you the exact line. The raised total is regional: "over £15M" for the UK and Europe, "$17M" everywhere else; even so, send the exact sentence to the brand owner.
- No claims about how many years an event has run ("returns for an 8th year") until the brand owner confirms the count.
- Wrong: "Dubai, March 2027" or "DATE TBC" while the site shows no date; "Join 10,000 athletes"; "REGISTER TODAY" on a Paris post while Paris is not on sale; "$17M raised" on a UK post.
- Check: error for TBC; hold for the rest.

**X3. What an entry includes, prizes, timings, advice for the day and benefits: only approved lines.** *[Owner]* Do not say what athletes get, what happens on the day, what to do or bring, or who it suits, unless the exact sentence is in `copy/public-facts.json`, `copy/published-lines.txt` or `copy/approved-wording.txt`. This covers medals, tees and other merchandise, finisher gifts, goodie bags, event photos, parking, showers, lockers, food and drink, prizes, trophies, cash, start, heat and finish times, doors and check-in times, schedules, how long anything takes, when to arrive, what to bring or wear, travel, benefits, VIP or priority access, safety, medical cover, accessibility, children and suitability ("perfect for beginners"). The format's own lines ("5 minutes work, 4 minutes rest.", "First-timers are welcome.") are public.
- Right: "5 minutes work, 4 minutes rest. Max effort at every station."
- Wrong: "Every finisher gets a medal and a tee.", "Cash prizes for the fastest teams.", "Doors open an hour before your heat.", "Each heat takes about an hour.", "Get there early and bring water.", "Perfect for beginners."
- Check: hold.

## 9. Documents

Digital A4 documents: guides, one-pagers, and partner and sponsor packs. Every rule in this section is a *[Working rule]* built from the rules above: it adds no new look. Start from a template in `templates/documents/` and make the PDF with `npm run pdf` (D8).

**D1. A4 only.** *[Working rule]* A4 portrait (210 x 297 mm). US Letter, 16:9 slides, email and co-branded documents are not supported yet: stop and ask the brand owner.
- Check: hold for any page that is not A4.

**D2. Margins and one left edge.** *[Working rule]* 14 mm margins all round. The lockup, headlines, body text and tables all start on the same left edge. Body text runs in one column no wider than about 75 characters (about 150 mm at 11 pt); a second column is only for a table, a photo or a short side note. One headline per page or section, with space round it.
- Check: eye.

**D3. Type hierarchy.** *[Working rule]* The same faces and jobs as section 4, at these sizes:

| Job | Face | Size on A4 |
|---|---|---|
| Cover title and closing statement only | Midnight Sans ST Pro 60 Black, capitals, two or three short lines (T3) | 48 to 72 pt |
| Section headlines, and the title of a one-pager | Midnight Sans ST Pro 12 Black, capitals (T2) | 24 to 36 pt |
| Labels, running headers, page numbers | Violet Sans Regular, capitals, tracking 20 to 40% (T4) | 8 to 10 pt |
| Body, lists, tables, captions | TT Commons Pro Light or Regular, sentence case, line height 140% (T5) | 10 to 12 pt |
| Sub-headings and table headings | TT Commons Pro DemiBold, capitals (T5) | 10 to 12 pt |
| Web address and quotes | Instrument Serif Regular (T7) | 14 pt and up |

No other faces, weights or styles. Nothing in body text is set below 10 pt.
- Check: error for any other font (T1); eye for sizes.

**D4. Colour on pages.** *[Working rule]* One field colour per page (F3). Inside pages and one-pagers are white, with off black for every word, rule and table line (C3). A cover may be pink and a closing page off black, each with its own pairs (C3). No colour bands or boxes; no orange or pink headings, numbers or bars on white; no grey or charcoal text, rules or fills on white or pink; no pure black.
- Right: off black section headline and body on a white page; a pink cover with an off black title.
- Wrong: orange headings and orange number bars on a white page; grey table rules; a pink band across a white page; a grey box behind a note.
- Check: error (PDF pages and HTML).

**D5. Tables.** *[Working rule]* Off black on white. Horizontal rules only, in off black: a heavier rule under the heading row, a fine rule between rows. No filled cells, no zebra stripes, no vertical lines, no grey. Headings in TT Commons Pro DemiBold capitals.
- Check: error for grey rules and fills (C3); eye for the rest.

**D6. Page patterns.** *[Working rule]* As in `templates/documents/`:
- **One-pager** (`a4-one-pager.html`): one white page. The city's Dark Stacked lockup (or the master) at the top left; a Violet Sans label saying what it is ("WHAT TO EXPECT"); the title in Midnight Sans ST Pro 12 Black; the event's date and venue as a label; body and a table; battlewithus.com in Instrument Serif at the foot. A one-pager has no cover, so no 60 Black.
- **Guide** (`a4.html`): a pink cover with the Dark lockup at the top left, a label ("ATHLETE GUIDE") and the title in Midnight Sans ST Pro 60 Black in off black; white inside pages with a running header in Violet Sans ("BATTLE GLOBAL DUBLIN / ATHLETE GUIDE") and a page number, not the lockup (L7); a closing page in off black with a short statement in white and battlewithus.com in pink.
- A full-colour photo (P1), if there is one, sits in a frame and never under the title or the lockup.
- Check: eye.

**D7. Easy to read for everyone.** *[Working rule]* Use only the colour pairs in C3 (every body text pair is 9.9:1 or more). Body text at least 10 pt. Never carry meaning by colour alone. Headings in order. Every photo and the lockup get alt text. Set the document language and the title (D8).
- Check: error for colour pairs; eye for the rest.

**D8. Make the PDF with `npm run pdf`, or export it and check it.** *[Working rule]* `npm run pdf -- <page.html>` makes the PDF from a template page (wherever the page is) and checks the page and the PDF. From another tool, export with every font embedded, live text (not pictures of text), the title set in the document properties (it names the event, for example "BATTLE GLOBAL DUBLIN what to expect"), RGB colour, A4, no crop marks or bleed; then run `npm run check -- <file.pdf>`. Word, PowerPoint, Keynote, Pages, Google Docs and Slides files cannot be checked as they are: export them as PDF.
- Check: error for a font that is not a brand face or not embedded, and for a PDF with no live text; warning for no title. The check reads the words (sections 1, 7 and 8), counts the title as naming the event (the lockup is a picture, so its words cannot be read), and draws every page to check the colours (C1, C2, C3); drawing pages needs Poppler (README.md).

**D9. Facts in documents.** *[Working rule]* A document states only facts from `copy/public-facts.json` and lines in `copy/published-lines.txt` or `copy/approved-wording.txt`. Rules of the event (movement standards, scoring, penalties, age limits, timings), prices, partners, prizes and what an entry includes need the brand owner's exact words (W16, X2, X3). There is no approved rule, scoring or format wording beyond the format lines yet, so rulebooks are held until the brand owner supplies the approved text. Keep approved wording, numbering and punctuation exactly as approved: never shorten, merge or reword an approved rule. When a fact is missing, leave the section out and ask the brand owner; never write a placeholder that could go out.
- Check: hold (words read from the PDF).

**D10. No arrows, icons or emoji.** *[Working rule]* Lists use numbers ("01", "02") or plain round bullets in off black. No arrows (F5), check marks, icons, emoji or drawn shapes (F4).
- Check: error for arrow characters; eye.

**D11. Not supported yet.** *[Working rule]* US Letter documents, slide decks, email and co-branded documents (with a partner's or sponsor's logo) have no template and no checked rules yet. Stop and ask the brand owner; do not adapt the A4 rules to them yourself.
- Check: hold for pages that are not A4 (D1); eye.

**D12. The brand owner sees every document before it is sent.** *[Working rule]* A passing check means the document follows these rules, not that it is approved. Send the PDF to the brand owner and wait for a yes.
- Check: eye.

## 10. Process

**A1. Run the check before showing anything.** *[Owner]* `npm run check -- <files>`. Fix every error. Send every hold to the brand owner. Only then show the work.

**A2. Make designs with the templates.** *[Owner]* `npm run render -- <spec.json>` renders social designs and checks them in one step; `npm run pdf -- <page.html>` does the same for A4 documents. If you make a design another way, put every word on it (and the caption) in a `.txt` file with the same name next to the PNG or JPG, then check the image: the check cannot read words in pixels, so an image without its `.txt` is held. The render command writes that file for you. An empty photo slot is written as the single line PHOTO SLOT, which keeps the image held (P7); the slot's brief is a note to you, not a word on the design, so it is left out. PDFs are checked from their own words.

HTML pages are checked inside this repository only (for example in `out/`, which git ignores), so they can load nothing but brand files. For a page that lives somewhere else: a document page goes through `npm run pdf -- <path/to/page.html>`, which works from anywhere; a social page is copied into `out/` with its images, or exported as PNG with its `.txt` file.

**A3. Stop and ask when a rule does not cover something.** *[Owner]* A new city, a new format, a new claim, a photo you are unsure of, a colour the template does not offer, a document type not described here (D11), anything for print. Ask the brand owner. Do not guess.

**A4. Rules change only with the brand owner's approval.** *[Owner]* See GOVERNANCE.md. Record every change in CHANGELOG.md.
