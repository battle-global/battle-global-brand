# Common mistakes

Each pair shows a mistake and the right version. Both were made with the templates' stylesheet and run through the brand check: every wrong version fails it, every right version passes. Rebuild with `npm run mistakes`.

Photo mistakes cannot be shown here because this repository holds no photos of people. They are: any change to a photo's colour (black and white, duotone, a tint, a colour filter, a blend mode, a contrast or brightness change, a photo laid see-through over a colour), older or amateur photos, shots where the equipment is hidden, and the same photo twice in one set (BRAND-RULES P1 to P8). Photos are always in full colour, exactly as shot.

## Redrawn lockup

The lockup was typed out and boxed by hand, with loose padding and a white keyline. Only the agency file is the lockup. (Rules: L1.)

| Wrong | Right |
|---|---|
| ![wrong](01-redrawn-lockup-wrong.png) | ![right](01-redrawn-lockup-right.png) |

What the brand check says about the wrong version:

- ERROR [L1] Looks like a typed lockup (BATTLE / GLOBAL set as separate boxes or lines). Never type or rebuild the lockup: place the agency file. ("<div class="abs" style="left:222px;top:1094px;background:#191919;color:#FFFFFF;b")
- ERROR [C3] Colour pair not allowed for a rule or border: white on pink. On white and pink, rules and borders are off black. ("abs")
- ERROR [L3] White boxes with dark letters (the Light lockup, or boxed type) on a plain field at x 72..427, y 1000..1285. The Light lockup sits only on a big off black city code. Use the Dark lockup.
- ERROR [L1] Box at x 78..264, y 1006..1091 is loose round its letters (gap above the letters 26% of the box; the agency lockup is under 7%). This looks like a redrawn lockup or boxed type: place the agency master file from assets/logos.
- ERROR [L1] Box at x 228..421, y 1100..1185 is loose round its letters (gap above the letters 26% of the box; the agency lockup is under 7%). This looks like a redrawn lockup or boxed type: place the agency master file from assets/logos.
- ERROR [L1] Box at x 118..309, y 1194..1279 is loose round its letters (gap above the letters 26% of the box; the agency lockup is under 7%). This looks like a redrawn lockup or boxed type: place the agency master file from assets/logos.

## Light lockup on a plain field

The Light lockup (dark letters in white boxes) belongs only on a big off black city code. On pink, use the Dark lockup. (Rules: L3.)

| Wrong | Right |
|---|---|
| ![wrong](02-wrong-colourway-wrong.png) | ![right](02-wrong-colourway-right.png) |

What the brand check says about the wrong version:

- ERROR [L3] The Light lockup (dark letters in white boxes) is only for sitting on black display type such as the city code. Use the Dark lockup here. ("BATTLE-GLOBAL_Dublin_Stacked_Light_RGB.svg")
- ERROR [L3] White boxes with dark letters (the Light lockup, or boxed type) on a plain field at x 72..321, y 1123..1222. The Light lockup sits only on a big off black city code. Use the Dark lockup.

## White type on orange

On orange, type is pink. White and off black type on orange are not allowed pairs. (Rules: C3.)

| Wrong | Right |
|---|---|
| ![wrong](03-white-on-orange-wrong.png) | ![right](03-white-on-orange-right.png) |

What the brand check says about the wrong version:

- ERROR [C3] Colour pair not allowed: white on orange. On orange everything is pink; on pink use off black (orange for big display type only); on white use off black; on off black use white or pink (orange for small details only). ("TO GO")
- ERROR [C3] white on orange: everything on orange is pink. 11 shape(s), 74966 pixels; largest at x 74..241, y 168..244.
- ERROR [C3] off black on orange: everything on orange is pink (the lockup keeps its own boxes). 1 shape(s), 43932 pixels; largest at x 0..1079, y 0..43.

## Neon yellow-green

Neon yellow-green came from the old toolkit. It is retired. On off black, type is white or pink. (Rules: C2.)

| Wrong | Right |
|---|---|
| ![wrong](04-neon-wrong.png) | ![right](04-neon-right.png) |

What the brand check says about the wrong version:

- ERROR [C2] Neon yellow-green #EBFF7B is retired. Never use it. ("style attribute: #EBFF7B")
- ERROR [C1] color #EBFF7B is not in the palette. ("abs h60")
- ERROR [C2] Neon yellow-green found (66426 pixels). It is retired: never use it.
- ERROR [C1] 8 flat areas in colours outside the palette (for example #EBFF7B). Use only #FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2.

## Gradient and text shadow

Flat colour only. No gradients, shadows, glows or outlines. (Rules: C4.)

| Wrong | Right |
|---|---|
| ![wrong](05-shadows-and-gradients-wrong.png) | ![right](05-shadows-and-gradients-right.png) |

What the brand check says about the wrong version:

- ERROR [C4] No gradients. ("style attribute: gradient(")
- ERROR [C1] Colour is not in the palette (tints of palette colours are fine, other colours are not). ("style attribute: rgba(0,0,0")
- ERROR [C1] Transparent colour. Colours are solid: no tints made by transparency. ("style attribute: rgba(0,0,0,.45)")
- ERROR [C4] No drop shadows, glows or text shadows. ("style attribute: text-shadow:0 8px 24px rgba(0,0,0,.45)")
- ERROR [C4] Text shadow. No shadows or glows. ("TO GO")
- ERROR [C4] Gradient. No gradients. ("canvas grid f-orange")

## Colours that are nearly right

Use the exact values: orange #FF4400, pink #FCACC7, off black #191919, white #FFFFFF. (Rules: C1.)

| Wrong | Right |
|---|---|
| ![wrong](06-near-miss-colours-wrong.png) | ![right](06-near-miss-colours-right.png) |

What the brand check says about the wrong version:

- ERROR [C1] Colour #FF6A2B is not in the palette (#FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2). ("style attribute: #FF6A2B")
- ERROR [C1] Colour #F9B6CF is not in the palette (#FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2). ("style attribute: #F9B6CF")
- ERROR [C1] background-color #FF6A2B is not in the palette. ("canvas grid f-orange")
- ERROR [C1] color #F9B6CF is not in the palette. ("abs h60")
- ERROR [C1] Flat colour #FF6A2B is not in the palette (89.4% of the image, x 0..1079, y 44..1349). Use only #FF4400, #FCACC7, #191919, #FFFFFF, #2B2B2B, #E2E2E2.
- ERROR [C1] Flat colour #F9B6CF is close to pink but not exact (x 76..201, y 77..155). Use the exact palette value.

## A substitute font

Only the four brand typefaces. If a font is missing, stop and install it. Never render in another font. (Rules: T1.)

| Wrong | Right |
|---|---|
| ![wrong](07-substitute-font-wrong.png) | ![right](07-substitute-font-right.png) |

What the brand check says about the wrong version:

- ERROR [T1] Font "arial black" is not a brand font. Only Midnight Sans ST Pro, Violet Sans, TT Commons Pro and Instrument Serif. No fallbacks: if a font is missing, stop. ("style attribute: font-family:'Arial Black',Arial,sans-serif")
- ERROR [T1] Font "arial" is not a brand font. Only Midnight Sans ST Pro, Violet Sans, TT Commons Pro and Instrument Serif. No fallbacks: if a font is missing, stop. ("style attribute: font-family:'Arial Black',Arial,sans-serif")
- ERROR [T1] Font "sans-serif" is not a brand font. Only Midnight Sans ST Pro, Violet Sans, TT Commons Pro and Instrument Serif. No fallbacks: if a font is missing, stop. ("style attribute: font-family:'Arial Black',Arial,sans-serif")
- ERROR [T1] Text is not set in a loaded brand font (""Arial Black", Arial, sans-serif"). Install the brand fonts; never use a stand-in. ("OF FOUR")

## Lockup too small and crowded

Each lockup box is at least 24 px tall on a 1080 px design, with half a box of clear space to the edge and to other text. (Rules: L4, L5.)

| Wrong | Right |
|---|---|
| ![wrong](08-crowded-small-lockup-wrong.png) | ![right](08-crowded-small-lockup-right.png) |

What the brand check says about the wrong version:

- ERROR [L4] Lockup too small: each box is 18 px tall; the minimum is 24 px on this canvas (1/45 of its width). ("BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg")
- ERROR [L5] Lockup is 8 px from the edge; keep at least half a box (9 px) clear. ("BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg")
- ERROR [L5] Text "REGISTER TODAY" is 0 px from the lockup; keep at least half a box (9 px) clear. ("BATTLE-GLOBAL_Dublin_Stacked_Dark_RGB.svg")
- ERROR [C3] white on pink: on pink use off black. 5 shape(s), 538 pixels; largest at x 70..78, y 1325..1340.

## Name and wording

BATTLE GLOBAL DUBLIN has no colon. Never "Battle" alone. The old name is heritage only. Never state a total duration. "Max effort", not "max reps". "Individuals", not "singles". No offer end dates. (Rules: N3, N2, N4, W6, W7, W8, W12.)

| Wrong | Right |
|---|---|
| ![wrong](09-name-and-wording-wrong.png) | ![right](09-name-and-wording-right.png) |

What the brand check says about the wrong version:

- ERROR [N3] Event names have no colon or dash: write "BATTLE GLOBAL DUBLIN". ("BATTLE GLOBAL: DUBLIN Battle Cancer Dublin i...")
- ERROR [N2] Bare "Battle". Never use "Battle" on its own: not as a short name, not in names of things ("Battle Score"), not as a slogan word. Write BATTLE GLOBAL, or ask the brand owner. ("...nutes of max reps. Join the battle. Singles welcome. Early bird...")
- ERROR [W6] Never state the total duration (or any long time span). Work and rest timings are fine: "5 minutes work, 4 minutes rest". ("...Battle Cancer Dublin is back. 81 minutes of max reps. Join the battl...")
- ERROR [W7] Write "max effort at every station", never "max reps". ("...Dublin is back. 81 minutes of max reps. Join the battle. Singles w...")
- ERROR [W8] Write "individuals", never "singles". ("...max reps. Join the battle. Singles welcome. Early bird offer end...")
- ERROR [W12] No end dates or deadlines for offers (an offer may end early). Say nothing about when an offer ends. ("...the battle. Singles welcome. Early bird offer ends Friday. BATTLE GLOBAL DUBLI...")

## Invented facts

Only public facts, exactly as written in copy/public-facts.json. Dubai has no public date yet, so say nothing about its date. Numbers need the brand owner. (Rules: X2, W16.)

| Wrong | Right |
|---|---|
| ![wrong](10-invented-facts-wrong.png) | ![right](10-invented-facts-right.png) |

What the brand check says about the wrong version:

- HOLD [X2] Date "14.03.27" is not a public fact in copy/public-facts.json. Never invent or guess a date: ask the brand owner. ("14.03.27")
- HOLD [W16] Wording about statistic needs the brand owner's word-for-word approval (or must be a published line in copy/published-lines.txt). ("Join 10,000 athletes this spring.")

## Orange headings on a white page

On white, every word and every rule is off black. Orange headings, orange number bars and grey rules on a white page are not allowed pairs. Keep the colour for pink, orange or off black fields with their own pairs. (Rules: C3.)

| Wrong | Right |
|---|---|
| ![wrong](11-orange-on-white-wrong.png) | ![right](11-orange-on-white-right.png) |

What the brand check says about the wrong version:

- ERROR [C3] Colour pair not allowed for a rule or border: grey on white. On white and pink, rules and borders are off black. ("abs")
- ERROR [C3] Colour pair not allowed: orange on white. On orange everything is pink; on pink use off black (orange for big display type only); on white use off black; on off black use white or pink (orange for small details only). ("WORKS")
- ERROR [C3] white on orange: everything on orange is pink. 1 shape(s), 489 pixels; largest at x 412..450, y 191..203.
- ERROR [C3] orange on white: on white use off black. 11 shape(s), 70954 pixels; largest at x 334..501, y 78..154.
- ERROR [C3] grey on white: on white use off black (also for table rules and dividers). 1 shape(s), 2808 pixels; largest at x 72..1007, y 520..522.

## An arrow on a single post

The small swipe arrow belongs only on carousel slides, next to the counter, and never on the last slide. No arrows on single posts, documents, slides, emails, buttons or links. (Rules: F5.)

| Wrong | Right |
|---|---|
| ![wrong](12-arrow-on-a-single-post-wrong.png) | ![right](12-arrow-on-a-single-post-right.png) |

What the brand check says about the wrong version:

- ERROR [F5] An arrow on a design that is not a carousel slide. The swipe arrow goes only on carousel slides, with a counter such as 02 / 04: never on single posts, documents, slides, emails, buttons or links. ("<svg class="arrow" viewBox="0 0 46 18" fill="none" stroke="currentColor" stroke-")
