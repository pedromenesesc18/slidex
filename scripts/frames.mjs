#!/usr/bin/env node
// Quadros ao vivo de qualquer slide/passo/instante — o "olho" do ciclo construir → ver → corrigir.
// Diferente do snapshot (estado final, modo PDF), aqui o deck roda de verdade: 3D, vídeo,
// física e transições, chegando ao slide PELO TECLADO, como o apresentador: os slides
// anteriores também entram de verdade (uma coreografia que roda escondida atrás de um slide
// opaco aparece aqui como "já aconteceu").
//
//   node scripts/frames.mjs <deck> 5:0:1300 5:0:2400 9:2:fim [--from 3] [--reduced] [--gap 1500]
//                           [--out dir] [--grid nome.png] [--online] [--jump]
//
// Cada alvo é slide:passo:ms (ms depois do último clique). ms = "fim" espera o movimento
// declarado pelo 3D/simulações (Slidex.busyFor) + 400 ms; sem declaração, 3000 ms.
// --from K   começa a caminhada pelo teclado no slide K (padrão: dois slides antes do alvo).
// --jump     chega ao slide anterior por salto instantâneo (rápido, mas esconde a entrada dele).
// --reduced  emula movimento reduzido.  --gap  ms entre cliques da caminhada (padrão 1500).
// Sem rede por padrão (só fontes, para ver a tipografia real). --grid junta tudo numa imagem.
import path from 'node:path';
import { mkdirSync, readFileSync } from 'node:fs';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const specs = args._.slice(1);
const out = path.resolve(args.out || path.join(path.dirname(file), '.slidex', 'frames'));
mkdirSync(out, { recursive: true });

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, reducedMotion: args.reduced ? 'reduce' : 'no-preference' });
const gap = Number(args.gap || 1500);
const errs = [];
page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
if (!args.online) await page.route(/^https?:/, (r) => (/fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort()));
await page.goto(`file://${file}`);
await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
await page.waitForTimeout(800);

const shots = [];
const where = () => page.evaluate(() => [Slidex.index + 1, Slidex.step]);
for (const spec of specs) {
  const [ns, ks = '0', mss = '3000'] = spec.split(':');
  const n = Number(ns); const k = Number(ks);
  let walked = 0;
  if (args.jump) {
    if (n === 1) await page.evaluate(() => Slidex.goto(0));
    else {
      await page.evaluate((i) => Slidex.goto(i, { stepTo: 999, instant: true }), n - 2);
      await page.waitForTimeout(300);
      await page.keyboard.press('ArrowRight');
    }
  } else if (n === 1) {
    await page.evaluate(() => Slidex.goto(1, { instant: true }));     // a capa entra voltando do 2
    await page.waitForTimeout(400);
    await page.evaluate(() => Slidex.goto(0));
  } else {
    // Caminho real: salta para o início da caminhada e anda pelo teclado até o alvo.
    const from = Math.max(1, Math.min(n - 1, Number(args.from || n - 2)));
    await page.evaluate((i) => Slidex.goto(i, { instant: true }), from - 1);
    await page.waitForTimeout(400);
    for (;;) {
      const [i, st] = await where();
      if (i >= n || walked > 400) break;
      await page.waitForTimeout(gap);
      await page.keyboard.press('ArrowRight'); walked++;
    }
  }
  for (let i = 0; i < k; i++) { await page.waitForTimeout(gap); await page.keyboard.press('ArrowRight'); }
  let ms = Number(mss);
  if (mss === 'fim') {
    await page.waitForTimeout(50);
    const busy = await page.evaluate(() => Slidex.busyFor || 0);
    ms = busy ? busy + 400 : 3000;
  }
  await page.waitForTimeout(ms);
  const [ai, as] = await where();
  const p = path.join(out, `s${n}-p${k}-${mss}${args.reduced ? '-red' : ''}.png`);
  await page.screenshot({ path: p });
  const off = ai !== n || as !== k ? ` · ATENÇÃO: parou em ${ai}:${as}` : '';
  shots.push({ p, label: `slide ${n} · passo ${k} · ${mss === 'fim' ? `fim (${ms} ms)` : `${ms} ms`}${args.reduced ? ' · reduzido' : ''}${walked ? ` · ${walked} cliques de caminho` : ''}${off}` });
}

if (args.grid && shots.length) {
  const cols = shots.length > 4 ? 3 : 2;
  const grid = await browser.newPage({ viewport: { width: 960 * cols, height: 400 } });
  await grid.setContent(`<body style="margin:0;background:#111;color:#ccc;font:14px sans-serif;display:grid;grid-template-columns:repeat(${cols},960px)">${shots.map((s) => `<figure style="margin:0"><div style="padding:4px 8px">${s.label}</div><img src="data:image/png;base64,${readFileSync(s.p).toString('base64')}" style="width:960px;display:block"></figure>`).join('')}</body>`, { waitUntil: 'load' });
  const gp = path.isAbsolute(args.grid) ? args.grid : path.join(out, args.grid);
  await grid.screenshot({ path: gp, fullPage: true });
  console.log(`grade: ${gp}`);
}
await browser.close();
shots.forEach((s) => console.log(`${s.label} → ${s.p}`));
console.log(errs.length ? errs.join('\n') : 'sem erros no console');
