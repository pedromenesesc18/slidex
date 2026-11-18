#!/usr/bin/env node
// Slidex motion review: frozen frames + inventory of one slide entrance or one step.
//
//   node scripts/motion-frames.mjs <deck> <slide> [passo] [--reduced] [--times 0,150,400,800] [--out dir]
//
// passo 0 (padrão) = entrada do slide vindo do anterior; passo k = o k-ésimo clique dentro do slide.
// Saída: <deck>/.slidex/motion/s<N>-p<k>/ com PNGs por instante e inventory.json com avisos.
// 3D e canvas não aparecem em getAnimations(): o tempo deles vem do que a cena/simulação
// declara (api.busy(s) na cena, Slidex.busy(ms) no canvas; busy(0) = "este passo não move nada
// meu"). Sem declaração, o script avisa que o número medido ignora esse movimento. Canvas que
// corre sempre (ampulheta, partículas de fundo) não tem duração: declare data-loop="o que o
// movimento mostra" no canvas (ou num ancestral) e ele sai da conta, como um loop de CSS.
// Slide 1, passo 0 = a ABERTURA do deck (Slidex.goto(0, { opening: true })), como ao abrir.
// Os quadros usam o relógio virtual (qa-clock.mjs): no clique o tempo da página para e avança até
// cada instante — CSS/WAAPI, 3D, canvas e timers juntos (antes o 3D corria em tempo real e
// os quadros dele não batiam com o instante pedido).
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';

import { loadPlaywright, launchBrowser, resolveDeck, openDeck, parseArgs } from './lib.mjs';
import { CLOCK_INIT, hold, advance } from './qa-clock.mjs';
import { deckEngineNote } from './engine-check.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const n = Number(args._[1] || 1);
const k = Number(args._[2] || 0);
const reduced = Boolean(args.reduced);
const times = String(args.times || '0,150,400,800').split(',').map(Number).filter((t) => t >= 0).sort((a, b) => a - b);
const out = path.resolve(args.out || path.join(path.dirname(file), '.slidex', 'motion',
  `s${n}-p${k}${reduced ? '-reduced' : ''}`));
mkdirSync(out, { recursive: true });

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({
  viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5,
  reducedMotion: reduced ? 'reduce' : 'no-preference',
});
await page.addInitScript(CLOCK_INIT);
await openDeck(page, file, '');
const engineNote = deckEngineNote(file);
if (engineNote) console.log(`aviso · ${engineNote}`);

// 1. Estado imediatamente anterior ao clique (sem animações pendentes da abertura).
await page.evaluate(([n, k]) => {
  document.getAnimations().forEach((a) => { if (a.effect.getTiming().iterations !== Infinity) a.finish(); });
  if (k > 0) Slidex.goto(n - 1, { stepTo: k - 1, instant: true });
  else if (n === 1) Slidex.goto(Math.min(1, Slidex.count - 1), { instant: true }); // sai da capa para refazer a abertura
  else Slidex.goto(n - 2, { stepTo: 999, instant: true });           // slide anterior completo
}, [n, k]);
await page.waitForTimeout(300);

// 2. O clique (o tempo da página para logo antes: t = 0 é o clique).
await hold(page);
// Slide 1: a abertura do deck (engines antigos ignoram opening e entram voltando do 2).
if (k === 0 && n === 1) await page.evaluate(() => Slidex.goto(0, { opening: true }));
else await page.keyboard.press('ArrowRight');

// 2b. O que o 3D/canvas declarou (e se há 3D/canvas vivo neste slide).
await page.waitForTimeout(50);
const live = await page.evaluate((n) => {
  const slide = Slidex.slides[n - 1];
  const world = slide.hasAttribute('data-world') && !!document.querySelector('.sx-world canvas');
  const cvs = [...slide.querySelectorAll('canvas')];
  const loops = cvs.filter((c) => c.closest('[data-loop]')).map((c) => c.closest('[data-loop]').dataset.loop || 'sim');
  // busyDeclared: ms do clique até o fim declarado (null = ninguém declarou). Engines antigos: busyFor.
  const decl = 'busyDeclared' in Slidex ? Slidex.busyDeclared : (Slidex.busyFor || null);
  return { busy: decl || 0, declared: decl !== null && decl !== undefined, world, canvases: cvs.length - loops.length, loops };
}, n);

// 3. Congela tudo o que é WAAPI/CSS e inventaria.
const inventory = await page.evaluate((n) => {
  if (window.__sxClock) window.__sxClock.sync();
  const anims = document.getAnimations();
  anims.forEach((a) => a.pause());
  return anims.map((a) => {
    const el = a.effect.target;
    const slide = el && el.closest ? el.closest('.sx-slide') : null;
    const t = a.effect.getTiming();
    const kf = a.effect.getKeyframes();
    const props = [...new Set(kf.flatMap((f) => Object.keys(f)
      .filter((p) => !['offset', 'computedOffset', 'easing', 'composite'].includes(p))))];
    const cls = el && typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '';
    return {
      slide: slide ? Slidex.slides.indexOf(slide) + 1 : 0,
      el: el ? `${el.tagName.toLowerCase()}${cls}${el.dataset && el.dataset.anim ? `[${el.dataset.anim}]` : ''}` : '?',
      kind: a.constructor.name,                 // Animation = engine/WAAPI; CSSAnimation; CSSTransition
      delay: t.delay, duration: Number(t.duration) || 0,
      loop: t.iterations === Infinity,
      // Justified loops: data-loop="motivo" on the element or an ancestor.
      loopWhy: el && el.closest && el.closest('[data-loop]') ? el.closest('[data-loop]').dataset.loop || 'sim' : '',
      easing: t.easing !== 'linear' ? t.easing : (kf[0] && kf[0].easing) || 'linear',
      props,
      blur: kf.map((f) => /blur\((\d+)/.exec(f.filter || '')).filter(Boolean).map((m) => Number(m[1])),
    };
  }).filter((a) => a.slide > 0 && Math.abs(a.slide - n) <= 1)     // ignora a UI do engine e slides distantes
    .filter((a) => !a.loop || a.slide === n);                       // laço do slide vizinho (que sai) não é deste passo
}, n);
writeFileSync(path.join(out, 'inventory.json'), JSON.stringify(inventory, null, 2));

// 4. Avisos mecânicos (o julgamento de sensação continua sendo seu, nos PNGs).
const warn = [];
const finite = inventory.filter((a) => !a.loop);
const settledCss = Math.max(0, ...finite.map((a) => a.delay + a.duration));
const settled = Math.max(settledCss, live.busy);
if ((live.world || live.canvases) && !live.declared) warn.push(`slide com ${live.world ? 'mundo 3D' : `${live.canvases} canvas`} sem duração declarada (api.busy / Slidex.busy; busy(0) se o passo não move nada; canvas que corre sempre: data-loop="motivo" nele): o tempo medido ignora o movimento dele`);
const mine = finite.filter((a) => a.slide === n && a.kind === 'Animation');
const firstStart = Math.min(...mine.map((a) => a.delay));
if (k > 0 && firstStart > 150) warn.push(`passo começa em ${firstStart} ms (resposta ao clique deve ser imediata)`);
if (settled > (k === 0 ? 2500 : 1500)) warn.push(`assenta em ${Math.round(settled)} ms${live.busy > settledCss ? ` (3D/canvas declarou ${live.busy} ms)` : ''} (rotina ≤ 1500; abertura ≤ 2500; simulação até ~2300 com motivo nas notas)`);
const starts = [...new Set(mine.map((a) => a.delay))].sort((a, b) => a - b);
const gaps = starts.slice(1).map((d, i) => d - starts[i]);
for (let i = 2; i < gaps.length; i++) {
  if (gaps[i] === gaps[i - 1] && gaps[i] === gaps[i - 2]) { warn.push(`escalonamento uniforme: intervalos de ${gaps[i]} ms`); break; }
}
inventory.forEach((a) => {
  if (a.loop && a.slide === n && !a.loopWhy) warn.push(`loop infinito em ${a.el} (precisa de motivo: declare data-loop="o que o loop mostra" no elemento)`);
  if (a.blur.some((b) => b >= 20)) warn.push(`blur animado de ${Math.max(...a.blur)} px em ${a.el} (teto: < 20 px)`);
  if (a.props.some((p) => /^(width|height|top|left|right|bottom|margin|padding)/.test(p))) warn.push(`propriedade de layout animada em ${a.el}: ${a.props.join(', ')}`);
  if (/ease-in\b|cubic-bezier\(0\.[4-9]\d*, 0(\.0\d*)?, 1, 1\)/.test(a.easing)) warn.push(`curva que começa devagar em ${a.el}: ${a.easing}`);
});

// 5. Quadros: tempos pedidos + assentado, no relógio virtual (CSS, 3D, canvas e timers juntos).
const settledT = Math.ceil(settled) + 50;
let at = 0;
for (const t of [...times.filter((x) => x < settledT), settledT]) {
  await advance(page, t - at);
  at = t;
  await page.screenshot({ path: path.join(out, `t${String(t).padStart(4, '0')}.png`) });
}
await browser.close();

console.log(`slide ${n}, passo ${k}${reduced ? ' (reduzido)' : ''}: ${inventory.length} animações CSS/WAAPI (~${Math.round(settledCss)} ms)${live.declared ? ` + 3D/canvas declarado ${live.busy} ms` : ''} → assenta em ~${Math.round(settled)} ms`);
live.loops.forEach((why) => console.log(`  · canvas contínuo (data-loop: ${why}) — fora da conta`));
inventory.forEach((a) => console.log(`  s${a.slide} ${a.el.slice(0, 48).padEnd(48)} ${String(a.delay).padStart(5)} +${String(a.duration).padStart(5)}${a.loop ? ' ∞' : ''}  ${a.props.join(',')}  ${a.easing}`));
warn.forEach((w) => console.log(`  ! ${w}`));
console.log(`→ ${out}`);
