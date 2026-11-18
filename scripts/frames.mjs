#!/usr/bin/env node
// Quadros ao vivo de qualquer slide/passo/instante — o "olho" do ciclo construir → ver → corrigir.
// Diferente do snapshot (estado final, modo PDF), aqui o deck roda de verdade: 3D, vídeo,
// física e transições, chegando ao slide PELO TECLADO, como o apresentador: os slides
// anteriores também entram de verdade (uma coreografia que roda escondida atrás de um slide
// opaco aparece aqui como "já aconteceu").
//
//   node scripts/frames.mjs <deck> 5:0:1300 5:0:2400 9:2:fim [--from 3] [--reduced] [--gap 1500]
//                           [--scale 1] [--out dir] [--grid nome.png] [--online] [--jump]
//
// Cada alvo é slide:passo:ms (ms depois do último clique). ms = "fim" espera o movimento
// declarado pelo 3D/simulações (Slidex.busyFor) + 400 ms; sem declaração, 3000 ms.
// --from K   começa a caminhada pelo teclado no slide K (padrão: dois slides antes do alvo).
// --jump     chega ao slide anterior por salto instantâneo (rápido, mas esconde a entrada dele).
// --reduced  emula movimento reduzido.  --gap  ms entre cliques da caminhada (padrão 1500;
//            --gap 300 testa o apresentador apressado: clique no meio da coreografia).
// --scale    escala da captura (padrão 1). Cada alvo abre uma página nova; se cair, tenta de novo.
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
const gap = Number(args.gap || 1500);
// Escala 1 por padrão: com 0,5, canvas 2D + WebGL derrubavam o renderer do Chromium na captura
// ("Unable to capture screenshot" → "Page crashed"). --scale 0.5 para quadros leves.
const scale = Number(args.scale || 1);
const errs = [];

// Uma página nova por alvo: um alvo não herda estado do anterior, e uma queda não leva os outros.
async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale, reducedMotion: args.reduced ? 'reduce' : 'no-preference' });
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(`console: ${m.text()}`); });
  page.on('crash', () => errs.push('a página caiu (crash do renderer)'));
  if (!args.online) await page.route(/^https?:/, (r) => (/fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.goto(`file://${file}`);
  await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
  await page.waitForTimeout(800);
  return page;
}

async function capture(spec) {
  const page = await openPage();
  try {
    const where = () => page.evaluate(() => [Slidex.index + 1, Slidex.step]);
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
        const [i] = await where();
        if (i >= n || walked > 400) break;
        await page.waitForTimeout(gap);
        await page.keyboard.press('ArrowRight'); walked++;
      }
    }
    for (let i = 0; i < k; i++) { await page.waitForTimeout(gap); await page.keyboard.press('ArrowRight'); }
    const t0 = Date.now();                                              // o último clique
    let ms = Number(mss);
    if (mss === 'fim') {
      await page.waitForTimeout(50);
      const busy = await page.evaluate(() => Slidex.busyFor || 0);
      ms = busy ? busy + 400 : 3000;
    }
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    const [ai, as] = await where();
    const p = path.join(out, `s${n}-p${k}-${mss}${args.reduced ? '-red' : ''}.png`);
    const c0 = Date.now() - t0;
    await page.screenshot({ path: p });
    const c1 = Date.now() - t0;
    // O quadro é do início da captura; a codificação leva o resto. Mostre o intervalo real.
    const off = ai !== n || as !== k ? ` · ATENÇÃO: parou em ${ai}:${as}` : '';
    return { p, label: `slide ${n} · passo ${k} · ${mss === 'fim' ? 'fim · ' : ''}captura ${c0}–${c1} ms após o clique${args.reduced ? ' · reduzido' : ''}${walked ? ` · ${walked} cliques de caminho` : ''}${off}` };
  } finally {
    await page.close().catch(() => {});
  }
}

const shots = [];
for (const spec of specs) {
  try {
    shots.push(await capture(spec));
  } catch (e) {
    console.log(`${spec}: falhou (${String(e.message).split('\n')[0]}); tentando de novo numa página nova…`);
    try { shots.push(await capture(spec)); } catch (e2) { console.log(`${spec}: falhou de novo — ${String(e2.message).split('\n')[0]}. Tente --scale 1 (padrão), menos canvas internos (S = min(2, devicePixelRatio)) ou --online.`); }
  }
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
