#!/usr/bin/env node
// Conferência da arcada: medidas na malha × tabela de Wheeler, raízes por tipo (cortes
// transversais), eixo de cada dente no corte longitudinal (scripts/geometria.py eixo), contatos
// entre vizinhos e a oclusão (cada superior contra os inferiores). Escreve secoes/ (PNG dos cortes,
// contornos.json para o geometria.py) e secoes/conferencia.md.
//
//   node acervo/objetos/arcada/conferir.mjs [--px 20]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '../..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const PX = Number(opt('px', 20));
const SAIDA = path.join(AQUI, 'secoes');
mkdirSync(SAIDA, { recursive: true });
globalThis.performance = globalThis.performance || { now: () => Date.now() };
vm.runInThisContext(readFileSync(path.join(ACERVO, 'nucleo/nucleo.js'), 'utf8'));
vm.runInThisContext(readFileSync(path.join(AQUI, 'arcada.js'), 'utf8'));
const N = globalThis.SlidexAcervo.nucleo; const AR = globalThis.SlidexAcervo.objetos.arcada; const I = AR.internos;

function png(arquivo, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([len, t, dados, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arquivo, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const caminho = (aneis) => aneis.map((r) => `M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`).join(' ');
// corte do campo de um dente: imagem (esmalte claro acima da JAC, raiz/cemento abaixo) + contornos
function corte(D, id, pl, ret) {
  const a = N.campoDoCorteBruto ? null : null; void a;
  const amostra = N.campoDoCorte((x, y, z, o) => D.campo(x, y, z, o), 2, pl, ret, 1 / PX, [0, 1, null, null]);
  const { largura: w, altura: h, dados } = amostra;
  const rgb = Buffer.alloc(w * h * 3); const g = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const s = ((h - 1 - j) * w + i) * 4; const d = dados[s]; const e = dados[s + 1];
    g[j * w + i] = d;
    rgb.set(d < 0 ? (e > 0 ? [226, 232, 238] : [214, 186, 128]) : [12, 13, 16], (j * w + i) * 3);
  }
  png(path.join(SAIDA, `${id}.png`), w, h, rgb);
  return N.contornos(g, w, h);
}
const ESPERADO_RAIZES = { 'sup-M1': 3, 'sup-M2': 3, 'sup-M3': 1, 'sup-PM1': 2, 'inf-M1': 2, 'inf-M2': 2, 'inf-M3': 1 };
const linhas = []; const contornos = {}; let falhas = 0;
const L = (s = '') => linhas.push(s);
L('# arcada · conferência (forma, tabela de Wheeler, contatos, oclusão)');
L();
L(`Gerado por \`acervo/objetos/arcada/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)}. Cortes do campo de cada dente a ${PX} px/mm.`);
L('Medidas da coroa (MD, VL) e da raiz feitas no CAMPO (amostragem a 0,05 mm), no referencial do dente.');
L();
L('## Medidas × tabela (mm)');
L();
L('| dente | coroa MD (tab.) | coroa VL (tab.) | coroa altura (tab.) | raiz (tab.) | raízes no terço médio (esperado) | |');
L('|---|---|---|---|---|---|---|');
const out = new Float64Array(2);
for (const arc of ['sup', 'inf']) for (const tipo of AR.TIPOS) {
  const D = AR.denteTipo(arc, tipo); const t = AR.TABELA[arc][tipo]; const k = `${arc}-${tipo}`;
  // extensões: varre o campo numa grade fina
  let mdMin = 0; let mdMax = 0; let vlMin = 0; let vlMax = 0; let topo = 0; let apice = 0;
  const C = D.caixa; const h = 0.05;
  for (let y = C.min[1]; y <= C.max[1]; y += h * 2) for (let m = C.min[0]; m <= C.max[0]; m += h) for (let b = C.min[2]; b <= C.max[2]; b += h * 2) {
    D.campo(m, y, b, out); if (out[0] >= 0) continue;
    if (out[1] > 0) { mdMin = Math.min(mdMin, m); mdMax = Math.max(mdMax, m); vlMin = Math.min(vlMin, b); vlMax = Math.max(vlMax, b); }
    topo = Math.max(topo, y); apice = Math.min(apice, y);
  }
  // romboide (molares superiores): MD medido perpendicular às faces proximais = soma das meias-larguras
  const md = D.cisalha ? D.am(5) + D.ad(5) : mdMax - mdMin;
  // raízes: contornos no corte transversal a 55 % do comprimento da raiz
  const yR = -0.55 * (t.raizP || t.raiz);
  const an = corte(D, `trans-${k}`, N.plano([0, yR, 0], [0, 1, 0], [0, 0, -1]), [-7, 7, -8, 8]);
  const aneis = an.filter((r) => r.length > 20);
  const esperado = ESPERADO_RAIZES[k] || 1;
  // longitudinal: VL nos dentes de raiz VL (pré-molar superior), MD nos outros
  const vl = k === 'sup-PM1' || k === 'sup-M1' || k === 'sup-M2';
  const lon = corte(D, `long-${k}`, vl ? N.plano([0, -3, 0], [1, 0, 0], [0, 1, 0]) : N.plano([0, -3, 0], [0, 0, 1], [0, 1, 0]), [-8, 8, -11.5 - (t.raizP || t.raiz) / 2 + 6, 13]);
  contornos[`long-${k}`] = { dente: caminho(lon) };
  contornos[`trans-${k}`] = { dente: caminho(aneis) };
  const okR = aneis.length === esperado;
  const ok = okR && Math.abs(md - t.md) < 0.4 && Math.abs(vlMax - vlMin - t.vl) < 0.4 && Math.abs(-apice - (t.raizP || t.raiz)) < 0.5;
  if (!ok) falhas++;
  L(`| ${k} (${t.nome}) | ${md.toFixed(2)} (${t.md}) | ${(vlMax - vlMin).toFixed(2)} (${t.vl}) | ${topo.toFixed(2)} (${t.coroa}) | ${(-apice).toFixed(2)} (${t.raizP || t.raiz}) | ${aneis.length} (${esperado}) | ${ok ? '✓' : '✗'} |`);
}
L();
L('Altura da coroa: da JAC vestibular (y = 0) à ponta mais alta; nos molares inferiores as cúspides linguais passam da medida vestibular da tabela (como no dente-36).');
writeFileSync(path.join(SAIDA, 'contornos.json'), JSON.stringify(contornos, null, 1));

// eixo (geometria.py) no corte longitudinal de cada tipo: as raízes saem como partes alongadas
L(); L('## Eixo do contorno longitudinal (scripts/geometria.py eixo)'); L();
L('Cada raiz deve sair como uma parte alongada (alongamento ≥ 2) que termina numa ponta livre (o ápice).'); L();
L('```');
for (const arc of ['sup', 'inf']) for (const tipo of AR.TIPOS) {
  const k = `${arc}-${tipo}`;
  const r = spawnSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), 'eixo', `contornos.json::long-${k}.dente`, '--direcao', 'baixo', '--json', '-'], { cwd: SAIDA, encoding: 'utf8' });
  let resumo = '';
  try {
    const j = JSON.parse(r.stdout);
    const partes = (j.partes || j.parts || []).filter((p) => (p.alongamento ?? p.elongation ?? 0) >= 2);
    resumo = `${partes.length} parte(s) alongada(s): ${partes.map((p) => `${(p.comprimento ?? p.length ?? 0).toFixed ? (p.comprimento ?? p.length).toFixed(0) : p.comprimento} px, along. ${(p.alongamento ?? p.elongation).toFixed(1)}`).join(' · ')}`;
  } catch (e) { resumo = (r.stdout || r.stderr || '').split('\n').filter((l) => /alongada/.test(l)).length + ' parte(s) alongada(s)'; }
  L(`${k.padEnd(8)} ${resumo}`);
}
L('```');

// contatos entre vizinhos e oclusão
L(); L('## Contatos e oclusão (malha de 0,3 mm contra o campo do vizinho)'); L();
const passo = 0.3; const malhas = {};
const malha = (arc, tipo) => { const k = `${arc}-${tipo}`; if (!malhas[k]) { const D = AR.denteTipo(arc, tipo); malhas[k] = N.malhar((x, y, z, o) => D.campo(x, y, z, o), 2, D.caixa, passo, { campos: [0], cache: false }).malhas[0]; } return malhas[k]; };
const campoMundo = (fdi) => { const p = AR.posicao(fdi); const D = AR.denteTipo(p.arc, p.tipo); return (q) => { const l = I.inversa(p.matriz, q); D.campo(l[0], l[1], l[2], out); return out[0]; }; };
const coroa = (fdi) => { const p = AR.posicao(fdi); const m = malha(p.arc, p.tipo); const v = []; for (let i = 0; i < m.posicoes.length; i += 3) { const l = [m.posicoes[i], m.posicoes[i + 1], m.posicoes[i + 2]]; if (l[1] > 0) v.push(I.aplicar(p.matriz, l)); } return v; };
L('| par | menor distância (mm) |'); L('|---|---|');
for (const q of [2, 3]) for (let n = 1; n < 8; n++) {
  const a = `${q}${n}`; const b = `${q}${n + 1}`; const f = campoMundo(a);
  const d = Math.min(...coroa(b).map(f));
  L(`| ${a}–${b} | ${d.toFixed(2)} |`);
  if (d < -0.15 || d > 0.3) falhas++;
}
{ const d = Math.min(...coroa('21').map((p) => p[0])); L(`| 21 à linha média | ${d.toFixed(2)} |`); }
L();
L('| superior | descida até o contato (mm) | folga mínima contra os inferiores (mm) |'); L('|---|---|---|');
const inf = AR.FDI.filter((f) => f[0] === '3' || f[0] === '4').map((f) => ({ f, c: campoMundo(f), p: AR.posicao(f) }));
for (const fdi of ['21', '22', '23', '24', '25', '26', '27', '28']) {
  const p = AR.posicao(fdi); const viz = inf.filter((x) => Math.abs(x.p.z - p.z) < 16 && Math.sign(x.p.x) === Math.sign(p.x));
  let mn = Infinity; for (const v of coroa(fdi)) for (const x of viz) mn = Math.min(mn, x.c(v));
  L(`| ${fdi} | ${(I.AJUSTE.sup.dy + I.AJUSTE.dy[`sup${fdi[1]}`]).toFixed(2)} | ${mn.toFixed(2)} |`);
  if (mn < -0.15) falhas++;
}
// relação de molar, sobremordida, sobressaliência, larguras
const ponta = (fdi, sel) => { const p = AR.posicao(fdi); return I.aplicar(p.matriz, sel(AR.denteTipo(p.arc, p.tipo))); };
const cMV = (D) => { const c = D.cuspides.find((x) => x.id === 'MV'); return [c.m, c.H, c.b]; };
const cC = (D) => [D.incisal.ponta, D.incisal.topo(D.incisal.ponta), 0];
const m16 = ponta('16', cMV); const m46 = ponta('46', cMV); const m26 = ponta('26', cMV); const m36 = ponta('36', cMV);
const sulco46 = I.aplicar(AR.posicao('46').matriz, [1.3, 6.0, 4.5]);
const b11 = ponta('11', (D) => [0, D.incisal.topo(0), 0]); const b41 = ponta('41', (D) => [0, D.incisal.topo(0), 0]);
const vest41 = I.aplicar(AR.posicao('41').matriz, [0, 7.5, AR.denteTipo('inf', 'I1').bv(7.5)]);
L();
L('| medida | valor | |'); L('|---|---|---|');
L(`| relação de molar: cúspide MV do 16 × sulco vestibular do 46 (z) | ${(m16[2] - sulco46[2]).toFixed(2)} mm | Classe I ≈ 0 |`);
L(`| cúspide MV do 16 distal à MV do 46 | ${(m46[2] - m16[2]).toFixed(2)} mm | |`);
L(`| sobremordida (borda do 11 abaixo da do 41) | ${(b41[1] - b11[1]).toFixed(2)} mm | forma desenhada: 2,5 |`);
L(`| sobressaliência (borda do 11 à face vestibular do 41) | ${(b11[2] - vest41[2]).toFixed(2)} mm | |`);
L(`| distância intercaninos (pontas) inf / sup | ${(ponta('33', cC)[0] - ponta('43', cC)[0]).toFixed(1)} / ${(ponta('23', cC)[0] - ponta('13', cC)[0]).toFixed(1)} mm | |`);
L(`| distância intermolares (cúspides MV) inf / sup | ${(m36[0] - m46[0]).toFixed(1)} / ${(m26[0] - m16[0]).toFixed(1)} mm | |`);
L(`| curva de Spee (profundidade) | ${I.SPEE.profundidade} mm | forma desenhada |`);
L();
L(falhas ? `**${falhas} item(ns) fora do critério** (✗ acima).` : '**Tudo dentro do critério.**');
writeFileSync(path.join(SAIDA, 'conferencia.md'), linhas.join('\n') + '\n');
console.log(linhas.join('\n'));
