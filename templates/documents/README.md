# A4 document templates

Digital A4 documents only: guides, one-pagers, and partner and sponsor packs. Rulebooks wait for the brand owner's approved rule wording (BRAND-RULES D9). The rules are in `BRAND-RULES.md` section 9. US Letter, slide decks, email and co-branded documents are not supported yet: ask the brand owner first (contact in README.md).

| Template | Use | Pages |
|---|---|---|
| `a4-one-pager.html` | One page: what to expect, a fact sheet, a short partner or sponsor summary | One white page: lockup, label, title, date and venue, body, table, web address |
| `a4.html` | A guide or pack: athlete guide, partner or sponsor pack | Pink cover, white inside pages (copy the inside page for more), off black closing page |

Previews of both are in `preview/` (flat PNG pictures). `npm run pdf -- <page.html>` makes the PDF on your machine with your licensed fonts; `npm run pdf:examples` makes both templates into `out/`. Never commit a PDF to this repository: it carries pieces of the licensed fonts (git ignores PDFs).

## Make a document

1. `npm run fonts` (it must say all fonts found).
2. Copy a template to wherever you work. In this repository, `out/` is ignored by git.
3. Change only the words, the city and the `<title>` (it becomes the PDF title and names the event, as the lockup does). For another city, change the lockup file to `assets/logos/location/<City>/BATTLE-GLOBAL_<City>_Stacked_Dark_RGB.svg`; for the brand as a whole, use `assets/logos/master/BATTLE-GLOBAL_Stacked_Dark_RGB.svg`. A city without a folder has no lockup: ask the brand owner.
4. Write lockup and photo paths from the top of this repository, as the templates do (`assets/...`, `photos/...`). Photos must be cleared, full colour, in `photos/`.
5. `npm run pdf -- <your-page.html>` makes the PDF next to the page and checks the page and the PDF. Add `--us` for a US audience. Use `--out <file.pdf>` to put it somewhere else.
6. Fix every ERROR. Send every HOLD (wording about money, charity, rules, scoring, timings, what an entry includes) to the brand owner with the exact sentence.
7. Look at every page yourself, then send the PDF to the brand owner for a yes before it goes anywhere.

Facts come only from `copy/public-facts.json`. Use its `format.lines` word for word; the zones and station names may be listed as written. Never write a placeholder that could go out: leave a section out and ask.

## Fonts in a browser

`npm run pdf` adds the brand fonts for you. To open a template in a browser yourself, run `npm run fonts`: it writes `fonts/brand-fonts.css` (ignored by git) for this machine, and the templates link to it. If your font files are in `fonts/` with the file names in `assets/FONTS.md`, this snippet does the same job; put it in the page's `<style>` and keep `<base href="../../">` (or point the paths at your `fonts/` folder):

```css
@font-face { font-family: 'BG Midnight 12'; src: url('fonts/MidnightSansSTPro-12Black.otf'); font-weight: 900; }
@font-face { font-family: 'BG Midnight 60'; src: url('fonts/MidnightSansSTPro-60Black.otf'); font-weight: 900; }
@font-face { font-family: 'BG Violet'; src: url('fonts/VioletSans-Regular.ttf'); font-weight: 400; }
@font-face { font-family: 'BG Commons'; src: url('fonts/TTCommonsPro-Lt.ttf'); font-weight: 300; }
@font-face { font-family: 'BG Commons'; src: url('fonts/TTCommonsPro-Rg.ttf'); font-weight: 400; }
@font-face { font-family: 'BG Commons'; src: url('fonts/TTCommonsPro-Db.ttf'); font-weight: 600; }
@font-face { font-family: 'BG Serif'; src: url('fonts/InstrumentSerif-Regular.ttf'); font-weight: 400; }
```

Never set a fallback font: if a face is missing, the page must look wrong, so the check catches it.

## From another tool

Word, Pages, InDesign or Google Docs can be used if the brand fonts are installed: follow section 9, export a PDF with fonts embedded and the title set, then run `npm run check -- <file.pdf>`.
