# Fonts

BATTLE GLOBAL uses four typefaces (seven font files). Two typefaces are licensed and two are free. **No font files are stored in this repository.** Put licensed copies in `fonts/` (ignored by git), or install them on your computer, then run `npm run fonts` to confirm.

Do not publish any file that embeds the brand fonts in this repository (PDFs, font files, web fonts): git ignores PDFs for this reason. Sending finished documents to the people they are for is normal use; anything else goes to the brand owner.

The render command will not run if any face is missing. It never substitutes another font. If a design shows in any other typeface, it is wrong.

| Face | File the check looks for | Role | Where to get it |
|---|---|---|---|
| Midnight Sans ST Pro 12 Black | `MidnightSansSTPro-12Black.otf` (or `.ttf`, `.woff2`) | Section headlines, city codes (DUB, NYC). Capitals, tracking -1%, line height about 0.82. | Licensed (Colophon Foundry). Ask the brand owner for a licensed copy. |
| Midnight Sans ST Pro 60 Black | `MidnightSansSTPro-60Black.otf`, or `midnight-sans-st-pro-60-black.woff2` | Statement headlines and big dates: the wide cut. Capitals. | Licensed (Colophon Foundry). Ask the brand owner. |
| Violet Sans Regular | `VioletSans-Regular.ttf` | Labels: dates, counters, short calls to action. Capitals, tracking 20 to 40%. | Free, SIL Open Font License: github.com/violetoffice/violet_sans |
| TT Commons Pro Light | `TTCommonsPro-Lt.ttf` | Body text, light weight. | Licensed (TypeType). Ask the brand owner. |
| TT Commons Pro Regular | `TTCommonsPro-Rg.ttf` | Body text. Sentence case, line height 140%. | Licensed (TypeType). Ask the brand owner. |
| TT Commons Pro DemiBold | `TTCommonsPro-Db.ttf` | Bold body and short item titles (capitals). | Licensed (TypeType). Ask the brand owner. |
| Instrument Serif Regular | `InstrumentSerif-Regular.ttf` | The web address line, the strapline and quotes. Tracking -2%. | Free, SIL Open Font License: fonts.google.com/specimen/Instrument+Serif |

The check finds OTF and TTF files by the full font name inside the file, so other file names work too. WOFF and WOFF2 files are found by file name.

Other places it looks: the folders in the `BG_FONTS_DIR` environment variable (separate several with `:` on macOS and Linux, `;` on Windows), and the usual system font folders on macOS, Windows and Linux.

## If a font is missing

Stop. Ask the brand owner for the licensed file. Do not use a look-alike, a web font from another family, or an outlined copy of the lettering.
