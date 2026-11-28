#!/usr/bin/env node
// Slidex · acervo 3D · ferramentas/referencias.mjs — confere as REFERÊNCIAS REAIS de um objeto.
//
// Regra do autor (2026-11-27): antes de criar, pesquisar referências reais do produto. Formato em
// skills/slidex-acervo/references/caminhos.md §0; critério em criterios.md §0. Este verificador lê
// `objetos/<id>/referencias.md` (ou `externos/<id>/referencias.md`) e exige:
//   1. uma TABELA com ≥ 3 linhas de referência, cada uma com URL (http/https, doi) ou "foto … do autor";
//   2. a seção "O que a referência mudou no modelo" não vazia (não vale "…" nem TODO);
//   3. a comparação lado a lado: seção com "lado a lado" no título e conteúdo, ou uma linha que cite
//      "lado a lado" e uma imagem (.png/.jpg) — a imagem fica no scratchpad, não no repositório.
// Item EXTERNO (escaneamento, micro-CT, loja) sem referencias.md: o LICENCA.md com a fonte (URL/DOI)
// do dado conta como referência (a forma É o dado real).
//
//   node acervo/ferramentas/referencias.mjs <id> [<id>…]     reprova (código 1) se algum não passar
//   node acervo/ferramentas/referencias.mjs --todos           tabela de quem tem / não tem (backlog: sai 0)
//   node acervo/ferramentas/referencias.mjs --todos --estrito reprova se algum não tiver
//   --raiz <pasta>   outro acervo (a pasta que tem objetos/ e externos/; teste do esqueleto)
//
// Para os conferir.mjs (ESM):
//   import { conferirReferencias } from '../../ferramentas/referencias.mjs';
//   const r = conferirReferencias('<id>');   // → { id, ok, arquivo, tipo, linhas, mudou, ladoALado, problemas: [] }
//   log(`- Referências reais (${r.arquivo}): ${confere(r.ok)} ${r.resumo}`);
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN_LINHAS = 3;
const URL = /(https?:\/\/\S+|\bdoi:\s*\S+|\bdoi\.org\/\S+)/i;
const FOTO_AUTOR = /foto[^|]*\bdo autor\b/i;
const VAZIO = /^[\s\-*•>.…]*$|^[\s\-*]*(TODO|…|\.\.\.)/i;

// seções: título (sem #) → linhas até o próximo título
function secoes(txt) {
  const out = []; let atual = null;
  txt.split('\n').forEach((l) => {
    const m = l.match(/^#{1,6}\s+(.*)$/);
    if (m) { atual = { titulo: m[1].trim(), linhas: [] }; out.push(atual); } else if (atual) atual.linhas.push(l);
  });
  return out;
}
const temConteudo = (linhas) => linhas.some((l) => l.trim() && !VAZIO.test(l.trim()));

// linhas de tabela que são referências (sem o cabeçalho e o separador de cada tabela)
function linhasDeReferencia(txt) {
  const L = txt.split('\n'); const refs = [];
  for (let i = 0; i < L.length; i++) {
    const l = L[i].trim();
    if (!l.startsWith('|')) continue;
    if (/^\|[\s|:-]+\|?$/.test(l)) continue;                                      // separador
    if (i + 1 < L.length && /^\|[\s|:-]+\|?$/.test(L[i + 1].trim())) continue;     // cabeçalho
    const cel = l.split('|').slice(1, -1).map((c) => c.trim());
    if (cel.length > 1 && /^(…|\.\.\.|TODO.*)?$/i.test(cel[1])) continue;               // linha do modelo, por preencher
    if (URL.test(l) || FOTO_AUTOR.test(l)) refs.push(l);
  }
  return refs;
}

export function analisarTexto(txt) {
  const problemas = [];
  const refs = linhasDeReferencia(txt);
  if (refs.length < MIN_LINHAS) problemas.push(`tabela com ${refs.length} referência(s) com URL ou "foto do autor" (mínimo ${MIN_LINHAS})`);
  const S = secoes(txt);
  const mud = S.find((s) => /o que a refer[êe]ncia (mudou|alterou)/i.test(s.titulo));
  const mudou = Boolean(mud && temConteudo(mud.linhas));
  if (!mud) problemas.push('falta a seção "O que a referência mudou no modelo"');
  else if (!mudou) problemas.push('a seção "O que a referência mudou no modelo" está vazia');
  const lad = S.find((s) => /lado a lado/i.test(s.titulo));
  const linhaLAL = txt.split('\n').some((l) => !/^#/.test(l) && /lado a lado/i.test(l) && /\.(png|jpe?g|webp)\b/i.test(l));
  const ladoALado = Boolean((lad && temConteudo(lad.linhas)) || linhaLAL);
  if (!ladoALado) problemas.push('falta a comparação lado a lado (seção "Comparação lado a lado" com a imagem e o que ainda diverge)');
  return { linhas: refs.length, mudou, ladoALado, problemas, ok: problemas.length === 0 };
}

// Confere um id: objetos/<id>/referencias.md → externos/<id>/referencias.md → externos/<id>/LICENCA.md
export function conferirReferencias(id, { raiz = ACERVO } = {}) {
  const cand = [['objetos', 'referencias.md'], ['externos', 'referencias.md']];
  for (const [pasta, f] of cand) {
    const arq = path.join(raiz, pasta, id, f);
    if (!existsSync(arq)) continue;
    const r = analisarTexto(readFileSync(arq, 'utf8'));
    return { id, tipo: 'referencias.md', arquivo: path.relative(raiz, arq), ...r, resumo: r.ok ? `(${r.linhas} referências; mudou; lado a lado)` : `— ${r.problemas.join('; ')}` };
  }
  const lic = path.join(raiz, 'externos', id, 'LICENCA.md');
  if (existsSync(lic)) {
    const t = readFileSync(lic, 'utf8');
    const fonte = t.split('\n').find((l) => /^\|\s*Fonte\s*\|/i.test(l.trim()) && URL.test(l));
    const ok = Boolean(fonte);
    return { id, tipo: 'LICENCA.md (dado externo)', arquivo: path.relative(raiz, lic), linhas: ok ? 1 : 0, mudou: ok, ladoALado: ok, ok,
      problemas: ok ? [] : ['LICENCA.md sem a linha "| Fonte | <URL ou DOI> |"'],
      resumo: ok ? '(a fonte do escaneamento conta como referência)' : '— LICENCA.md sem fonte com URL/DOI' };
  }
  const pastaObj = ['objetos', 'externos'].map((p) => path.join(raiz, p, id)).find((p) => existsSync(p));
  return { id, tipo: null, arquivo: pastaObj ? `${path.relative(raiz, pastaObj)}/referencias.md` : null, linhas: 0, mudou: false, ladoALado: false, ok: false,
    problemas: [pastaObj ? 'sem referencias.md' : `"${id}" não tem pasta em objetos/ nem em externos/`], resumo: '— sem referencias.md' };
}

// todos os ids: os do catálogo + as pastas de objetos/ e externos/ que têm <id>/<id>.js
export function listarIds({ raiz = ACERVO } = {}) {
  // (geradores sem entrada própria no catálogo, como objetos/dente/dente.js, ficam de fora)
  const ids = new Set(); const geradores = new Set();
  const cat = path.join(raiz, 'catalogo.json');
  if (existsSync(cat)) JSON.parse(readFileSync(cat, 'utf8')).objetos.forEach((o) => { ids.add(o.id); [o.gerador, ...(o.depende || [])].filter((x) => x && /\.m?js$/.test(x)).forEach((x) => geradores.add(x)); });
  for (const p of ['objetos', 'externos']) {
    const d = path.join(raiz, p);
    if (!existsSync(d)) continue;
    readdirSync(d).forEach((n) => { const q = path.join(d, n); if (statSync(q).isDirectory() && existsSync(path.join(q, `${n}.js`)) && !geradores.has(`${p}/${n}/${n}.js`)) ids.add(n); });
  }
  return [...ids];
}

// ------------------------------------------------------------------ linha de comando
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
  const raiz = path.resolve(opt('raiz', ACERVO));
  const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--raiz');
  const todos = args.includes('--todos');
  const estrito = args.includes('--estrito');
  if (!todos && !ids.length) { console.error('Uso: node acervo/ferramentas/referencias.mjs <id>… | --todos [--estrito] [--raiz <acervo>]'); process.exit(2); }
  const lista = todos ? listarIds({ raiz }) : ids;
  const res = lista.map((id) => conferirReferencias(id, { raiz }));
  if (todos) {
    console.log('| Objeto | Referências | Linhas | Mudou o modelo | Lado a lado | Arquivo / o que falta |');
    console.log('|---|---|---|---|---|---|');
    res.forEach((r) => console.log(`| ${r.id} | ${r.ok ? 'tem' : '**não tem**'} | ${r.linhas} | ${r.mudou ? 'sim' : 'não'} | ${r.ladoALado ? 'sim' : 'não'} | ${r.ok ? `${r.arquivo}${r.tipo !== 'referencias.md' ? ` (${r.tipo})` : ''}` : r.problemas.join('; ')} |`));
    const faltam = res.filter((r) => !r.ok);
    console.log(`\n${res.length - faltam.length} de ${res.length} com referências reais válidas.${faltam.length ? ` Backlog: ${faltam.map((r) => r.id).join(', ')}${estrito ? ' (--estrito: reprova)' : ' (não reprova sem --estrito)'}.` : ''}`);
    process.exit(estrito && faltam.length ? 1 : 0);
  }
  res.forEach((r) => console.log(`${r.ok ? 'ok   ' : 'FALHA'} ${r.id}: ${r.arquivo || '—'} ${r.resumo}`));
  process.exit(res.every((r) => r.ok) ? 0 : 1);
}
