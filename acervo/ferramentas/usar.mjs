#!/usr/bin/env node
// Copia objetos do acervo (e tudo o que eles precisam) para dentro de um deck, e imprime as tags <script>.
//
//   node acervo/ferramentas/usar.mjs <deck> <objeto> [<objeto>…] [--hdri studio_small_03[,monochrome_studio_02]] [--sem-malhas]
//   node acervo/ferramentas/usar.mjs <deck> cena:<id> [cena:<id>…] [--dente dente-36,dente-46]
//
// CENA PRONTA (acervo/cenas/catalogo.json): `cena:<id>` copia a cena com TODAS as dependências — os
// objetos dela (e os deles), o dente (dente-36 por padrão; --dente dente-46 ou dente-36,dente-46 para
// montar nos dois), a máquina comum cenas/cenas.js e o arquivo da cena, nessa ordem. Mistura com
// objetos avulsos: `usar.mjs <deck> cena:isolamento lima-niti`.
//
// O que vai junto, conforme a entrada do objeto em acervo/catalogo.json:
//   - sempre: nucleo/nucleo.js, materiais/materiais.js (biblioteca comum), luz/estudio.js, render/render.js,
//     luz/hdri/<id>.hdr.js e os addons do three em <deck>/slidex/vendor/addons/ (se faltarem);
//   - "materiais": o arquivo de materiais da FAMÍLIA (materiais/instrumentos.js, isolamento.js, arcada.js);
//   - "depende": outros objetos do acervo, copiados e carregados ANTES (ex.: lima-k → lima-niti;
//     tomografia → dente-36 e arcada; grampo e lençol → dente-36), em qualquer profundidade; ou
//     ARQUIVOS (.js) que vão antes (o gerador de dente, objetos/dente/dente.js, para dente-36 e dente-46);
//   - "semMalhasDe": dependências de que só o código vai (o dente-46 usa a espécie do dente-36, não as
//     malhas dele): as malhas pré-geradas delas não são copiadas, a não ser que você as peça também;
//   - "malhasPreGeradas": as malhas já geradas (.malha.js; o deck abre sem esperar a malha). --sem-malhas pula.
//   - "opcional": objetos que este USA se estiverem no deck, sem depender deles (a lima-niti segue os canais
//     do dente-36 só se o deck também tiver o dente: peça os dois, `usar.mjs <deck> dente-36 lima-niti`).
// O deck fica autocontido (abre do disco, sem rede; o bundle.mjs embute tudo no HTML único).
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const comValor = new Set(['--hdri', '--dente']);
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && comValor.has(args[i - 1])));
const [deckArg, ...pedidos] = pos;
if (!deckArg || !pedidos.length) { console.error('Uso: node acervo/ferramentas/usar.mjs <deck> <objeto>|cena:<id> […] [--hdri id] [--sem-malhas] [--dente dente-36,dente-46]'); process.exit(1); }
const deck = path.resolve(deckArg);
if (!existsSync(path.join(deck, 'index.html'))) { console.error(`${deck}: não achei index.html (crie com scripts/new-deck.mjs)`); process.exit(1); }
const catalogo = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
const item = (id, quem) => {
  const o = catalogo.objetos.find((x) => x.id === id);
  if (!o) { console.error(`"${id}"${quem ? ` (dependência de ${quem})` : ''} não está no catálogo (${catalogo.objetos.map((x) => x.id).join(', ')})`); process.exit(1); }
  return o;
};

// ordem de carga: cada objeto depois das suas dependências (busca em profundidade; ciclo = erro).
// Uma dependência pode ser um ARQUIVO (termina em .js: o gerador de dente, objetos/dente/dente.js) em
// vez de um id. "semMalhasDe": dependências de que o objeto só usa o código/dados (o dente-46 usa a
// espécie 36, não as malhas do 36): as malhas delas só vão se outro caminho (ou o pedido) as quiser.
const ehArquivo = (x) => /\.m?js$/.test(x);
const ordem = []; const visto = new Map(); const comMalhas = new Set();
const visitar = (id, quem, malhas) => {
  if (malhas) comMalhas.add(id);
  if (visto.get(id) === 'feito') { if (malhas && !ehArquivo(id)) (item(id).depende || []).forEach((d) => !(item(id).semMalhasDe || []).includes(d) && visitar(d, id, true)); return; }
  if (visto.get(id) === 'andando') { console.error(`dependência circular no catálogo: ${quem} → ${id}`); process.exit(1); }
  visto.set(id, 'andando');
  if (!ehArquivo(id)) { const o = item(id, quem); (o.depende || []).forEach((d) => visitar(d, id, malhas && !(o.semMalhasDe || []).includes(d))); }
  visto.set(id, 'feito'); ordem.push(id);
};
// cenas prontas: cena:<id> → os objetos da cena + o(s) dente(s); a cena entra depois de todos
const catCenas = existsSync(path.join(ACERVO, 'cenas', 'catalogo.json')) ? JSON.parse(readFileSync(path.join(ACERVO, 'cenas', 'catalogo.json'), 'utf8')) : { cenas: [] };
const cenasPedidas = [];
const dentesCena = opt('dente', 'dente-36').split(',').filter(Boolean);
const pedidosObj = pedidos.flatMap((p) => {
  if (!p.startsWith('cena:')) return [p];
  const c = catCenas.cenas.find((x) => x.id === p.slice(5));
  if (!c) { console.error(`"${p}": cena não está em acervo/cenas/catalogo.json (${catCenas.cenas.map((x) => `cena:${x.id}`).join(', ')})`); process.exit(1); }
  const fora = dentesCena.filter((d) => !(c.dentes || ['dente-36']).includes(d));
  if (fora.length) { console.error(`cena:${c.id}: --dente ${fora.join(',')} não é um dente desta cena (${(c.dentes || []).join(', ')})`); process.exit(1); }
  cenasPedidas.push(c);
  return [...dentesCena, ...c.objetos];
});
pedidosObj.forEach((id) => visitar(id, null, true));
const objetos = ordem.map((id) => (ehArquivo(id) ? { id, arquivo: id, soArquivo: true } : item(id)));

const copiados = [];
const copiar = (rel) => {
  const de = path.join(ACERVO, rel); const para = path.join(deck, 'acervo', rel);
  if (!existsSync(de)) { console.error(`falta no acervo: ${rel}`); process.exit(1); }
  mkdirSync(path.dirname(para), { recursive: true });
  cpSync(de, para);
  copiados.push(rel);
  return `acervo/${rel}`;
};
const tags = [];
// addons do three: o deck pode ter sido criado antes deles existirem
const addonsDeck = path.join(deck, 'slidex', 'vendor', 'addons');
if (!existsSync(path.join(addonsDeck, 'registro.js'))) cpSync(path.join(RAIZ, 'engine', 'vendor', 'addons'), addonsDeck, { recursive: true });
const deps = JSON.parse(readFileSync(path.join(addonsDeck, 'dependencias.json'), 'utf8'));
const addons = new Set();
const precisa = new Set();
objetos.forEach((o) => (o.addons || []).forEach((a) => precisa.add(a)));
// render ultra + luz: os passes e o carregador de HDRI
['postprocessing/EffectComposer', 'postprocessing/RenderPass', 'postprocessing/OutputPass', 'postprocessing/GTAOPass',
  'postprocessing/BokehPass', 'postprocessing/UnrealBloomPass', 'postprocessing/SMAAPass', 'loaders/RGBELoader'].forEach((a) => precisa.add(a));
precisa.forEach((a) => (deps[a] || [a]).forEach((d) => addons.add(d)));
tags.push('<script src="slidex/vendor/addons/registro.js"></script>');
[...addons].forEach((a) => tags.push(`<script src="slidex/vendor/addons/${a}.js"></script>`));
// núcleo, biblioteca comum, materiais das famílias (cada um uma vez), luz e render
const familias = [...new Set(objetos.map((o) => o.materiais).filter(Boolean))];
['nucleo/nucleo.js', 'materiais/materiais.js', ...familias, 'luz/estudio.js', 'render/render.js'].forEach((f) => tags.push(`<script src="${copiar(f)}"></script>`));
(opt('hdri', 'studio_small_03')).split(',').filter(Boolean).forEach((h) => tags.push(`<script src="${copiar(`luz/hdri/${h}.hdr.js`)}"></script>`));
// objetos (dependências primeiro), cada um com as suas malhas pré-geradas antes
objetos.forEach((o) => {
  if (!args.includes('--sem-malhas') && comMalhas.has(o.id)) Object.values(o.malhasPreGeradas || {}).forEach((m) => tags.push(`<script src="${copiar(m)}"></script>`));
  tags.push(`<script src="${copiar(o.arquivo)}"></script>`);
});
// as cenas: a máquina comum e o arquivo de cada uma, depois dos objetos
if (cenasPedidas.length) [catCenas.base || 'cenas/cenas.js', ...cenasPedidas.map((c) => c.arquivo)].forEach((f) => tags.push(`<script src="${copiar(f)}"></script>`));
const extras = ordem.filter((id) => !pedidosObj.includes(id) && !ehArquivo(id));
// instruções no stderr: o stdout leva SÓ as tags (`usar.mjs … > tags.html` não cola texto no deck —
// a frase com "<script src=…>" colada no HTML abria uma tag e engolia a seguinte)
console.error(`Acervo copiado para ${path.join(deck, 'acervo')} (${copiados.length} arquivos${extras.length ? `; dependências: ${extras.join(', ')}` : ''}${cenasPedidas.length ? `; cenas: ${cenasPedidas.map((c) => `${c.id} (${c.passos.join(' → ')}; dente: ${dentesCena.join(', ')})`).join('; ')}` : ''}).`);
console.error('Cole DEPOIS de <script src="slidex/slidex.js"> e ANTES da sua cena:\n');
console.log(tags.join('\n'));
