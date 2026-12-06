/** Dev-only QA: writes the hero dragon head alone (local units) to an SVG. Usage: tsx scripts/render-head.ts <outFile> */
import { writeFileSync } from 'node:fs';
import { heroDragon } from '../src/art/heroDragon';
import { itemsToSvg } from '../src/art/toSvg';
const out = process.argv[2] ?? 'head.svg';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3.4 8.2 6.6" width="1200" height="966"><rect x="-10" y="-10" width="30" height="30" fill="#F1E9DC"/>${itemsToSvg(heroDragon.head.items)}</svg>`;
writeFileSync(out, svg);
