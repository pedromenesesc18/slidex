#!/usr/bin/env node
// Bundles a deck into ONE self-contained .html file (engine, theme and local assets inlined).
// Remote fonts/CDN stay as links, so the file still looks best online.
//
//   node scripts/bundle.mjs <deck> [--out file.html] [--no-images]

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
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

function inlineCssUrls(css, cssDir) {
  return css.replace(/url\((['"]?)([^)'"]+)\1\)/g, (m, q, u) => {
    if (!isLocal(u)) return m;
    const abs = path.resolve(cssDir, u);
    return existsSync(abs) ? `url("${dataUri(abs)}")` : m;
  });
}

let html = readFileSync(file, 'utf8');
let inlined = 0;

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
  html = html.replace(/style=(["'])([^"']*url\([^"']*)\1/gi, (m, q, style) => `style=${q}${inlineCssUrls(style, dir)}${q}`);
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

writeFileSync(out, html);
const kb = Math.round(Buffer.byteLength(html) / 1024);
console.log(`Arquivo único gerado: ${out} (${kb} KB, ${inlined} recursos embutidos)`);
