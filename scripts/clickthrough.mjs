#!/usr/bin/env node
// Passa a apresentação inteira clicando, como o apresentador, com e sem movimento reduzido,
// SEM internet (só fontes): confirma que nada quebra, que todo passo avança e que 3D e
// vídeos carregam. Rode antes de entregar e depois de cada rodada de correções.
//
//   node scripts/clickthrough.mjs <deck ou arquivo.html> [--online]
import { loadPlaywright, launchBrowser, resolveDeck, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let fail = false;
for (const reduced of ['no-preference', 'reduce']) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, reducedMotion: reduced });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  if (!args.online) await page.route(/^https?:/, (r) => (/fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.goto(`file://${file}`);
  await page.evaluate(() => (window.Slidex && Slidex.ready ? Slidex.ready() : null));
  await page.waitForTimeout(800);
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
