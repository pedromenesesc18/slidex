#!/usr/bin/env node
// Conferência automática do grampo e do lençol sobre o dente-36 do acervo (geometria de verdade).
//
//   node acervo/objetos/grampo/conferir.mjs [--qualidade padrao|ultra]
//
// Grampo (para molar com asas e sem asas), ASSENTADO no 36:
//   - as QUATRO pontas encostam no dente (menor distância ao campo do dente, por ponta, ≤ 0,05 mm);
//   - cada contato fica ABAIXO da maior convexidade daquela face (altura do vértice que encosta ×
//     altura da maior convexidade na mesma direção);
//   - nada do grampo entra no dente (menor distância entre todos os vértices e o dente ≥ 0);
//   - só as pontas tocam: as regiões a < 0,1 mm do dente, agrupadas por ângulo, são 4.
// Lençol (127 mm, furo Ø 2 mm), com o grampo assentado: no colo (esticado) e preso no arco:
//   - nenhum vértice do lençol dentro do dente; folga até as garras do grampo.
// Saída: relatório no terminal e conferencia/conferencia.md (ao lado deste arquivo).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '..', '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const saida = path.join(AQUI, 'conferencia');
mkdirSync(saida, { recursive: true });
globalThis.window = globalThis;
globalThis.performance = globalThis.performance || { now: () => Date.now() };
vm.runInThisContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'));
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, globalThis.SLIDEX_THREE_SRC);
const THREE = await import(pathToFileURL(tmp).href);
const carregar = (rel) => vm.runInThisContext(readFileSync(path.join(ACERVO, rel), 'utf8'), { filename: rel });
['nucleo/nucleo.js', 'objetos/dente/dente.js', 'objetos/dente-36/dente-36.js', 'objetos/grampo/grampo.js', 'objetos/lencol/lencol.js', 'objetos/arco-young/arco-young.js'].forEach(carregar);
const AC = globalThis.SlidexAcervo;
const D = AC.objetos['dente-36'];
D.definirLado('36');
const out = new Float64Array(D.NCAMPOS);
const fDente = (x, y, z) => { D.campo(x, y, z, out, 0); return out[0]; };
const GRAU = 180 / Math.PI;
const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
const f2 = (v) => v.toFixed(2).replace('.', ',');
const f3 = (v) => v.toFixed(3).replace('.', ',');
let falhas = 0;
const ok = (c) => { if (!c) falhas++; return c ? 'ok' : 'FALHA'; };

log(`# grampo e lençol · conferência sobre o dente-36`);
log('');
log(`Gerado por \`acervo/objetos/grampo/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}). Coordenadas do modelo do 36 (mm, JAC vestibular em y = 0, +z vestibular, +x distal).`);
for (const tipo of ['molar-asas', 'molar-sem-asas']) {
  const g = AC.objetos.grampo.criar(THREE, { tipo, qualidade, dente: D });
  g.pose('assentado', { instantaneo: true });
  const P = g.partes.grampo.geometry.attributes.position.array;
  const nv = P.length / 3;
  log('');
  log(`## ${g.nome} (${tipo})`);
  log('');
  log(`Malha: ${g.info.triangulos.toLocaleString('pt-BR')} triângulos · abertura de assento por lado (mm): vestibular ${f3(g.assento[0])}, lingual ${f3(g.assento[1])} (calculada: as garras abrem até encostar)`);
  log('');
  const dist = new Float32Array(nv); let mnTotal = Infinity;
  for (let i = 0; i < nv; i++) { dist[i] = fDente(P[3 * i], P[3 * i + 1], P[3 * i + 2]); mnTotal = Math.min(mnTotal, dist[i]); }
  log('| Ponta | Ângulo | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |');
  log('|---|---|---|---|---|---|');
  const nomes = { '1,-1': 'MV (mesiovestibular)', '1,1': 'DV (distovestibular)', '-1,-1': 'ML (mesiolingual)', '-1,1': 'DL (distolingual)' };
  g.construcao.lados.forEach((L) => L.contato.forEach((c) => {
    // vértices perto da ponta: mesmo lado, até 9° do ângulo da ponta, abaixo do contato + 2,5 mm
    let mn = Infinity; let im = -1;
    for (let i = 0; i < nv; i++) {
      const x = P[3 * i]; const y = P[3 * i + 1]; const z = P[3 * i + 2];
      if (z * L.s <= 0 || y > c.yc + 2.5) continue;
      const fw = Math.atan2(x, z); const d = Math.abs(Math.atan2(Math.sin(fw - c.fw), Math.cos(fw - c.fw)));
      if (d > 9 / GRAU) continue;
      if (dist[i] < mn) { mn = dist[i]; im = i; }
    }
    const yv = P[3 * im + 1];
    const abaixo = yv < c.yHoc;
    log(`| ${nomes[`${L.s},${Math.sign(c.phi)}`]} | ${f2(c.fw * GRAU)}° | ${f3(mn)} ${ok(mn >= -0.01 && mn <= 0.05)} | ${f2(yv)} | ${f2(c.yHoc)} | ${abaixo ? 'sim' : 'não'} ${ok(abaixo)} |`);
  }));
  // regiões de contato (< 0,1 mm) agrupadas por ângulo
  const angs = [];
  for (let i = 0; i < nv; i++) if (dist[i] < 0.1) angs.push(Math.atan2(P[3 * i], P[3 * i + 2]) * GRAU);
  angs.sort((a, b) => a - b);
  const grupos = [];
  angs.forEach((a) => { const u = grupos[grupos.length - 1]; if (u && a - u[1] < 6) u[1] = a; else grupos.push([a, a]); });
  if (grupos.length > 1 && grupos[0][0] + 360 - grupos[grupos.length - 1][1] < 6) { grupos[0][0] = grupos.pop()[0] - 360; }
  log('');
  log(`- Nada entra no dente: menor distância entre todos os vértices e o dente = ${f3(mnTotal)} mm ${ok(mnTotal >= -0.01)}`);
  log(`- Regiões a menos de 0,1 mm do dente: ${grupos.length} (${grupos.map((gr) => `${f2(gr[0])}° a ${f2(gr[1])}°`).join('; ')}) ${ok(grupos.length === 4)} — só as pontas tocam`);
  if (tipo === 'molar-asas') {
    // lençol com o grampo assentado
    const l = AC.objetos.lencol.criar(THREE, { qualidade, dente: D });
    l.usarGrampo(g);
    const a = AC.objetos['arco-young'].criar(THREE, { qualidade, curvatura: 3 });
    l.prender((xb, zb) => { const b = a.borda(-xb, -zb, 127); return b && [-b[0], b[1] + 6, -b[2]]; }, { pinos: a.pinosDaBorda.map(([x, y, z]) => [-x, y + 6, -z]) });
    log('');
    log('## Lençol de borracha (127 mm) com este grampo assentado');
    log('');
    log('| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |');
    log('|---|---|---|---|');
    for (const pose of ['esticado', 'no-arco', 'sobre-grampo']) {
      l.pose(pose, { instantaneo: true });
      const Q = l.partes.lamina.geometry.attributes.position.array;
      let md = Infinity; let mg = Infinity;
      const oG = new Float64Array(1);
      for (let i = 0; i < Q.length; i += 3) {
        if (Math.abs(Q[i]) > 16 || Math.abs(Q[i + 2]) > 16) continue;
        md = Math.min(md, fDente(Q[i], Q[i + 1], Q[i + 2]));
        mg = Math.min(mg, g.campo(Q[i], Q[i + 1], Q[i + 2], oG)[0]);
      }
      const rb = Math.hypot(Q[0], Q[2]);
      log(`| ${pose} | ${f3(md)} ${ok(md >= -0.02)} | ${f3(mg)} ${ok(mg >= -0.02)} | ${f2(rb)} |`);
    }
  }
}
log('');
log(falhas ? `**${falhas} falha(s).**` : '**Tudo dentro do critério.**');
writeFileSync(path.join(saida, 'conferencia.md'), `${linhas.join('\n')}\n`);
console.log(`\n→ ${path.join(saida, 'conferencia.md')}`);
process.exit(falhas ? 3 : 0);
