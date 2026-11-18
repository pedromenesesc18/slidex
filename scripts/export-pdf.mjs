#!/usr/bin/env node
// Exports a Slidex deck to PDF (one 1920×1080 page per slide, final state of every build).
//
//   node scripts/export-pdf.mjs <deck> [--out deck.pdf] [--notes]
//
// --notes: depois de cada slide com .sx-notes, uma página com o título e as notas (apostila do
// apresentador). Levar o detalhe do autor para as notas não o perde: ele sai neste PDF.
//
// Avisa: o que só no PDF sai cortado (@media print), o que o engine achou nas cópias por passo
// (data-print="passos": desenho/canvas feito por script que saiu vazio em alguma página, CSS por
// id que as cópias não têm, passos numerados misturados com passos sem número — Slidex.printIssues)
// e motor do deck diferente do plugin.

import path from 'node:path';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs, openDeck } from './lib.mjs';
import { layoutProbe, printOnlyCuts } from './lint-rules.mjs';
import { deckEngineNote } from './engine-check.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const base = path.basename(path.dirname(file));
const out = path.resolve(args.out || path.join(path.dirname(file), `${base}.pdf`));

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium);
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await openDeck(page, file, '?print');
const engineNote = deckEngineNote(file);
if (engineNote) console.log(`aviso · ${engineNote}`);
// Achados do engine nas páginas impressas (numeradas antes das páginas de notas).
const printIssues = await page.evaluate(() => {
  const list = window.Slidex && Slidex.printIssues ? Slidex.printIssues : [];
  const slides = [...document.querySelectorAll('.sx-slide')];
  list.forEach((x) => { const s = slides[x.page - 1]; if (s) s.dataset.sxPage = String(x.page); });
  return list;
});
if (args.notes) {
  await page.evaluate(() => {
    const css = document.createElement('style');
    css.textContent = `.sx-notes-page { display: block !important; padding: 110px 140px !important; background: #fff !important; color: #1b1b1f !important; }
      .sx-notes-page h2 { font: 700 44px/1.2 var(--sx-font-display, sans-serif); margin: 0 0 12px; color: #1b1b1f; }
      .sx-notes-page .n { font: 500 22px/1 var(--sx-font-body, sans-serif); color: #666; margin-bottom: 36px; letter-spacing: .06em; }
      .sx-notes-page .t { font: 400 30px/1.5 var(--sx-font-body, sans-serif); white-space: pre-wrap; columns: 2; column-gap: 72px; }`;
    document.head.appendChild(css);
    [...document.querySelectorAll('.sx-slide')].forEach((s, i) => {
      const notes = s.querySelector('.sx-notes');
      if (!notes || !notes.textContent.trim()) return;
      const t = s.querySelector('.sx-display, .sx-title, h1, h2');
      const pg = document.createElement('section');
      pg.className = 'sx-slide sx-active sx-static sx-notes-page';
      pg.innerHTML = '<div class="n"></div><h2></h2><div class="t"></div>';
      pg.querySelector('.n').textContent = `NOTAS · SLIDE ${i + 1}`;
      pg.querySelector('h2').textContent = t ? t.textContent.trim().replace(/\s+/g, ' ') : '';
      pg.querySelector('.t').textContent = notes.textContent.trim().replace(/[ \t]+/g, ' ');
      s.after(pg);
    });
  });
}
const screenLayout = await page.evaluate(layoutProbe);
await page.emulateMedia({ media: 'print' });
await page.waitForTimeout(100);
// O PDF é diagramado com mídia de impressão: avise o que só nele sai cortado (o snapshot mede a tela).
const cuts = printOnlyCuts(screenLayout, await page.evaluate(layoutProbe));
const pageNo = await page.evaluate(() => [...document.querySelectorAll('.sx-slide')].map((s, i) => i + 1));
const finalPage = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.sx-slide')].map((s, i) => [s.dataset.sxPage, i + 1]).filter(([k]) => k)));
printIssues.forEach((x) => console.log(`${x.level === 'warn' ? 'aviso' : 'nota '} · página ${finalPage[x.page] || x.page}: ${x.msg}`));
cuts.forEach((list, i) => list.forEach((m) => console.log(`aviso · página ${pageNo[i]}: só no PDF: ${m}`)));
await page.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`PDF gerado: ${out}`);
