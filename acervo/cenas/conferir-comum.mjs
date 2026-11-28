// Slidex · acervo 3D · cenas/conferir-comum.mjs — o que as conferências das cenas prontas têm em comum
// (Node, ESM). Cada cenas/<id>/conferir.mjs monta a cena no 36 e no 46 e, em CADA PASSO, confere o
// encaixe com ferramentas/encaixe.mjs (nada fora do lugar). Este módulo:
//   carregarCena(id)            → { THREE, A, cena }   carrega, pelo catálogo das cenas, os objetos, os
//                                 dois dentes, a máquina (cenas.js) e a cena (como o usar.mjs no deck)
//   camadasDoDente(D, { preparado }) → { dente, polpa, livre }  distâncias assinadas (mm, < 0 dentro) do módulo
//                                 do dente: dente (esmalte ∪ dentina ∪ polpa), polpa (espaço do canal; com
//                                 preparado, o do canal preparado) e livre (cavidade de acesso/fora = −∞,
//                                 senão o espaço do canal)
//   percorrer(c, i, cada, { dt, max, cadaQuadros })   anima do passo i − 1 ao i em quadros de dt,
//                                 chamando cada(t) a cada `cadaQuadros` quadros e no fim; devolve a duração
//   posicoes(obj)               → Float32Array com todos os vértices visíveis (no referencial do grupo)
//   maiorDiferenca(a, b)        → maior |a − b| (mm) entre dois retratos (mesmo tamanho) ou Infinity
//   versoes(id)                 → linhas markdown: cada arquivo conferido (cena, máquina, gerador de dente,
//                                 dentes, objetos) com o nível no catálogo e a impressão digital (sha256)
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarAcervo, ACERVO } from '../ferramentas/encaixe.mjs';

export const CENAS = path.dirname(fileURLToPath(import.meta.url));
export const catalogoCenas = () => JSON.parse(readFileSync(path.join(CENAS, 'catalogo.json'), 'utf8'));

export async function carregarCena(id) {
  const cat = catalogoCenas();
  const c = cat.cenas.find((x) => x.id === id);
  if (!c) throw new Error(`[cenas] "${id}" não está em acervo/cenas/catalogo.json`);
  const lista = [...(c.materiais || []), 'objetos/dente/dente.js', 'dente-36', 'dente-46', ...c.objetos, 'cenas/cenas.js', c.arquivo];
  const { THREE, A } = await carregarAcervo(lista);
  return { THREE, A, cena: A.cenas[id], entrada: c };
}

export function camadasDoDente(D, { preparado = false } = {}) {
  const o = new Float64Array(D.NCAMPOS);
  // preparado: o espaço do canal é o do canal PREPARADO (natural ∪ volume da lima 25/.08 no CT,
  // campoCanalPreparado da espécie, configuração padrão do gerador — a das cenas)
  const canal = preparado ? (x, y, z) => { D.campoCanalPreparado(x, y, z, o); return o[3]; } : (x, y, z) => { D.campo(x, y, z, o); return o[3]; };
  return {
    dente: (x, y, z) => { D.campo(x, y, z, o, 0); return o[0]; },
    polpa: canal,   // sem `so`: todos os campos (com 0, só o[0]); no preparado, o espaço do canal
    livre: (x, y, z) => { D.campoAcesso(x, y, z, o); if (o[0] > 0) return -Infinity; return canal(x, y, z); },
  };
}

export function percorrer(c, i, cada, { dt = 1 / 30, max = 30, cadaQuadros = 6 } = {}) {
  const d = c.passo(i);
  let t = 0; let k = 0;
  while (t < max) {
    c.atualizar(dt); t += dt; k++;
    if (cada && k % cadaQuadros === 0) cada(t);
    if (c.ocupado() <= 1e-6 && t > d) break;
  }
  for (let j = 0; j < 3; j++) c.atualizar(dt);
  if (cada) cada(t);
  return { duracao: d, t };
}

export function posicoes(obj) {
  const out = [];
  obj.updateMatrixWorld(true);
  obj.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    for (let q = o; q; q = q.parent) if (!q.visible) return;
    const P = o.geometry.attributes.position.array; const e = o.matrixWorld.elements;
    for (let v = 0; v < P.length; v += 3) {
      const x = P[v]; const y = P[v + 1]; const z = P[v + 2];
      out.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    }
  });
  return Float32Array.from(out);
}
export function maiorDiferenca(a, b) {
  if (a.length !== b.length) return Infinity;
  let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i]));
  return m;
}
export { ACERVO };

export function versoes(id) {
  const c = catalogoCenas().cenas.find((x) => x.id === id);
  const cat = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
  const sha = (rel) => createHash('sha256').update(readFileSync(path.join(ACERVO, rel))).digest('hex').slice(0, 12);
  const L = ['| Arquivo | Nível | sha256 (12) |', '|---|---|---|'];
  [['cena', c.arquivo], ['máquina das cenas', 'cenas/cenas.js'], ['gerador de dente', 'objetos/dente/dente.js']].forEach(([n, f]) => L.push(`| ${n}: \`${f}\` | — | ${sha(f)} |`));
  ['dente-36', 'dente-46', ...c.objetos].forEach((o) => { const e = cat.objetos.find((x) => x.id === o); L.push(`| ${o}: \`${e.arquivo}\` | ${e.nivel} | ${sha(e.arquivo)} |`); });
  return L;
}
