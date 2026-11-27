#!/usr/bin/env node
// Slidex QA: renders every slide to PNG, builds a contact sheet and lints layout.
//
//   node scripts/snapshot.mjs <deck> [--out dir] [--scale 0.5] [--slides 3,5-7] [--theme name] [--no-sheet]
//                                   [--rapido] [--refazer] [--tempos]
//
// Output: <out>/slide-NN.png, <out>/contact-sheet.png, <out>/report.json
// Exit code 1 when blocking problems (overflow, clipped text, broken media) are found.
//
// Speed: every check runs on every slide, always. What is saved: the deck opens once per page
// (no 30 s timeout + reload while the 3D world stages its stills), the live pass (step-overlap,
// svg-transform-css) runs in a second page at the same time, and a slide whose PNG is already
// in <out> and did not change (same HTML, styles, stills and image files) is not shot again
// (--refazer shoots all). --rapido skips the PNGs and the contact sheet (checks only).
// --slides limits the PNGs and the printed report to those slides; the checks still see the
// whole deck (a style or a step elsewhere can break a slide). --tempos prints the time per phase.

import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs, deckUrl } from './lib.mjs';
import { deckEngineNote } from './engine-check.mjs';
import { lintDeck, lintPixels, lintGeometry, geoCriterio, lintStepOverlap, layoutProbe, printOnlyCuts, CANVAS_TEXT_RECORDER } from './lint-rules.mjs';

const args = parseArgs(process.argv.slice(2));
const T0 = Date.now(); const tempos = [];
const marca = (nome) => { tempos.push([nome, Date.now()]); };
const file = resolveDeck(args._[0]);
const outDir = path.resolve(args.out || path.join(path.dirname(file), '.slidex', 'snapshots'));
const scale = Number(args.scale || 0.5);
mkdirSync(outDir, { recursive: true });
let prev = null;
try { prev = JSON.parse(readFileSync(path.join(outDir, 'report.json'), 'utf8')); } catch (_) { /* first run */ }
if (prev && prev.duracao > 60) console.log(`snapshot: o último deste deck levou ${Math.round(prev.duracao)} s${prev.duracao > 100 ? ' — rode em segundo plano se o seu terminal corta em 2 min' : ''}`);

function parseRange(spec, total) {
  if (!spec || spec === true) return null;
  const set = new Set();
  String(spec).split(',').forEach((part) => {
    const [a, b] = part.split('-').map((n) => parseInt(n, 10));
    for (let i = a; i <= (b || a); i++) if (i >= 1 && i <= total) set.add(i - 1);
  });
  return set;
}

// Open once, waiting as long as the deck needs: a 3D deck stages its stills (every step, every
// pose) before 'load', which can pass 30 s on a busy machine — a fixed timeout there used to
// reload the whole deck and double the time.
async function abrir(pg, query) {
  await pg.goto(deckUrl(file, query), { waitUntil: 'load', timeout: 0 });
  await pg.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await pg.evaluate(() => (window.Slidex ? window.Slidex.ready() : document.fonts.ready));
  await pg.waitForTimeout(250);
}

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
const consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

// Live pass (no ?print), in a second page AT THE SAME TIME as the print checks: step by step,
// drawings of different steps overlapping at the end, drawings that moved onto each other, and
// SVG transform attributes replaced by a CSS transform.
const livePass = (async () => {
  const live = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, reducedMotion: 'reduce' });
  try {
    await abrir(live, args.theme ? `?theme=${encodeURIComponent(args.theme)}` : '');
    return await live.evaluate(lintStepOverlap);
  } catch (e) {
    consoleErrors.push(`passada ao vivo (step-overlap): ${e.message}`);
    return [];
  } finally {
    await live.close().catch(() => {});
  }
})();

await page.addInitScript(CANVAS_TEXT_RECORDER);
await abrir(page, args.theme ? `?print&theme=${encodeURIComponent(args.theme)}` : '?print');
marca('abrir ?print');

const report = await page.evaluate(() => {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const lum = ([r, g, b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  // The solid surface behind the text, and the opacity the text gets on top of it: opacity of
  // the element and of every ancestor below that surface (a group faded to 0.35 fades its text).
  const effectiveBg = (el) => {
    let node = el;
    let alpha = 1;
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && !node.classList.contains('sx-mark')) return null;
      const c = rgba(cs.backgroundColor);
      if (c[3] > 0.85) return { bg: c, alpha };
      alpha *= Number(cs.opacity);
      node = node.parentElement;
    }
    return null;
  };
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter((c) => c && !c.startsWith('sx-in')).slice(0, 2).join('.') : '';
    let raw = el.textContent || '';
    if (el.querySelector('.sx-roll')) { const c = el.cloneNode(true); c.querySelectorAll('.sx-roll').forEach((r) => { r.textContent = r.getAttribute('aria-label') || ''; }); raw = c.textContent || ''; }
    const txt = raw.trim().replace(/\s+/g, ' ').slice(0, 50);
    return `<${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}>${txt ? ` “${txt}”` : ''}`;
  };

  return slides.map((slide, i) => {
    const issues = [];
    const sr = slide.getBoundingClientRect();
    const all = Array.from(slide.querySelectorAll('*')).filter((el) => !el.closest('.sx-notes, defs, marker, .katex-mathml'));

    for (const el of all) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      if (el.closest('[data-bleed], [data-depth], .sx-tiles')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;

      // 1. Content leaving the 1920×1080 canvas.
      const out = Math.max(sr.left - r.left, r.right - sr.right, sr.top - r.top, r.bottom - sr.bottom);
      if (out > 4 && !(el.parentElement && el.parentElement.closest('.sx-split-visual, .sx-media, .sx-full-bleed'))) {
        const clippedByParent = (() => {
          let p = el.parentElement;
          while (p && p !== slide) {
            const pcs = getComputedStyle(p);
            if (pcs.overflow !== 'visible') {
              const pr = p.getBoundingClientRect();
              if (pr.left >= sr.left - 1 && pr.right <= sr.right + 1 && pr.top >= sr.top - 1 && pr.bottom <= sr.bottom + 1) return true;
            }
            p = p.parentElement;
          }
          return false;
        })();
        if (!clippedByParent) issues.push({ level: 'error', type: 'overflow', msg: `sai ${Math.round(out)}px do slide: ${label(el)}` });
      }

      // 2. Text clipped by its own box.
      // Components that clip on purpose (odometer wheels, tickers, framed media) are skipped.
      const INTENTIONAL_CLIP = 'svg *, img, video, canvas, .sx-bar-track, .sx-split-visual, .sx-media, .sx-roll-col, .sx-marquee, .sx-annotate, .sx-before-after, .sx-parallax, .sx-scene, .sx-reel-num, .sx-reel-window, .sx-carousel, .sx-sr, [data-clip-ok]';
      if (cs.overflow !== 'visible' && !el.matches(INTENTIONAL_CLIP)) {
        if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) {
          const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) || el.innerText.trim().length > 0;
          if (hasText && !el.classList.contains('sx-slide')) issues.push({ level: 'error', type: 'clipped', msg: `texto cortado: ${label(el)}` });
        }
      }

      // 3. Readability: font size and contrast of direct text.
      const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
      if (ownText && !el.closest('svg, .katex')) {
        const size = parseFloat(cs.fontSize);
        if (size < 20) issues.push({ level: 'warn', type: 'tiny-text', msg: `fonte ${size}px pequena para projeção (mín. 20px em rótulos, 22px em legendas): ${label(el)}` });
        const fg = rgba(cs.color);
        if (fg[3] > 0.1 && !el.closest('.sx-gradient-text')) {
          const eb = effectiveBg(el);
          // below 0.05 it is "hidden at rest" (another check), not low contrast
          const a = eb ? eb.alpha * fg[3] : 0;
          if (eb && a >= 0.05) {
            const bg = eb.bg;
            const seen = [0, 1, 2].map((k) => bg[k] + (fg[k] - bg[k]) * a);
            const ratio = contrast(seen, bg);
            const large = size >= 36 || (size >= 28 && Number(cs.fontWeight) >= 600);
            if (ratio < (large ? 3 : 4.5)) {
              const faded = eb.alpha < 0.95 ? ` (esmaecido: opacidade efetiva ${eb.alpha.toFixed(2).replace('.', ',')}; sem ela ${contrast(fg, bg).toFixed(2)}:1) — no PDF e na sala fica ilegível: suba a opacidade (de um grupo apagado no estado final, ou troque a opacidade por uma cor de texto mais forte) ou use data-print-step` : '';
              // The chapter mark is the engine's quiet wayfinding (theme token): info, not the deck's fault.
              const quiet = el.matches('.sx-chapter') || (faded && slide.hasAttribute('data-print-clone'));
              issues.push({ level: quiet ? 'info' : 'warn', type: 'contrast', msg: `contraste ${ratio.toFixed(2)}:1 baixo: ${label(el)}${faded}${el.matches('.sx-chapter') ? ' (marca de capítulo: cor do tema)' : ''}` });
            }
          } else if (!eb) {
            // Over an image or gradient the contrast is not measured, but text faded to less than
            // half is weak on any background (a dimmed group left in the final state, in the PDF).
            let op = fg[3];
            for (let n = el; n && n !== slide; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
            // On a step page of data-print="passos" the dimmed group is the spotlight of that step.
            if (op >= 0.05 && op < 0.5) issues.push({ level: slide.hasAttribute('data-print-clone') ? 'info' : 'warn', type: 'contrast', msg: `texto esmaecido no estado final (opacidade efetiva ${op.toFixed(2).replace('.', ',')}): ${label(el)} — no PDF e na sala fica ilegível: suba a opacidade do estado final ou use data-print-step` });
          }
        }
      }
    }

    // 4. Broken media.
    slide.querySelectorAll('img').forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) issues.push({ level: 'error', type: 'broken-image', msg: `imagem não carregou: ${img.getAttribute('src')}` });
    });

    // 5. Density.
    // Read text the way the audience does: odometers by their label, no duplicated ticker copies.
    const readable = (node) => {
      const c = node.cloneNode(true);
      c.querySelectorAll('.sx-roll').forEach((r) => { r.textContent = r.getAttribute('aria-label') || ''; });
      c.querySelectorAll('.sx-notes, .katex-mathml, svg, [aria-hidden="true"]').forEach((n) => n.remove());
      return c;
    };
    const clone = readable(slide);
    const words = (clone.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    // The author's literal text (data-autor) cannot be cut without rewriting: when the author's
    // text alone passes the limit, it is info — split only where the text has a natural break.
    const autorClone = readable(slide);
    autorClone.querySelectorAll('[data-autor]').forEach((n) => n.remove());
    const own = slide.hasAttribute('data-autor') ? 0 : (autorClone.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    if (words > 120 && words - own > 120) issues.push({ level: 'info', type: 'dense', msg: `${words} palavras; só o texto literal do autor (data-autor) já passa de 120 — divida só se o texto tiver um corte natural (nunca reescreva o autor para caber); leve o seu próprio texto para as notas` });
    else if (words > 120) issues.push({ level: 'warn', type: 'dense', msg: `${words} palavras — sintetize, divida ou leve o detalhe para as notas (sai no PDF de apoio: export-pdf --notes)` });
    else if (words > 80) issues.push({ level: 'info', type: 'dense', msg: `${words} palavras — confira se está denso demais` });

    const visual = slide.querySelector('img, svg, video, canvas, .sx-stat, .sx-bars, .sx-columns');
    if (!words && !visual) issues.push({ level: 'error', type: 'empty', msg: 'slide vazio' });

    const title = slide.querySelector('.sx-display, .sx-title, h1, h2, .sx-quote, .sx-term, .sx-stat');
    return {
      index: i + 1,
      title: title ? readable(title).textContent.trim().replace(/\s+/g, ' ').slice(0, 80) : '',
      layout: slide.className.replace(/\bsx-(slide|active|static)\b/g, '').trim(),
      words,
      hasNotes: !!slide.querySelector('.sx-notes'),
      issues: issues.filter((v, k, a) => a.findIndex((x) => x.msg === v.msg) === k).slice(0, 12),
    };
  });
});

// What the engine itself found while laying out the print copies (data-print="passos"): a copy
// left empty because a script looks its drawing up by id, a CSS rule by #id that the copy lost,
// explicit and loose data-step mixed on one slide.
{
  const eng = await page.evaluate(() => (window.Slidex && Slidex.printIssues) || []).catch(() => []);
  eng.forEach((x) => {
    if (x.level !== 'warn' || !report[x.page - 1]) return;
    const rule = /mistura data-step/.test(x.msg) ? 'mixed-steps' : /regra CSS/.test(x.msg) ? 'print-copy-css-id' : 'print-copy-empty';
    report[x.page - 1].issues.push({ level: 'warn', category: 'quality', rule, type: 'print-copy', msg: x.msg });
  });
}

// Design lint (Impeccable-style anti-patterns + typographic quality), on the rendered deck.
const lint = await page.evaluate(lintDeck);
marca('dom + lintDeck');
report.forEach((r, i) => { r.issues.push(...(lint.slides[i] || [])); });
// What is drawn, not laid out: 3D world stills (text over the object, object cut at the edge) —
// the printed one and the engine's per-step / per-pose QA stills —, text drawn on canvases, and
// cinematic density.
await page.evaluate(() => Promise.all([...document.querySelectorAll('img.sx-world-shot, img.sx-world-qa')].map((im) => {
  const jobs = [im.decode().catch(() => null)];
  if (im.dataset.qaMask) { const m = new Image(); m.src = im.dataset.qaMask; im._qaMask = m; jobs.push(m.decode().catch(() => null)); }
  return Promise.all(jobs);
})));
const pix = await page.evaluate(lintPixels);
marca('lintPixels');
report.forEach((r, i) => { r.issues.push(...(pix.slides[i] || [])); });
// Geometry inside drawings (shape leaving its container, channel hugging a wall).
// The criterion is geoCriterio, the same function geometria.py checar runs (passed as source).
const geo = await page.evaluate(lintGeometry, geoCriterio.toString());
marca('lintGeometry');
report.forEach((r, i) => { r.issues.push(...(geo.slides[i] || [])); });
// Live pass: drawings of different steps overlapping at the end of the slide.
// Print pages may include per-step copies (data-print="passos"): map live slide → print page.
const liveToPrint = await page.evaluate(() => [...document.querySelectorAll('.sx-slide')].map((s, i) => (s.hasAttribute('data-print-clone') ? -1 : i)).filter((i) => i >= 0));
// The PDF is laid out with print media: what is cut only there (a photo at its declared size
// past the slide edge, a print-only rule) never shows on the screen this report measures.
{
  const screenLayout = await page.evaluate(layoutProbe);
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(100);
  const printLayout = await page.evaluate(layoutProbe);
  await page.emulateMedia({ media: null });
  await page.waitForTimeout(100);
  printOnlyCuts(screenLayout, printLayout).forEach((list, i) => list.forEach((msg) => {
    const lost = /aparece (\d+)% no PDF/.exec(msg);
    if (report[i]) report[i].issues.push({ level: lost && Number(lost[1]) < 90 ? 'error' : 'warn', rule: 'print-only-cut', category: 'quality', type: 'print-only-cut', msg: `só no PDF: ${msg} — a impressão usa @media print e o tamanho declarado; ajuste para caber nos dois` });
  }));
}
marca('layout de impressão');
const deckIssues = lint.deck;
deckIssues.push(...(pix.deck || []));
{
  let note = null;
  try { note = deckEngineNote(file); } catch (_) { /* unreadable deck copy: no note */ }
  if (note) deckIssues.push({ level: 'warn', rule: 'engine-outdated', category: 'quality', msg: note });
}

// A signature per slide (its HTML in the print layout — with the 3D stills —, the deck's styles,
// and the modification time of every local file it shows or loads): an unchanged slide whose PNG
// is already in <out> is not shot again. Canvas and video draw outside the HTML: always shot.
const sigs = await page.evaluate(() => {
  const h = (str, seed) => { let x = seed >>> 0; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const globalText = [...document.querySelectorAll('style')].map((st) => st.textContent).join('|') + document.documentElement.outerHTML.slice(0, 200);
  const files = [...document.querySelectorAll('link[rel~="stylesheet"][href], script[src]')].map((e) => e.href || e.src);
  const g = h(globalText, 2166136261);
  return {
    files,
    slides: [...document.querySelectorAll('.sx-slide')].map((sl) => ({
      sig: h(sl.outerHTML, g).toString(36),
      live: !!sl.querySelector('canvas, video, iframe'),
      files: [...new Set([...sl.querySelectorAll('img[src], video[src], source[src], image')].map((e) => e.currentSrc || e.src || (e.href && e.href.baseVal) || ''))],
    })),
  };
});
const mtime = (u) => { try { return u.startsWith('file:') ? String(statSync(fileURLToPath(u.split(/[?#]/)[0])).mtimeMs) : u.startsWith('data:') ? '' : u; } catch (_) { return '?'; } };
const globalSig = sigs.files.map((u) => `${u}@${mtime(u)}`).join('|');
const slideSig = sigs.slides.map((x) => (x.live ? null : createHash('sha1').update(`${x.sig}|${globalSig}|${x.files.map((u) => `${u.slice(0, 200)}@${mtime(u)}`).join('|')}|${scale}`).digest('hex').slice(0, 16)));
report.forEach((r, i) => { r.sig = slideSig[i] || undefined; });
const prevSigs = prev && Array.isArray(prev.slides) ? prev.slides.map((x) => x.sig) : [];

const only = parseRange(args.slides, report.length);
const slidesLoc = page.locator('.sx-slide');
const pad = (n) => String(n).padStart(2, '0');
const shots = [];
let reused = 0;
for (let i = 0; i < report.length && !args.rapido; i++) {
  if (only && !only.has(i)) continue;
  const out = path.join(outDir, `slide-${pad(i + 1)}.png`);
  if (!args.refazer && slideSig[i] && prevSigs[i] === slideSig[i] && existsSync(out)) { reused++; shots.push({ i, out }); continue; }
  await slidesLoc.nth(i).screenshot({ path: out, animations: 'disabled' });
  shots.push({ i, out });
}

marca('PNGs');
// the live pass ran meanwhile in its own page
{
  const over = await livePass;
  over.forEach((o) => { const r = report[liveToPrint[o.index]]; if (r) r.issues.push({ level: o.level || 'warn', rule: o.rule || 'step-overlap', category: 'quality', type: o.rule || 'step-overlap', msg: o.msg }); });
}
marca('passada ao vivo (em paralelo)');
if (!args['no-sheet'] && shots.length > 1 && !(reused === shots.length && existsSync(path.join(outDir, 'contact-sheet.png')))) {
  const cols = shots.length > 12 ? 4 : 3;
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#1a1a1d;font:600 18px system-ui;color:#ddd;padding:24px}
    .g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:20px}
    figure{margin:0} img{width:100%;display:block;border-radius:6px;outline:1px solid #333}
    figcaption{margin-top:6px} .bad{color:#ff6b6b}</style><div class="g">${shots.map(({ i, out }) => {
      const r = report[i];
      const errs = r.issues.filter((x) => x.level === 'error').length;
      return `<figure><img src="${path.basename(out)}"><figcaption class="${errs ? 'bad' : ''}">${i + 1}${errs ? ` · ${errs} erro(s)` : ''}</figcaption></figure>`;
    }).join('')}</div>`;
  const sheetHtml = path.join(outDir, 'contact-sheet.html');
  writeFileSync(sheetHtml, html);
  const sheet = await browser.newPage({ viewport: { width: cols * 480 + 48, height: 800 }, deviceScaleFactor: 1 });
  await sheet.goto(`file://${sheetHtml}`);
  await sheet.waitForTimeout(150);
  await sheet.screenshot({ path: path.join(outDir, 'contact-sheet.png'), fullPage: true });
}

await browser.close();
marca('folha de contato');
if (args.tempos) { let t = T0; tempos.forEach(([n, at]) => { console.log(`tempo: ${n} ${((at - t) / 1000).toFixed(1)} s`); t = at; }); }

const result = { deck: file, duracao: (Date.now() - T0) / 1000, slides: report, deckIssues, consoleErrors };
writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(result, null, 2));

let errors = 0;
let warns = 0;
let slop = 0;
const tag = (x) => (x.category === 'slop' ? '[IA] ' : '');
console.log(`\nSlidex QA — ${report.length} slides — ${path.relative(process.cwd(), file) || file}${only ? ` — relatório dos slides ${args.slides} (as checagens viram o deck inteiro)` : ''}`);
for (const r of report) {
  if (only && !only.has(r.index - 1)) continue;
  const e = r.issues.filter((x) => x.level === 'error').length;
  const w = r.issues.filter((x) => x.level === 'warn').length;
  errors += e;
  warns += w;
  slop += r.issues.filter((x) => x.category === 'slop').length;
  const mark = e ? '✗' : w ? '!' : '✓';
  console.log(`${mark} ${pad(r.index)}  ${r.title || '(sem título)'}  · ${r.words} palavras${r.hasNotes ? '' : ' · sem notas'}`);
  r.issues.forEach((x) => console.log(`     ${x.level.padEnd(5)} ${tag(x)}${x.msg}${x.rule ? `  (${x.rule})` : ''}`));
}
if (deckIssues.length) {
  console.log('\nDeck inteiro:');
  deckIssues.forEach((x) => {
    if (x.level === 'warn') warns++;
    if (x.category === 'slop') slop++;
    console.log(`     ${x.level.padEnd(5)} ${tag(x)}${x.msg}  (${x.rule})`);
  });
}
if (consoleErrors.length) {
  console.log('\nErros de JavaScript na página:');
  consoleErrors.forEach((m) => console.log(`  ${m}`));
}
console.log(`\n${errors} erro(s), ${warns} aviso(s), ${slop} sinal(is) de visual de IA [IA]${only ? ` nos slides ${args.slides}` : ''}. ${args.rapido ? 'PNGs não refeitos (--rapido)' : `Imagens em ${outDir}${reused ? ` (${shots.length - reused} PNG(s) refeito(s), ${reused} igual(is) ao último snapshot; --refazer refaz todos)` : ''}`} · ${Math.round((Date.now() - T0) / 1000)} s`);
if (slop) console.log('Exceção intencional? Declare no deck: <html data-lint-ignore="regra"> ou no slide, e explique no comentário.');
const strictFail = args.strict && warns > 0;
process.exit(errors || consoleErrors.length || strictFail ? 1 : 0);
