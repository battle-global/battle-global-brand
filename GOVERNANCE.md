# Who decides

**The brand owner approves every rule change.** Nobody else, and no assistant, changes a rule, a colour, a template layout, a master file or the check's limits.

## What needs the brand owner

- Any change to `BRAND-RULES.md`, `CLAUDE.md` or `AGENTS.md`.
- Any change to `assets/` (lockups, colour tokens, font list) and `assets/logos/MANIFEST.json`.
- Any new line in `copy/approved-wording.txt`. The brand owner writes the exact words.
- Any change to `copy/public-facts.json` or `copy/published-lines.txt`. These only follow what is already live on battlewithus.com.
- A new template, or a change to a template's layout.
- Loosening any check.

## How to propose a change

1. Write the change in one or two plain sentences, with the reason and an example.
2. Send it to the brand owner.
3. When approved, make the change, add a line to `CHANGELOG.md` saying what changed (not who asked or when it was discussed), and run `npm test`, `npm run render:examples`, `npm run pdf:examples` (the PDFs stay in `out/`) and `npm run mistakes`.
4. Mark the rule's source in its first line: *[Agency]*, *[Owner]* or *[Working rule]*. Keep the rules free of meeting notes, dates of decisions and references to private files.

## New agency files

When the agency supplies a new or updated lockup:

1. Copy the files into `assets/logos/` unchanged, keeping the agency's file names.
2. Run `node tools/brand-check.mjs --update-manifest` to record their hashes.
3. Run `npm run check:assets` and `npm test`.
4. Note the change in `CHANGELOG.md`.

## Facts

`copy/public-facts.json` lists only facts that are live on battlewithus.com. When the site changes (a new date, a new venue), update the file to match the site exactly, set `checked` to the day you checked and `recheckAfter` to 14 days later. A date the site does not show stays `null`. After `recheckAfter` the check holds every date and venue until the file is checked again.

## Sharing or publishing the repository

Share it only through git (a push, or `git archive HEAD`). Never zip the working folder: it holds the licensed font files in `fonts/` and any photos in `photos/`, which must never leave this machine.
