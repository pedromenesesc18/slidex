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

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) { args[key] = next; i++; } else args[key] = true;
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
