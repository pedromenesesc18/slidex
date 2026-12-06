#!/usr/bin/env node
// Mescla no catalogo.json as entradas que o novo-objeto.mjs deixa em objetos/<id>/catalogo.entrada.json.
//
//   node acervo/ferramentas/catalogo-mesclar.mjs <id> [<id>…] | --todos   [--substituir] [--seco]
//        [--catalogo <arquivo.json>] [--raiz <pasta com objetos/>]
//
// - acrescenta cada entrada no fim de "objetos" (a ordem do catálogo é a do index.html);
// - id que já está no catálogo: recusa, a menos que --substituir (troca a entrada inteira, no lugar);
// - confere o mínimo: arquivo, ficha e dependências ("depende") existem; avisa de TODO que sobrou;
// - campos da esteira (dominio, natureza, capacidades): avisa se faltam; com --substituir, uma entrada
//   antiga sem eles herda os do catálogo (não apaga o que a esteira registrou);
// - --seco mostra o que faria, sem gravar; --catalogo / --raiz servem para testar numa cópia.
// Não apaga o catalogo.entrada.json (apague-o depois de mesclar) e não refaz o índice: rode
// `node acervo/ferramentas/indice.mjs` em seguida (index.html e catalogo.js, que o ver.html lê).
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const comValor = new Set(['--catalogo', '--raiz']);
const ids = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && comValor.has(args[i - 1])));
const raiz = path.resolve(opt('raiz', ACERVO));
const arqCatalogo = path.resolve(opt('catalogo', path.join(ACERVO, 'catalogo.json')));
const seco = args.includes('--seco');
const pedidos = args.includes('--todos')
  ? readdirSync(path.join(raiz, 'objetos')).filter((d) => existsSync(path.join(raiz, 'objetos', d, 'catalogo.entrada.json')))
  : ids;
if (!pedidos.length) { console.error('Uso: node acervo/ferramentas/catalogo-mesclar.mjs <id> [<id>…] | --todos [--substituir] [--seco] [--catalogo arq] [--raiz pasta]'); process.exit(1); }
const cat = JSON.parse(readFileSync(arqCatalogo, 'utf8'));
let erros = 0;
for (const id of pedidos) {
  const f = path.join(raiz, 'objetos', id, 'catalogo.entrada.json');
  if (!existsSync(f)) { console.error(`${id}: não achei ${f}`); erros++; continue; }
  const e = JSON.parse(readFileSync(f, 'utf8'));
  if (e.id !== id) { console.error(`${id}: a entrada diz id "${e.id}"`); erros++; continue; }
  const faltam = ['arquivo', 'ficha'].filter((k) => !e[k] || !existsSync(path.join(raiz, e[k])));
  if (faltam.length) { console.error(`${id}: ${faltam.map((k) => `${k} (${e[k]})`).join(', ')} não existe em ${raiz}`); erros++; continue; }
  // depende: ids do catálogo ou caminhos de arquivo (ex.: 'objetos/dente/dente.js', um gerador)
  const semDep = (e.depende || []).filter((d) => (/\.m?js$/.test(d) ? !existsSync(path.join(raiz, d)) : !cat.objetos.some((o) => o.id === d) && !pedidos.includes(d)));
  if (semDep.length) { console.error(`${id}: depende de ${semDep.join(', ')}, que não está no catálogo`); erros++; continue; }
  const todo = JSON.stringify(e).match(/TODO/g);
  if (todo) console.warn(`${id}: atenção, ${todo.length} TODO na entrada (mostra, fonte, poses…) — vão para o index.html assim`);
  const i = cat.objetos.findIndex((o) => o.id === id);
  if (i >= 0 && !args.includes('--substituir')) { console.error(`${id}: já está no catálogo (use --substituir para trocar a entrada)`); erros++; continue; }
  // campos da esteira (dominio, natureza, capacidades): uma entrada antiga sem eles não apaga os do catálogo
  const ESTEIRA = ['dominio', 'natureza', 'capacidades'];
  if (i >= 0) { const herdados = ESTEIRA.filter((k) => e[k] === undefined && cat.objetos[i][k] !== undefined); herdados.forEach((k) => { e[k] = cat.objetos[i][k]; }); if (herdados.length) console.warn(`${id}: ${herdados.join(', ')} mantidos do catálogo (a entrada não os tem)`); }
  const semEsteira = ESTEIRA.filter((k) => e[k] === undefined);
  if (semEsteira.length) console.warn(`${id}: sem ${semEsteira.join(', ')} — node acervo/ferramentas/esteira.mjs conferir vai reprovar (skills/slidex-esteira/references/naturezas.md)`);
  if (i >= 0) cat.objetos[i] = e; else cat.objetos.push(e);
  console.log(`${id}: ${i >= 0 ? 'substituído' : 'acrescentado'}${seco ? ' (seco: nada gravado)' : ''}`);
}
if (!seco && pedidos.length > erros) {
  writeFileSync(arqCatalogo, `${JSON.stringify(cat, null, 2)}\n`);
  console.log(`\n${arqCatalogo} gravado. Agora: node acervo/ferramentas/indice.mjs (index.html e catalogo.js).`);
}
process.exit(erros ? 1 : 0);
