#!/usr/bin/env node
// Copia um objeto do acervo (e o que ele precisa) para dentro de um deck, e imprime as tags <script>.
//
//   node acervo/ferramentas/usar.mjs <deck> <objeto> [<objeto>…] [--hdri studio_small_03[,monochrome_studio_02]]
//
// O deck fica autocontido (abre do disco, sem rede; o bundle.mjs embute tudo no HTML único):
//   <deck>/acervo/nucleo/nucleo.js, materiais/, luz/estudio.js, luz/hdri/<id>.hdr.js, render/render.js,
//   objetos/<objeto>/<objeto>.js  — e os addons do three em <deck>/slidex/vendor/addons/ (se faltarem).
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [deckArg, ...objetos] = pos;
if (!deckArg || !objetos.length) { console.error('Uso: node acervo/ferramentas/usar.mjs <deck> <objeto> [--hdri id]'); process.exit(1); }
const deck = path.resolve(deckArg);
if (!existsSync(path.join(deck, 'index.html'))) { console.error(`${deck}: não achei index.html (crie com scripts/new-deck.mjs)`); process.exit(1); }
const catalogo = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));

const copiar = (rel) => {
  const de = path.join(ACERVO, rel); const para = path.join(deck, 'acervo', rel);
  mkdirSync(path.dirname(para), { recursive: true });
  cpSync(de, para);
  return `acervo/${rel}`;
};
const tags = [];
// addons do three: o deck pode ter sido criado antes deles existirem
const addonsDeck = path.join(deck, 'slidex', 'vendor', 'addons');
if (!existsSync(path.join(addonsDeck, 'registro.js'))) cpSync(path.join(RAIZ, 'engine', 'vendor', 'addons'), addonsDeck, { recursive: true });
const deps = JSON.parse(readFileSync(path.join(addonsDeck, 'dependencias.json'), 'utf8'));
const addons = new Set();
const precisa = new Set();
objetos.forEach((id) => {
  const item = catalogo.objetos.find((o) => o.id === id);
  if (!item) { console.error(`"${id}" não está no catálogo (${catalogo.objetos.map((o) => o.id).join(', ')})`); process.exit(1); }
  (item.addons || []).forEach((a) => precisa.add(a));
});
// render ultra + luz: os passes e o carregador de HDRI
['postprocessing/EffectComposer', 'postprocessing/RenderPass', 'postprocessing/OutputPass', 'postprocessing/GTAOPass',
  'postprocessing/BokehPass', 'postprocessing/UnrealBloomPass', 'postprocessing/SMAAPass', 'loaders/RGBELoader'].forEach((a) => precisa.add(a));
precisa.forEach((a) => (deps[a] || [a]).forEach((d) => addons.add(d)));
tags.push('<script src="slidex/vendor/addons/registro.js"></script>');
[...addons].forEach((a) => tags.push(`<script src="slidex/vendor/addons/${a}.js"></script>`));
['nucleo/nucleo.js', 'materiais/materiais.js', 'luz/estudio.js', 'render/render.js'].forEach((f) => tags.push(`<script src="${copiar(f)}"></script>`));
(opt('hdri', 'studio_small_03')).split(',').filter(Boolean).forEach((h) => tags.push(`<script src="${copiar(`luz/hdri/${h}.hdr.js`)}"></script>`));
objetos.forEach((id) => tags.push(`<script src="${copiar(`objetos/${id}/${id}.js`)}"></script>`));
console.log(`Acervo copiado para ${path.join(deck, 'acervo')}. Cole DEPOIS de <script src="slidex/slidex.js"> e ANTES da sua cena:\n`);
console.log(tags.join('\n'));
