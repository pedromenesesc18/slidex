#!/usr/bin/env node
// Conferência automática das limas (lima-niti e lima-k): mede a MALHA gerada e compara com a norma.
//
//   node acervo/objetos/lima-niti/conferir.mjs [--saida acervo/objetos/lima-niti/secoes]
//
// Mede, sobre os vértices da parte ativa: D0 e D16 (raio máximo na fatia), conicidade (regressão do
// raio ao longo da parte ativa), ângulo da ponta, número de arestas (máximos do raio na seção),
// ângulo de hélice (giro de uma aresta entre fatias) e, curvada no canal simulado, se a lima fica
// DENTRO do canal (folga mínima) — o mesmo espírito do "polpa dentro do dente" do 36.
// Também desenha as seções transversais (PNG) para OLHAR: secoes/secao-<tipo>.png.
// SEGUIR (com o dente-36): a lima nos canais MV, ML e D do 36 com acesso — cada vértice da lima
// (parte ativa, haste, cabo) fica no espaço livre (cavidade de acesso ou espaço do canal), a ponta
// dentro da polpa ao longo do trajeto; folga mínima; tabela de tamanhos e conicidades da norma que
// cabem; e cortes (perpendiculares e longitudinal) com `scripts/geometria.py checar` (o critério
// do snapshot): secoes/canal-36-<canal>-*.png e secoes/canal-36.json.
// Saída: relatório no terminal e <saida>/conferencia.md.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '..', '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
mkdirSync(saida, { recursive: true });

// three r160 do engine (guardado como texto para abrir por file://) → módulo temporário
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'), ctx);
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, ctx.window.SLIDEX_THREE_SRC);
const THREE = await import(tmp);
globalThis.performance = globalThis.performance || { now: () => Date.now() };
['nucleo/nucleo.js', 'materiais/instrumentos.js', 'objetos/lima-niti/lima-niti.js', 'objetos/lima-k/lima-k.js', 'objetos/dente-36/dente-36.js'].forEach((f) => vm.runInThisContext(readFileSync(path.join(ACERVO, f), 'utf8')));
const A = globalThis.SlidexAcervo;

function png(arquivo, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([len, t, dados, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arquivo, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
const ok = (c) => (c ? 'OK' : '**FALHA**');
let falhas = 0;
const confere = (c) => { if (!c) falhas++; return ok(c); };

function medir(id, opts) {
  const o = A.objetos[id].criar(THREE, { qualidade: 'ultra', ...opts });
  const M = o.medidas; const I = o.internos;
  const P = o.partes.parteAtiva.geometry.attributes.position.array;
  const yD0 = M.ponta.comprimento; const yD16 = yD0 + 16;
  // raio máximo por fatia (±0,03 mm)
  const raioEm = (y, tol = 0.03) => { let r = 0; for (let v = 0; v < P.length; v += 3) if (Math.abs(P[v + 1] - y) < tol) r = Math.max(r, Math.hypot(P[v], P[v + 2])); return r; };
  const d0 = 2 * raioEm(yD0); const d16 = 2 * raioEm(yD16 - 0.02);
  // conicidade: regressão do diâmetro máximo entre 1 e 15 mm acima de D0
  const xs = []; const ds = [];
  for (let y = yD0 + 1; y <= yD0 + 15; y += 0.5) { xs.push(y - yD0); ds.push(2 * raioEm(y)); }
  const mx = xs.reduce((a, b) => a + b) / xs.length; const md = ds.reduce((a, b) => a + b) / ds.length;
  const conic = xs.reduce((s, x, i) => s + (x - mx) * (ds[i] - md), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  // ângulo da ponta: cone pelo raio a 0,4·Lt e 0,9·Lt (a ogiva arredonda o extremo)
  // trecho cônico: do fim do nariz esférico até 75 % de R0 (antes da concordância com D0)
  const yA = M.ponta.inicioCone + 0.01; let yB = yA; while (yB < yD0 && raioEm(yB, 0.004) < 0.75 * (M.tamanho / 200)) yB += 0.002;
  const ra = raioEm(yA, 0.004); const rb = raioEm(yB, 0.004);
  const angPonta = (2 * Math.atan((rb - ra) / Math.max(1e-6, yB - yA)) * 180) / Math.PI;
  // arestas: máximos locais do raio na seção do meio
  // um anel só (o mais perto de y = D0 + 8): anéis vizinhos giram alguns graus e duplicariam arestas
  let ym = yD0 + 8; let melhor = Infinity;
  for (let v = 1; v < P.length; v += 3) if (Math.abs(P[v] - (yD0 + 8)) < melhor) { melhor = Math.abs(P[v] - (yD0 + 8)); ym = P[v]; }
  const sec = [];
  for (let v = 0; v < P.length; v += 3) if (Math.abs(P[v + 1] - ym) < 1e-5) sec.push([Math.atan2(P[v], P[v + 2]), Math.hypot(P[v], P[v + 2])]);
  sec.sort((a, b) => a[0] - b[0]);
  const rmax = Math.max(...sec.map((s) => s[1]));
  let arestas = 0; let dentro = false;
  sec.forEach((s) => { const alto = s[1] > rmax * 0.985; if (alto && !dentro) arestas++; dentro = alto; });
  if (sec.length && sec[0][1] > rmax * 0.985 && sec[sec.length - 1][1] > rmax * 0.985) arestas--;
  // hélice medida: giro do ângulo de uma aresta entre y e y + 0,2
  const anguloAresta = (y) => { let best = null; for (let v = 0; v < P.length; v += 3) if (Math.abs(P[v + 1] - y) < 0.01) { const r = Math.hypot(P[v], P[v + 2]); if (!best || r > best[1]) best = [Math.atan2(P[v], P[v + 2]), r]; } return best; };
  const helice = (y) => {
    const fase = (yy) => I.phiBase(yy);
    const dphi = (fase(y + 0.1) - fase(y - 0.1)) / 0.2; const r = raioEm(y);
    return (Math.atan(Math.abs(dphi) * r) * 180) / Math.PI;
  };
  const helD0 = helice(yD0 + 0.3); const helD16 = helice(yD16 - 0.3);
  // curvada no canal: folga mínima entre a lima (deformada) e a parede do canal
  o.pose('curvada', { instantaneo: true });
  const Pd = o.partes.parteAtiva.geometry.attributes.position.array;
  const kap = 1 / M.canal.raio; const sA = I.sA;
  // eixo do canal: ponto mais próximo por busca no parâmetro y
  const eixo = []; for (let y = -0.5; y <= yD16 + 1; y += 0.01) eixo.push([y, I.ptoNoCanal(y, 0, kap)]);
  let folgaMin = Infinity; let pior = null;
  for (let v = 0; v < Pd.length; v += 3 * 7) {
    let dm = Infinity; let ym2 = 0;
    for (let k = 0; k < eixo.length; k += 4) { const p = eixo[k][1]; const d = (Pd[v] - p[0]) ** 2 + (Pd[v + 1] - p[1]) ** 2 + Pd[v + 2] ** 2; if (d < dm) { dm = d; ym2 = eixo[k][0]; } }
    for (let k = 0; k < eixo.length; k++) { if (Math.abs(eixo[k][0] - ym2) > 0.05) continue; const p = eixo[k][1]; const d = (Pd[v] - p[0]) ** 2 + (Pd[v + 1] - p[1]) ** 2 + Pd[v + 2] ** 2; if (d < dm) { dm = d; ym2 = eixo[k][0]; } }
    const rc = Math.max(0.12, I.raio(Math.max(ym2, 0)) + 0.12);
    const folga = rc - Math.sqrt(dm);
    if (folga < folgaMin) { folgaMin = folga; pior = ym2; }
  }
  o.dispose();
  return { M, d0, d16, conic, angPonta, arestas, helD0, helD16, folgaMin, pior };
}

function desenharSecoes() {
  const L = A.objetos['lima-niti'];
  const W = 420; const H = 420; const esc = 160;
  ['triangular', 'S', 'quadrada'].forEach((tipo) => {
    const rgb = Buffer.alloc(W * H * 3, 14);
    const C = L.contorno(tipo, 720);
    const pts = C.pts;
    // preenchimento por paridade (contorno fechado) + borda clara + círculo envelope (raio 1)
    for (let j = 0; j < H; j++) {
      const y = (H / 2 - j) / esc;
      const cortes = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]; const b = pts[(i + 1) % pts.length];
        if ((a.z > y) !== (b.z > y)) cortes.push(a.x + ((y - a.z) / (b.z - a.z)) * (b.x - a.x));
      }
      cortes.sort((p, q) => p - q);
      for (let k = 0; k + 1 < cortes.length; k += 2) for (let i = Math.max(0, Math.round(W / 2 + cortes[k] * esc)); i <= Math.min(W - 1, Math.round(W / 2 + cortes[k + 1] * esc)); i++) rgb.set([200, 196, 188], (j * W + i) * 3);
    }
    for (let t = 0; t < 2000; t++) { const a = (t / 2000) * 2 * Math.PI; const i = Math.round(W / 2 + Math.sin(a) * esc); const j = Math.round(H / 2 - Math.cos(a) * esc); if (i >= 0 && j >= 0 && i < W && j < H) rgb.set([90, 140, 220], (j * W + i) * 3); }
    C.pares.forEach(([p]) => { const q = pts[p]; for (let di = -4; di <= 4; di++) for (let dj = -4; dj <= 4; dj++) { const i = Math.round(W / 2 + q.x * esc) + di; const j = Math.round(H / 2 - q.z * esc) + dj; if (di * di + dj * dj <= 16 && i >= 0 && j >= 0 && i < W && j < H) rgb.set([230, 80, 60], (j * W + i) * 3); } });
    png(path.join(saida, `secao-${tipo}.png`), W, H, rgb);
  });
}

log('# Conferência automática · limas (lima-niti, lima-k)');
log('');
log(`Gerado por \`node acervo/objetos/lima-niti/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)}. Mede a MALHA gerada (qualidade ultra), não os parâmetros.`);
log('');
const casos = [
  ['lima-niti', {}, '25/.06 triangular (padrão)'],
  ['lima-niti', { tamanho: 25, conicidade: 0.06, secao: 'S', helice: 'esquerda', cor: 'dourado' }, '25/.06 em S, hélice à esquerda (reciprocante)'],
  ['lima-niti', { tamanho: 40, conicidade: 0.04, secao: 'triangular' }, '40/.04'],
  ['lima-niti', { tamanho: 20, conicidade: 0.08, secao: 'triangular' }, '20/.08 (limitada a Ø 1,2 mm)'],
  ['lima-k', {}, 'K 25/.02 quadrada (padrão)'],
  ['lima-k', { tamanho: 15 }, 'K 15/.02'],
];
log('| Caso | D0 medido (norma) | D16 medido (esperado) | Conicidade medida | Ponta (75° ± 15°) | Arestas | Hélice D0 → D16 | Folga mín. no canal |');
log('|---|---|---|---|---|---|---|---|');
for (const [id, op, nome] of casos) {
  const r = medir(id, op);
  const d0n = r.M.tamanho / 100; const d16e = Math.min(r.M.diametroMax, d0n + r.M.conicidade * 16);
  const cOK = Math.abs(r.conic - Math.min(r.M.conicidade, 9)) < 0.004 || (d16e < d0n + r.M.conicidade * 16);
  log(`| ${nome} | ${r.d0.toFixed(3)} (${d0n.toFixed(2)}) ${confere(Math.abs(r.d0 - d0n) < 0.01)} | ${r.d16.toFixed(3)} (${d16e.toFixed(3)}) ${confere(Math.abs(r.d16 - d16e) < 0.015)} | ${r.conic.toFixed(4)} ${confere(cOK)} | ${r.angPonta.toFixed(0)}° ${confere(r.angPonta >= 60 && r.angPonta <= 90)} | ${r.arestas} ${confere(r.arestas === r.M.arestas)} | ${r.helD0.toFixed(0)}° → ${r.helD16.toFixed(0)}° | ${r.folgaMin.toFixed(3)} mm ${confere(r.folgaMin > 0)} |`);
}
log('');
log('- **D0/D16**: diâmetro do envelope (raio máximo da fatia × 2), tolerância 0,01/0,015 mm. ISO 3630-1: D0 = tamanho/100; D16 = D0 + 16 × conicidade (limitado pelo diâmetro máximo da lima, opção `diametroMax`).');
log('- **Conicidade**: regressão linear do diâmetro entre 1 e 15 mm acima de D0 (nas limas limitadas por diâmetro máximo a regressão sai menor — esperado).');
log('- **Ponta**: ângulo do cone ajustado entre 35 % e 90 % do comprimento da ponta (a ogiva arredonda o extremo; ponta inativa = sem arestas).');
log('- **Hélice**: ângulo entre a aresta e o eixo, tan α = r·dφ/dy; passo variável (menor na ponta) → ângulo cresce para a haste. Forma desenhada.');
log('- **Folga no canal**: pose `curvada` (canal simulado de raio 5 mm e 60°): distância de cada vértice da parte ativa ao eixo do canal × raio do canal. Positiva = a lima inteira fica dentro do canal.');
log('');
desenharSecoes();
log('Seções transversais (para olhar): `secoes/secao-triangular.png`, `secoes/secao-S.png`, `secoes/secao-quadrada.png` — contorno unitário (aresta de corte = ponto vermelho, círculo azul = envelope D/2).');
log('');
// ------------------------------------------------------------------ seguir: a lima nos canais do 36
const ESCOLHA = { tamanho: 15, conicidade: 0.04, recuo: 1 };
const D36 = A.objetos['dente-36']; D36.definirLado('36');
const canais = D36.canais();
const o36 = new Float64Array(D36.NCAMPOS); const p36 = new Float64Array(D36.NCAMPOS);
// livre = na cavidade de acesso / fora do dente, ou no espaço do canal (polpa do dente inteiro)
const livre = (x, y, z) => { D36.campoAcesso(x, y, z, o36); if (o36[0] > 0) return { livre: true, folga: Infinity, dentro: false }; D36.campo(x, y, z, p36); return { livre: p36[3] < 0, folga: -p36[3], dentro: true, polpa: p36[3] }; };
log('');
log('## Seguindo os canais do dente-36 (`seguir`)');
log('');
log(`O 36 com a cavidade de acesso (pose \`acesso\`); a lima segue \`dente.canais.<canal>\` (linha central tirada da polpa), comprimento de trabalho = comprimento do canal − ${ESCOLHA.recuo} mm (recuo: escolha de desenho). Livre = na cavidade/fora do dente ou no espaço do canal.`);
log('');
// 1) envelope (D/2) de cada tamanho × conicidade da norma, na profundidade 1 (a mais apertada)
{
  const tamanhos = [15, 20, 25, 30]; const conics = [0.02, 0.04, 0.06];
  log('Tamanhos e conicidades (ISO 3630-1) que cabem no canal do modelo — folga mínima do ENVELOPE (D/2) até a parede, no comprimento de trabalho:');
  log('');
  log(`| Lima | ${Object.keys(canais).join(' | ')} | Cabe nos três |`);
  log(`|---|${Object.keys(canais).map(() => '---|').join('')}---|`);
  for (const t of tamanhos) for (const c of conics) {
    const l = A.objetos['lima-niti'].criar(THREE, { qualidade: 'rascunho', tamanho: t, conicidade: c, cursor: false });
    const folgas = Object.values(canais).map((cn) => {
      const info = l.seguir(cn, { profundidade: 1, recuo: ESCOLHA.recuo });
      let fm = Infinity;
      // folga no canal (a partir de 0,8 mm abaixo da entrada); acima disso (funil, cavidade) só "livre ou não"
      for (let y = 0.02; y < l.internos.yHaste; y += 0.05) {
        const R = l.referencial(info.ct - y); const r = l.internos.raio(y);
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * 2 * Math.PI; const q = [0, 1, 2].map((i) => R.p[i] + r * (Math.cos(a) * R.n1[i] + Math.sin(a) * R.n2[i])); const L = livre(...q);
          if (!L.livre) fm = Math.min(fm, L.folga);   // L.folga ≤ 0: quanto entra na dentina
          else if (L.dentro && info.ct - y >= 0.8) fm = Math.min(fm, L.folga);
        }
      }
      return fm;
    });
    const cabe = folgas.every((f) => f > 0);
    const marca = t === ESCOLHA.tamanho && c === ESCOLHA.conicidade ? ' **(escolhida)**' : '';
    log(`| ${t}/.0${Math.round(c * 100)}${marca} | ${folgas.map((f) => `${f >= 0 ? '' : '−'}${Math.abs(f).toFixed(3)} mm`).join(' | ')} | ${cabe ? 'sim' : 'não'} |`);
    if (marca) { log(''); confere(cabe); }
    l.dispose();
  }
  log('');
}
// 2) a malha da lima escolhida (parte ativa deformada + haste e cabo), em várias profundidades e giros
const limaC = A.objetos['lima-niti'].criar(THREE, { qualidade: 'ultra', tamanho: ESCOLHA.tamanho, conicidade: ESCOLHA.conicidade, cursor: false });
const grupoDente = new THREE.Group(); grupoDente.add(limaC.grupo);
const vtmp = new THREE.Vector3();
log(`Malha da lima escolhida (${ESCOLHA.tamanho}/.0${ESCOLHA.conicidade * 100}, ultra): todos os vértices da parte ativa, da haste e do cabo abaixo de y = 9 mm (acima da face oclusal não há dente).`);
log('');
log('| Canal | Comprimento / CT | Profundidade × giro | Vértices fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) dentro da polpa |');
log('|---|---|---|---|---|---|');
const relCanal = {};
for (const [id, cn] of Object.entries(canais)) {
  const info = limaC.seguir(cn, { profundidade: 0, recuo: ESCOLHA.recuo, acima: 9 });
  let pior = Infinity; let foraTotal = 0;
  const linhasC = [];
  for (const p of [0, 0.25, 0.5, 0.75, 1]) for (const rot of [0, 2.1]) {
    limaC.estado.profundidade = p; limaC.estado.rot = rot; limaC.aplicar(); grupoDente.updateMatrixWorld(true);
    let fora = 0; let n = 0; let folga = Infinity; let pontaN = 0; let pontaDentro = 0;
    const sTip = limaC.seguindo.sPonta;
    limaC.grupo.traverse((o) => {
      if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
      const P = o.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) {
        vtmp.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
        if (vtmp.y > 9) continue;
        n++; const L = livre(vtmp.x, vtmp.y, vtmp.z);
        if (!L.livre) fora++; else if (L.dentro) folga = Math.min(folga, L.folga);
        if (o === limaC.partes.parteAtiva && P.getY(i) >= 0 && P.getY(i) < 1.0 && sTip > 1.2) { pontaN++; D36.campo(vtmp.x, vtmp.y, vtmp.z, p36); if (p36[3] < 0) pontaDentro++; }
      }
    });
    foraTotal += fora; pior = Math.min(pior, folga);
    linhasC.push(`| ${id} | ${info.comprimento.toFixed(2)} / ${info.ct.toFixed(2)} mm | ${p} × ${rot} rad | ${fora}/${n} ${confere(fora === 0)} | ${Number.isFinite(folga) ? `${folga.toFixed(3)} mm` : '— (fora do dente)'} | ${pontaN ? `${pontaDentro}/${pontaN} ${confere(pontaDentro === pontaN)}` : '— (ponta acima da entrada)'} |`);
  }
  linhasC.forEach((l) => log(l));
  relCanal[id] = { ct: info.ct, comprimento: info.comprimento, folgaMin: pior, fora: foraTotal };
}
log('');
log('- **Fora do espaço livre**: vértice da lima em esmalte ou dentina (a lima atravessaria a parede). Tem de ser 0.');
log('- **Folga mínima**: dos vértices dentro do dente, a menor distância (campo da polpa) até a parede do canal. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o CT.');
log('');
// 3) cortes com geometria.py: perpendiculares (ponta e meio do trajeto) e longitudinal (plano do canal), na profundidade 1
log('Cortes da lima (envelope D/2) e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), profundidade 1:');
log('');
const PXc = 200;   // px por mm
const contornosC = {};
function corteCanal(id, nome, o, U, V, meia, envelope) {
  const W = Math.round(2 * meia * PXc) + 1;
  const gP = new Float32Array(W * W); const gL = new Float32Array(W * W); const rgb = Buffer.alloc(W * W * 3);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const u = -meia + i / PXc; const v = meia - j / PXc;
    const x = o[0] + U[0] * u + V[0] * v; const y = o[1] + U[1] * u + V[1] * v; const z = o[2] + U[2] * u + V[2] * v;
    D36.campo(x, y, z, p36); const pol = p36[3]; const den = p36[0];
    const lim = envelope(x, y, z);
    // borda da imagem = fora (os contornos fecham; o canal continua além do corte)
    const borda = i === 0 || j === 0 || i === W - 1 || j === W - 1;
    gP[j * W + i] = borda ? 1 : pol; gL[j * W + i] = borda ? 1 : lim;
    const cor = lim < 0 ? [205, 210, 218] : pol < 0 ? [184, 52, 64] : den < 0 ? [232, 211, 164] : [14, 14, 18];
    rgb.set(cor, (j * W + i) * 3);
  }
  const caminho = (aneis) => aneis.map((r) => `M${r.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L')} Z`).join(' ');
  const aP = A.nucleo.contornos(gP, W, W); const aL = A.nucleo.contornos(gL, W, W);
  contornosC[`${id}-${nome}`] = { canal: caminho(aP), lima: caminho(aL) };
  aP.forEach((r, k) => { contornosC[`${id}-${nome}`][`canal${k + 1}`] = caminho([r]); });
  png(path.join(saida, `canal-36-${id}-${nome}.png`), W, W, rgb);
  return { aP, aL };
}
for (const [id, cn] of Object.entries(canais)) {
  const info = limaC.seguir(cn, { profundidade: 1, recuo: ESCOLHA.recuo });
  limaC.estado.rot = 0; limaC.aplicar();
  const raio = limaC.internos.raio;
  // envelope da lima: distância ao eixo (curva) − D/2 na altura correspondente
  const eixo = []; for (let y = 0; y <= limaC.internos.yHaste; y += 0.02) { const R = limaC.referencial(info.ct - y); eixo.push({ y, p: R.p.slice() }); }
  const envelope = (x, y, z) => { let best = Infinity; let by = 0; for (let k = 0; k < eixo.length; k += 5) { const e = eixo[k].p; const d = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2; if (d < best) { best = d; by = k; } } for (let k = Math.max(0, by - 5); k < Math.min(eixo.length, by + 6); k++) { const e = eixo[k].p; const d = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2; if (d < best) { best = d; by = k; } } return Math.sqrt(best) - raio(Math.max(0.001, eixo[by].y)); };
  const secoes = [['ponta', 0.25], ['meio', info.ct * 0.5]];
  for (const [nome, y] of secoes) {
    const R = limaC.referencial(info.ct - y);
    corteCanal(id, nome, R.p, R.n1, R.n2, 1.0, envelope);
  }
  // longitudinal: plano que passa pelo eixo da lima no trecho do canal (ponta → entrada)
  // plano de mínimos quadrados dos pontos do eixo (U ao longo do canal, V a curvatura principal)
  const a = limaC.referencial(info.ct).p; const c = limaC.referencial(0.6).p;
  const e1 = [0, 1, 2].map((k) => c[k] - a[k]); const l1 = Math.hypot(...e1); const U = e1.map((v) => v / l1);
  let V = [0, 0, 0];
  for (let sx = 0.6; sx < info.ct; sx += 0.2) { const q = limaC.referencial(sx).p; const w = [0, 1, 2].map((k) => q[k] - a[k]); const d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2]; const pr = w.map((v, k) => v - d * U[k]); const sg = pr[0] * V[0] + pr[1] * V[1] + pr[2] * V[2] < 0 ? -1 : 1; V = V.map((v, k) => v + sg * pr[k]); }
  const lv = Math.hypot(...V); V = lv > 1e-6 ? V.map((v) => v / lv) : [0, 0, 1];
  const meioL = [0, 1, 2].map((k) => (a[k] + c[k]) / 2);
  // só abaixo da entrada (o canal acaba na câmara; a lima sobe para a cavidade): os dois cortados no mesmo nível
  const yCorte = limaC.referencial(0.8);
  const abaixo = (x, y, z) => (x - yCorte.p[0]) * yCorte.t[0] + (y - yCorte.p[1]) * yCorte.t[1] + (z - yCorte.p[2]) * yCorte.t[2];
  corteCanal(id, 'longitudinal', meioL, U, V, Math.max(l1 / 2 + 0.6, 1), (x, y, z) => Math.max(envelope(x, y, z), 0.15 - abaixo(x, y, z)));
}
writeFileSync(path.join(saida, 'canal-36.json'), JSON.stringify(contornosC));
log('| Canal | Corte | Lima dentro do canal | Critério do snapshot |');
log('|---|---|---|---|');
for (const k of Object.keys(contornosC)) {
  const [id, nome] = k.split('-');
  const comps = Object.keys(contornosC[k]).filter((x) => /^canal\d+$/.test(x));
  let r = null;
  // externo: a polpa inteira do corte (todos os anéis: canal, e no longitudinal também a câmara)
  for (const cc of [comps.length === 1 ? comps[0] : 'canal']) {
    try { r = execFileSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), 'checar', `canal-36.json::${k}.${cc}`, `canal-36.json::${k}.lima`, '--parede', '0'], { cwd: saida, encoding: 'utf8' }); } catch (e) { r = `${e.stdout || ''}${e.stderr || ''}`; }
  }
  const dentro = /fora do externo: 0\.00% da área/.test(r);
  const nada = /critério do snapshot: nada a apontar/.test(r);
  const pm = (r.match(/parede mínima: ([\d.]+) px/) || [])[1];
  log(`| ${id} | ${nome}${nome === 'longitudinal' ? ' (abaixo da entrada)' : ''} | ${dentro ? 'sim' : 'não'}${pm ? `, folga ${(Number(pm) / PXc).toFixed(3)} mm` : ''} ${confere(dentro)} | ${nada ? 'nada a apontar' : '**achado**'} ${confere(nada)} |`);
}
log('');
log('Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (lima em cinza, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.');
log('');
log(falhas ? `**${falhas} falha(s).**` : 'Todas as conferências passaram.');
writeFileSync(path.join(saida, 'conferencia.md'), `${linhas.join('\n')}\n`);
process.exit(falhas ? 1 : 0);
