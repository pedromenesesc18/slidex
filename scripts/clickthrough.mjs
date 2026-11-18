#!/usr/bin/env node
// Passa a apresentação inteira clicando, como o apresentador, com e sem movimento reduzido,
// SEM internet nenhuma (nem fontes): confirma que nada quebra, que todo passo avança, que 3D e
// vídeos carregam e que as fontes usadas pelo deck carregam offline. Rode antes de entregar e
// depois de cada rodada de correções. --online libera a rede (inclusive fontes remotas).
//
// Fontes: pega a primeira família do font-family calculado de cada elemento com texto e testa se
// ela existe de fato (document.fonts + largura medida contra o fallback). Família de @font-face
// ou de link de fonte remota (Google Fonts) que não carrega:
//   - arquivo único (o HTML não carrega o engine por <script src="…slidex.js">, ou seja, é a
//     saída do bundle.mjs): FALHA — rode o bundle com internet para embutir as fontes;
//   - pasta do deck (index.html com o engine em slidex/): só aviso, porque a pasta depende de
//     internet para as fontes e o HTML único as embute.
// Família sem @font-face que não existe nesta máquina (fonte de sistema) só gera aviso.
//
//   node scripts/clickthrough.mjs <deck ou arquivo.html> [--online]
import { readFileSync } from 'node:fs';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const singleFile = !/<script\b[^>]*\ssrc=["'][^"']*slidex\.js["']/i.test(readFileSync(file, 'utf8'));
const FONT_HOSTS = /^https?:\/\/(fonts\.(googleapis|gstatic)\.com|fonts\.bunny\.net|api\.fontshare\.com|cdn\.fontshare\.com)\//i;

// Roda na página: famílias usadas, quais têm @font-face/link remoto e quais estão disponíveis.
async function fontReport(remoteFontUrls) {
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|math|emoji|fangsong|-apple-system|blinkmacsystemfont|inherit|initial)$/i;
  const clean = (f) => f.trim().replace(/^["']|["']$/g, '');
  const used = new Set();
  for (const el of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|CANVAS|VIDEO|SVG)$/i.test(el.tagName)) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const first = clean(getComputedStyle(el).fontFamily.split(',')[0] || '');
    if (first && !GENERIC.test(first)) used.add(first);
  }
  // Famílias declaradas como fonte web: FontFace no documento + family= nas URLs de fonte remota
  // que a página pediu (vindas de fora: o @import de um CSS file:// não é legível daqui).
  const declared = new Set([...document.fonts].map((f) => clean(f.family).toLowerCase()));
  for (const u of [...remoteFontUrls, ...[...document.querySelectorAll('link[href]')].map((l) => l.href)]) {
    for (const m of u.matchAll(/[?&]family=([^&:]+)/g)) declared.add(decodeURIComponent(m[1].replace(/\+/g, ' ')).toLowerCase());
  }
  const sample = 'AaBbÇçãõéê 0123 WMQ@&';
  const canvas = document.createElement('canvas').getContext('2d');
  const width = (font) => { canvas.font = font; return canvas.measureText(sample).width; };
  const out = [];
  for (const fam of used) {
    try { await document.fonts.load(`16px "${fam}"`, sample); } catch (_) { /* segue */ }
    try { await document.fonts.load(`bold 16px "${fam}"`, sample); } catch (_) { /* segue */ }
  }
  await document.fonts.ready;
  for (const fam of used) {
    const faces = [...document.fonts].filter((f) => clean(f.family).toLowerCase() === fam.toLowerCase());
    // disponível = muda a largura em relação a pelo menos um dos fallbacks genéricos
    const available = ['monospace', 'serif', 'sans-serif'].some((g) => Math.abs(width(`48px "${fam}", ${g}`) - width(`48px ${g}`)) > 0.5);
    const errored = faces.length > 0 && faces.every((f) => f.status === 'error');
    out.push({ fam, webfont: declared.has(fam.toLowerCase()), ok: available && !errored });
  }
  return out;
}
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let fail = false;
for (const reduced of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, reducedMotion: reduced });
  const errs = [];
  const fontUrls = [];
  page.on('request', (r) => { if (FONT_HOSTS.test(r.url())) fontUrls.push(r.url()); });
  page.on('pageerror', (e) => errs.push(e.message));
  // Fonte remota bloqueada é avaliada no relatório de fontes, não como erro de console.
  page.on('console', (m) => { if (m.type() === 'error' && !FONT_HOSTS.test(m.location().url || '')) errs.push(m.text()); });
  if (!args.online) await page.route(/^(https?|wss?):/, (r) => r.abort());
  await page.goto(`file://${file}`);
  await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
  await page.waitForTimeout(800);
  if (reduced === 'no-preference') {
    const fonts = await page.evaluate(fontReport, fontUrls);
    const where = args.online ? '' : ' offline';
    const missing = fonts.filter((f) => !f.ok && f.webfont).map((f) => f.fam);
    const system = fonts.filter((f) => !f.ok && !f.webfont).map((f) => f.fam);
    const web = fonts.filter((f) => f.webfont);
    if (!missing.length) console.log(`fontes: ${web.length}/${web.length} carregadas${where}${web.length ? ` (${web.map((f) => f.fam).join(', ')})` : ''}`);
    else if (singleFile) {
      fail = true;
      console.log(`FALHA · fontes que NÃO carregam${where}: ${missing.join(', ')} — rode o bundle com internet para embutir as fontes`);
    } else console.log(`aviso · fontes que NÃO carregam${where}: ${missing.join(', ')} — a pasta depende de internet para as fontes; o HTML único as embute`);
    if (system.length) console.log(`aviso · fontes sem @font-face que não existem nesta máquina (cai no fallback): ${system.join(', ')}`);
  }
  const total = await page.evaluate(() => Slidex.count);
  let clicks = 0; let last = '';
  for (;;) {
    await page.keyboard.press('ArrowRight'); clicks++;
    await page.waitForTimeout(250);
    // durante a transição o slide que sai ainda tem .sx-active: leia o que entra
    const st = await page.evaluate(() => `${Slidex.index + 1}/${Slidex.step}`);
    if (st === last || clicks > 2000) break;
    last = st;
  }
  const info = await page.evaluate(() => ({
    index: Slidex.index + 1,
    canvases: document.querySelectorAll('.sx-world canvas, .sx-scene canvas').length,
    scenes: document.querySelectorAll('[data-scene]').length,
    videos: [...document.querySelectorAll('video')].map((v) => v.readyState >= 1),
  }));
  const ok = info.index === total && !errs.length && info.canvases >= info.scenes && info.videos.every(Boolean);
  if (!ok) fail = true;
  console.log(`${reduced === 'reduce' ? 'movimento reduzido' : 'normal'}: ${clicks - 1} cliques até o slide ${info.index}/${total} · 3D ${info.canvases}/${info.scenes} · vídeos prontos ${info.videos.filter(Boolean).length}/${info.videos.length} · erros: ${errs.length ? errs.join(' | ') : 'nenhum'}`);
  await page.close();
}
await browser.close();
process.exit(fail ? 1 : 0);
