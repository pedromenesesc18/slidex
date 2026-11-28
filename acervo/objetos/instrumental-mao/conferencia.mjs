// Slidex · acervo 3D · instrumental-mao/conferencia.mjs — conferência automática dos presets do
// gerador de instrumental de mão (usada pelos conferir.mjs de cada objeto fino e pelo do gerador).
//
//   import { conferir } from '../instrumental-mao/conferencia.mjs';
//   await conferir('sonda-endodontica', { saida, qualidade: 'ultra', dente: true });
//
// Mede a MALHA gerada (não os parâmetros): diâmetros por fatias perpendiculares ao eixo da ponta,
// ângulos pelas linhas de centróides, comprimentos pela caixa no referencial do modelo; e, na sonda
// endodôntica, o ENCAIXE no 36 com acesso (ferramentas/encaixe.mjs): a ponta na entrada de cada canal
// (dente.canais[c].pontos[0]) sem nada dentro de esmalte/dentina, com corte longitudinal para olhar.
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { carregarAcervo, relatorio, coletarVertices, conferirEncaixe, tabelaRegras, pontos, corte, caminhoSVG, geometriaChecar } from '../../ferramentas/encaixe.mjs';

const f2 = (v, n = 3) => (Number.isFinite(v) ? v.toFixed(n).replace('.', ',') : String(v));
const dentro = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;

export async function conferir(preset, { saida, qualidade = 'ultra', dente = null, so = null } = {}) {
  const { THREE, A } = await carregarAcervo(['materiais/instrumentos.js', 'objetos/instrumental-mao/instrumental-mao.js', `objetos/${preset}/${preset}.js`]);
  const rel = relatorio(saida);
  const { log, confere } = rel;
  const O = A.objetos[preset];
  const o = O.criar(THREE, { qualidade });
  log(`# Conferência automática · ${preset}`);
  log('');
  log(`Gerado por \`node acervo/objetos/${preset}/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}; preset "${O.preset}" do gerador \`instrumental-mao\`). Mede a MALHA gerada.`);
  log('');

  // ---------------------------------------------------------------- API e poses
  log('## API comum');
  log('');
  log('| Campo | Presente |');
  log('|---|---|');
  for (const k of ['grupo', 'partes', 'poses', 'pose', 'atualizar', 'materiais', 'ancoras', 'medidas', 'info', 'dispose', 'enquadramento', 'apontar']) log(`| ${k} | ${confere(o[k] !== undefined)} |`);
  log('');
  log('## Poses');
  log('');
  for (const p of Object.keys(o.poses)) {
    let ok = true; let erro = '';
    try { o.pose(p, { instantaneo: true }); o.atualizar(0.016); const d = o.pose(p); for (let t = 0; t < d + 0.2; t += 0.1) o.atualizar(0.1); const e = o.enquadramento(p); if (!e || !(e.raio > 0)) throw new Error('enquadramento'); } catch (e) { ok = false; erro = ` (${e.message})`; }
    log(`- ${p}: ${confere(ok)}${erro}`);
  }
  log('');

  // ---------------------------------------------------------------- medidas com origem
  log('## Medidas declaradas (origem de cada número)');
  log('');
  log('| Medida | Valor | Origem | |');
  log('|---|---|---|---|');
  for (const [k, v] of Object.entries(o.medidas)) {
    if (!v || typeof v !== 'object' || !('origem' in v)) continue;
    log(`| ${k} | ${JSON.stringify(v.valor)}${v.tolerancia ? ` ± ${v.tolerancia}` : ''} | ${v.origem} | ${confere(!!v.origem && !/TODO/.test(v.origem))} |`);
  }
  log('');

  // ---------------------------------------------------------------- malha
  o.pose(o.poses.fechada ? 'fechada' : 'inteiro', { instantaneo: true });
  o.grupo.updateMatrixWorld(true);
  const tudo = coletarVertices(o.grupo, { em: o.modelo });
  const caixa = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]];
  for (let i = 0; i < tudo.n; i++) for (let k = 0; k < 3; k++) { const v = tudo.xyz[3 * i + k]; if (v < caixa[k][0]) caixa[k][0] = v; if (v > caixa[k][1]) caixa[k][1] = v; }
  const comp = caixa[1][1] - caixa[1][0];
  log('## Malha medida');
  log('');
  log(`${Math.round(o.info.triangulos)} triângulos · ${o.info.ms} ms · caixa no referencial do modelo ${caixa.map(([a, b]) => f2(b - a, 1)).join(' × ')} mm (eixo do cabo = y)`);
  log('');
  const linhas = [];
  const medir = (nome, valor, faixa, origem, unidade = 'mm') => {
    const ok = dentro(valor, faixa[0], faixa[1]);
    linhas.push(`| ${nome} | ${f2(valor)} ${unidade} | ${f2(faixa[0], 2)} – ${f2(faixa[1], 2)} | ${origem} | ${confere(ok)} |`);
    return ok;
  };
  const vertsDe = (nomes) => coletarVertices(o.grupo, { em: o.modelo, partes: nomes });
  // fatias perpendiculares a um eixo (origem p, direção t): diâmetro (2 × maior distância ao eixo) e centróide
  const fatia = (P, p, t, d, meia = 0.04, rmax = 2) => {
    let rM = 0; const c = [0, 0, 0]; let n = 0;
    for (let i = 0; i < P.n; i++) {
      const v = [P.xyz[3 * i] - p[0], P.xyz[3 * i + 1] - p[1], P.xyz[3 * i + 2] - p[2]];
      const a = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
      if (Math.abs(a - d) > meia) continue;
      const w = [v[0] - a * t[0], v[1] - a * t[1], v[2] - a * t[2]]; const r = Math.hypot(...w);
      if (r > rmax) continue;
      c[0] += P.xyz[3 * i]; c[1] += P.xyz[3 * i + 1]; c[2] += P.xyz[3 * i + 2]; n++;
      if (r > rM) rM = r;
    }
    return { d: 2 * rM, c: n ? c.map((x) => x / n) : null, n };
  };
  const ang = (a, b) => (Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)))) * 180) / Math.PI;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const M = o.medidas;

  if (o.partes.cabo) {
    const C = vertsDe(['cabo']); let rM = 0;
    for (let i = 0; i < C.n; i++) rM = Math.max(rM, Math.hypot(C.xyz[3 * i], C.xyz[3 * i + 2]));
    medir('Ø do cabo (máximo, sobre o recartilhado)', 2 * rM, [M.caboDiametro.valor - 0.02, M.caboDiametro.valor + 0.02], M.caboDiametro.origem.split(':')[0]);
  }
  const pontaA = o.pontas.A;
  const tipEixo = (lado) => {
    // eixo da ponta pela MALHA: centróides de fatias a 1 mm e a 4 mm da ponta (direção da extremidade)
    const P = vertsDe([lado === 'B' ? 'hasteB' : 'haste']);
    const pt = o.pontas[lado];
    const t = pt.t.map((x) => -x);
    const a = fatia(P, pt.p, t, 1.0); const b = fatia(P, pt.p, t, 4.0);
    return { P, t, a, b, dir: a.c && b.c ? sub(a.c, b.c) : null };
  };
  if (preset === 'sonda-endodontica') {
    for (const [lado, alvo] of [['A', 45], ['B', 70]]) {
      const E = tipEixo(lado);
      const angulo = ang(E.dir, [0, 1, 0]);
      medir(`ponta ${lado}: ângulo entre a ponta reta e o eixo do cabo`, angulo, [alvo - 1, alvo + 1], 'tabela (DG16)', '°');
      // comprimento reto: até onde os centróides das fatias ficam na linha da ponta (desvio < 0,02 mm)
      let reto = 0;
      for (let d = 1; d < 25; d += 0.1) {
        const f = fatia(E.P, o.pontas[lado].p, E.t, d, 0.051, 1.5);
        if (!f.c) break;
        const w = sub(f.c, o.pontas[lado].p); const a = w[0] * E.t[0] + w[1] * E.t[1] + w[2] * E.t[2];
        const desvio = Math.hypot(w[0] - a * E.t[0], w[1] - a * E.t[1], w[2] - a * E.t[2]);
        if (desvio > 0.02) break;
        reto = d;
      }
      medir(`ponta ${lado}: comprimento reto (da ponta ao começo da dobra)`, reto, [15.5, 16.5], 'tabela (DG16)');
      const d05 = fatia(E.P, o.pontas[lado].p, E.t, 0.5).d; const d4 = fatia(E.P, o.pontas[lado].p, E.t, 4).d;
      linhas.push(`| ponta ${lado}: Ø a 0,5 / 4 mm da ponta | ${f2(d05)} / ${f2(d4)} mm | — | forma desenhada | — |`);
    }
  }
  if (preset === 'sonda-exploradora') {
    for (const lado of ['A', 'B']) {
      const E = tipEixo(lado);
      const d06 = fatia(E.P, o.pontas[lado].p, E.t, 0.6, 0.051, 0.6).d;
      linhas.push(`| ponta ${lado}: Ø a 0,6 mm da ponta | ${f2(d06)} mm | — | forma desenhada | — |`);
    }
    medir('comprimento total', comp, [130, 178], 'limite de 178 mm (ISO 9873/ISO 13397-4, para conferir o porte)');
  }
  if (preset === 'calcador') {
    for (const [lado, i] of [['A', 0], ['B', 1]]) {
      const E = tipEixo(lado); const D = o.extra.par[i];
      // face plana: vértices a < 0,002 mm do plano da ponta, e o Ø logo atrás do bisel
      let n = 0; let rFace = 0;
      const pt = o.pontas[lado];
      for (let k = 0; k < E.P.n; k++) {
        const w = [E.P.xyz[3 * k] - pt.p[0], E.P.xyz[3 * k + 1] - pt.p[1], E.P.xyz[3 * k + 2] - pt.p[2]];
        const a = w[0] * E.t[0] + w[1] * E.t[1] + w[2] * E.t[2];
        if (Math.abs(a) < 0.002) { n++; rFace = Math.max(rFace, Math.hypot(w[0] - a * E.t[0], w[1] - a * E.t[1], w[2] - a * E.t[2])); }
      }
      const dPonta = fatia(E.P, pt.p, E.t, 0.12, 0.03, 1.2).d;
      medir(`ponta ${lado}: Ø da ponta (0,12 mm atrás da face)`, dPonta, [D - 0.01, D + 0.01], 'tabela (catálogo)');
      linhas.push(`| ponta ${lado}: face plana | ${n} vértices no plano, Ø plano ${f2(2 * rFace)} mm | — | forma desenhada (bisel ${f2(Math.min(0.045, D * 0.06))} mm) | ${confere(n > 8)} |`);
      const d21 = fatia(E.P, pt.p, E.t, 21, 0.05, 1.5).d;
      linhas.push(`| ponta ${lado}: Ø a 21 mm (fim da parte ativa) | ${f2(d21)} mm | — | forma desenhada (conicidade .02) | — |`);
      const dir = E.dir; medir(`ponta ${lado}: desvio da parte ativa em relação ao cabo`, ang(dir, [0, 1, 0]), [50.4, 52.4], 'desenho de catálogo (51,4°)', '°');
    }
    medir('comprimento total', comp, [130, 178], 'limite de 178 mm (porte de instrumento de mão)');
  }
  if (preset === 'escavador') {
    for (const [lado, nome] of [['A', 'colher'], ['B', 'colherB']]) {
      const pt = o.pontas[lado]; const P = vertsDe([nome]);
      const t = pt.t; const n = pt.n; const b = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
      let wMin = Infinity; let wMax = -Infinity; let uMax = -Infinity;
      for (let k = 0; k < P.n; k++) { const w = sub([P.xyz[3 * k], P.xyz[3 * k + 1], P.xyz[3 * k + 2]], pt.caminho.P[pt.caminho.P.length - 1]); const z = w[0] * b[0] + w[1] * b[1] + w[2] * b[2]; const u = w[0] * t[0] + w[1] * t[1] + w[2] * t[2]; wMin = Math.min(wMin, z); wMax = Math.max(wMax, z); uMax = Math.max(uMax, u); }
      medir(`colher ${lado}: largura (Ø nominal)`, wMax - wMin, [o.extra.diametro - 0.05, o.extra.diametro + 0.05], 'tabela (catálogo)');
      linhas.push(`| colher ${lado}: comprimento (da emenda à borda) | ${f2(uMax)} mm | — | forma desenhada (oval 1,12 : 1) | — |`);
    }
    medir('comprimento total', comp, [130, 178], 'tabela: ISO 13397-4 (máx. 178 mm)');
  }
  if (preset === 'espelho-clinico') {
    const G = (nome) => o.partes[nome].geometry.attributes.position.array;   // referencial da cabeça (eixo +y = normal da face)
    const cx = G('caixa'); let r1 = 0; let yLip = -Infinity; let rLip = Infinity;
    for (let k = 0; k < cx.length; k += 3) { const r = Math.hypot(cx[k], cx[k + 2]); r1 = Math.max(r1, r); if (cx[k + 1] > yLip) yLip = cx[k + 1]; if (cx[k + 1] > 0.2) rLip = Math.min(rLip, r); }
    const d1 = M.cabecaDiametro.valor;
    medir('Ø da caixa (d1)', 2 * r1, [d1 - 0.05, d1 + 0.05], 'tabela: ISO 9873, tabela 1');
    medir('Ø da superfície de visão (borda interna, d2)', 2 * rLip, [d1 - 2.5, d1], 'tabela: ISO 9873 (d2 ≥ d1 − 2,5)');
    const yDisco = o.partes.espelho.position.y;
    medir('borda formada abaixo da superfície de visão (degrau)', yDisco - yLip, [0.005, 0.5], 'tabela: ISO 9873, 4.3.1');
    // rosca: passo pelos mínimos do raio ao longo de uma geratriz
    const rs = G('rosca'); const ger = [];
    for (let k = 0; k < rs.length; k += 3) if (Math.abs(rs[k]) < 1e-6 && rs[k + 2] > 0.8 && rs[k + 1] > 0.4 && rs[k + 1] < 4.8) ger.push([rs[k + 1], rs[k + 2]]);
    ger.sort((a, b) => a[0] - b[0]);
    for (let i = ger.length - 1; i > 0; i--) if (Math.abs(ger[i][0] - ger[i - 1][0]) < 1e-5) ger.splice(i, 1);   // costura da volta: o mesmo ponto duas vezes
    const minimos = []; for (let i = 1; i < ger.length - 1; i++) if (ger[i][1] < ger[i - 1][1] && ger[i][1] <= ger[i + 1][1]) minimos.push(ger[i][0]);
    const passo = minimos.length > 2 ? (minimos[minimos.length - 1] - minimos[0]) / (minimos.length - 1) : NaN;
    medir('passo da rosca da haste', passo, [0.44, 0.46], 'tabela: ISO 724 (M2,5)');
    let rMaior = 0; for (let k = 0; k < rs.length; k += 3) rMaior = Math.max(rMaior, Math.hypot(rs[k], rs[k + 2]));
    medir('Ø maior da rosca', 2 * rMaior, [2.45, 2.501], 'tabela: ISO 724 (M2,5)');
    medir('comprimento total (cabeça + cabo, montado)', comp, [100, 178], 'tabela: ISO 9873, 4.1.1 (≤ 178)');
    linhas.push(`| reflexo | ${o.info.reflexo} | — | ${o.info.reflexo === 'real' ? 'render espelhado num alvo (1 render a mais por quadro)' : 'HDRI do estúdio (metal polido)'} | — |`);
  }
  if (preset === 'pinca-clinica') {
    // fechada: medidas da ISO 15098-3 (tabela 2: pontos de medição)
    const P = vertsDe(['pernaSup', 'pernaInf']);
    medir('l: comprimento (fechada, da extremidade da lâmina ao fim)', comp, [145, 155], 'tabela: ISO 15098-3');
    let h1 = 0; for (let k = 0; k < P.n; k++) if (P.xyz[3 * k + 1] < 20) h1 = Math.max(h1, -P.xyz[3 * k]);
    medir('h1: altura da lâmina (eixo → extremidade)', h1, [7, 9], 'tabela: ISO 15098-3');
    const pt = o.pontas.A; const t = pt.t.map((x) => -x);
    const S1 = coletarVertices(o.grupo, { em: o.modelo, partes: ['pernaSup'] });
    const fa = fatia(P, pt.p, t, 1.5, 0.05, 3); const fb = fatia(P, pt.p, t, 6, 0.05, 3);
    const dirL = sub(fa.c, fb.c);
    const alfa = ang(dirL, [0, 1, 0]);
    medir('α: ângulo da lâmina', alfa, [35, 45], 'tabela: ISO 15098-3', '°');
    // b1 (largura, no plano da dobra, na normal da lâmina) e b2 (espessura de UMA lâmina, em z) a 3 mm da ponta
    let zMin = Infinity; let zMax = -Infinity; let nMin = Infinity; let nMax = -Infinity;
    const nrm = [t[1], -t[0], 0];   // t × z: normal da lâmina no plano x–y
    for (let k = 0; k < S1.n; k++) {
      const w = sub([S1.xyz[3 * k], S1.xyz[3 * k + 1], S1.xyz[3 * k + 2]], pt.p);
      const a = w[0] * t[0] + w[1] * t[1] + w[2] * t[2];
      if (Math.abs(a - 3) > 0.06) continue;
      const nn = w[0] * nrm[0] + w[1] * nrm[1] + w[2] * nrm[2];
      if (Math.abs(nn) > 3) continue;
      zMin = Math.min(zMin, w[2]); zMax = Math.max(zMax, w[2]); nMin = Math.min(nMin, nn); nMax = Math.max(nMax, nn);
    }
    medir('b1: largura da lâmina a 3 mm da ponta', nMax - nMin, [1.1, 1.5], 'tabela: ISO 15098-3');
    medir('b2: espessura da lâmina a 3 mm da ponta', zMax - zMin, [0.9, 1.3], 'tabela: ISO 15098-3');
    // b3: da extremidade da lâmina ao vértice do ângulo (interseção das linhas de centro da lâmina e do cabo)
    // linha da haste logo acima da dobra (interface lâmina/haste, tabela 2 da norma): fatias a 3 e 8 mm acima do cotovelo
    const yc = o.ancoras.cotovelo.position.y;
    const fc = fatia(P, [0, yc + 8, 0], [0, 1, 0], 0, 0.1, 6); const fd = fatia(P, [0, yc + 3, 0], [0, 1, 0], 0, 0.1, 6);
    const p1 = fb.c; const u1 = dirL.map((x) => x / Math.hypot(...dirL)); const p2 = fd.c; const u2 = norm3(sub(fc.c, fd.c));
    const w0 = sub(p1, p2); const a = 1; const bq = dot3(u1, u2); const c = 1; const d = dot3(u1, w0); const e = dot3(u2, w0);
    const sc = (bq * e - c * d) / (a * c - bq * bq);
    const vert = [p1[0] + u1[0] * sc, p1[1] + u1[1] * sc, p1[2] + u1[2] * sc];
    let ext = 0; for (let k = 0; k < P.n; k++) { const w = sub([P.xyz[3 * k], P.xyz[3 * k + 1], P.xyz[3 * k + 2]], vert); ext = Math.max(ext, dot3(w, u1)); }
    medir('b3: comprimento da lâmina (extremidade → vértice do ângulo)', ext, [9, 11], 'tabela: ISO 15098-3');
    const temPino = o.partes.pino && o.partes.pino.visible;
    linhas.push(`| pino-guia | ${temPino ? 'presente' : 'ausente'} | — | tabela: ISO 15098-3, 4.5 | ${confere(temPino)} |`);
    o.pose('inteiro', { instantaneo: true }); o.grupo.updateMatrixWorld(true);
    const sup = o.grupos.pernas.pernaSup;
    linhas.push(`| abertura (inteiro: aberta) | ${f2(2 * 150 * Math.sin(Math.abs(sup.rotation.x)), 1)} mm entre as pontas | — | forma desenhada | — |`);
  }
  log('| Medida | Malha | Faixa | Origem | |');
  log('|---|---|---|---|---|');
  linhas.forEach((l) => log(l));
  log('');

  // ---------------------------------------------------------------- encaixe no 36 (sonda endodôntica)
  if (dente) await encaixe36(o, { THREE, A, log, confere, saida, so });

  log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
  rel.gravar();
  return { falhas: rel.falhas, objeto: o, rel };
}
function norm3(a) { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }
function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

// A sonda endodôntica na entrada de cada canal do 36 com acesso: a ponta reta (A, 45°) alinhada à
// direção do canal na entrada (média do primeiro 1,5 mm da linha central), a ponta 0,25 mm além da
// entrada (dentro do orifício). Camadas do 36: livre (cavidade/fora → −∞; senão, a polpa), polpa.
export const POSICAO_36 = {
  // cabo: para onde o cabo vai (vetor no referencial do modelo do 36: +y oclusal, +z vestibular, +x distal)
  // (o cabo para lingual-distal e para cima: longe de uma câmera vestibular, que vê a cavidade)
  MV: { ponta: 'A', cabo: [0.3, 1, -0.8], alem: 0.25 },
  ML: { ponta: 'A', cabo: [0.3, 1, -0.8], alem: 0.25 },
  D: { ponta: 'A', cabo: [0.3, 1, -0.8], alem: 0.25 },
};
export function direcaoEntrada(canal, mm = 1.5) {
  const P = canal.pontos; const p0 = P[0];
  let k = 1; let s = 0;
  while (k < P.length - 1 && s < mm) { s += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2]); k++; }
  return norm3(sub3(P[k], p0));
}
function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
export function posicionarNo36(o, canal, cfg) {
  const d = direcaoEntrada(canal);
  const p0 = canal.pontos[0];
  const ponto = [p0[0] + d[0] * cfg.alem, p0[1] + d[1] * cfg.alem, p0[2] + d[2] * cfg.alem];
  o.apontar(ponto, d, { cabo: cfg.cabo, ponta: cfg.ponta, instantaneo: true });
  return { ponto, d };
}

async function encaixe36(o, { THREE, A, log, confere, saida, so }) {
  await carregarAcervo(['dente-36']);
  const D = A.objetos['dente-36']; if (D.definirLado) D.definirLado('36');
  const canais = D.canais();
  const out = new Float64Array(D.NCAMPOS);
  const camadas = {
    livre: (x, y, z) => { D.campoAcesso(x, y, z, out); if (out[0] > 0) return -Infinity; D.campo(x, y, z, out); return out[3]; },
    polpa: (x, y, z) => { D.campo(x, y, z, out); return out[3]; },
    // distância à parede mais próxima, > 0 no espaço livre (cavidade: campo do acesso; canal: −polpa)
    // (espaço livre = cavidade ∪ espaço pulpar; para um ponto livre, max das duas distâncias é um
    // limite inferior da distância à dentina — na boca do canal o campo do acesso tem uma "tampa")
    parede: (x, y, z) => { D.campoAcesso(x, y, z, out); const a = out[0]; D.campo(x, y, z, out); return Math.max(a, -out[3]); },
  };
  log('## Encaixe no 36 com acesso (sonda endodôntica na entrada dos canais)');
  log('');
  log('Hospedeiro: `dente-36` (gerador `objetos/dente/dente.js`), coordenadas do MODELO do dente (as dos canais: `dente.modelo.add(sonda.grupo)`). A ponta A (reta, 45°) alinhada à direção do canal na entrada (média do primeiro 1,5 mm da linha central `dente.canais[c].pontos`), a ponta 0,25 mm além de `pontos[0]` (a entrada). Camadas: **livre** = cavidade de acesso/fora (−∞) ou espaço do canal (distância à parede da polpa); **polpa** = espaço pulpar do dente intacto. Regras: nada da sonda em esmalte/dentina; ponta (0,5 mm) dentro do canal; ponta a ≤ 0,3 mm da entrada; folga do resto da sonda às paredes da cavidade ≥ 0,05 mm.');
  log('');
  const hosp = new THREE.Group(); hosp.add(o.grupo);
  const resumo = {};
  for (const c of Object.keys(POSICAO_36)) {
    if (so && so !== c) continue;
    const cn = canais[c]; const cfg = POSICAO_36[c];
    const { ponto, d } = posicionarNo36(o, cn, cfg);
    o.atualizar(0); hosp.updateMatrixWorld(true);
    const ponta = o.ancoras[cfg.ponta === 'B' ? 'pontaB' : 'ponta'].getWorldPosition(new THREE.Vector3()).toArray();
    const ent = cn.pontos[0];
    const perto = (q, r) => (q.x - ponta[0]) ** 2 + (q.y - ponta[1]) ** 2 + (q.z - ponta[2]) ** 2 < r * r;
    // só o que está perto do dente (o cabo, longe, não interessa e pesa)
    const P = coletarVertices(o.grupo, { em: hosp, filtro: (q) => q.y < 14 && Math.abs(q.x) < 9 && Math.abs(q.z) < 9 });
    const r = conferirEncaixe({
      pontos: P, camadas,
      regras: [
        { nome: 'nada da sonda em esmalte/dentina', tipo: 'dentro', camada: 'livre' },
        { nome: 'ponta (0,5 mm) dentro do canal', tipo: 'ponta', camada: 'polpa', pontos: (q) => perto(q, 0.5) },
        { nome: 'ponta → entrada (pontos[0])', tipo: 'medida', unidade: 'mm', entre: [0, 0.3], valor: () => Math.hypot(ponta[0] - ent[0], ponta[1] - ent[1], ponta[2] - ent[2]) },
        { nome: 'folga da haste às paredes da cavidade (fora do 1,2 mm da ponta)', tipo: 'fora', camada: 'parede', folga: 0.05, pontos: (q) => !perto(q, 1.2) },
        { nome: 'ponta (1 mm) junto da parede do orifício', tipo: 'toca', camada: 'parede', entre: [0, 0.6], pontos: (q) => perto(q, 1.0) },
      ],
    });
    log(`### Canal ${c}`);
    log('');
    log(`Entrada (${ent.map((v) => f2(v, 2)).join('; ')}) · direção (${d.map((v) => f2(v, 3)).join('; ')}) · ponta em (${ponta.map((v) => f2(v, 2)).join('; ')}) · Ø do canal na entrada ${f2(cn.diametros[0], 2)} mm · cabo para (${cfg.cabo.join('; ')})`);
    log('');
    tabelaRegras(r, { ok: confere }).forEach((l) => log(l));
    log('');
    resumo[c] = { ok: r.ok, ponta, d };
    // corte longitudinal pelo eixo da ponta (plano que contém a ponta e a vertical): PNG + checar
    const U = d.map((x) => -x);   // da ponta para cima, ao longo da ponta reta
    let V = [0, 1, 0]; const pr = dot3(V, U); V = norm3(V.map((x, i) => x - pr * U[i]));
    V = norm3([U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]);   // V ⟂ U, horizontal
    const tr = o.pontas.A; const rEm = tr.raio;   // envelope da ponta reta (raio pela distância à ponta)
    const L = tr.comprimento;
    const corteR = corte({
      o: ponta, U, V, ret: [-1.5, 9, -2.2, 2.2], px: 60, arquivo: path.join(saida, `encaixe-36-${c}.png`),
      amostrar: (x, y, z, s) => {
        const w = [x - ponta[0], y - ponta[1], z - ponta[2]]; const a = dot3(w, U); const perp = Math.hypot(w[0] - a * U[0], w[1] - a * U[1], w[2] - a * U[2]);
        const inst = a < 0 ? Math.hypot(a, perp) - rEm(L) : perp - rEm(L - Math.min(a, 15.9));
        const liv = camadas.livre(x, y, z);
        D.campo(x, y, z, out); const noDente = out[0] < 0;
        s.externo = Number.isFinite(liv) ? Math.max(liv, -0.5) : -0.5;   // < 0 = livre (cavidade/canal)
        s.interno = inst;
        s.cor = inst < 0 ? [250, 250, 250] : !Number.isFinite(liv) ? [12, 12, 16] : liv < 0 ? [170, 40, 50] : noDente ? [214, 198, 168] : [12, 12, 16];
      },
    });
    const json = path.join(saida, `encaixe-36-${c}.json`);
    writeFileSync(json, JSON.stringify({ corte: { livre: caminhoSVG(corteR.externo), sonda: caminhoSVG(corteR.interno) } }));
    const g = geometriaChecar(path.basename(json), 'corte.livre', 'corte.sonda', { cwd: saida });
    log(`Corte longitudinal pelo eixo da ponta: \`encaixe-36-${c}.png\` (branco = sonda, vermelho = canal, bege = dentina/esmalte, preto = cavidade/fora). \`scripts/geometria.py checar\`: sonda dentro do espaço livre ${confere(g.dentro)}.`);
    log('');
  }
  return resumo;
}
