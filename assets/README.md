# Assets

## Lockups: `assets/logos/`

The agency's master lockup files, exactly as supplied (RGB, for digital use). They are BATTLE GLOBAL trade marks: use them only for BATTLE GLOBAL work. Never edit, re-export, trace or rename them. `MANIFEST.json` holds a SHA-256 fingerprint of each one, and the brand check rejects any lockup that does not match.

```
assets/logos/master/                     BATTLE GLOBAL: for the brand as a whole
assets/logos/location/<City>/            BATTLE GLOBAL <CITY>: for one event
```

Each folder has eight files: `Stacked` or `Linear`, `Dark` or `Light`, as `.svg` and `.png`.

| | Use |
|---|---|
| Stacked | The default for social posts and stories. |
| Linear | Narrow horizontal bars. |
| Dark | White letters in off black boxes. On pink, white, orange, off black and photos. |
| Light | Off black letters in white boxes. Only on a large off black city code or shape. |
| `.svg` | First choice. Scales cleanly. |
| `.png` | When a tool cannot place SVG. Never upscale it. |

Cities with a location lockup here: Amsterdam, Barcelona, Berlin, Birmingham, Dubai, Dublin, London, New York, Paris, Stockholm.

Events with no agency lockup yet: Austin, Edinburgh, Madrid, Manchester, Miami, Singapore. A city that is not in the first list has no lockup. Never build one: ask the brand owner.

The lockups spell each city in full. They hold no three-letter city codes: the only codes the agency has confirmed are DUB (Dublin) and NYC (New York), from its templates (BRAND-RULES N7).

Every lockup box is 100 units tall in the SVG files. To size a lockup by its box height, set its width to `box height x viewBox width / 100` (the viewBox for each file is in `MANIFEST.json`).

Not here yet: the roundel, stamp and shield, patterns, icons, and print (CMYK) files. Ask the brand owner if you need them.

The lockups and all agency artwork are trade marks and brand assets of BATTLE GLOBAL, all rights reserved (see `NOTICE` at the top of the repository).

## Colours: `assets/colours/`

`tokens.css` and `tokens.json` hold the palette, the tints, the allowed pairs and the retired colours. See `BRAND-RULES.md` section 3.

## Fonts

Not stored here. See `FONTS.md`.
