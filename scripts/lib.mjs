// Shared helpers for Slidex scripts.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = ['playwright', 'playwright-core', '@playwright/test'];
  for (const name of candidates) {
    try {
      return require(name);
    } catch (_) { /* try next */ }
    try {
      return createRequire(path.join(process.cwd(), 'noop.js'))(name);
    } catch (_) { /* try next */ }
  }
  console.error(
    '\n[slidex] Playwright não encontrado.\n' +
    '  Instale com:  npm i -D playwright && npx playwright install chromium\n'
  );
  process.exit(2);
}

// GPU de verdade × SwiftShader. Padrão: SwiftShader (software, igual em qualquer máquina e na nuvem:
// é o que os portões usam). SLIDEX_GPU=1 no ambiente, ou --gpu na linha de comando, usa a placa de
// vídeo (ANGLE D3D11 no Windows, Metal no macOS, GL do sistema no Linux): é o que mostra o ultra de
// verdade (sombras 4096, GTAO, DOF, supersampling) e em tempo real. Conferido numa RTX 3060 Laptop
// (2026-12-06): com d3d11 até o headless-shell do Playwright dá "ANGLE (NVIDIA … Direct3D11)".
export const USAR_GPU = process.env.SLIDEX_GPU === '1' || process.argv.includes('--gpu');
export function argsGL(gpu = USAR_GPU) {
  if (!gpu) return ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const angle = { win32: ['--use-angle=d3d11'], darwin: ['--use-angle=metal'] }[process.platform] || [];
  return [...angle, '--enable-gpu', '--ignore-gpu-blocklist'];
}
// O renderer WebGL que a página recebeu de fato (para conferir que a GPU não caiu para software).
export async function rendererGL(page) {
  return page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return 'sem WebGL2';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
}

export async function launchBrowser(chromium, opts = {}) {
  const fallback = '/opt/pw-browsers/chromium';
  try {
    return await chromium.launch(opts);
  } catch (err) {
    if (existsSync(fallback)) return chromium.launch({ ...opts, executablePath: fallback, args: [...(opts.args || []), '--no-sandbox'] });
    throw err;
  }
}

export function resolveDeck(input) {
  if (!input) {
    console.error('Uso: informe o caminho do deck (pasta ou arquivo .html).');
    process.exit(1);
  }
  let file = path.resolve(input);
  if (existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html');
  if (!existsSync(file)) {
    console.error(`[slidex] Deck não encontrado: ${file}`);
    process.exit(1);
  }
  return file;
}

export function deckUrl(file, query = '') {
  const url = pathToFileURL(file);
  url.search = query;
  return url.href;
}

// Opções que nunca levam valor (senão "--gpu deck/" engoliria o deck).
const BOOLEANAS = new Set(['gpu']);
export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!BOOLEANAS.has(key) && next && !next.startsWith('--')) { args[key] = next; i++; } else args[key] = true;
    } else args._.push(a);
  }
  return args;
}

export async function openDeck(page, file, query) {
  // Heavy 3D decks can take > 30 s to 'load' on a busy machine: no timeout and never reload
  // (a timeout used to reload the whole deck); then a short wait for the network to settle.
  await page.goto(deckUrl(file, query), { waitUntil: 'load', timeout: 0 });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  await page.evaluate(() => (window.Slidex ? window.Slidex.ready() : document.fonts.ready));
  await page.waitForTimeout(250);
}
