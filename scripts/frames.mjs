#!/usr/bin/env node
// Quadros ao vivo de qualquer slide/passo/instante — o "olho" do ciclo construir → ver → corrigir.
// Diferente do snapshot (estado final, modo PDF), aqui o deck roda de verdade: 3D, vídeo,
// física e transições, chegando ao slide PELO TECLADO, como o apresentador: os slides
// anteriores também entram de verdade (uma coreografia que roda escondida atrás de um slide
// opaco aparece aqui como "já aconteceu").
//
//   node scripts/frames.mjs <deck> 5:0:1300 5:0:2400 9:2:fim [--from 3] [--reduced] [--gap 1500]
//                           [--scale 1] [--out dir] [--grid nome.png] [--online] [--jump] [--real]
//
// Cada alvo é slide:passo:ms (ms depois do último clique). ms = "fim" espera o que ainda falta do
// movimento declarado pelo 3D/simulações (Slidex.busyFor) e das animações CSS/WAAPI finitas
// (getAnimations), + 400 ms; com 3D/canvas sem declaração, 3000 ms.
// RELÓGIO VIRTUAL (padrão): a caminhada roda em tempo real; no último clique o tempo da página
// para e avança exatamente até ms em passos de 1/60 s (3D, canvas, timers e CSS juntos; ver
// qa-clock.mjs). O quadro é o deck em t = ms, mesmo com a GPU lenta do swiftshader (o 3D não
// anda em câmera lenta e a captura demorada não muda o instante). Vídeo continua em tempo real.
// --real volta ao modo antigo (tempo real; o rótulo mostra o intervalo real da captura).
// Slide 1 = a abertura do deck (Slidex.goto(0, { opening: true })): a capa se monta como ao abrir.
// --from K   começa a caminhada pelo teclado no slide K (padrão: dois slides antes do alvo).
// --jump     chega ao slide anterior por salto instantâneo (rápido, mas esconde a entrada dele).
// --reduced  emula movimento reduzido.  --gap  ms entre cliques da caminhada (padrão 1500;
//            --gap 300 testa o apresentador apressado: clique no meio da coreografia).
// --scale    escala da captura (padrão 1). Cada alvo abre uma página nova; se cair, tenta de novo.
// Sem rede por padrão (só fontes, para ver a tipografia real). --grid junta tudo numa imagem.
import path from 'node:path';
import os from 'node:os';
import { mkdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs } from './lib.mjs';
import { CLOCK_INIT, hold, advance } from './qa-clock.mjs';
import { deckEngineNote } from './engine-check.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
// Uma pasta sem index.html (ou um caminho vazio que virou "/") abria a listagem do diretório.
if (!statSync(file).isFile() || !/\.html?$/i.test(file)) {
  console.error(`[slidex] Deck inválido: ${file} — informe a pasta do deck (com index.html) ou o arquivo .html.`);
  process.exit(1);
}
const specs = args._.slice(1);
if (!specs.length || specs.some((s) => !/^\d+(:\d+(:(\d+|fim))?)?$/.test(s))) {
  console.error(`[slidex] Alvos inválidos: ${specs.join(' ') || '(nenhum)'} — use slide:passo:ms (ex.: 5:0:900 5:2:fim).`);
  process.exit(1);
}
const out = path.resolve(args.out || path.join(path.dirname(file), '.slidex', 'frames'));
// Não grava perto da raiz do sistema (/_qa/gap2): quase sempre é uma variável vazia no shell.
// Fora da pasta atual, do deck, da pasta temporária e da home, exige 3 níveis (/a/b/c).
const inside = (dir) => { const r = path.relative(dir, out); return !r.startsWith('..') && !path.isAbsolute(r); };
if (![process.cwd(), path.dirname(file), os.tmpdir(), os.homedir()].filter((d) => path.parse(d).root !== d).some(inside) && out.split(path.sep).filter(Boolean).length < 3) {
  console.error(`[slidex] --out ${out} fica perto da raiz do sistema; confira o caminho (variável vazia no shell?).`);
  process.exit(1);
}
mkdirSync(out, { recursive: true });
const engineNote = deckEngineNote(file);
if (engineNote) console.log(`aviso · ${engineNote}`);

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const gap = Number(args.gap || 1500);
const virtual = !args.real;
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
  if (virtual) await page.addInitScript(CLOCK_INIT);
  await page.goto(`file://${file}`);
  await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
  await page.waitForTimeout(800);
  return page;
}

// Cliques do slide a (início, passo 0) até o slide b (passo 0), contando os passos como o engine:
// números distintos + passos sem número (inclusive os marcadores dos componentes).
const pressesBetween = (page, a, b) => page.evaluate(([a, b]) => {
  let n = 0;
  for (let i = a; i < b; i++) {
    const els = [...Slidex.slides[i].querySelectorAll('[data-step]')];
    const nums = new Set(els.map((e) => e.dataset.step).filter((v) => v !== '' && !isNaN(Number(v))));
    n += nums.size + els.filter((e) => e.dataset.step === '' || isNaN(Number(e.dataset.step))).length + 1;
  }
  return n;
}, [a, b]);

async function capture(spec) {
  const page = await openPage();
  try {
    const where = () => page.evaluate(() => [Slidex.index + 1, Slidex.step]);
    const [ns, ks = '0', mss = '3000'] = spec.split(':');
    const n = Number(ns); const k = Number(ks);
    let walked = 0;
    // O último gesto (clique ou abertura) para o relógio antes de acontecer: t = 0 é o clique.
    const last = async (fn) => { if (virtual) await hold(page); await fn(); };
    const press = () => page.keyboard.press('ArrowRight');
    let presses = k;                                                      // cliques depois de chegar ao slide
    if (args.jump) {
      if (n === 1) { if (k) await page.evaluate(() => Slidex.goto(0)); else await last(() => page.evaluate(() => Slidex.goto(0))); }
      else {
        await page.evaluate((i) => Slidex.goto(i, { stepTo: 999, instant: true }), n - 2);
        await page.waitForTimeout(300);
        if (k) await press(); else await last(press);
      }
    } else if (n === 1) {
      // A abertura do deck, refeita (engines antigos ignoram opening: a capa entra voltando do 2).
      await page.evaluate(() => Slidex.goto(Math.min(1, Slidex.count - 1), { instant: true }));
      await page.waitForTimeout(400);
      const open = () => page.evaluate(() => Slidex.goto(0, { opening: true }));
      if (k) await open(); else await last(open);
    } else {
      // Caminho real: salta para o início da caminhada e anda pelo teclado até o alvo.
      const from = Math.max(1, Math.min(n - 1, Number(args.from || n - 2)));
      await page.evaluate((i) => Slidex.goto(i, { instant: true }), from - 1);
      await page.waitForTimeout(400);
      walked = await pressesBetween(page, from - 1, n - 1);
      presses += walked;
    }
    for (let i = 0; i < presses; i++) {
      await page.waitForTimeout(gap);
      if (i === presses - 1) await last(press); else await press();
    }
    const t0 = Date.now();                                              // o último clique (tempo real)
    let ms = Number(mss);
    if (mss === 'fim') {
      if (!virtual) await page.waitForTimeout(50);
      const r = await page.evaluate((n) => {
        if (window.__sxClock && __sxClock.held) __sxClock.sync();
        const slide = Slidex.slides[n - 1];
        const declared = 'busyDeclared' in Slidex ? Slidex.busyDeclared !== null : Slidex.busyFor > 0;
        const css = Math.max(0, ...document.getAnimations().map((a) => {
          const t = a.effect && a.effect.getTiming();
          if (!t || t.iterations === Infinity) return 0;
          const end = (t.delay || 0) + (Number(t.duration) || 0) * (t.iterations || 1);
          return Math.max(0, end - (Number(a.currentTime) || 0));
        }));
        const drawn = (slide.hasAttribute('data-world') && !!document.querySelector('.sx-world canvas'))
          || [...slide.querySelectorAll('canvas')].some((c) => !c.closest('[data-loop]'));
        return { busy: Slidex.busyFor || 0, declared, css, drawn };
      }, n);
      ms = r.drawn && !r.declared ? Math.max(3000, r.css + 400) : Math.max(r.busy, r.css) + 400;
    }
    let label;
    const [ai, as] = await where();
    const off = ai !== n || as !== k ? ` · ATENÇÃO: parou em ${ai}:${as}` : '';
    const tail = `${args.reduced ? ' · reduzido' : ''}${walked ? ` · ${walked} cliques de caminho` : ''}${off}`;
    const p = path.join(out, `s${n}-p${k}-${mss}${args.reduced ? '-red' : ''}.png`);
    const isClock = virtual && await page.evaluate(() => Boolean(window.__sxClock && __sxClock.held));
    if (isClock) {
      const took = await advance(page, ms);
      const info = await page.evaluate(() => ({
        lazy: typeof Slidex.renderNow === 'function',
        video: [...document.querySelectorAll('video')].some((v) => !v.paused),
      }));
      await page.screenshot({ path: p });
      label = `slide ${n} · passo ${k} · ${mss === 'fim' ? 'fim = ' : ''}t = ${Math.round(ms)} ms após o clique (relógio virtual${info.lazy ? '' : '; motor antigo desenha cada passo: lento'}${info.video ? '; vídeo em tempo real' : ''}; avançado em ${took} ms reais)${tail}`;
    } else {
      await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
      const c0 = Date.now() - t0;
      await page.screenshot({ path: p });
      const c1 = Date.now() - t0;
      // O quadro é do início da captura; a codificação leva o resto. Mostre o intervalo real.
      label = `slide ${n} · passo ${k} · ${mss === 'fim' ? 'fim · ' : ''}tempo real: captura ${c0}–${c1} ms após o clique${tail}`;
    }
    return { p, label };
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
  // Nome solto vai para --out; com pasta (a/b.png), relativo à pasta atual, como qualquer caminho.
  const gp = path.isAbsolute(args.grid) || /[\\/]/.test(args.grid) ? path.resolve(args.grid) : path.join(out, args.grid);
  await grid.screenshot({ path: gp, fullPage: true });
  console.log(`grade: ${gp}`);
}
await browser.close();
shots.forEach((s) => console.log(`${s.label} → ${s.p}`));
console.log(errs.length ? errs.join('\n') : 'sem erros no console');
