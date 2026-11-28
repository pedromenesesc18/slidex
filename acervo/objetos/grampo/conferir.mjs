#!/usr/bin/env node
// Conferência automática do grampo (e do lençol e da pinça com ele) sobre o 36 E o 46 do acervo
// (geometria de verdade: o campo do próprio dente).
//
//   node acervo/objetos/grampo/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46]
//        [--numeros 200,W8A]  (só esses números; padrão: todos)  [--sem-arcada]
//        [--simular-erro]   (prova da regra do lado: monta o grampo do 46 como antes da correção —
//                            o campo do 46 sem ler o lado — e a conferência TEM de reprovar)
//        [--simular-erro-forma]  (prova das regras de forma: troca o catálogo do 207 por "festonadas,
//                            sem asas, dois arcos" — a conferência de forma TEM de reprovar)
//
// FORMA de cada grampo numerado (200–212, 26, W8A, 00), no colo genérico da tabela (o mesmo para
// todos, sem dente do acervo: a forma do próprio grampo), medida NA MALHA contra a foto e o catálogo
// (referencias.md, GR.catalogo; a forma é a da Golgran, decisão do autor):
//   - silhueta: a planta da malha na pose "parado" (repouso) × o contorno vetorizado da foto
//     Golgran (GR.silhuetas, de silhuetas.py), grade de 0,1 mm: IoU ≥ 0,93;
//   - asas (nos de um arco): largura da garra − largura do arco, na planta da foto: ≥ −0,8 mm com
//     asas; ≤ −1,0 mm sem (26, W8A: a garra fica dentro da largura do arco);
//   - garras: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente
//     festonadas 1,0–1,45; festonadas ≥ 1,45), com as lâminas no colo;
//   - arcos: 1 (só distal: nenhum vértice de arco na mesial) ou 2 (um de cada lado, simétricos);
//   - pontas no colo genérico: cada uma a ≤ 0,06 mm dele (campo radial aproximado; no 36/46, 0,05);
//   - par 203/204: a garra larga (área ≥ 8% maior) na vestibular no lado indicado, na lingual no outro;
//   - garras desniveladas (211, 212): a vestibular desce ≥ 80% do desnível;
//   - tipos antigos (apelidos): resolvem para o número.
// ENCAIXE (só os de molar — o acervo só tem o 36 e o 46; os de pré-molar e anterior ficam como
// "encaixe pendente: o acervo não tem o dente"): para cada dente (36 e 46; --dente escolhe um) e cada
// grampo de molar (200–205, 26, W8A), ASSENTADO:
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
//   construcao: pose com as lâminas no colo (repouso 0) — festão, pontas, área de cada garra;
//   repouso ("parado", a forma da foto) — silhueta × foto, largura da garra × do arco
function medirForma(g) {
  const G = g.construcao; const P = g.partes.grampo.geometry.attributes.position.array; const nv = P.length / 3;
  const m = { V: { y0: 99, yp: 99, ymin: 99 }, L: { y0: 99, yp: 99, ymin: 99 }, arco: { n: 0, negativos: 0 }, arcoMesial: { n: 0, uMax: -Infinity } };
  const cantos = { V: G.lados[0], L: G.lados[1] };
  for (let i = 0; i < nv; i++) {
    const u = G.sx * P[3 * i]; const y = P[3 * i + 1]; const z = P[3 * i + 2];
    const k = G.parteU(u, y, z);
    if (k === 'arco') { m.arco.n++; if (u < 0) m.arco.negativos++; continue; }
    if (k === 'arcoMesial') { m.arcoMesial.n++; m.arcoMesial.uMax = Math.max(m.arcoMesial.uMax, u); continue; }
    const M = m[k]; const phi = Math.atan2(u, Math.abs(z)) * GRAU; const Lc = cantos[k];
    if (Math.abs(phi) < 5) M.y0 = Math.min(M.y0, y);
    if (Math.abs(phi - Lc.PpD * GRAU) < 4 || Math.abs(phi + Lc.PpM * GRAU) < 4) M.yp = Math.min(M.yp, y);
    M.ymin = Math.min(M.ymin, y);
  }
  return { ...m, festao: ((m.V.y0 - m.V.yp) + (m.L.y0 - m.L.yp)) / 2 };
}
// planta da malha (projeção em u, z; grade de 0,1 mm), por triângulo
function planta(g, h = 0.1) {
  const G = g.construcao; const geo = g.partes.grampo.geometry; const P = geo.attributes.position.array; const I = geo.index.array;
  const cel = new Set();
  for (let t = 0; t < I.length; t += 3) {
    const q = [0, 1, 2].map((j) => [G.sx * P[3 * I[t + j]], P[3 * I[t + j] + 2]]);
    const u0 = Math.min(...q.map((p) => p[0])); const u1 = Math.max(...q.map((p) => p[0]));
    const z0 = Math.min(...q.map((p) => p[1])); const z1 = Math.max(...q.map((p) => p[1]));
    for (let iu = Math.ceil(u0 / h); iu * h <= u1; iu++) for (let iz = Math.ceil(z0 / h); iz * h <= z1; iz++) {
      const x = iu * h; const y = iz * h;
      const d = (a, b) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
      const d1 = d(q[0], q[1]); const d2 = d(q[1], q[2]); const d3 = d(q[2], q[0]);
      if ((d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0)) cel.add(`${iu},${iz}`);
    }
  }
  return cel;
}
// planta da foto: os anéis do contorno vetorizado (SILHUETAS), regra par-ímpar, na mesma grade
function plantaFoto(S, espelhar, h = 0.1) {
  const cel = new Set(); const ar = [];
  for (const a of S.aneis) { const n = a.length / 2; for (let i = 0; i < n; i++) { const j = (i + 1) % n; ar.push([a[2 * i], (espelhar ? -1 : 1) * a[2 * i + 1], a[2 * j], (espelhar ? -1 : 1) * a[2 * j + 1]]); } }
  const us = ar.flatMap((e) => [e[0], e[2]]); const zs = ar.flatMap((e) => [e[1], e[3]]);
  for (let iu = Math.floor(Math.min(...us) / h); iu * h <= Math.max(...us); iu++) for (let iz = Math.floor(Math.min(...zs) / h); iz * h <= Math.max(...zs); iz++) {
    const x = iu * h; const y = iz * h; let dentro = false;
    for (const [au, az, bu, bz] of ar) if ((az > y) !== (bz > y) && x < au + ((y - az) * (bu - au)) / (bz - az)) dentro = !dentro;
    if (dentro) cel.add(`${iu},${iz}`);
  }
  return cel;
}
// largura (|z| máximo) da garra (u < xFix) e do arco (u > xFix), na planta da foto (o repouso)
function larguras(cel, xFix, dois, h = 0.1) {
  let garra = 0; let arco = 0;
  for (const k of cel) { const [iu, iz] = k.split(',').map(Number); const a = dois ? Math.abs(iu * h) : iu * h; const z = Math.abs(iz * h); if (a < xFix) garra = Math.max(garra, z); else arco = Math.max(arco, z); }
  return { garra, arco };
}
const classeFestao = (d) => (d < 1.0 ? 'planas' : d < 1.45 ? 'levemente festonadas' : 'festonadas');
log('');
log('# Forma de cada número (colo genérico da tabela)');
log('');
log('Medido na malha de cada grampo, sem dente do acervo (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler). **Silhueta**: a planta da malha na pose "parado" (o grampo solto, a forma da foto) × o contorno vetorizado da foto Golgran (`silhuetas.py`), na mesma grade de 0,1 mm: IoU ≥ 0,93. **Asas** (Golgran: 26, W8A e 212 sem asas): nos de um arco, a placa da garra chega à largura do arco (largura da garra − do arco ≥ −0,8 mm) com asas, ou fica mais estreita que o arco (≤ −1,0 mm) sem asas; nos de dois arcos, pela silhueta. **Garras**: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente festonadas 1,0–1,45; festonadas ≥ 1,45), com as lâminas no colo. **Pontas no colo**: as quatro pontas encostam no colo genérico (menor distância ≤ 0,06 mm; o campo desse colo é a distância radial, aproximada — no 36 e no 46 o critério é 0,05 mm). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran, decisão do autor).');
log('');
log('| Nº | Dente (catálogo) | Silhueta × foto (IoU) | Asas: esperado · medido (garra − arco, mm) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Pontas no colo genérico (mm) | Encaixe |');
log('|---|---|---|---|---|---|---|---|');
const FORMA = {};
for (const n of NUMEROS) {
  const c = CAT[n];
  const g = GR.criar(THREE, { numero: n, qualidade });
  const G = g.construcao;
  g.pose({ abertura: 0, assento: 1, repouso: 0, descida: 0 }, { instantaneo: true });
  const M = medirForma(g); FORMA[n] = M;
  // pontas no colo genérico (o campo aproximado do colo: distância radial)
  const P = g.partes.grampo.geometry.attributes.position.array; let maxPonta = 0;
  G.lados.forEach((L) => L.contato.forEach((ct) => {
    let mn = Infinity;
    for (let i = 0; i < P.length; i += 3) {
      if (P[i + 2] * L.s <= 0 || P[i + 1] > ct.yc + 2.5) continue;
      const fw = Math.atan2(P[i], P[i + 2]); const fwM = ct.fwModelo; if (Math.abs(Math.atan2(Math.sin(fw - fwM), Math.cos(fw - fwM))) > 9 / GRAU) continue;
      mn = Math.min(mn, G.dente.campo(P[i], P[i + 1], P[i + 2]));
    }
    maxPonta = Math.max(maxPonta, mn);
  }));
  const pontasOk = maxPonta <= 0.06;   // (o campo do colo genérico é radial, aproximado: 0,01 mm a mais que no dente)
  g.pose('parado', { instantaneo: true });
  const pm = planta(g); const pf = plantaFoto(G.S, G.trocaVL);
  let inter = 0; for (const k of pm) if (pf.has(k)) inter++;
  const iou = inter / (pm.size + pf.size - inter);
  const silOk = iou >= 0.93;
  const dois = G.arcos === 2;
  const lg = larguras(pf, G.xFix, dois); const dl = lg.garra - lg.arco;
  const asasOk = dois ? true : (c.asas ? dl >= -0.8 : dl <= -1.0);
  const garOk = classeFestao(M.festao) === c.garras;
  const arcosMed = (M.arco.n > 200 ? 1 : 0) + (M.arcoMesial.n > 200 ? 1 : 0);
  const arcosOk = arcosMed === c.arcos && M.arco.negativos <= 0.01 * M.arco.n && (c.arcos === 1 ? M.arcoMesial.n === 0 : M.arcoMesial.uMax < 0 && Math.abs(M.arco.n - M.arcoMesial.n) / M.arco.n < 0.1);
  const encaixe = c.dente === 'molar' ? 'no 36 e no 46 (abaixo)' : 'pendente: o acervo não tem o dente';
  log(`| ${n} | ${c.ref} | ${f3(iou)} ${ok(silOk)} | ${c.asas ? 'sim' : 'não'} · ${dois ? 'pela silhueta (dois arcos)' : f2(dl)} ${ok(asasOk)} | ${c.garras} · ${f2(M.festao)} mm (${classeFestao(M.festao)}) ${ok(garOk)} | ${c.arcos} · ${arcosMed} (${M.arco.n}/${M.arcoMesial.n}) ${ok(arcosOk)} | ${f3(maxPonta)} ${ok(pontasOk)} | ${encaixe} |`);
  g.dispose();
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
// apelidos (os tipos antigos): cada um resolve para um número
log('');
const apOk = Object.entries(GR.apelidos).every(([k, v]) => GR.normalizarTipo(k) === v && GR.criar(THREE, { tipo: k, qualidade: 'rascunho' }).numero === v);
log(`- Tipos antigos (apelidos): ${Object.entries(GR.apelidos).map(([k, v]) => `"${k}" → nº ${v}`).join(', ')} ${ok(apOk)}`);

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
  const TIPOS = NUMEROS.filter((n) => CAT[n].dente === 'molar');   // (os apelidos antigos apontam para números: acima)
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
      const pm = planta(g); let aV = 0; let aL = 0;
      for (const k of pm) { const [iu, iz] = k.split(',').map(Number); if (iu * 0.1 >= g.construcao.xFix) continue; if (iz > 0) aV++; else aL++; }
      aV /= 100; aL /= 100;
      const ladoD = D.internos.LADO; const indicado = ladoD === Tg.ladoIndicado;
      const larga = aV > 1.08 * aL ? 'vestibular' : aL > 1.08 * aV ? 'lingual' : 'nenhuma';
      log(`- Garras assimétricas (par 203/204): área da garra vestibular ${f2(aV)} mm², lingual ${f2(aL)} mm² (planta) → garra larga na **${larga}**; ${indicado ? 'lado indicado: tem de ser a vestibular' : 'fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual'} ${ok(larga === (indicado ? 'vestibular' : 'lingual'))}`);
    }
    if (tipo !== GR.apelidos['molar-asas']) continue;   // pinça e lençol: com o grampo padrão da cena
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
