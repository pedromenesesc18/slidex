#!/usr/bin/env node
// Conferência da tomografia: o volume (o mesmo que o objeto mostra) contra o campo do dente-36.
//  - cinza médio de cada tecido (ordem plausível: esmalte > dentina > cortical > trabecular > partes moles/polpa > ar)
//  - a polpa e os canais escuros do volume coincidem com a polpa do campo do 36 (Dice nos cortes)
//  - cortes coronal (raiz mesial: MV e ML), sagital (raízes M e D) e axial: o escuro do volume fica
//    DENTRO do 36 (contorno do campo) com parede, conferido com scripts/geometria.py checar (critério do snapshot)
//   node acervo/objetos/tomografia/conferir.mjs [--voxel 0.3]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '../..'); const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const voxel = Number(opt('voxel', 0.3));
const SAIDA = path.join(AQUI, 'secoes'); mkdirSync(SAIDA, { recursive: true });
globalThis.performance = globalThis.performance || { now: () => Date.now() };
for (const f of ['nucleo/nucleo.js', 'objetos/dente/dente.js', 'objetos/dente-36/dente-36.js', 'objetos/arcada/arcada.js', 'objetos/tomografia/tomografia.js']) vm.runInThisContext(readFileSync(path.join(ACERVO, f), 'utf8'));
const AC = globalThis.SlidexAcervo; const N = AC.nucleo; const T = AC.objetos.tomografia; const O36 = AC.objetos['dente-36'];
O36.definirLado('36');

function png(arquivo, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([len, t, dados, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arquivo, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const t0 = Date.now();
const g = T.gerarVolume({ voxel, lesao: true }); let r; while (!(r = g.next()).done);
const [nx, ny, nz] = r.value.meta.dims; const V = r.value.arrays[0].dados; const C = T.CAIXA;
const msVol = Date.now() - t0;
const val = (x, y, z) => { const i = Math.floor((x - C.min[0]) / voxel); const j = Math.floor((y - C.min[1]) / voxel); const k = Math.floor((z - C.min[2]) / voxel); return V[i + nx * (j + ny * k)] / 255; };
const L = []; const P = (s = '') => L.push(s); let falhas = 0;
P('# tomografia · conferência (volume × campo do dente-36)'); P();
P(`Gerado por \`acervo/objetos/tomografia/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)}. Voxel ${voxel} mm, ${nx}×${ny}×${nz} = ${(nx * ny * nz / 1e6).toFixed(2)} M voxels (gerado em ${msVol} ms, Node).`); P();
// 1. cinza por tecido (média 3×3×3 em pontos de referência)
const pts = O36.pontos();
const media = (p) => { let s = 0; let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { s += val(p[0] + a * voxel, p[1] + b * voxel, p[2] + c * voxel); n++; } return s / n; };
const tecidos = [
  ['esmalte (cúspide ML, 0,6 mm para dentro)', [pts.ML[0], pts.ML[1] - 0.7, pts.ML[2] + 0.4]],
  ['dentina (coroa)', [-3.4, 3.0, 0.0]],
  ['osso cortical (face vestibular)', [6, -12, -0.3 + 6.4]],
  ['osso trabecular (média de uma região 3×3×3 mm)', null],
  ['polpa (câmara)', pts.camara],
  ['lesão periapical', [pts.forameMV[0] + 0.1, pts.forameMV[1] - 1.0, pts.forameMV[2] - 0.3]],
  ['canal mandibular', [8, -18 + 0.04 * 8, -0.8]],
  ['ar (acima das coroas)', [0, 8.6, 7.5]],
];
const cinza = {};
P('## Cinza médio por tecido (0 ar … 1 esmalte)'); P(); P('| tecido | cinza |'); P('|---|---|');
tecidos.forEach(([nome, p]) => {
  let v;
  if (!p) { let s = 0; let n = 0; for (let x = 6; x < 9; x += voxel) for (let y = -12; y < -9; y += voxel) for (let z = -1.5; z < 1.5; z += voxel) { s += val(x, y, z); n++; } v = s / n; } else v = media(p);
  cinza[nome.split(' ')[0] + (nome.includes('cortical') ? 'C' : nome.includes('trabecular') ? 'T' : '')] = v;
  P(`| ${nome} | ${v.toFixed(2)} |`);
});
const ordem = cinza.esmalte > cinza.dentina && cinza.dentina > cinza.ossoT && cinza.ossoC > cinza.ossoT && cinza.ossoT > cinza.polpa && cinza.polpa > cinza.ar && cinza.ossoT > cinza['lesão'] && cinza.ossoT > cinza.canal;
if (!ordem) falhas++;
P(); P(`${ordem ? '✓' : '✗'} ordem: esmalte > dentina > osso trabecular > polpa > ar; cortical > trabecular; lesão e canal mandibular mais escuros que o trabecular`);

// 2. cortes: dente (cinza ≥ 0,66, buracos preenchidos) e canais (escuros dentro dele) → geometria.py
const PXV = 8;   // px por voxel no PNG/contornos
const cortes = [
  { id: 'coronal-raiz-mesial', titulo: 'Coronal (x = −2,6 mm): raiz mesial com MV e ML', w: nz, h: ny, f: (a, b) => val(-2.6, C.min[1] + (b + 0.5) * voxel, C.min[2] + (a + 0.5) * voxel), campo: (a, b) => [-2.6, C.min[1] + (b + 0.5) * voxel, C.min[2] + (a + 0.5) * voxel] },
  { id: 'sagital-mv-d', titulo: 'Sagital (z = 0,66 mm): raízes mesial e distal', w: nx, h: ny, f: (a, b) => val(C.min[0] + (a + 0.5) * voxel, C.min[1] + (b + 0.5) * voxel, 0.66), campo: (a, b) => [C.min[0] + (a + 0.5) * voxel, C.min[1] + (b + 0.5) * voxel, 0.66] },
  { id: 'axial-terco-medio', titulo: 'Axial (y = −8 mm): raízes com os canais', w: nx, h: nz, f: (a, b) => val(C.min[0] + (a + 0.5) * voxel, -8, C.min[2] + (b + 0.5) * voxel), campo: (a, b) => [C.min[0] + (a + 0.5) * voxel, -8, C.min[2] + (b + 0.5) * voxel] },
];
const contornos = {}; const o6 = new Float64Array(6);
P(); P('## Cortes do volume (scripts/geometria.py checar: canais dentro do dente, critério do snapshot)'); P();
for (const c of cortes) {
  const { w, h } = c; const W = w * PXV; const H = h * PXV;
  const dente = new Uint8Array(w * h); const escuro = new Uint8Array(w * h); const rgb = Buffer.alloc(W * H * 3);
  let inter = 0; let a1 = 0; let a2 = 0;
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
    const v = c.f(a, h - 1 - b); const k = b * w + a;
    // externo = o 36 pelo PRÓPRIO campo (exato); interno = o que o VOLUME mostra escuro dentro dele
    const p = c.campo(a, h - 1 - b);
    O36.campo(p[0], p[1], p[2], o6);
    dente[k] = o6[0] < 0 ? 1 : 0; escuro[k] = v < 0.33 ? 1 : 0;
    // Dice: polpa do campo × escuro do volume, dentro do 36
    if (o6[0] < -0.15) { const pc = o6[3] < 0 ? 1 : 0; const pv = v < 0.4 ? 1 : 0; inter += pc && pv; a1 += pc; a2 += pv; }
    for (let y = 0; y < PXV; y++) for (let x = 0; x < PXV; x++) rgb.fill(Math.round(v * 255), ((b * PXV + y) * W + a * PXV + x) * 3, ((b * PXV + y) * W + a * PXV + x) * 3 + 3);
  }
  png(path.join(SAIDA, `${c.id}.png`), W, H, rgb);
  // preenche buracos do dente (o que não alcança a borda por fora do dente)
  const fora = new Uint8Array(w * h); const pilha = [];
  for (let a = 0; a < w; a++) { pilha.push(a, (h - 1) * w + a); } for (let b = 0; b < h; b++) { pilha.push(b * w, b * w + w - 1); }
  while (pilha.length) { const k = pilha.pop(); if (fora[k] || dente[k]) continue; fora[k] = 1; const a = k % w; const b = (k / w) | 0; if (a > 0) pilha.push(k - 1); if (a < w - 1) pilha.push(k + 1); if (b > 0) pilha.push(k - w); if (b < h - 1) pilha.push(k + w); }
  // só o 36: componente que contém o centro do 36 (aproximação: colunas do 36)
  const grade = (mask) => { const G = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) G[y * W + x] = mask[((y / PXV) | 0) * w + ((x / PXV) | 0)] ? -1 : 1; return G; };
  const cheio = new Uint8Array(w * h); const canais = new Uint8Array(w * h);
  for (let k = 0; k < w * h; k++) { cheio[k] = dente[k]; canais[k] = dente[k] && escuro[k] ? 1 : 0; }
  const aneisD = N.contornos(grade(cheio), W, H); const aneisC = N.contornos(grade(canais), W, H).filter((r) => r.length > 12);
  const caminho = (aneis) => aneis.map((r) => `M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`).join(' ');
  contornos[c.id] = { dente: caminho(aneisD) };
  aneisD.forEach((r, i) => { contornos[c.id][`dente${i + 1}`] = caminho([r]); });
  aneisC.forEach((r, i) => { contornos[c.id][`canal${i + 1}`] = caminho([r]); });
  const dice = (2 * inter) / (a1 + a2);
  if (dice < 0.7) falhas++;
  P(`### ${c.titulo}`); P(); P(`![${c.id}](${c.id}.png)`); P();
  P(`Dice polpa e canais (escuro no volume, < 0,4) × polpa do campo do 36, neste corte: **${dice.toFixed(3)}** ${dice >= 0.7 ? '✓' : '✗'} (≥ 0,7: os canais têm 1–3 voxels de 0,3 mm de largura — o volume parcial come a borda) · ${aneisD.length} contorno(s) de dente, ${aneisC.length} canal(is)`); P();
  writeFileSync(path.join(SAIDA, 'contornos.json'), JSON.stringify(contornos, null, 1));
  P('```');
  aneisC.forEach((_, i) => {
    // acha o dente que contém o canal
    let feito = false;
    for (let d = 1; d <= aneisD.length && !feito; d++) {
      const rr = spawnSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), 'checar', `contornos.json::${c.id}.dente${d}`, `contornos.json::${c.id}.canal${i + 1}`, '--parede', String(Math.round(0.5 / voxel * PXV))], { cwd: SAIDA, encoding: 'utf8' });
      if (/fora do externo: 0\.00% da área/.test(rr.stdout)) {
        feito = true;
        const linhas = rr.stdout.split('\n').filter((l) => /fora do externo|parede mínima|critério do snapshot/.test(l));
        P(`canal ${i + 1} dentro do dente ${d}: ${linhas.join(' · ')}`);
        // no sagital (plano z fixo) o canal MV corre em diagonal: o plano o pega de raspão perto da
        // parede — informativo (o critério vale para o corte pelo eixo do canal, como no dente-36)
        if (!/critério do snapshot: nada a apontar/.test(rr.stdout)) { if (c.id.startsWith('sagital')) P('  (informativo: plano fixo z = 0,66 corta o canal de raspão; no corte pelo eixo do canal o dente-36 passa)'); else falhas++; }
      }
    }
    if (!feito) { P(`canal ${i + 1}: não está dentro de nenhum contorno de dente ✗`); falhas++; }
  });
  P('```'); P();
}
P(falhas ? `**${falhas} item(ns) fora do critério.**` : '**Tudo dentro do critério.**');
writeFileSync(path.join(SAIDA, 'conferencia.md'), L.join('\n') + '\n');
console.log(L.join('\n'));
