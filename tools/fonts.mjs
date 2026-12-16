// npm run fonts: says which brand fonts this machine has and which are missing.
import fs from 'node:fs';
import path from 'node:path';
import { findFonts, missingFontsMessage, FACES, fontFaceCss, ROOT } from './lib/fonts.mjs';

const { found, missing } = findFonts();
for (const f of FACES) console.log(`${found[f.id] ? 'OK     ' : 'MISSING'}  ${f.display}  (${f.role})${found[f.id] ? '  ' + path.basename(found[f.id]) : ''}`);
if (missing.length) { console.error('\n' + missingFontsMessage(missing)); process.exit(2); }
// the same fonts as a style sheet, for document pages opened in a browser (templates/documents link to it)
fs.writeFileSync(path.join(ROOT, 'fonts', 'brand-fonts.css'), '/* Made by npm run fonts on this machine. Not committed (fonts/ is ignored). */\n' + fontFaceCss(found) + '\n');
console.log('\nAll brand fonts found. Wrote fonts/brand-fonts.css for document pages.');
