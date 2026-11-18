#!/usr/bin/env node
// Quadros ao vivo de qualquer slide/passo/instante — o "olho" do ciclo construir → ver → corrigir.
// Diferente do snapshot (estado final, modo PDF), aqui o deck roda de verdade: 3D, vídeo,
// física e transições, chegando ao slide pelo teclado como o apresentador.
//
//   node scripts/frames.mjs <deck> 5:0:1300 5:0:2400 9:2:3000 [--out dir] [--grid nome.png] [--online]
//
// Cada alvo é slide:passo:ms (ms depois do último clique). Sem rede por padrão (só fontes),
// para garantir que o deck funciona offline. --grid junta tudo numa imagem para comparar.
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
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 });
const errs = [];
page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
if (!args.online) await page.route(/^https?:/, (r) => (/fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort()));
await page.goto(`file://${file}`);
await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
await page.waitForTimeout(800);

const shots = [];
for (const spec of specs) {
  const [n, k = 0, ms = 3000] = spec.split(':').map(Number);
  if (n === 1) await page.evaluate(() => Slidex.goto(0));
  else {
    await page.evaluate((i) => Slidex.goto(i, { stepTo: 999, instant: true }), n - 2);
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowRight');
  }
  for (let i = 0; i < k; i++) { await page.waitForTimeout(1600); await page.keyboard.press('ArrowRight'); }
  await page.waitForTimeout(ms);
  const p = path.join(out, `s${n}-p${k}-${ms}.png`);
  await page.screenshot({ path: p });
  shots.push({ p, label: `slide ${n} · passo ${k} · ${ms} ms` });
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
