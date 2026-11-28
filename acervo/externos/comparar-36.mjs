#!/usr/bin/env node
// Compara a POLPA de um primeiro molar inferior real (item externo, micro-CT) com a do nosso dente-36.
//
//   node acervo/externos/comparar-36.mjs <id-externo> [--saida acervo/externos/<id>/comparacao-36.json] [--especie <dente-36.js>]
//
// O dado real é só o sistema de canais (câmara + canais): coroa e raízes não estão nele. Então se
// compara o que dá para comparar com honestidade, no MESMO referencial (o do modelo do 36: mm,
// y oclusal, x distal, z vestibular):
//   1. alinhamento rígido (sem escala: os dois estão em mm de verdade): candidatos de giro em torno
//      de y (0°/180°, e o espelho só para conferir a lateralidade) + ICP ponto a ponto;
//   2. medidas por fatias transversais a cada 0,1 mm, iguais para os dois: topo dos cornos, assoalho
//      (a última fatia de um componente só), altura e largura MD/VL da câmara, entradas dos canais
//      (nº e posição logo abaixo do assoalho), canais seguidos fatia a fatia (comprimento, fim/forame,
//      direção), divergência mesial × distal no plano MD (indício da divergência das raízes);
//      e o ângulo de curvatura de Schneider de cada canal nas vistas clínica (MD) e proximal (VL);
//   3. a polpa real dentro do NOSSO dente: quanto dela sai do dente (ou fica a < 0,3 mm da superfície),
//      por terço — onde as raízes do 36 estariam curtas, retas ou juntas demais para esse indivíduo.
// Um dente real é UM indivíduo: serve para achar forma implausível, não substitui a tabela de média.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const ID = args[0];
if (!ID) { console.error('Uso: node acervo/externos/comparar-36.mjs <id-externo>'); process.exit(1); }
globalThis.window = globalThis;
globalThis.performance = globalThis.performance || { now: () => Date.now() };
const carregar = (rel) => vm.runInThisContext(readFileSync(path.isAbsolute(rel) ? rel : path.join(ACERVO, rel), 'utf8'), { filename: rel });
// --especie <arquivo>: outra versão da espécie 36 (ex.: a de antes de um ajuste, para comparar antes × depois)
carregar('nucleo/nucleo.js'); carregar('objetos/dente/dente.js'); carregar(opt('especie', 'objetos/dente-36/dente-36.js'));
carregar(opt('modulo', `externos/${ID}/${ID}.js`));
const AC = globalThis.SlidexAcervo; const N = AC.nucleo;
const D36 = AC.objetos['dente-36']; const EXT = AC.objetos[ID];
const o6 = new Float64Array(D36.NCAMPOS); const oE = new Float64Array(EXT.NCAMPOS);
const polpa36 = (x, y, z) => D36.campo(x, y, z, o6)[3];
const dente36 = (x, y, z) => D36.campo(x, y, z, o6)[0];
const polpaExtLocal = (x, y, z) => EXT.campo(x, y, z, oE)[0];

// ------------------------------------------------------------------ nuvens de pontos (superfícies)
const nuvem = (f, caixa, h) => {
  const res = N.malhar((x, y, z, out) => { out[0] = f(x, y, z); return out; }, 1, caixa, h, { cache: false, projetar: true });
  return res.malhas[0].posicoes;
};
const P36 = nuvem(polpa36, D36.CAIXA, 0.1);
const PE = nuvem(polpaExtLocal, EXT.CAIXA, 0.1);
console.log(`superfícies: 36 ${P36.length / 3} pontos · ${ID} ${PE.length / 3} pontos`);

// ------------------------------------------------------------------ ICP rígido (Horn)
const mat3 = { mul: (A_, B_) => A_.map((l) => [0, 1, 2].map((j) => l[0] * B_[0][j] + l[1] * B_[1][j] + l[2] * B_[2][j])) };
function jacobiN(M) {
  const n = M.length; const A_ = M.map((l) => l.slice()); const V = A_.map((_, i) => A_.map((__, j) => (i === j ? 1 : 0)));
  for (let it = 0; it < 100; it++) {
    let p = 0; let q = 1; let mx = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.abs(A_[i][j]) > mx) { mx = Math.abs(A_[i][j]); p = i; q = j; }
    if (mx < 1e-12) break;
    const th = 0.5 * Math.atan2(2 * A_[p][q], A_[q][q] - A_[p][p]); const c = Math.cos(th); const s = Math.sin(th);
    for (let k = 0; k < n; k++) { const a = A_[k][p]; const b = A_[k][q]; A_[k][p] = c * a - s * b; A_[k][q] = s * a + c * b; }
    for (let k = 0; k < n; k++) { const a = A_[p][k]; const b = A_[q][k]; A_[p][k] = c * a - s * b; A_[q][k] = s * a + c * b; }
    for (let k = 0; k < n; k++) { const a = V[k][p]; const b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
  }
  return { valores: A_.map((l, i) => l[i]), vetores: V };
}
function horn(src, dst) {   // R, t que levam src → dst (listas de [x,y,z])
  const n = src.length; const cs = [0, 0, 0]; const cd = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { cs[c] += src[i][c] / n; cd[c] += dst[i][c] / n; }
  const S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) S[a][b] += (src[i][a] - cs[a]) * (dst[i][b] - cd[b]);
  const [[Sxx, Sxy, Sxz], [Syx, Syy, Syz], [Szx, Szy, Szz]] = S;
  const Nm = [[Sxx + Syy + Szz, Syz - Szy, Szx - Sxz, Sxy - Syx], [Syz - Szy, Sxx - Syy - Szz, Sxy + Syx, Szx + Sxz], [Szx - Sxz, Sxy + Syx, -Sxx + Syy - Szz, Syz + Szy], [Sxy - Syx, Szx + Sxz, Syz + Szy, -Sxx - Syy + Szz]];
  const { valores, vetores } = jacobiN(Nm); const k = valores.indexOf(Math.max(...valores));
  const [w, x, y, z] = [0, 1, 2, 3].map((i) => vetores[i][k]);
  const R = [[w * w + x * x - y * y - z * z, 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), w * w - x * x + y * y - z * z, 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), w * w - x * x - y * y + z * z]];
  const t = [0, 1, 2].map((c) => cd[c] - (R[c][0] * cs[0] + R[c][1] * cs[1] + R[c][2] * cs[2]));
  return { R, t };
}
const amostrar = (P, n) => { const out = []; const passo = Math.max(1, Math.floor(P.length / 3 / n)); for (let i = 0; i < P.length / 3; i += passo) out.push([P[3 * i], P[3 * i + 1], P[3 * i + 2]]); return out; };
const alvo = amostrar(P36, 30000); const fonte = amostrar(PE, 15000);
const CEL = 0.4; const grade = new Map(); const chave = (x, y, z) => `${Math.floor(x / CEL)},${Math.floor(y / CEL)},${Math.floor(z / CEL)}`;
alvo.forEach((p, i) => { const k = chave(...p); if (!grade.has(k)) grade.set(k, []); grade.get(k).push(i); });
function vizinho(p) {
  const [ix, iy, iz] = p.map((v) => Math.floor(v / CEL)); let best = -1; let bd = Infinity;
  for (let r = 1; r <= 6 && best < 0; r += 2) {
    for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) {
      const l = grade.get(`${ix + a},${iy + b},${iz + c}`); if (!l) continue;
      for (const i of l) { const q = alvo[i]; const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < bd) { bd = d; best = i; } }
    }
  }
  return [best, Math.sqrt(bd)];
}
const aplicar = (T, p) => [0, 1, 2].map((c) => T.R[c][0] * p[0] + T.R[c][1] * p[1] + T.R[c][2] * p[2] + T.t[c]);
const compor = (A_, B_) => ({ R: mat3.mul(A_.R, B_.R), t: aplicar(A_, B_.t) });   // A ∘ B
function icp(T0) {
  let T = T0; let rms = 0;
  for (let it = 0; it < 60; it++) {
    const pares = fonte.map((p) => { const q = aplicar(T, p); const [i, d] = vizinho(q); return { q, i, d }; }).filter((x) => x.i >= 0);
    const ds = pares.map((x) => x.d).sort((a, b) => a - b); const corte = Math.max(0.3, ds[Math.floor(ds.length * 0.5)] * 3);
    const bons = pares.filter((x) => x.d <= corte);
    rms = Math.sqrt(bons.reduce((s, x) => s + x.d * x.d, 0) / bons.length);
    const dT = horn(bons.map((x) => x.q), bons.map((x) => alvo[x.i]));
    T = compor(dT, T);
    const ang = Math.acos(Math.min(1, (dT.R[0][0] + dT.R[1][1] + dT.R[2][2] - 1) / 2)); const tl = Math.hypot(...dT.t);
    if (ang < 1e-5 && tl < 1e-4) break;
  }
  const ds = fonte.map((p) => vizinho(aplicar(T, p))[1]).sort((a, b) => a - b);
  return { T, rms, mediana: ds[Math.floor(ds.length / 2)], p90: ds[Math.floor(ds.length * 0.9)] };
}
// centro da câmara (25% de cima) para o chute inicial
const centroCamara = (pts) => { const ys = pts.map((p) => p[1]).sort((a, b) => a - b); const y75 = ys[Math.floor(ys.length * 0.75)]; const s = pts.filter((p) => p[1] >= y75); return [0, 1, 2].map((c) => s.reduce((a, p) => a + p[c], 0) / s.length); };
const c36 = centroCamara(alvo); const cE = centroCamara(fonte);
const giroY = (g, esp = 1) => { const c = Math.cos(g); const s = Math.sin(g); return [[esp * c, 0, s], [0, 1, 0], [-s * esp, 0, c]]; };
const candidatos = [];
for (const [nome, g, esp] of [['0°', 0, 1], ['90°', Math.PI / 2, 1], ['180°', Math.PI, 1], ['270°', -Math.PI / 2, 1], ['espelho 0°', 0, -1], ['espelho 180°', Math.PI, -1]]) {
  const R = giroY(g, esp); const t = [0, 1, 2].map((c) => c36[c] - (R[c][0] * cE[0] + R[c][1] * cE[1] + R[c][2] * cE[2]));
  const r = icp({ R, t }); candidatos.push({ nome, espelho: esp < 0, ...r });
  console.log(`ICP a partir de ${nome.padEnd(13)} rms ${r.rms.toFixed(3)} mm · mediana ${r.mediana.toFixed(3)} · p90 ${r.p90.toFixed(3)}`);
}
const semEspelho = candidatos.filter((c) => !c.espelho).sort((a, b) => a.mediana - b.mediana);
const melhor = semEspelho[0];
const melhorEsp = candidatos.filter((c) => c.espelho).sort((a, b) => a.mediana - b.mediana)[0];
const T = melhor.T;
// inversa (para avaliar o campo real no referencial do 36)
const Rt = [0, 1, 2].map((i) => [0, 1, 2].map((j) => T.R[j][i]));
const Tinv = { R: Rt, t: [0, 1, 2].map((c) => -(Rt[c][0] * T.t[0] + Rt[c][1] * T.t[1] + Rt[c][2] * T.t[2])) };
const polpaReal = (x, y, z) => { const p = aplicar(Tinv, [x, y, z]); return polpaExtLocal(p[0], p[1], p[2]); };

// ------------------------------------------------------------------ medidas por fatias (iguais para os dois)
const H2 = 0.04; const X0 = -7.5; const Z0 = -7.5; const NX = Math.round(15 / H2); const NZ = NX;
function fatia(f, y) {
  const g = new Float32Array(NX * NZ);
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) g[k * NX + i] = f(X0 + i * H2, y, Z0 + k * H2);
  const rot = new Int32Array(NX * NZ).fill(-1); const comps = []; const rotulos = new Int16Array(NX * NZ).fill(-1);
  for (let s = 0; s < g.length; s++) {
    if (g[s] >= 0 || rot[s] >= 0) continue;
    const pilha = [s]; rot[s] = comps.length; let n = 0; let sx = 0; let sz = 0; let x0 = Infinity; let x1 = -Infinity; let z0 = Infinity; let z1 = -Infinity;
    while (pilha.length) {
      const u = pilha.pop(); const i = u % NX; const k = Math.floor(u / NX); n++; sx += i; sz += k;
      x0 = Math.min(x0, i); x1 = Math.max(x1, i); z0 = Math.min(z0, k); z1 = Math.max(z1, k);
      for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di; const kk = k + dk; if (ii < 0 || kk < 0 || ii >= NX || kk >= NZ) continue; const w = kk * NX + ii; if (g[w] < 0 && rot[w] < 0) { rot[w] = comps.length; pilha.push(w); } }
    }
    const area = n * H2 * H2;
    if (area >= 0.006) comps.push({ area, c: [X0 + (sx / n) * H2, y, Z0 + (sz / n) * H2], md: (x1 - x0 + 1) * H2, vl: (z1 - z0 + 1) * H2, r: rot[s] });
  }
  // rótulo de cada pixel → índice em comps (para seguir os canais por SOBREPOSIÇÃO entre fatias)
  const idx = new Map(comps.map((c, i) => [c.r, i]));
  for (let s = 0; s < rot.length; s++) if (rot[s] >= 0 && idx.has(rot[s])) rotulos[s] = idx.get(rot[s]);
  comps.rotulos = rotulos;
  return comps;
}
// Ângulo de curvatura de Schneider (1971) no plano MD (vista clínica: x, y) e no VL (vista proximal: z, y),
// pelo trajeto do canal a partir de 2 mm abaixo do assoalho: reta do terço coronal (ajuste), ponto em
// que o canal deixa essa reta (> 0,15 mm), reta desse ponto ao fim; o ângulo agudo entre as duas.
function schneider2D(pts) {
  if (pts.length < 6) return null;
  const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const Lt = s[s.length - 1]; const cor = pts.filter((_, i) => s[i] <= Lt / 3); if (cor.length < 3) return null;
  const mx = cor.reduce((a, p) => a + p[0], 0) / cor.length; const my = cor.reduce((a, p) => a + p[1], 0) / cor.length;
  let sxx = 0; let syy = 0; let sxy = 0; cor.forEach((p) => { sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; sxy += (p[0] - mx) * (p[1] - my); });
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy); let d = [Math.cos(th), Math.sin(th)];
  const fim = pts[pts.length - 1]; if ((fim[0] - mx) * d[0] + (fim[1] - my) * d[1] < 0) d = [-d[0], -d[1]];
  let ia = -1; for (let i = 0; i < pts.length; i++) if (s[i] > Lt / 3 && Math.abs((pts[i][0] - mx) * d[1] - (pts[i][1] - my) * d[0]) > 0.15) { ia = Math.max(0, i - 1); break; }
  if (ia < 0) return 0;
  const v = [fim[0] - pts[ia][0], fim[1] - pts[ia][1]]; const lv = Math.hypot(...v) || 1;
  return +((Math.acos(Math.max(-1, Math.min(1, (v[0] * d[0] + v[1] * d[1]) / lv))) * 180) / Math.PI).toFixed(1);
}
const schneiderDe = (pts) => ({ md: schneider2D(pts.map((p) => [p[0], p[1]])), vl: schneider2D(pts.map((p) => [p[2], p[1]])) });
function medir(f, rotulo) {
  const fatias = [];
  for (let y = 9; y >= -17; y -= 0.1) { const cs = fatia(f, +y.toFixed(2)); fatias.push({ y: +y.toFixed(2), cs }); }
  const comPolpa = fatias.filter((s) => s.cs.length);
  const topo = comPolpa[0].y; const fundo = comPolpa[comPolpa.length - 1].y;
  // câmara: do topo para baixo, enquanto a fatia é um componente só ou os cornos (vários pequenos em cima)
  // ainda não juntaram; assoalho = a última fatia de componente único antes de os canais se separarem
  const areaMax = Math.max(...comPolpa.map((s) => s.cs.reduce((a, c) => a + c.area, 0)));
  let iUnico = comPolpa.findIndex((s) => s.cs.length === 1 && s.cs[0].area > 0.25 * areaMax);
  let iAss = iUnico; while (iAss + 1 < comPolpa.length && comPolpa[iAss + 1].cs.length === 1) iAss++;
  const assoalho = comPolpa[iAss].y;
  const meioCam = comPolpa[Math.round((iUnico + iAss) / 2)];
  const camLarg = comPolpa.slice(iUnico, iAss + 1).reduce((m, s) => ({ md: Math.max(m.md, s.cs[0].md), vl: Math.max(m.vl, s.cs[0].vl) }), { md: 0, vl: 0 });
  // entradas: 0,3 mm abaixo do assoalho
  const sEnt = fatias.find((s) => s.y <= assoalho - 0.3 + 1e-6);
  const entradas = sEnt.cs.map((c) => ({ x: +c.c[0].toFixed(2), z: +c.c[2].toFixed(2), area: +c.area.toFixed(3) }));
  // a entrada de um canal pode estar unida à vizinha por um istmo logo abaixo do assoalho: conte em 3 profundidades
  const entradasPorProfundidade = [0.3, 1, 2, 3].map((p) => { const s2 = fatias.find((s) => s.y <= assoalho - p + 1e-6); return { abaixoDoAssoalho: p, n: s2.cs.length, centros: s2.cs.map((c) => [+c.c[0].toFixed(2), +c.c[2].toFixed(2)]) }; });
  // canais: segue cada componente para baixo por SOBREPOSIÇÃO (pixels em comum entre fatias
  // vizinhas); quando um componente se divide, nasce uma trilha nova (com a história do pai)
  const iEnt = fatias.indexOf(sEnt);
  let trilhas = sEnt.cs.map((c, k) => ({ pts: [c.c], comp: k, vivo: true }));
  for (let i = iEnt + 1; i < fatias.length; i++) {
    const ant = fatias[i - 1].cs; const cs = fatias[i].cs; if (!cs.length) break;
    // sobreposição: comp anterior → { comp novo: pixels }
    const sob = ant.map(() => new Map());
    for (let px = 0; px < NX * NZ; px++) { const a = ant.rotulos[px]; const b = cs.rotulos[px]; if (a >= 0 && b >= 0) sob[a].set(b, (sob[a].get(b) || 0) + 1); }
    const novas = [];
    trilhas.filter((t) => t.vivo).forEach((t) => {
      const filhos = [...sob[t.comp]].sort((x, y) => y[1] - x[1]).map((x) => x[0]);
      if (!filhos.length) { t.vivo = false; return; }
      t.comp = filhos[0]; t.pts.push(cs[filhos[0]].c);
      filhos.slice(1).forEach((f) => { if (!trilhas.some((u) => u.vivo && u.comp === f) && !novas.some((u) => u.comp === f)) novas.push({ pts: t.pts.slice(0, -1).concat([cs[f].c]), comp: f, vivo: true }); });
    });
    // duas trilhas no mesmo componente (canais que se juntam): segue a mais longa, a outra termina
    const porComp = new Map(); trilhas.concat(novas).filter((t) => t.vivo).forEach((t) => { const o = porComp.get(t.comp); if (!o) porComp.set(t.comp, t); else { const [fica, sai] = o.pts.length >= t.pts.length ? [o, t] : [t, o]; sai.vivo = false; sai.juntouEm = sai.pts[sai.pts.length - 1][1]; porComp.set(t.comp, fica); } });
    trilhas = trilhas.concat(novas);
  }
  trilhas = trilhas.filter((t) => t.pts.length > 15);   // ≥ 1,5 mm
  const canais = trilhas.map((t) => {
    const p0 = t.pts[0]; const p1 = t.pts[t.pts.length - 1];
    let comp = 0; for (let i = 1; i < t.pts.length; i++) comp += Math.hypot(t.pts[i][0] - t.pts[i - 1][0], t.pts[i][1] - t.pts[i - 1][1], t.pts[i][2] - t.pts[i - 1][2]);
    // desvio máximo da corda (curvatura)
    const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]; const L = Math.hypot(...d);
    let desvio = 0; t.pts.forEach((p) => { const v = [p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]]; const pr = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (L || 1); desvio = Math.max(desvio, Math.sqrt(Math.max(0, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - pr * pr))); });
    return { juntaEmY: t.juntouEm ?? null, entrada: p0.map((v) => +v.toFixed(2)), fim: p1.map((v) => +v.toFixed(2)), comprimento: +comp.toFixed(2), corda: +L.toFixed(2), desvioMax: +desvio.toFixed(2), direcao: d.map((v) => v / (L || 1)), schneider: schneiderDe(t.pts.filter((p) => p[1] <= assoalho - 2)) };
  });
  // lado de cada canal: mesial (x < 0 no 36) ou distal
  // lado de cada canal (mesial: x < 0 no 36) pela posição 2 mm abaixo do assoalho (logo abaixo dele as
  // entradas podem estar unidas por um istmo); a direção (divergência) também é medida a partir dali
  trilhas.forEach((t, k) => {
    const p2 = t.pts.find((p) => p[1] <= assoalho - 2) || t.pts[0]; const p1 = t.pts[t.pts.length - 1];
    canais[k].lado = p2[0] < 0 ? 'mesial' : 'distal';
    canais[k].a2mm = p2.map((v) => +v.toFixed(2));
    const d = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]]; const L = Math.hypot(...d) || 1;
    canais[k].direcao = d.map((v) => v / L);
  });
  // (até 2026-11-28 o limite [−1, 1] vinha ANTES de normalizar: dava acos(1/(|a|·|b|)) ≈ 60° para quase tudo)
  const ang = (a, b) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]))))) * 180) / Math.PI;
  const media = (l) => { const s = [0, 0, 0]; l.forEach((c) => c.direcao.forEach((v, k) => { s[k] += v; })); return s; };
  const M_ = canais.filter((c) => c.lado === 'mesial'); const D_ = canais.filter((c) => c.lado === 'distal');
  const divergencia = M_.length && D_.length ? +ang(media(M_), media(D_)).toFixed(1) : null;
  let volume = 0; fatias.forEach((s) => s.cs.forEach((c) => { volume += c.area * 0.1; }));
  const r = {
    rotulo, topoCornos: topo, fundo, alturaTotal: +(topo - fundo).toFixed(2), assoalho, alturaCamara: +(topo - assoalho).toFixed(2),
    camara: { mdMax: +camLarg.md.toFixed(2), vlMax: +camLarg.vl.toFixed(2), yMeio: meioCam.y }, entradas, entradasPorProfundidade, canais,
    divergenciaMD: divergencia, volume: +volume.toFixed(2),
    componentesPorAltura: fatias.filter((s, i) => i % 10 === 0).map((s) => [s.y, s.cs.length]),
  };
  console.log(`${rotulo}: topo ${r.topoCornos} · assoalho ${r.assoalho} · fundo ${r.fundo} · câmara ${r.alturaCamara} mm (MD ${r.camara.mdMax} × VL ${r.camara.vlMax}) · ${entradas.length} entrada(s) · divergência M×D ${divergencia}° · volume ${r.volume} mm³`);
  entradasPorProfundidade.forEach((e) => console.log(`   ${e.abaixoDoAssoalho} mm abaixo do assoalho: ${e.n} luz(es) ${e.centros.map((c) => `(${c.join(', ')})`).join(' ')}`));
  canais.forEach((c) => console.log(`   ${c.lado.padEnd(7)} entrada (${c.entrada[0]}, ${c.entrada[2]}) → fim (${c.fim[0]}, ${c.fim[1]}, ${c.fim[2]}) · comprimento ${c.comprimento} mm · corda ${c.corda} · desvio ${c.desvioMax} · Schneider MD ${c.schneider.md}° VL ${c.schneider.vl}°`));
  return r;
}
const m36 = medir(polpa36, 'dente-36 (modelo)');
const mR = medir(polpaReal, `${ID} (real, alinhado)`);

// ------------------------------------------------------------------ a polpa real dentro do NOSSO dente
const PEw = []; for (let i = 0; i < PE.length / 3; i += 2) PEw.push(aplicar(T, [PE[3 * i], PE[3 * i + 1], PE[3 * i + 2]]));
const terco = (y) => (y > mR.assoalho ? 'camara' : y > mR.assoalho - (mR.assoalho - mR.fundo) / 3 ? 'cervical' : y > mR.assoalho - (2 * (mR.assoalho - mR.fundo)) / 3 ? 'medio' : 'apical');
const fora = { camara: [0, 0, 0], cervical: [0, 0, 0], medio: [0, 0, 0], apical: [0, 0, 0], 'apical-mesial': [0, 0, 0], 'apical-distal': [0, 0, 0] };
PEw.forEach((p) => {
  const d = dente36(...p); const ts = [terco(p[1])]; if (ts[0] === 'apical') ts.push(p[0] < 0 ? 'apical-mesial' : 'apical-distal');
  ts.forEach((t) => { fora[t][2]++; if (d > 0) fora[t][0]++; else if (d > -0.3) fora[t][1]++; });
});
const dentro36 = Object.fromEntries(Object.entries(fora).map(([k, [f, r, n]]) => [k, { foraDoDente: +((100 * f) / Math.max(1, n)).toFixed(1), paredeMenorQue03: +((100 * r) / Math.max(1, n)).toFixed(1), pontos: n }]));
console.log('polpa real dentro do nosso 36 (% dos pontos da superfície):', JSON.stringify(dentro36));
// o 36 inteiro (para a tabela): coroa e raízes do modelo
const saida = path.resolve(opt('saida', path.join(ACERVO, 'externos', ID, 'comparacao-36.json')));
writeFileSync(saida, JSON.stringify({
  id: ID, data: new Date().toISOString().slice(0, 10),
  alinhamento: { metodo: 'ICP rígido ponto a ponto, sem escala (os dois em mm)', partida: melhor.nome, rms: +melhor.rms.toFixed(3), mediana: +melhor.mediana.toFixed(3), p90: +melhor.p90.toFixed(3), espelhado: { partida: melhorEsp.nome, mediana: +melhorEsp.mediana.toFixed(3) }, candidatos: candidatos.map((c) => ({ nome: c.nome, mediana: +c.mediana.toFixed(3), rms: +c.rms.toFixed(3) })), T: { R: T.R, t: T.t } },
  medidas: { dente36: m36, real: mR }, polpaRealNoDente36: dentro36, medidas36Tabela: D36.medidas,
}, null, 1));
console.log(`→ ${path.relative(process.cwd(), saida)}`);
