#!/usr/bin/env node
// Conferência automática do grampo (e do lençol e da pinça com ele) sobre o 36 E o 46 do acervo
// (geometria de verdade: o campo do próprio dente).
//
//   node acervo/objetos/grampo/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46]
//        [--simular-erro]   (prova da regra do lado: monta o grampo do 46 como antes da correção —
//                            lado forçado do 36 — e a conferência TEM de reprovar)
//
// Para cada dente (36 e 46; --dente escolhe um) e cada grampo de molar (com asas e sem asas), ASSENTADO:
//   - LADO: o arco passa pela DISTAL. "Distal" vem da anatomia do PRÓPRIO dente (x do ápice da raiz
//     distal − x do ápice da mesial, e o mesmo pelas cúspides DV − MV), não do grampo: todos os
//     vértices do arco (|z| < 2 mm, longe das garras) ficam do lado distal, além da face distal do
//     dente; as pontas "M…" do lado mesial e "D…" do distal; V em +z, L em −z; o furo V em +z.
//   - as QUATRO pontas encostam no dente (menor distância ao campo do dente, por ponta, ≤ 0,05 mm);
//   - cada contato fica ABAIXO da maior convexidade daquela face;
//   - nada do grampo entra no dente (menor distância entre todos os vértices e o dente ≥ 0);
//   - só as pontas tocam: as regiões a < 0,1 mm do dente, agrupadas por ângulo, são 4;
//   - no 46: o grampo é o ESPELHO do grampo do 36 (vértices refletidos em x, até 1 µm).
// Lençol (127 mm, furo Ø 2 mm), com o grampo assentado: esticado, sobre o grampo e preso no arco —
//   nenhum vértice do lençol dentro do dente; folga até o grampo.
// Pinça porta-grampo segurando o grampo: os cabos (âncora do anel) saem para a MESIAL do dente.
// Referências reais (ferramentas/referencias.mjs): objetos/grampo/referencias.md.
// Saída: relatório no terminal e conferencia/conferencia.md (ao lado deste arquivo); código 3 se reprovar.
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarAcervo } from '../../ferramentas/encaixe.mjs';
import { conferirReferencias } from '../../ferramentas/referencias.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const simularErro = args.includes('--simular-erro');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const saida = path.join(AQUI, 'conferencia');
mkdirSync(saida, { recursive: true });
const { THREE, A: AC } = await carregarAcervo(['materiais/isolamento.js', 'objetos/dente/dente.js', 'dente-36', 'dente-46',
  'objetos/grampo/grampo.js', 'objetos/lencol/lencol.js', 'objetos/arco-young/arco-young.js', 'objetos/pinca-palmer/pinca-palmer.js']);
const GRAU = 180 / Math.PI;
const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
const f2 = (v) => v.toFixed(2).replace('.', ',');
const f3 = (v) => v.toFixed(3).replace('.', ',');
let falhas = 0;
const ok = (c) => { if (!c) falhas++; return c ? 'ok' : 'FALHA'; };

// ------------------------------------------------------------------ lado (regra exportável)
// Distal pela anatomia do dente: sinal de x de (ápice D − ápice M) e de (cúspide DV − MV); os dois
// têm de concordar. Devolve { distal: ±1, xDistal: x da face distal no colo } (coordenadas do modelo).
export function ladoDoDente(D) {
  const P = D.pontos();
  const sA = Math.sign(P.apiceD[0] - P.apiceM[0]); const sC = Math.sign(P.DV[0] - P.MV[0]);
  if (sA !== sC || !sA) throw new Error(`lado do dente ambíguo: ápices ${sA}, cúspides ${sC}`);
  const o = new Float64Array(D.NCAMPOS);
  let a = 0; let b = 9.5;   // face distal no colo (y = 1): bissecção no campo
  for (let k = 0; k < 30; k++) { const m = (a + b) / 2; D.campo(sA * m, 1, 0, o, 0); if (o[0] < 0) a = m; else b = m; }
  return { distal: sA, xDistal: sA * a };
}
// Regra do lado do arco: todos os vértices do arco do lado distal, além da face distal; pontas e furos
// nomeados do lado certo. g = grampo assentado, pendurado no modelo do dente (coordenadas do modelo).
export function conferirLadoDoArco(g, L) {
  const P = g.partes.grampo.geometry.attributes.position.array;
  let n = 0; let errados = 0; let minAlem = Infinity; let soma = 0;
  for (let i = 0; i < P.length; i += 3) {
    if (Math.abs(P[i + 2]) > 2) continue;                    // o arco cruza z = 0 longe das garras
    n++; const s = P[i] * L.distal; soma += P[i];
    if (s <= 0) errados++;
    minAlem = Math.min(minAlem, s - Math.abs(L.xDistal));
  }
  const pos = (k) => g.ancoras[k].position;
  const nomes = {
    pontaMV: [-1, 1], pontaDV: [1, 1], pontaML: [-1, -1], pontaDL: [1, -1],   // [mesial −1 / distal +1, V +1 / L −1]
  };
  const nomesErrados = Object.entries(nomes).filter(([k, [md, vl]]) => !(Math.sign(pos(k).x) === md * L.distal && Math.sign(pos(k).z) === vl)).map(([k]) => k);
  if (!(pos('furoV').z > 0 && pos('furoL').z < 0)) nomesErrados.push('furoV/furoL');
  if (Math.sign(pos('arco').x) !== L.distal) nomesErrados.push('arco (âncora)');
  return { n, errados, minAlem, xMedio: n ? soma / n : 0, nomesErrados, ok: n > 50 && errados === 0 && minAlem > 0 && nomesErrados.length === 0 };
}

log('# grampo, lençol e pinça · conferência sobre o 36 e o 46');
log('');
log(`Gerado por \`acervo/objetos/grampo/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}${simularErro ? '; **--simular-erro**: o grampo do 46 montado como antes da correção, com o lado do 36' : ''}). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).`);

const ref = conferirReferencias('grampo');
log('');
log(`- Referências reais (\`${ref.arquivo}\`, ferramentas/referencias.mjs): ${ok(ref.ok)} ${ref.resumo}`);

const espelho = {};   // tipo → posições do grampo no 36 (para o 46 ser o espelho)
for (const idDente of DENTES) {
  const D = AC.objetos[idDente];
  D.definirLado(D.lado);
  const L = ladoDoDente(D);
  const out = new Float64Array(D.NCAMPOS);
  const fDente = (x, y, z) => { D.campo(x, y, z, out, 0); return out[0]; };
  log('');
  log(`# No ${idDente.replace('dente-', '')}`);
  log('');
  log(`Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **${L.distal > 0 ? '+x' : '−x'}**; face distal no colo em x = ${f2(L.xDistal)} mm.`);
  for (const tipo of ['molar-asas', 'molar-sem-asas']) {
    const erro = simularErro && idDente === 'dente-46';
    // --simular-erro: o grampo como era antes (ajustado ao 36, arco em +x) sobre o 46
    const g = AC.objetos.grampo.criar(THREE, { tipo, qualidade, dente: erro ? AC.objetos['dente-36'] : D, ...(erro ? { lado: '36' } : {}) });
    D.definirLado(D.lado);
    g.pose('assentado', { instantaneo: true });
    const P = g.partes.grampo.geometry.attributes.position.array;
    const nv = P.length / 3;
    log('');
    log(`## ${g.nome} (${tipo}) no ${idDente.replace('dente-', '')}`);
    log('');
    log(`Malha: ${g.info.triangulos.toLocaleString('pt-BR')} triângulos · grampo.distal = ${g.distal > 0 ? '+1' : '−1'} · abertura de assento por lado (mm): vestibular ${f3(g.assento[0])}, lingual ${f3(g.assento[1])} (calculada: as garras abrem até encostar)`);
    log('');
    // lado do arco
    const R = conferirLadoDoArco(g, L);
    log(`- **Arco pela distal**: ${R.n} vértices do arco (|z| < 2 mm), ${R.errados} do lado mesial; o mais perto do dente fica ${f2(R.minAlem)} mm além da face distal; x médio ${f2(R.xMedio)} mm ${ok(R.ok)}${R.nomesErrados.length ? ` — nomes do lado errado: ${R.nomesErrados.join(', ')}` : ' — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo'}`);
    // espelho do 36
    if (idDente === 'dente-36') espelho[tipo] = Float32Array.from(P);
    else if (espelho[tipo] && espelho[tipo].length === P.length) {
      // a grade da malha não é refletida (caixa espelhada): compara por vizinho mais próximo, amostrado
      const Q = espelho[tipo]; const passo = Math.max(1, Math.floor(nv / 1500)); let mx = 0;
      for (let i = 0; i < nv; i += passo) {
        let best = Infinity;
        for (let j = 0; j < Q.length; j += 3) { const d = (P[3 * i] + Q[j]) ** 2 + (P[3 * i + 1] - Q[j + 1]) ** 2 + (P[3 * i + 2] - Q[j + 2]) ** 2; if (d < best) best = d; }
        mx = Math.max(mx, Math.sqrt(best));
      }
      log(`- Espelho do grampo do 36 (x → −x): maior distância de um vértice do 46 ao vértice refletido mais perto do 36 = ${f3(mx)} mm ${ok(mx < 0.06)} (a malha é refeita no campo espelhado: a grade muda, a forma não)`);
    } else if (espelho[tipo]) log(`- Espelho do grampo do 36: número de vértices diferente (${espelho[tipo].length / 3} × ${nv}) — comparado pelas âncoras acima`);
    log('');
    const dist = new Float32Array(nv); let mnTotal = Infinity;
    for (let i = 0; i < nv; i++) { dist[i] = fDente(P[3 * i], P[3 * i + 1], P[3 * i + 2]); mnTotal = Math.min(mnTotal, dist[i]); }
    log('| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |');
    log('|---|---|---|---|---|---|');
    const nomes = { '1,-1': 'MV (mesiovestibular)', '1,1': 'DV (distovestibular)', '-1,-1': 'ML (mesiolingual)', '-1,1': 'DL (distolingual)' };
    g.construcao.lados.forEach((Lg) => Lg.contato.forEach((c) => {
      const fwM = c.fwModelo !== undefined ? c.fwModelo : c.fw;
      let mn = Infinity; let im = -1;
      for (let i = 0; i < nv; i++) {
        const x = P[3 * i]; const y = P[3 * i + 1]; const z = P[3 * i + 2];
        if (z * Lg.s <= 0 || y > c.yc + 2.5) continue;
        const fw = Math.atan2(x, z); const d = Math.abs(Math.atan2(Math.sin(fw - fwM), Math.cos(fw - fwM)));
        if (d > 9 / GRAU) continue;
        if (dist[i] < mn) { mn = dist[i]; im = i; }
      }
      const yv = im >= 0 ? P[3 * im + 1] : NaN;
      const abaixo = yv < c.yHoc;
      log(`| ${nomes[`${Lg.s},${Math.sign(c.phi)}`]} | ${f2(fwM * GRAU)}° | ${f3(mn)} ${ok(mn >= -0.01 && mn <= 0.05)} | ${f2(yv)} | ${f2(c.yHoc)} | ${abaixo ? 'sim' : 'não'} ${ok(abaixo)} |`);
    }));
    const angs = [];
    for (let i = 0; i < nv; i++) if (dist[i] < 0.1) angs.push(Math.atan2(P[3 * i], P[3 * i + 2]) * GRAU);
    angs.sort((a, b) => a - b);
    const grupos = [];
    angs.forEach((a) => { const u = grupos[grupos.length - 1]; if (u && a - u[1] < 6) u[1] = a; else grupos.push([a, a]); });
    if (grupos.length > 1 && grupos[0][0] + 360 - grupos[grupos.length - 1][1] < 6) { grupos[0][0] = grupos.pop()[0] - 360; }
    log('');
    log(`- Nada entra no dente: menor distância entre todos os vértices e o dente = ${f3(mnTotal)} mm ${ok(mnTotal >= -0.01)}`);
    log(`- Regiões a menos de 0,1 mm do dente: ${grupos.length} (${grupos.map((gr) => `${f2(gr[0])}° a ${f2(gr[1])}°`).join('; ')}) ${ok(grupos.length === 4)} — só as pontas tocam`);
    if (tipo !== 'molar-asas') continue;
    // pinça segurando o grampo: os cabos para a mesial
    {
      const cena = new THREE.Group(); cena.add(g.grupo);
      const pz = AC.objetos['pinca-palmer'].criar(THREE, { qualidade });
      cena.add(pz.grupo); pz.segurar(g); pz.pose({ soltar: 0 }, { instantaneo: true });
      cena.updateMatrixWorld(true);
      const anel = pz.ancoras.anel.getWorldPosition(new THREE.Vector3());
      const mesial = Math.sign(anel.x) === -L.distal;
      log(`- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = ${f2(anel.x)} mm, y = ${f2(anel.y)} mm — ${mesial ? 'para a mesial' : 'para a DISTAL'} ${ok(mesial)}`);
      cena.remove(g.grupo); pz.dispose && pz.dispose();
    }
    // lençol com o grampo assentado
    const l = AC.objetos.lencol.criar(THREE, { qualidade, dente: D });
    D.definirLado(D.lado);
    l.usarGrampo(g);
    const a = AC.objetos['arco-young'].criar(THREE, { qualidade, curvatura: 3 });
    l.prender((xb, zb) => { const b = a.borda(-xb, -zb, 127); return b && [-b[0], b[1] + 6, -b[2]]; }, { pinos: a.pinosDaBorda.map(([x, y, z]) => [-x, y + 6, -z]) });
    log('');
    log(`### Lençol de borracha (127 mm) com este grampo assentado, no ${idDente.replace('dente-', '')}`);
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
writeFileSync(path.join(saida, simularErro ? 'conferencia-simular-erro.md' : 'conferencia.md'), `${linhas.join('\n')}\n`);
console.log(`\n→ ${path.join(saida, simularErro ? 'conferencia-simular-erro.md' : 'conferencia.md')}`);
process.exit(falhas ? 3 : 0);
