#!/usr/bin/env node
// Conferência automática do grampo (e do lençol e da pinça com ele) sobre o 36 E o 46 do acervo
// (geometria de verdade: o campo do próprio dente).
//
//   node acervo/objetos/grampo/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46]
//        [--numeros 200,W8A]  (só esses números; padrão: todos)  [--rapido] (só os números, sem os tipos genéricos)
//        [--simular-erro]   (prova da regra do lado: monta o grampo do 46 como antes da correção —
//                            o campo do 46 sem ler o lado — e a conferência TEM de reprovar)
//        [--simular-erro-forma]  (prova das regras de forma: troca o catálogo do 207 por "festonadas,
//                            sem asas, dois arcos" — a conferência de forma TEM de reprovar)
//
// FORMA de cada grampo numerado (200–212, 26, W8A, 00), no colo genérico da tabela (o mesmo para
// todos, sem dente: a forma do próprio grampo), medida NA MALHA (vértices separados por peça com
// construcao.parteU) contra o catálogo (referencias.md, GR.catalogo):
//   - asas: a aba (alto da garra) passa do fim da garra (junto do colo) em ≥ 12° (com asas) ou ≤ 10° (sem);
//   - garras: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente
//     festonadas 1,0–1,45; festonadas ≥ 1,45);
//   - arcos: 1 (só distal: nenhum vértice de arco na mesial) ou 2 (um de cada lado, simétricos);
//   - par 203/204: a garra larga (≥ 6° a mais) na vestibular no lado indicado, na lingual no outro;
//   - garras desniveladas (211, 212): a vestibular desce ≥ 80% do desnível;
//   - abertura entre as pontas V e L (âncoras, sem a pré-carga) × VL do colo da tabela (Wheeler) da classe do dente (± 1,0 mm).
// ENCAIXE (só os de molar — o acervo só tem o 36 e o 46; os de pré-molar e anterior ficam como
// "encaixe pendente: o acervo não tem o dente"): para cada dente (36 e 46; --dente escolhe um) e cada
// grampo de molar (os tipos genéricos com asas e sem asas, e 200–205, 26, W8A), ASSENTADO:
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
import { carregarAcervo, ladoDoDente } from '../../ferramentas/encaixe.mjs';
import { conferirLadoDoArco } from './lado.mjs';
import { conferirReferencias } from '../../ferramentas/referencias.mjs';
import { denteDaArcada } from './arcada.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const simularErro = args.includes('--simular-erro');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const simularErroForma = args.includes('--simular-erro-forma');
const saida = path.join(AQUI, 'conferencia');
mkdirSync(saida, { recursive: true });
const { THREE, A: AC } = await carregarAcervo(['materiais/isolamento.js', 'objetos/dente/dente.js', 'dente-36', 'dente-46',
  'objetos/arcada/arcada.js', 'objetos/grampo/grampo.js', 'objetos/lencol/lencol.js', 'objetos/arco-young/arco-young.js', 'objetos/pinca-palmer/pinca-palmer.js']);
const GRAU = 180 / Math.PI;
const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
const f2 = (v) => v.toFixed(2).replace('.', ',');
const f3 = (v) => v.toFixed(3).replace('.', ',');
let falhas = 0;
const ok = (c) => { if (!c) falhas++; return c ? 'ok' : 'FALHA'; };

log('# grampo, lençol e pinça · conferência sobre o 36 e o 46');
log('');
log(`Gerado por \`acervo/objetos/grampo/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}${simularErro ? '; **--simular-erro**: o grampo do 46 montado como antes da correção, sem ler o lado do dente' : ''}). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).`);

const ref = conferirReferencias('grampo');
log('');
log(`- Referências reais (\`${ref.arquivo}\`, ferramentas/referencias.mjs): ${ok(ref.ok)} ${ref.resumo}`);

// ------------------------------------------------------------------ forma por número
const GR = AC.objetos.grampo;
const NUMEROS = opt('numeros') ? opt('numeros').split(',').map((n) => GR.normalizarTipo(n)) : GR.numeros;
const CAT = JSON.parse(JSON.stringify(GR.catalogo));
if (simularErroForma) Object.assign(CAT['207'], { garras: 'festonadas', asas: false, arcos: 2 });
const TAB = AC.objetos.grampo.medidas.coloGenerico;
// métricas na malha (referencial u = distal +; P nas coordenadas do modelo/grampo)
function medirForma(g) {
  const G = g.construcao; const P = g.partes.grampo.geometry.attributes.position.array; const nv = P.length / 3;
  const m = { V: { alto: 0, baixo: 0, y0: 99, yp: 99, ymin: 99 }, L: { alto: 0, baixo: 0, y0: 99, yp: 99, ymin: 99 }, arco: { n: 0, negativos: 0 }, arcoMesial: { n: 0, uMax: -Infinity } };
  const ycDe = (k) => Math.min(...G.lados[k === 'V' ? 0 : 1].contato.map((c) => c.yc));
  const yc = { V: ycDe('V'), L: ycDe('L') };
  for (let i = 0; i < nv; i++) {
    const u = G.sx * P[3 * i]; const y = P[3 * i + 1]; const z = P[3 * i + 2];
    const k = G.parteU(u, y, z);
    if (k === 'arco') { m.arco.n++; if (u < 0) m.arco.negativos++; continue; }
    if (k === 'arcoMesial') { m.arcoMesial.n++; m.arcoMesial.uMax = Math.max(m.arcoMesial.uMax, u); continue; }
    const M = m[k]; const phi = Math.abs(Math.atan2(u, Math.abs(z))) * GRAU;
    if (y < yc[k] + 1.0) M.baixo = Math.max(M.baixo, phi);
    if (y > yc[k] + 2.8) M.alto = Math.max(M.alto, phi);
    if (phi < 5) M.y0 = Math.min(M.y0, y);
    if (Math.abs(phi - G.T.pontaPhi) < 4) M.yp = Math.min(M.yp, y);
    M.ymin = Math.min(M.ymin, y);
  }
  const a = g.ancoras;
  const abertura = (a.pontaMV.position.z - a.pontaML.position.z + a.pontaDV.position.z - a.pontaDL.position.z) / 2;
  return { ...m, abertura, asaV: m.V.alto - m.V.baixo, asaL: m.L.alto - m.L.baixo, festao: ((m.V.y0 - m.V.yp) + (m.L.y0 - m.L.yp)) / 2 };
}
const classeFestao = (d) => (d < 1.0 ? 'planas' : d < 1.45 ? 'levemente festonadas' : 'festonadas');
log('');
log('# Forma de cada número (colo genérico da tabela, pose parado)');
log('');
log('Medido na malha de cada grampo, sem dente (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler), na pose "parado" (garras 0,7 mm mais fechadas: a pré-carga). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran seguido; variações na ficha).');
log('');
log('| Nº | Dente (catálogo) | Asas: esperado · medido (aba além da garra, V/L) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Abertura entre pontas × VL do colo da tabela (mm) | Encaixe |');
log('|---|---|---|---|---|---|---|');
const FORMA = {};
for (const n of NUMEROS) {
  const c = CAT[n];
  const g = GR.criar(THREE, { numero: n, qualidade });
  g.pose('parado', { instantaneo: true });
  const M = medirForma(g); FORMA[n] = M;
  const asasOk = c.asas ? Math.min(M.asaV, M.asaL) >= 12 : Math.max(M.asaV, M.asaL) <= 10;
  const garOk = classeFestao(M.festao) === c.garras;
  const arcosMed = (M.arco.n > 200 ? 1 : 0) + (M.arcoMesial.n > 200 ? 1 : 0);
  // (a união suave junto da garra pode dar ao arco alguns vértices em u < 0: tolera 1%)
  const arcosOk = arcosMed === c.arcos && M.arco.negativos <= 0.01 * M.arco.n && (c.arcos === 1 ? M.arcoMesial.n === 0 : M.arcoMesial.uMax < 0 && Math.abs(M.arco.n - M.arcoMesial.n) / M.arco.n < 0.1);
  const vl = TAB[c.dente].vl;   // âncoras das pontas: a forma de fábrica (sem a pré-carga da pose)
  const abOk = Math.abs(M.abertura - vl) <= 1.0;
  const encaixe = c.dente === 'molar' ? 'no 36 e no 46 (abaixo)' : 'pendente: o acervo não tem o dente';
  log(`| ${n} | ${c.ref} | ${c.asas ? 'sim' : 'não'} · ${f2(M.asaV)}°/${f2(M.asaL)}° ${ok(asasOk)} | ${c.garras} · ${f2(M.festao)} mm (${classeFestao(M.festao)}) ${ok(garOk)} | ${c.arcos} · ${arcosMed} (${M.arco.n}/${M.arcoMesial.n}) ${ok(arcosOk)} | ${f2(M.abertura)} × ${f2(vl)} ${ok(abOk)} | ${encaixe} |`);
}
// grampos em par e garras desniveladas
const extras = [];
for (const n of NUMEROS) {
  const T = GR.construir({ numero: n }).T;
  if (T.porLado && T.porLado.V && T.porLado.V.desnivel) {
    const M = FORMA[n]; const d = M.L.ymin - M.V.ymin;
    extras.push(`- Nº ${n}, garras desniveladas: a vestibular desce ${f2(d)} mm além da lingual (desnível do preset ${f2(T.porLado.V.desnivel)} mm) ${ok(d >= 0.8 * T.porLado.V.desnivel)}`);
  }
}
if (extras.length) { log(''); extras.forEach((l) => log(l)); }

const espelho = {};   // tipo → posições do grampo no 36 (para o 46 ser o espelho)
const PAR = { 203: '204', 204: '203' };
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
  const TIPOS = [...(args.includes('--rapido') ? [] : ['molar-asas', 'molar-sem-asas']), ...NUMEROS.filter((n) => CAT[n].dente === 'molar')];
  for (const tipo of TIPOS) {
    const erro = simularErro && idDente === 'dente-46';
    // --simular-erro: o grampo como era antes da correção — mede o campo do 46, mas não lê o lado
    // (um dente "sem lado": o mesmo campo, LADO −1 como no 36) → arco em +x, a mesial do 46
    const semLado = erro && { id: 'dente-46-sem-lado', lado: '36', NCAMPOS: D.NCAMPOS, campo: (...a) => D.campo(...a), internos: { ...D.internos, LADO: -1 } };
    const g = AC.objetos.grampo.criar(THREE, { tipo, qualidade, dente: erro ? semLado : D });
    const Tg = g.construcao.T;
    D.definirLado(D.lado);
    g.pose('assentado', { instantaneo: true });
    const P = g.partes.grampo.geometry.attributes.position.array;
    const nv = P.length / 3;
    log('');
    log(`## ${g.nome} (${tipo}) no ${idDente.replace('dente-', '')}${Tg.ladoIndicado ? ` — indicado para o lado ${Tg.ladoIndicado > 0 ? 'direito (46)' : 'esquerdo (36)'}` : ''}`);
    log('');
    log(`Malha: ${g.info.triangulos.toLocaleString('pt-BR')} triângulos · grampo.distal = ${g.distal > 0 ? '+1' : '−1'} · abertura de assento por lado (mm): vestibular ${f3(g.assento[0])}, lingual ${f3(g.assento[1])} (calculada: as garras abrem até encostar)`);
    log('');
    // lado do arco
    const R = conferirLadoDoArco(g, L);
    log(`- **Arco pela distal**: ${R.n} vértices do arco (|z| < 2 mm), ${R.errados} do lado mesial; o mais perto do dente fica ${f2(R.minAlem)} mm além da face distal; x médio ${f2(R.xMedio)} mm ${ok(R.ok)}${R.nomesErrados.length ? ` — nomes do lado errado: ${R.nomesErrados.join(', ')}` : ' — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo'}`);
    // espelho do 36
    if (idDente === 'dente-36') espelho[tipo] = Float32Array.from(P);
    else if (espelho[PAR[tipo] || tipo]) {
      // par 203/204: o 203 no 46 é o espelho do 204 no 36 (e vice-versa) — o grampo em si é quiral
      const ref36 = espelho[PAR[tipo] || tipo];
      // a grade da malha não é refletida (caixa espelhada): vizinho mais próximo (grade de 0,25 mm),
      // nos dois sentidos (46 → 36 refletido e 36 refletido → 46)
      const maiorDist = (A1, B1, sxA) => {
        const h = 0.25; const cel = new Map(); const k = (x, y, z) => `${Math.floor(x / h)},${Math.floor(y / h)},${Math.floor(z / h)}`;
        for (let j = 0; j < B1.length; j += 3) { const c = k(B1[j], B1[j + 1], B1[j + 2]); if (!cel.has(c)) cel.set(c, []); cel.get(c).push(j); }
        let mx = 0;
        for (let i = 0; i < A1.length; i += 3) {
          const x = sxA * A1[i]; const y = A1[i + 1]; const z = A1[i + 2]; let best = Infinity;
          const cx = Math.floor(x / h); const cy = Math.floor(y / h); const cz = Math.floor(z / h);
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
            const L1 = cel.get(`${cx + a},${cy + b},${cz + c}`); if (!L1) continue;
            for (const j of L1) { const d = (x - B1[j]) ** 2 + (y - B1[j + 1]) ** 2 + (z - B1[j + 2]) ** 2; if (d < best) best = d; }
          }
          mx = Math.max(mx, Math.sqrt(best));
        }
        return mx;
      };
      const mx = Math.max(maiorDist(P, ref36, -1), maiorDist(ref36, P, -1));
      log(`- Espelho do grampo ${PAR[tipo] ? `nº ${PAR[tipo]} (o par)` : ''} do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = ${f3(mx)} mm ${ok(mx < 1.5 * g.info.passo)} (tolerância 1,5 × o passo da malha = ${f3(1.5 * g.info.passo)} mm; ${nv.toLocaleString('pt-BR')} × ${(ref36.length / 3).toLocaleString('pt-BR')} vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)`);
    }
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
    if (Tg.ladoIndicado) {
      // par 203/204: a garra larga na vestibular no lado indicado; na lingual no outro (o mesmo grampo girado)
      const M = medirForma(g); const ladoD = D.internos.LADO; const indicado = ladoD === Tg.ladoIndicado;
      const larga = M.V.alto - M.L.alto >= 6 ? 'vestibular' : M.L.alto - M.V.alto >= 6 ? 'lingual' : 'nenhuma';
      log(`- Garras assimétricas (par 203/204): aba vestibular até ${f2(M.V.alto)}°, lingual até ${f2(M.L.alto)}° → garra larga na **${larga}**; ${indicado ? 'lado indicado: tem de ser a vestibular' : 'fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual'} ${ok(larga === (indicado ? 'vestibular' : 'lingual'))}`);
    }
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

// ------------------------------------------------------------------ auxiliar: pré-molares e anteriores na arcada
// O acervo não tem o pré-molar nem o incisivo como objeto (com anatomia conferida): o encaixe deles
// fica PENDENTE. A arcada tem a forma externa desses dentes (tabela de Wheeler, sem estrutura
// interna): serve de conferência auxiliar do colo (as quatro pontas tocam, nada entra, arco pela distal).
const AUX = { 'pre-molar': ['inf', 'PM2'], 'pre-molar-pequeno': ['inf', 'PM1'], anterior: ['sup', 'I1'] };
const auxiliares = NUMEROS.filter((n) => CAT[n].dente !== 'molar');
if (auxiliares.length && !args.includes('--sem-arcada')) {
  log('');
  log('# Pré-molares e anteriores: encaixe pendente (conferência auxiliar na arcada)');
  log('');
  log('O acervo não tem o pré-molar nem o incisivo como objeto com anatomia conferida: **encaixe pendente — o acervo não tem o dente**. Como conferência auxiliar, cada um vai ao colo do dente da classe na **arcada** do acervo (forma externa pela tabela de Wheeler, sem estrutura interna; `grampo/arcada.mjs`), dos dois lados.');
  log('');
  log('| Nº | Dente da arcada | Menor distância ao dente (mm) | Regiões a < 0,1 mm (só as 4 pontas) | Contatos abaixo da maior convexidade | Arco(s) |');
  log('|---|---|---|---|---|---|');
  const o = new Float64Array(2);
  for (const n of auxiliares) for (const lado of [-1, 1]) {
    const [arc, tipo] = AUX[CAT[n].dente];
    const dA = denteDaArcada(AC, arc, tipo, lado, CAT[n].dente);
    const g = GR.criar(THREE, { numero: n, qualidade, dente: dA });
    g.pose('assentado', { instantaneo: true });
    const P = g.partes.grampo.geometry.attributes.position.array; const nv = P.length / 3;
    let mn = Infinity; const angs = [];
    for (let i = 0; i < nv; i++) { dA.campo(P[3 * i], P[3 * i + 1], P[3 * i + 2], o); mn = Math.min(mn, o[0]); if (o[0] < 0.1) angs.push(Math.atan2(P[3 * i], P[3 * i + 2]) * GRAU); }
    angs.sort((a, b) => a - b);
    const grupos = [];
    angs.forEach((a) => { const u = grupos[grupos.length - 1]; if (u && a - u[1] < 6) u[1] = a; else grupos.push([a, a]); });
    if (grupos.length > 1 && grupos[0][0] + 360 - grupos[grupos.length - 1][1] < 6) grupos[0][0] = grupos.pop()[0] - 360;
    const abaixo = g.construcao.lados.every((L) => L.contato.every((c) => c.yc < c.yHoc));
    // arco: grampo de um arco → pela distal (distal = −lado, como no gerador de dente); de dois → um de cada lado
    const M = medirForma(g);
    const arcoOk = CAT[n].arcos === 2 ? M.arco.n > 200 && M.arcoMesial.n > 200 : g.distal === -lado && M.arcoMesial.n === 0;
    log(`| ${n} | ${dA.fdi} (${dA.nome}) | ${f3(mn)} ${ok(mn >= -0.01 && g.info.ajustadoAoDente)} | ${grupos.length} ${ok(grupos.length === 4)} | ${abaixo ? 'sim' : 'não'} ${ok(abaixo)} | ${CAT[n].arcos === 2 ? 'mesial e distal' : `distal (${g.distal > 0 ? '+x' : '−x'})`} ${ok(arcoOk)} |`);
  }
}
log('');
log(falhas ? `**${falhas} falha(s).**` : '**Tudo dentro do critério.**');
const arqSaida = simularErro ? 'conferencia-simular-erro.md' : simularErroForma ? 'conferencia-simular-erro-forma.md' : opt('numeros') || args.includes('--rapido') || opt('dente') ? 'conferencia-parcial.md' : 'conferencia.md';
writeFileSync(path.join(saida, arqSaida), `${linhas.join('\n')}\n`);
console.log(`\n→ ${path.join(saida, arqSaida)}`);
process.exit(falhas ? 3 : 0);
