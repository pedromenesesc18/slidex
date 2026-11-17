#!/usr/bin/env node
// Exports a Slidex deck to PDF (one 1920×1080 page per slide, final state of every build).
//
//   node scripts/export-pdf.mjs <deck> [--out deck.pdf]

import path from 'node:path';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs, openDeck } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const base = path.basename(path.dirname(file));
const out = path.resolve(args.out || path.join(path.dirname(file), `${base}.pdf`));

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium);
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await openDeck(page, file, '?print');
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`PDF gerado: ${out}`);
