#!/usr/bin/env node
// Scaffolds a new Slidex deck folder.
//
//   node scripts/new-deck.mjs <dir> [--theme keynote|pitch|aula] [--title "Título"] [--lang pt-BR] [--force]
//
// Creates:
//   <dir>/index.html          → the deck (edit this)
//   <dir>/slidex/             → engine + themes copied from the plugin (portable)
//   <dir>/assets/             → images, videos, generated visuals

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PLUGIN_ROOT, parseArgs } from './lib.mjs';

const args = parseArgs(process.argv.slice(2));
const target = args._[0];
if (!target) {
  console.error('Uso: node scripts/new-deck.mjs <pasta> [--theme aula] [--title "..."]');
  process.exit(1);
}

const themes = readdirSync(path.join(PLUGIN_ROOT, 'themes')).filter((f) => f.endsWith('.css')).map((f) => f.replace(/\.css$/, ''));
const theme = args.theme || 'keynote';
if (!themes.includes(theme)) {
  console.error(`Tema "${theme}" não existe. Disponíveis: ${themes.join(', ')}`);
  process.exit(1);
}

const dir = path.resolve(target);
const index = path.join(dir, 'index.html');
if (existsSync(index) && !args.force) {
  console.error(`Já existe ${index}. Use --force para sobrescrever.`);
  process.exit(1);
}

mkdirSync(path.join(dir, 'assets'), { recursive: true });
cpSync(path.join(PLUGIN_ROOT, 'engine'), path.join(dir, 'slidex'), { recursive: true });
cpSync(path.join(PLUGIN_ROOT, 'themes'), path.join(dir, 'slidex', 'themes'), { recursive: true });

const title = args.title || 'Nova apresentação';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const html = readFileSync(path.join(PLUGIN_ROOT, 'templates', 'deck.html'), 'utf8')
  .replaceAll('{{TITLE}}', esc(title))
  .replaceAll('{{THEME}}', theme)
  .replaceAll('{{LANG}}', args.lang || 'pt-BR');
writeFileSync(index, html);

console.log(`Deck criado em ${dir}
  tema:   ${theme}
  editar: ${index}
  abrir:  file://${index}`);
