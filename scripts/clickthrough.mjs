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
// Vazamento entre slides (ao vivo): em cada passo (no modo de movimento reduzido, sem transições),
// nenhum elemento de um slide que NÃO está ativo pode estar pintado na tela. Um filho com
// `visibility: visible` dentro de um slide escondido (o slide usa visibility: hidden) aparece por
// cima de todos os outros slides: FALHA, com o slide de origem e o elemento.
//
// Dependências remotas conhecidas (KaTeX na cdnjs, GLTFLoader/Three na jsdelivr) que não carregam
// sem rede: aviso com o efeito (fórmulas em TeX cru), não "Failed to load resource" sem URL.
// Qualquer outro recurso que falha é erro, com a URL.
// Motor: avisa quando o motor do deck (slidex/slidex.js) é diferente do plugin (engine-check.mjs).
//
//   node scripts/clickthrough.mjs <deck ou arquivo.html> [--online]
import { readFileSync } from 'node:fs';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs } from './lib.mjs';
import { deckEngineNote } from './engine-check.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const singleFile = !/<script\b[^>]*\ssrc=["'][^"']*slidex\.js["']/i.test(readFileSync(file, 'utf8'));
const FONT_HOSTS = /^https?:\/\/(fonts\.(googleapis|gstatic)\.com|fonts\.bunny\.net|api\.fontshare\.com|cdn\.fontshare\.com)\//i;
// Remotos que o engine pede de propósito (o bundle não os embute): o efeito de faltarem.
const KNOWN_REMOTE = [
  { re: /^https?:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/KaTeX\//i, name: 'KaTeX (cdnjs)', effect: 'as fórmulas .sx-math ficam em TeX cru sem internet — troque por SVG/HTML se a aula for offline' },
  { re: /^https?:\/\/cdn\.jsdelivr\.net\/npm\/three@/i, name: 'Three.js/GLTFLoader (jsdelivr)', effect: 'o que vem da CDN (GLTFLoader, modelos) não carrega sem internet' },
];
const engineNote = deckEngineNote(file);
if (engineNote) console.log(`aviso · ${engineNote}`);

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
// Roda na página: elementos de slides inativos que estão pintados na janela.
function leaks() {
  const slides = [...document.querySelectorAll('.sx-deck > .sx-slide')];
  const active = Slidex.slides ? Slidex.slides[Slidex.index] : document.querySelector('.sx-slide.sx-active');
  const W = innerWidth; const H = innerHeight;
  const out = [];
  slides.forEach((s, k) => {
    if (s === active || s.classList.contains('sx-active') || s.classList.contains('sx-leaving')) return;
    const scs = getComputedStyle(s);
    if (scs.display === 'none' || (scs.clipPath && scs.clipPath !== 'none')) return;   // o motor recorta o slide inteiro
    for (const el of s.querySelectorAll('*')) {
      if (el.closest('.sx-notes, script, style, template')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility !== 'visible' || cs.display === 'none' || cs.display === 'contents') continue;
      let op = 1; for (let n = el; n && n !== document.documentElement; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
      if (op < 0.05) continue;
      const r = el.getBoundingClientRect();
      const w = Math.min(r.right, W) - Math.max(r.left, 0); const h = Math.min(r.bottom, H) - Math.max(r.top, 0);
      if (w < 8 || h < 8) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const paints = own || /^(IMG|VIDEO|CANVAS|SVG|svg)$/.test(el.tagName) || getComputedStyle(el).backgroundColor.replace(/\s/g, '') !== 'rgba(0,0,0,0)' || cs.backgroundImage !== 'none';
      if (!paints) continue;
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      out.push({ from: k + 1, el: `<${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}>${(el.textContent || '').trim().slice(0, 30) ? ` “${(el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}”` : ''}` });
      break;                                     // um elemento por slide basta
    }
  });
  return out;
}

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let fail = false;
for (const reduced of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, reducedMotion: reduced });
  const errs = [];
  const fontUrls = [];
  const remote = new Map();
  page.on('request', (r) => { if (FONT_HOSTS.test(r.url())) fontUrls.push(r.url()); });
  page.on('pageerror', (e) => errs.push(e.message));
  // Fonte remota bloqueada é avaliada no relatório de fontes, não como erro de console; remoto
  // conhecido vira aviso com o efeito; o resto é erro, com a URL que falhou.
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const url = m.location().url || '';
    if (FONT_HOSTS.test(url)) return;
    const known = KNOWN_REMOTE.find((k) => k.re.test(url));
    if (known) { remote.set(known.name, known.effect); return; }
    errs.push(/Failed to load resource/.test(m.text()) && url ? `${m.text()} (${url})` : m.text());
  });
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
  const leaked = new Map();
  const checkLeaks = async (where) => {
    for (const l of await page.evaluate(leaks)) {
      const key = `${l.from}|${l.el}`;
      if (!leaked.has(key)) leaked.set(key, { ...l, on: new Set() });
      leaked.get(key).on.add(where);
    }
  };
  if (reduced === 'reduce') await checkLeaks(1);
  for (;;) {
    await page.keyboard.press('ArrowRight'); clicks++;
    await page.waitForTimeout(250);
    // durante a transição o slide que sai ainda tem .sx-active: leia o que entra
    const st = await page.evaluate(() => `${Slidex.index + 1}/${Slidex.step}`);
    if (st === last || clicks > 2000) break;
    last = st;
    // sem transições no modo reduzido: o estado de cada passo já é o assentado
    if (reduced === 'reduce') await checkLeaks(Number(st.split('/')[0]));
  }
  if (leaked.size) {
    fail = true;
    for (const l of leaked.values()) {
      const on = [...l.on].sort((a, b) => a - b);
      console.log(`FALHA · vazamento entre slides: ${l.el} do slide ${l.from} aparece por cima do slide ${on.slice(0, 6).join(', ')}${on.length > 6 ? ` e de mais ${on.length - 6}` : ''} — um filho com visibility: visible fura o visibility: hidden do slide inativo; use visibility: inherit (ou opacity) para esconder/mostrar dentro do slide`);
    }
  }
  const info = await page.evaluate(() => ({
    index: Slidex.index + 1,
    canvases: document.querySelectorAll('.sx-world canvas, .sx-scene canvas').length,
    scenes: document.querySelectorAll('[data-scene]').length,
    // o motor marca com data-sx-no-webgl a cena que não conseguiu desenhar (sem WebGL)
    noWebgl: [...document.querySelectorAll('[data-scene][data-sx-no-webgl]')].map((h) => h.dataset.scene),
    videos: [...document.querySelectorAll('video')].map((v) => v.readyState >= 1),
  }));
  if (reduced === 'no-preference') remote.forEach((effect, name) => console.log(`aviso · ${name} não carrega${args.online ? '' : ' offline'}: ${effect}`));
  if (info.noWebgl.length) {
    // Falha do navegador do teste, não do deck: diga isso, e não repita os erros do Three.js.
    for (let i = errs.length - 1; i >= 0; i--) if (/^THREE\.WebGLRenderer: /.test(errs[i])) errs.splice(i, 1);
    if (reduced === 'no-preference') console.log(`FALHA · sem WebGL neste navegador: a cena 3D ${[...new Set(info.noWebgl)].map((n) => `"${n}"`).join(', ')} não foi desenhada (o motor deixou o lugar vazio e seguiu) — o 3D não foi verificado; rode numa máquina com WebGL`);
  }
  const ok = info.index === total && !errs.length && !info.noWebgl.length && info.canvases >= info.scenes && info.videos.every(Boolean);
  if (!ok) fail = true;
  console.log(`${reduced === 'reduce' ? 'movimento reduzido' : 'normal'}: ${clicks - 1} cliques até o slide ${info.index}/${total} · 3D ${info.canvases}/${info.scenes}${info.noWebgl.length ? ` (${info.noWebgl.length} sem WebGL)` : ''} · vídeos prontos ${info.videos.filter(Boolean).length}/${info.videos.length} · erros: ${errs.length ? errs.join(' | ') : 'nenhum'}`);
  await page.close();
}
await browser.close();
process.exit(fail ? 1 : 0);
