#!/usr/bin/env node
// Bundles a deck into ONE self-contained .html file (engine, theme and local assets inlined).
// Remote web fonts (Google Fonts via <link> or a theme's @import) are downloaded and embedded
// as data: URIs (woff2; only the latin, latin-ext, symbols and math subsets by default), so the
// file keeps its typography offline. Without internet the font links stay and a warning is
// printed; the bundle is still written. Other remote URLs (CDNs) stay as links.
// Downloads use Node's fetch, or curl (which honors HTTPS_PROXY) when a proxy is configured or
// fetch fails.
//
//   node scripts/bundle.mjs <deck> [--out file.html] [--no-images] [--no-fonts]
//                                  [--font-subsets latin,latin-ext|all]

import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { resolveDeck, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const file = resolveDeck(args._[0]);
const dir = path.dirname(file);
const out = path.resolve(args.out || path.join(dir, `${path.basename(dir)}.bundle.html`));

const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff',
};
const isLocal = (u) => u && !/^(https?:|data:|\/\/|#|mailto:)/i.test(u);
const dataUri = (abs) => `data:${MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream'};base64,${readFileSync(abs).toString('base64')}`;

// Relative url(...) in CSS -> data: URI, resolved from cssDir. Also accepts the quotes HTML
// attributes encode as entities (style="background: url(&quot;a.jpg&quot;)"). The query/hash
// is ignored to find the file. `quote` wraps the data: URI (base64 has no quotes): pass the
// opposite of the attribute's own quote.
function inlineCssUrls(css, cssDir, count, quote = '"') {
  return css.replace(/url\(\s*(&quot;|&#39;|&#x27;|['"]?)([^)'"]*?)\1\s*\)/gi, (m, q, u) => {
    u = u.trim();
    if (!isLocal(u)) return m;
    let rel = u.replace(/[?#].*$/, '');
    try { rel = decodeURI(rel); } catch { /* keep as written */ }
    const abs = path.resolve(cssDir, rel);
    if (!existsSync(abs) || !statSync(abs).isFile()) return m;
    if (count) inlined++;
    return `url(${quote}${dataUri(abs)}${quote})`;
  });
}

let html = readFileSync(file, 'utf8');
let inlined = 0;

// The deck's own CSS (<style> blocks and style="" attributes) points at files relative to the
// deck folder. Done first, before stylesheets and scripts are inlined, so the CSS that comes
// from other folders (already resolved from its own folder) and JS code are not touched.
if (!args['no-images']) {
  html = html.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, open, css, close) => `${open}${inlineCssUrls(css, dir, true)}${close}`);
  html = html.replace(/\bstyle=(?:"([^"]*)"|'([^']*)')/gi, (m, dq, sq) => (dq !== undefined
    ? `style="${inlineCssUrls(dq, dir, true, "'")}"`
    : `style='${inlineCssUrls(sq, dir, true, '"')}'`));
}

html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, (tag) => {
  const href = (tag.match(/href=["']([^"']+)["']/i) || [])[1];
  if (!isLocal(href)) return tag;
  const abs = path.resolve(dir, href);
  if (!existsSync(abs)) return tag;
  inlined++;
  // Each file becomes its own <style>, so a theme's leading @import stays valid.
  const css = inlineCssUrls(readFileSync(abs, 'utf8'), path.dirname(abs));
  return `<style data-src="${href}">\n${css}\n</style>`;
});

html = html.replace(/<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi, (tag, pre, src, post) => {
  if (!isLocal(src)) return tag;
  const abs = path.resolve(dir, src);
  if (!existsSync(abs)) return tag;
  inlined++;
  const js = readFileSync(abs, 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script${pre}${post} data-src="${src}">\n${js}\n</script>`;
});

if (!args['no-images']) {
  // Every src/poster of the tag (a <video> usually has both).
  html = html.replace(/<(?:img|source|video)\b[^>]*>/gi, (tag) => tag.replace(/\b(src|poster)=(["'])([^"']+)\2/gi, (m, attr, q, u) => {
    if (!isLocal(u)) return m;
    const abs = path.resolve(dir, u);
    if (!existsSync(abs)) return m;
    inlined++;
    return `${attr}=${q}${dataUri(abs)}${q}`;
  }));
}

// 3D scenes: the engine loads Three.js from vendor/three.src.js next to slidex.js, which no
// longer exists once inlined — so inline that file too, before the engine, and it works offline.
if (/data-scene=/.test(html) && !html.includes('data-src="vendor/three.src.js"')) {
  const engineSrc = (readFileSync(file, 'utf8').match(/<script\b[^>]*src=["']([^"']*slidex\.js)["']/i) || [])[1];
  const three = engineSrc && path.resolve(dir, path.dirname(engineSrc), 'vendor/three.src.js');
  if (three && existsSync(three)) {
    const js = readFileSync(three, 'utf8').replace(/<\/script/gi, '<\\/script');
    html = html.replace(/<script\s+data-src="[^"]*slidex\.js"/i, (m) => `<script data-src="vendor/three.src.js">\n${js}\n</script>\n${m}`);
    inlined++;
  }
}

// ---- Remote web fonts -> embedded @font-face (data: URIs) ----
const FONT_CSS = /^https?:\/\/(fonts\.googleapis\.com|fonts\.bunny\.net|api\.fontshare\.com)\//i;
const FONT_HOSTS = /^https?:\/\/(fonts\.(googleapis|gstatic)\.com|fonts\.bunny\.net|api\.fontshare\.com|cdn\.fontshare\.com)\b/i;
// Chrome UA: Google only serves woff2 + unicode-range subsets to browsers it recognizes.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const KEEP_SUBSETS = String(args['font-subsets'] || 'latin,latin-ext,symbols,math').split(',').map((x) => x.trim().toLowerCase());
const FONT_MIME = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };
const IMPORT_RE = /@import\s+(?:url\(\s*(['"]?)([^'")]+)\1\s*\)|(['"])([^'"]+)\3)[^;]*;/gi;
const viaProxy = !!(process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY;

async function viaFetch(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}
function viaCurl(url) {
  const r = spawnSync('curl', ['-sSfL', '--max-time', '30', '-A', UA, url], { maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(String(r.stderr).trim() || `curl saiu com ${r.status}`);
  return r.stdout;
}
async function download(url) {
  // Node's fetch ignores HTTPS_PROXY; curl honors it. Try the likelier one first, then the other.
  const order = viaProxy ? [viaCurl, viaFetch] : [viaFetch, viaCurl];
  let err;
  for (const fn of order) {
    try { return await fn(url); } catch (e) { err = e; }
  }
  throw err;
}

// Google's CSS: "/* latin */\n@font-face {...}" per subset. Blocks without a subset comment stay.
function keepSubsets(css) {
  if (KEEP_SUBSETS.includes('all')) return css;
  return css.replace(/\/\*\s*([^*]+?)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g, (m, subset, block) => (KEEP_SUBSETS.includes(subset.toLowerCase()) ? m : ''));
}

const fontStats = { files: 0, bytes: 0, failed: [] };
const fontCache = new Map(); // css url -> Promise<string|null>
function embedFontCss(cssUrl) {
  if (!fontCache.has(cssUrl)) {
    fontCache.set(cssUrl, (async () => {
      try {
        const css = keepSubsets((await download(cssUrl)).toString('utf8'));
        const urls = [...new Set([...css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)].map((m) => m[2]).filter((u) => /^https?:/i.test(u)))];
        const files = new Map();
        for (let i = 0; i < urls.length; i += 8) {
          await Promise.all(urls.slice(i, i + 8).map(async (u) => {
            const buf = await download(u);
            const ext = (u.split('?')[0].match(/\.(\w+)$/) || [])[1]?.toLowerCase();
            files.set(u, `data:${FONT_MIME[ext] || 'font/woff2'};base64,${buf.toString('base64')}`);
            fontStats.files++; fontStats.bytes += buf.length;
          }));
        }
        return `/* fontes embutidas de ${cssUrl} */\n${css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => (files.has(u) ? `url("${files.get(u)}")` : m)).trim()}`;
      } catch (e) {
        fontStats.failed.push(`${cssUrl} (${e.message || e})`);
        return null;
      }
    })());
  }
  return fontCache.get(cssUrl);
}

if (!args['no-fonts']) {
  const hrefOf = (tag) => (tag.match(/href=["']([^"']+)["']/i) || [])[1] || '';
  const decode = (u) => u.replace(/&amp;/g, '&');
  const styles = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
  const links = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi;
  // 1. find every remote font stylesheet (<link> in the HTML, @import inside any <style>)
  const wanted = new Set();
  for (const tag of html.match(links) || []) if (FONT_CSS.test(decode(hrefOf(tag)))) wanted.add(decode(hrefOf(tag)));
  for (const st of html.match(styles) || []) for (const m of st.matchAll(IMPORT_RE)) if (FONT_CSS.test(m[2] || m[4])) wanted.add(m[2] || m[4]);
  // 2. download them (and their font files)
  const done = new Map();
  for (const u of wanted) done.set(u, await embedFontCss(u));
  // 3. swap links/@imports for the embedded CSS (failures keep the original reference)
  html = html.replace(links, (tag) => {
    const css = done.get(decode(hrefOf(tag)));
    return css ? `<style data-src="${hrefOf(tag)}">\n${css}\n</style>` : tag;
  });
  html = html.replace(styles, (st) => st.replace(IMPORT_RE, (m, q, u1, q2, u2) => done.get(u1 || u2) || m));
  if (fontStats.failed.length) {
    console.warn('[slidex] AVISO: fontes remotas não embutidas: o HTML único vai depender de internet para a tipografia.');
    for (const f of fontStats.failed) console.warn(`  - ${f}`);
  } else if (wanted.size) {
    // preconnect/preload to the font hosts is useless now
    html = html.replace(/<link\b[^>]*rel=["'](?:preconnect|dns-prefetch|preload)["'][^>]*>\s*/gi, (tag) => (FONT_HOSTS.test(hrefOf(tag)) ? '' : tag));
  }
  if (wanted.size) console.log(`fontes embutidas: ${fontStats.files} arquivos, ${Math.round(fontStats.bytes / 1024)} KB${fontStats.failed.length ? ` (${fontStats.failed.length} de ${wanted.size} folhas de fonte falharam)` : ''}`);
}

writeFileSync(out, html);
const kb = Math.round(Buffer.byteLength(html) / 1024);
console.log(`Arquivo único gerado: ${out} (${kb} KB, ${inlined} recursos embutidos)`);
