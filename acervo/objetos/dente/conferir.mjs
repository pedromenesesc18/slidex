#!/usr/bin/env node
// Conferência automática de um dente do gerador (dente-36, dente-46…) COM ACESSO e das linhas
// centrais dos canais. (A anatomia do dente inteiro: acervo/ferramentas/conferir-dente.sh <id> →
// objetos/<id>/secoes/conferencia.md.)
//
//   node acervo/objetos/dente/conferir.mjs [--dente dente-36|dente-46] [--qualidade padrao|ultra]
//   (node acervo/objetos/dente-36/conferir.mjs e dente-46/conferir.mjs são atalhos)
//
// 1. Linhas centrais (dente.canais): centro das seções da POLPA do campo × eixo do desenho dos canais
//    (desvio) e × `scripts/geometria.py eixo` sobre o contorno da polpa no corte longitudinal.
// 2. Cortes do campo com acesso (ferramentas/secoes.mjs --variante acesso) + `geometria.py checar`
//    (a polpa que fica nos canais dentro do dente, critério do snapshot).
// 3. Paredes: espessura mínima da parede da cavidade até a superfície externa e do assoalho até a
//    furca (malha gerada, verificada por raios no campo do dente inteiro).
// 4. Entradas visíveis de oclusal: raios verticais de cima até cada entrada (centro e anel).
// 5. O resto do dente não muda: campo idêntico longe da cavidade e dos canais; vértices da malha
//    inteira (longe da cavidade) presentes, idênticos, na malha com acesso.
// 6. Contorno e extensão da cavidade (para o autor conferir) e a abertura progressiva (morph).
// 7. Canal PREPARADO (lima 25/.08 no CT): espessura de dentina remanescente por canal (natural ×
//    preparada, medida por raios), perfuração, trajetória (o volume segue a linha central), cortes do
//    espaço do canal preparado com geometria.py e o morph preparo(t) (sem regerar malha).
// Saída: terminal e objetos/<id>/secoes/acesso/conferencia.md. Código de saída 1 se alguma conferência falhar.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '..', '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const QUAL = opt('qualidade', 'padrao');
const ID = opt('dente', 'dente-36');
const SAIDA = path.join(ACERVO, 'objetos', ID, 'secoes', 'acesso');
mkdirSync(SAIDA, { recursive: true });

globalThis.window = globalThis;
vm.runInThisContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'));
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, globalThis.SLIDEX_THREE_SRC);
const THREE = await import(pathToFileURL(tmp).href);
globalThis.performance = globalThis.performance || { now: () => Date.now() };
// núcleo, materiais e o dente com as dependências do catálogo (o gerador; no 46, a espécie 36)
const CAT = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
const ARQS = ['nucleo/nucleo.js', 'materiais/materiais.js']; const VISTO = new Set();
const visitar = (x) => { if (VISTO.has(x)) return; VISTO.add(x); if (/\.m?js$/.test(x)) { ARQS.push(x); return; } const o = CAT.objetos.find((c) => c.id === x); if (!o) throw new Error(`${x} não está no catálogo`); (o.depende || []).forEach(visitar); ARQS.push(o.arquivo); };
visitar(ID);
ARQS.forEach((f) => vm.runInThisContext(readFileSync(path.join(ACERVO, f), 'utf8'), { filename: f }));
const A = globalThis.SlidexAcervo; const D = A.objetos[ID]; const I = D.internos;
D.definirLado(D.lado);
const L = I.LADO;   // x = L·m (36: −1; 46: +1)

const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
let falhas = 0;
const ok = (c) => { if (!c) falhas++; return c ? 'OK' : '**FALHA**'; };
const f2 = (x, n = 2) => Number(x).toFixed(n).replace('.', ',');
const out = new Float64Array(D.NCAMPOS); const o2 = new Float64Array(D.NCAMPOS);

log(`# ${ID} · conferência do acesso coronário e das linhas centrais dos canais`);
log('');
log(`Gerado por \`node acervo/objetos/dente/conferir.mjs --dente ${ID}\` em ${new Date().toISOString().slice(0, 10)} (malha ${QUAL}). Mede o CAMPO e a MALHA gerada, não os parâmetros.`);
log('');

// ------------------------------------------------------------------ 1. linhas centrais
log('## 1. Linhas centrais dos canais (`dente.canais`)');
log('');
const t0 = Date.now();
const C = D.canais();
log(`Extraídas da polpa do campo (centro das seções perpendiculares, grade de 0,03 mm, passo de 0,1 mm) em ${Date.now() - t0} ms.`);
log('');
log('| Canal | Pontos | Comprimento (entrada → forame) | Entrada (x, y, z) | Forame (x, y, z) | Ø entrada / meio / 1 mm do forame (menor–maior) | Desvio do eixo desenhado |');
log('|---|---|---|---|---|---|---|');
const eixoO = new Float64Array(4);
for (const c of Object.values(C)) {
  let dmax = 0;
  const R = I.RAIZ[I.CANAIS[c.id].raiz];
  c.pontos.forEach(([x, y, z]) => { if (y > -0.5 || y < R.apice + 0.6) return; I.canalEixo(I.CANAIS[c.id], y, eixoO); dmax = Math.max(dmax, Math.hypot(L * x - eixoO[0], z - eixoO[1])); });
  const em = (s) => { let i = 0; while (i < c.s.length - 1 && c.s[i] < s) i++; return i; };
  const iM = em(c.comprimento / 2); const iF = em(c.comprimento - 1);
  const dd = (i) => `${f2(c.diametros[i])} (${f2(c.diametrosMin[i])}–${f2(c.diametrosMax[i])})`;
  log(`| ${c.id} | ${c.pontos.length} | ${f2(c.comprimento)} mm | ${c.entrada.map((v) => f2(v)).join('; ')} | ${c.forame.map((v) => f2(v)).join('; ')} | ${dd(0)} / ${dd(iM)} / ${dd(iF)} | ${f2(dmax, 3)} mm ${ok(dmax < 0.08)} |`);
}
log('');
log('Desvio: distância horizontal entre o centro das seções e o eixo com que o campo desenha o canal, entre 0,5 mm abaixo do assoalho e 0,6 mm antes do ápice (no funil da entrada e no forame a seção não é mais um tubo). Limite: 0,08 mm (duas células da malha ultra).');
log('');

// ------------------------------------------------------------------ 2. cortes + geometria.py
log('## 2. Cortes do campo com acesso + `scripts/geometria.py`');
log('');
execFileSync('node', [path.join(ACERVO, 'ferramentas/secoes.mjs'), ID, '--variante', 'acesso', '--saida', SAIDA], { stdio: 'pipe' });
const cont = JSON.parse(readFileSync(path.join(SAIDA, 'contornos.json'), 'utf8'));
const cortesJ = JSON.parse(readFileSync(path.join(SAIDA, 'cortes.json'), 'utf8'));
const PX = cortesJ.pxPorMm;
const geo = (...a) => { try { return { ok: true, txt: execFileSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), ...a], { cwd: SAIDA, encoding: 'utf8' }) }; } catch (e) { return { ok: false, txt: `${e.stdout || ''}${e.stderr || ''}` }; } };
const pares = [];
for (const [id, cc] of Object.entries(cont)) {
  const dentes = Object.keys(cc).filter((k) => /^dente\d+$/.test(k));
  const polpas = Object.keys(cc).filter((k) => /^polpa\d+$/.test(k));
  polpas.forEach((p) => {
    // a que contorno do dente pertence: o que o contém (ou, no forame, o de menor área de fora)
    let melhor = null;
    for (const d of dentes) {
      const r = geo('checar', `contornos.json::${id}.${d}`, `contornos.json::${id}.${p}`, '--parede', '0');
      const fora = Number((r.txt.match(/fora do externo: ([\d.]+)% da área/) || [])[1] ?? 100);
      if (!melhor || fora < melhor.fora) melhor = { id, d, p, r, fora };
    }
    if (melhor) pares.push(melhor);
  });
}
log('| Corte | Polpa (canal) | Fora do dente | Parede mínima | Critério do snapshot |');
log('|---|---|---|---|---|');
let crit = 0;
for (const { id, d, p, r, fora } of pares) {
  const pm = (r.txt.match(/parede mínima: ([\d.]+) px/) || [])[1];
  const nada = /critério do snapshot: nada a apontar/.test(r.txt);
  if (nada) crit++;
  log(`| ${id} | ${p} em ${d} | ${f2(fora)} % da área${fora > 0 ? ' (sai pelo forame)' : ''} | ${pm ? `${f2(Number(pm) / PX)} mm` : '—'} | ${nada ? 'nada a apontar' : '**achado**'} ${ok(nada)} |`);
}
log('');
log(`${crit} de ${pares.length} contornos de polpa com "nada a apontar" no critério do snapshot (o mesmo do svg-geometry) ${ok(crit === pares.length)}.`);
log('');
// eixo do canal pelo geometria.py × linha central (no plano do corte longitudinal)
const cL = cortesJ.cortes.find((c) => c.id === 'longitudinal');
const paraPlano = (P) => { const q = P.map((v, k) => v - cL.origem[k]); return [(q[0] * cL.u[0] + q[1] * cL.u[1] + q[2] * cL.u[2] - cL.retangulo[0]) * PX, (cL.retangulo[3] - (q[0] * cL.v[0] + q[1] * cL.v[1] + q[2] * cL.v[2])) * PX]; };
log('Eixo do contorno da polpa no corte longitudinal (`geometria.py eixo`) × linha central projetada no plano:');
log('');
for (const k of Object.keys(cont.longitudinal).filter((x) => /^polpa\d+$/.test(x))) {
  const r = geo('eixo', `contornos.json::longitudinal.${k}`, '--direcao', 'baixo', '--json', '-');
  let j; try { j = JSON.parse(r.txt); } catch (e) { log(`- ${k}: geometria.py eixo não respondeu`); falhas++; continue; }
  const parte = j.partes.sort((a, b) => b.comprimento - a.comprimento)[0];
  const pts = parte.pontos.map((q) => [q.x, q.y]);
  // de que canal é: o mais perto do meio do eixo
  const meio = pts[Math.floor(pts.length / 2)];
  let melhor = null;
  for (const c of Object.values(C)) {
    const proj = c.pontos.map(paraPlano);
    const dm = Math.min(...proj.map((q) => Math.hypot(q[0] - meio[0], q[1] - meio[1])));
    if (!melhor || dm < melhor.dm) melhor = { c, proj, dm };
  }
  const desv = pts.slice(Math.floor(pts.length * 0.1), Math.floor(pts.length * 0.9)).map((q) => Math.min(...melhor.proj.map((w) => Math.hypot(w[0] - q[0], w[1] - q[1]))));
  const mx = Math.max(...desv) / PX; const med = desv.sort((a, b) => a - b)[Math.floor(desv.length / 2)] / PX;
  log(`- ${k} (canal ${melhor.c.id}): eixo de ${f2(parte.comprimento / PX)} mm; distância à linha central projetada: mediana ${f2(med, 3)} mm, máx. ${f2(mx, 3)} mm (10–90 % do eixo) ${ok(mx < 0.25)}`);
}
log('');
log('(O plano longitudinal passa pelos eixos MV e D com resíduo de ~0,16 mm: a projeção da linha central e o eixo 2D do contorno não coincidem exatamente; o limite é 0,25 mm.)');
log('');

// ------------------------------------------------------------------ malhas
const t1 = Date.now();
const dente = D.criar(THREE, { qualidade: QUAL });
dente.preparar('acesso');
log(`Malhas: dente inteiro + acesso, qualidade ${QUAL}, ${Date.now() - t1} ms (acesso: ${Math.round(dente.acesso.info.triangulos).toLocaleString('pt-BR')} triângulos).`);
log('');

// ------------------------------------------------------------------ 3. paredes
log('## 3. Paredes da cavidade: não perfuram');
log('');
// vértices das superfícies novas (paredes e assoalho) da malha com acesso, acima das entradas
const novos = [];
['esmalte', 'dentina'].forEach((p) => {
  const g = dente.acesso.partes[p].geometry; const P = g.attributes.position.array; const Nn = g.attributes.normal.array;
  const f = p === 'esmalte' ? 1 : 5;
  for (let v = 0; v < P.length; v += 3) {
    const y = P[v + 1]; if (y < -0.9) continue;
    if (D.cavidadeAcesso(L * P[v], y, P[v + 2]) > 0.4) continue;   // só a superfície da cavidade
    D.campo(P[v], y, P[v + 2], out);
    if (out[f] > -0.01) continue;   // superfície que já existia
    D.campoAcesso(P[v], y, P[v + 2], o2);
    if (o2[3] < 0.05) continue;     // parede do canal aberto (não é a cavidade)
    novos.push({ p: [P[v], y, P[v + 2]], n: [Nn[v], Nn[v + 1], Nn[v + 2]] });
  }
});
// distância de um ponto (dentro do dente inteiro) à superfície externa: raios em 98 direções, passo 0,01 mm
const DIRS = []; for (let i = 0; i < 98; i++) { const yy = 1 - (2 * (i + 0.5)) / 98; const r = Math.sqrt(1 - yy * yy); const th = i * 2.399963; DIRS.push([Math.cos(th) * r, yy, Math.sin(th) * r]); }
function distExterna(p, ate = 4, horizontal = false) {
  let melhor = ate;
  for (const d of DIRS) {
    if (horizontal && Math.abs(d[1]) > 0.18) continue;
    let a = 0;
    for (let t = 0.05; t <= melhor; t += 0.05) { D.campo(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t, out); if (out[0] >= 0) { let lo = t - 0.05; let hi = t; for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; D.campo(p[0] + d[0] * m, p[1] + d[1] * m, p[2] + d[2] * m, out); if (out[0] >= 0) hi = m; else lo = m; } a = hi; break; } }
    if (a) melhor = Math.min(melhor, a);
  }
  return melhor;
}
// o campo dá a distância aproximada (rápido) → os 60 menores de cada grupo, verificados por raios
const paredes = []; const assoalho = [];
novos.forEach((q) => {
  D.campo(q.p[0], q.p[1], q.p[2], out);
  const aprox = -out[0];
  if (q.n[1] > 0.7 && q.p[1] < 0.6) assoalho.push({ ...q, aprox }); else if (Math.abs(q.n[1]) < 0.6 && q.p[1] > 0.3) paredes.push({ ...q, aprox });
});
const verificar = (L, horizontal) => { L.sort((a, b) => a.aprox - b.aprox); return L.slice(0, 60).map((q) => ({ ...q, d: distExterna(q.p, 4, horizontal) })).sort((a, b) => a.d - b.d)[0]; };
// a margem (borda cavo-superficial) encosta na superfície por definição: parede = pontos 1 mm abaixo dela
const ac = D.alturasAcesso();
// (abaixo de y = 4,5 mm: as fossas e sulcos da face oclusal descem até ~5,3 mm; acima disso é a borda)
const paredesFundo = paredes.filter((q) => q.p[1] < 4.5);
// parede: espessura até as faces axiais (raios a até ±20° da horizontal); a face oclusal é por onde a cavidade abre
const wP0 = verificar(paredesFundo.map((q) => ({ ...q })), false);
paredesFundo.forEach((q) => { q.aprox = distExterna(q.p, 4, true); });
const wP = verificar(paredesFundo, true); const wA = verificar(assoalho);
log(`- Parede lateral (abaixo de y = 4,5 mm, isto é, abaixo das fossas e sulcos da face oclusal) até as faces axiais (raios a até ±10° da horizontal): menor espessura = **${f2(wP.d)} mm** em (${wP.p.map((v) => f2(v)).join('; ')}) ${ok(wP.d >= 1.0)} — mínimo pedido: 1,0 mm`);
log(`- (Em qualquer direção, a parede mais fina fica perto da borda, sob uma fossa ou sulco da face oclusal: ${f2(wP0.d)} mm em (${wP0.p.map((v) => f2(v)).join('; ')}) — é a borda cavo-superficial, por onde a cavidade abre; não é perfuração.)`);
const borda = paredes.filter((q) => q.p[1] >= 4.5);
const wB = verificar(borda.map((q) => ({ ...q })), false);
log(`- Na borda (y ≥ 4,5 mm), a menor distância da parede a outra superfície do dente é ${f2(wB.d)} mm em (${wB.p.map((v) => f2(v)).join('; ')}): a margem encontra a face oclusal (informativo).`);
log(`- Assoalho da câmara até a superfície externa (furca): **${f2(wA.d)} mm** em (${wA.p.map((v) => f2(v)).join('; ')}) ${ok(wA.d >= 2.0)} — mínimo pedido: 2,0 mm`);
log(`- ${novos.length} vértices nas superfícies novas da cavidade (${paredes.length} de parede, ${assoalho.length} de assoalho); 60 de cada grupo, os de menor distância pelo campo, medidos por raios (98 direções).`);
// cúspides: as pontas ficam fora da cavidade
const cusp = I.CUSPIDES.map((c) => ({ id: c.id, d: D.cavidadeAcesso(c.m, c.H, c.b) }));
log(`- Pontas das cúspides fora da cavidade (distância ao contorno na altura da ponta): ${cusp.map((c) => `${c.id} ${f2(c.d)} mm`).join(' · ')} ${ok(cusp.every((c) => c.d > 0.15))}`);
log('');

// ------------------------------------------------------------------ 4. entradas visíveis
log('## 4. Entradas dos canais visíveis de oclusal');
log('');
for (const c of Object.values(C)) {
  const [ex, ey, ez] = c.entrada; const r = 0.3 * c.diametros[0];
  const alvos = [[ex, ez]]; for (let k = 0; k < 12; k++) alvos.push([ex + r * Math.cos((k * Math.PI) / 6), ez + r * Math.sin((k * Math.PI) / 6)]);
  let livres = 0;
  alvos.forEach(([x, z]) => {
    let livre = true;
    for (let y = 12; y > ey + 0.05; y -= 0.02) { D.campoAcesso(x, y, z, out); if (out[0] < 0 && out[3] >= 0) { D.campo(x, y, z, o2); if (o2[3] >= 0) { livre = false; break; } } }
    if (livre) livres++;
  });
  log(`- ${c.id}: ${livres}/${alvos.length} raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente ${ok(livres === alvos.length)}`);
}
log('');

// ------------------------------------------------------------------ 5. o resto não muda
log('## 5. O resto do dente não muda');
log('');
let iguais = 0; let amostras = 0; let perto = 0; let pertoIguais = 0;
for (let i = 0; i < 200000; i++) {
  const x = -6.4 + 12.8 * Math.random(); const y = -15 + 23.6 * Math.random(); const z = -6.2 + 12.4 * Math.random();
  D.campo(x, y, z, out);
  const cav = D.cavidadeAcesso(L * x, y, z);
  if (cav < 0.6 || out[3] < 0.1) continue;
  D.campoAcesso(x, y, z, o2);
  amostras++;
  if ([0, 1, 2, 3, 4, 5].every((k) => Math.sign(out[k]) === Math.sign(o2[k]))) iguais++;
  // perto das superfícies do dente inteiro (|campo| < 0,3 mm) o valor é o mesmo, não só o sinal
  if ([0, 1, 5].some((k) => Math.abs(out[k]) < 0.3) && cav > 1.0 && out[3] > 0.6) { perto++; if ([0, 1, 2, 3, 4, 5].every((k) => out[k] === o2[k] || Math.abs(out[k]) >= 0.3)) pertoIguais++; }
}
log(`- Campo: ${iguais}/${amostras} pontos aleatórios a mais de 0,6 mm da cavidade e 0,1 mm da polpa com o mesmo sinal nos 6 campos (mesma forma) ${ok(iguais === amostras)}; ${pertoIguais}/${perto} pontos a menos de 0,3 mm de uma superfície do dente inteiro (longe da cavidade e dos canais) com o valor idêntico ${ok(pertoIguais === perto)}. (Dentro da dentina o valor muda perto da cavidade e dos canais: a distância passa a contar a superfície nova; a forma não muda.)`);
const chave = (P, v) => `${P[v].toFixed(5)},${P[v + 1].toFixed(5)},${P[v + 2].toFixed(5)}`;
for (const p of ['esmalte', 'dentina', 'polpa']) {
  const Pi = dente.partes[p].geometry.attributes.position.array;
  const Pa = dente.acesso.partes[p].geometry.attributes.position.array;
  const conj = new Set(); for (let v = 0; v < Pa.length; v += 3) conj.add(chave(Pa, v));
  let n = 0; let achados = 0;
  for (let v = 0; v < Pi.length; v += 3) {
    const x = Pi[v]; const y = Pi[v + 1]; const z = Pi[v + 2];
    if (D.cavidadeAcesso(L * x, y, z) < 1.2) continue;
    D.campo(x, y, z, out); if (p !== 'polpa' && out[3] < 0.5) continue;   // perto do canal aberto (dentina) não conta
    // polpa no FORAME (a menos de 0,15 mm da superfície externa): o corpo do campo com acesso muda em volta
    // de todo o canal, a malha adaptativa refina diferente ali e o vértice anda ≤ 0,04 mm — não conta
    if (p === 'polpa' && Math.abs(out[0]) < 0.15) continue;
    n++; if (conj.has(chave(Pi, v))) achados++;
  }
  log(`- Malha "${p}": ${achados}/${n} vértices do dente inteiro (a mais de 1,2 mm da cavidade${p !== 'polpa' ? ' e 0,5 mm dos canais' : ' e 0,15 mm do forame'}) presentes, idênticos, na malha com acesso (${f2((100 * achados) / Math.max(1, n), 2)} %) ${ok(achados / Math.max(1, n) > 0.999)}`);
}
log('');

// ------------------------------------------------------------------ 6. contorno e extensão (para o autor conferir)
log('## 6. Contorno e extensão da cavidade (para o autor conferir)');
log('');
const ext = (y) => {
  let m0 = Infinity; let m1 = -Infinity; let b0 = Infinity; let b1 = -Infinity;
  for (let m = -4.5; m <= 4.5; m += 0.02) for (let b = -4.3; b <= 4.3; b += 0.02) if (D.cavidadeAcesso(m, y, b) < 0) { m0 = Math.min(m0, m); m1 = Math.max(m1, m); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  return { md: m1 - m0, vl: b1 - b0, mesial: m1, distal: -m0, vest: b1, ling: -b0 };
};
const yTopo = Math.min(...I.CUSPIDES.map((c) => c.H)) - 1.2;
[[I.assoalhoY(0, 0) + 0.3, 'logo acima do assoalho'], [I.CAMARA.teto, 'nível do teto da câmara'], [yTopo, 'perto da face oclusal']].forEach(([y, nome]) => {
  const e = ext(y);
  log(`- y = ${f2(y)} mm (${nome}): MD ${f2(e.md)} mm (mesial ${f2(e.mesial)} · distal ${f2(e.distal)} do centro) × VL ${f2(e.vl)} mm (vestibular ${f2(e.vest)} · lingual ${f2(e.ling)})`);
});
const P0 = D.acesso;
log(`- Parâmetros de desenho: divergência ${P0.divergencia}° por parede a partir de y = ${f2(P0.apartirDe)} mm (teto da câmara), arredondamento ${f2(P0.arredondamento)} mm, polpa recuada ${f2(P0.recessoPolpa)} mm na entrada, folga de ${f2(P0.folgaCanal)} mm entre a polpa e a dentina do canal aberto.`);
log(`- Entradas (elipses da seção da polpa 1 mm abaixo do assoalho, que entram no contorno): ${D.orificios().map((o) => `${o.id} centro (m ${f2(o.m)}; b ${f2(o.b)}), Ø ${f2(2 * o.a)} × ${f2(2 * o.bb)} mm`).join(' · ')}`);
log('');
// abertura progressiva: em t pequeno o fundo fica rente à face oclusal; em t = 1, as posições da malha final
const PO = dente.acesso.partes.dentina.geometry.attributes.position.array.slice();   // a malha final, antes do morph
const daCavidade = [];
for (let v = 0; v < PO.length; v += 3) { const y = PO[v + 1]; if (y < -0.9 || D.cavidadeAcesso(L * PO[v], y, PO[v + 2]) > 0.4) continue; D.campo(PO[v], y, PO[v + 2], out); if (out[5] > -0.01) continue; daCavidade.push(v); }
dente.abrir(0.001);
const PA = dente.acesso.partes.dentina.geometry.attributes.position.array;
let rente = 0; const nM = daCavidade.length;
daCavidade.forEach((v) => { const s0 = ac.oclusal(L * PA[v], PA[v + 2]); if (Math.abs(PA[v + 1] - s0) < 0.05) rente++; });
dente.abrir(1);
const PF = dente.acesso.partes.dentina.geometry.attributes.position.array;
let iguaisFim = true;
for (let v = 0; v < PF.length; v++) if (PF[v] !== PO[v]) iguaisFim = false;
log(`- Abertura progressiva (morph, sem regerar malha): com abrir(0,001), ${rente}/${nM} vértices da cavidade (dentina) rentes à face oclusal (±0,05 mm) ${ok(rente / Math.max(1, nM) > 0.98)}; com abrir(1), a malha final ${ok(iguaisFim)}; profundidade total da abertura ${f2(dente.acesso.info.dMax)} mm.`);
log('');
// ------------------------------------------------------------------ 7. canal preparado (lima 25/.08)
log('## 7. Canal PREPARADO (volume da lima no CT)');
log('');
const GP = D.preparoPadrao(); const PP = GP.parametros;
log(`Configuração padrão do gerador (\`preparar('preparo')\`): lima ${PP.tamanho}/.${String(Math.round(PP.conicidade * 100)).padStart(2, '0')} (D0 ${f2(PP.tamanho / 100)} mm, +${f2(PP.conicidade)} mm/mm, Ø máx. ${f2(PP.diametroMax)} mm, parte ativa ${PP.parteAtiva} mm, ponta ${PP.angPonta}°), ponta da lima no CT = canal − ${f2(PP.recuo, 1)} mm, folga ${f2(PP.folga)} mm no raio, até ${f2(PP.acimaEntrada, 1)} mm acima da entrada. CT: ${GP.ids.map((id) => `${id} ${f2(GP.canais[id].ct)} mm`).join(' · ')}.`);
log('');
const campoPrepD = (x, y, z, o) => D.campoPreparo(x, y, z, o);
const oP = new Float64Array(D.NCAMPOS);
function paredeRaio(campoF, c, dir, rMax = 4) {
  const f = (r) => { campoF(c[0] + dir[0] * r, c[1] + dir[1] * r, c[2] + dir[2] * r, oP); return oP[5]; };
  let r = 0; if (f(0) < 0) return { rin: 0, w: NaN };
  while (r < rMax && f(r) >= 0) r += 0.005;
  const rin = r;
  while (r < rMax && f(r) < 0) r += 0.005;
  return { rin, w: r - rin };
}
const frP = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
const rotDir = (dm, db) => { const lados = []; if (dm > 0.5) lados.push('mesial'); if (dm < -0.5) lados.push('distal'); if (db > 0.5) lados.push('vestibular'); if (db < -0.5) lados.push('lingual'); return lados.join('-') || 'oblíqua'; };
const CRIT_PAREDE = 0.5;   // o critério das seções transversais de conferir-dente.sh (--parede 20 px = 0,5 mm)
const perguntas = [];
log('Espessura de dentina remanescente, MEDIDA (não suposta): seções perpendiculares ao trilho do canal a cada 0,25 mm (da entrada + 0,5 mm ao CT), 72 raios do eixo para fora em cada uma; parede = trecho de dentina atravessado (até a superfície externa ou outro canal). Natural = o canal do modelo (dente com acesso); preparado = com o volume da lima.');
log('');
log('| Canal | Parede mínima: natural → preparada (onde) | Fora dos 3 mm apicais: natural → preparada (onde) | Para a furca, 1–7 mm da entrada: natural → preparada | Maior desgaste | Perfuração | Critério (≥ 0,5 mm fora dos 3 mm apicais) |');
log('|---|---|---|---|---|---|---|');
const resumoParedes = {};
for (const id of GP.ids) {
  const c = GP.canais[id]; const tr = c.trilho;
  let pior = null; let piorN = null; let pF3 = null; let pNF3 = null; let furca = null; let furcaN = null; let red = null; let perf = 0; let raios = 0;
  for (let s = 0.5; s <= c.ct + 1e-6; s += 0.25) {
    tr.em(s, frP);
    for (let a = 0; a < 72; a++) {
      const th = (a * Math.PI) / 36; const dir = [0, 1, 2].map((k) => Math.cos(th) * frP.n1[k] + Math.sin(th) * frP.n2[k]);
      const n = paredeRaio(D.campoAcesso, frP.p, dir); const p = paredeRaio(campoPrepD, frP.p, dir);
      if (!Number.isFinite(p.w) || !Number.isFinite(n.w)) continue;
      raios++;
      // perfuração: a parede some, ou a borda do preparo já está fora do dente inteiro
      D.campo(frP.p[0] + dir[0] * p.rin, frP.p[1] + dir[1] * p.rin, frP.p[2] + dir[2] * p.rin, oP);
      if (p.w <= 0.005 || oP[0] >= 0) perf++;
      const q = { s, ct: c.ct - s, dm: L * dir[0], db: dir[2], w: p.w, wn: n.w };
      if (!pior || p.w < pior.w) pior = q;
      if (!piorN || n.w < piorN.w) piorN = q;
      if (c.ct - s > 3) { if (!pF3 || p.w < pF3.w) pF3 = q; if (!pNF3 || n.w < pNF3.w) pNF3 = q; }
      const paraFurca = I.CANAIS[id].raiz === 'M' ? q.dm < -0.5 : q.dm > 0.5;
      if (paraFurca && s >= 1 && s <= 7) { if (!furca || p.w < furca.w) furca = q; if (!furcaN || n.w < furcaN.w) furcaN = q; }
      if (!red || n.w - p.w > red.d) red = { ...q, d: n.w - p.w };
    }
  }
  const onde = (q) => `${f2(q.ct, 1)} mm do CT, ${rotDir(q.dm, q.db)}`;
  const okP = pF3.w >= CRIT_PAREDE - 1e-9;
  if (!okP) perguntas.push(`${id}: parede preparada de ${f2(pF3.w)} mm (${onde(pF3)}), abaixo de ${f2(CRIT_PAREDE, 1)} mm — trocar a lima desse canal (ex.: 25/.06)?`);
  resumoParedes[id] = { natural: piorN.w, preparada: pior.w, fora3Natural: pNF3.w, fora3: pF3.w, furcaNatural: furcaN ? furcaN.w : null, furca: furca ? furca.w : null, maiorDesgaste: red.d, perfuracoes: perf };
  log(`| ${id} | ${f2(piorN.w)} → **${f2(pior.w)} mm** (${onde(pior)}) | ${f2(pNF3.w)} → **${f2(pF3.w)} mm** (${onde(pF3)}) | ${furca ? `${f2(furcaN.w)} → **${f2(furca.w)} mm** (${onde(furca)})` : '—'} | ${f2(red.d)} mm (${onde(red)}: ${f2(red.wn)} → ${f2(red.w)}) | ${perf}/${raios} raios ${ok(perf === 0)} | ${okP ? 'OK' : '**PERGUNTA AO AUTOR**'} |`);
}
log('');
log('- Nos 3 mm apicais a parede do MODELO já é fina (a raiz afina até o ápice; conferir-dente.sh aceita); o preparo não a afina mais onde a parede natural é a mínima (compare as duas colunas).');
log(`- Parede abaixo do critério: ${perguntas.length ? perguntas.join(' · ') : 'nenhuma — a 25/.08 não deixa parede abaixo de 0,5 mm fora dos 3 mm apicais em nenhum canal'}.`);
log('');
// trajetória: o volume da lima é de revolução em volta do trilho (centro = linha central, por construção);
// medido: centro da seção do volume × trilho, e centro da seção do canal (natural → preparado)
log('Trajetória (sem desvio): em seções perpendiculares ao trilho a cada 0,5 mm (grade de 0,02 mm, janela de ±1,6 mm):');
log('');
log('| Canal | Centro do volume da lima × linha central (máx.) | Deslocamento do centro do canal, natural → preparado (máx., onde) |');
log('|---|---|---|');
for (const id of GP.ids) {
  const c = GP.canais[id]; const tr = c.trilho; let maxL = 0; let maxC = { d: 0, s: 0 };
  for (let s = 1; s <= c.ct - 0.3; s += 0.5) {
    tr.em(s, frP);
    let aL = 0; let uL = 0; let vL = 0; let aN = 0; let uN = 0; let vN = 0; let aP = 0; let uPp = 0; let vP = 0;
    for (let u = -1.6; u <= 1.6; u += 0.02) for (let v = -1.6; v <= 1.6; v += 0.02) {
      const x = frP.p[0] + u * frP.n1[0] + v * frP.n2[0]; const y = frP.p[1] + u * frP.n1[1] + v * frP.n2[1]; const z = frP.p[2] + u * frP.n1[2] + v * frP.n2[2];
      if (GP.sdf(x, y, z) < 0) { aL++; uL += u; vL += v; }
      D.campo(x, y, z, oP); if (oP[3] < 0) { aN++; uN += u; vN += v; }
      D.campoCanalPreparado(x, y, z, oP); if (oP[3] < 0) { aP++; uPp += u; vP += v; }
    }
    if (aL) maxL = Math.max(maxL, Math.hypot(uL / aL, vL / aL));
    if (aN && aP) { const d = Math.hypot(uPp / aP - uN / aN, vP / aP - vN / aN); if (d > maxC.d) maxC = { d, s }; }
  }
  log(`| ${id} | ${f2(maxL, 3)} mm ${ok(maxL < 0.02)} | ${f2(maxC.d, 3)} mm (${f2(c.ct - maxC.s, 1)} mm do CT) |`);
}
log('');
log('(O centro do canal se move quando o canal natural não é concêntrico à lima — no D, achatado, a lima alarga o meio e o achatamento continua; não é desvio do trajeto: o preparo segue a linha central.)');
log('');
// cortes + geometria.py sobre o espaço do canal preparado
const SAIDA_P = path.join(ACERVO, 'objetos', ID, 'secoes', 'preparo');
mkdirSync(SAIDA_P, { recursive: true });
execFileSync('node', [path.join(ACERVO, 'ferramentas/secoes.mjs'), ID, '--variante', 'preparo', '--saida', SAIDA_P], { stdio: 'pipe' });
const contP = JSON.parse(readFileSync(path.join(SAIDA_P, 'contornos.json'), 'utf8'));
const geoP = (...a) => { try { return { ok: true, txt: execFileSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), ...a], { cwd: SAIDA_P, encoding: 'utf8' }) }; } catch (e) { return { ok: false, txt: `${e.stdout || ''}${e.stderr || ''}` }; } };
let critP = 0; let totP = 0; const achP = [];
for (const [cid, cc] of Object.entries(contP)) {
  const dentes = Object.keys(cc).filter((k) => /^dente\d+$/.test(k)); const polpas = Object.keys(cc).filter((k) => /^polpa\d+$/.test(k));
  polpas.forEach((pp) => {
    let melhor = null;
    for (const dd of dentes) { const r = geoP('checar', `contornos.json::${cid}.${dd}`, `contornos.json::${cid}.${pp}`, '--parede', '0'); const fora = Number((r.txt.match(/fora do externo: ([\d.]+)% da área/) || [])[1] ?? 100); if (!melhor || fora < melhor.fora) melhor = { r, fora }; }
    if (!melhor) return;
    totP++; if (/critério do snapshot: nada a apontar/.test(melhor.r.txt)) critP++; else achP.push(`${cid}.${pp}`);
  });
}
log(`Cortes do espaço do canal preparado (\`secoes.mjs --variante preparo\` → \`secoes/preparo/\`) com \`scripts/geometria.py checar\`: ${critP} de ${totP} contornos com "nada a apontar" no critério do snapshot ${ok(critP === totP)}${achP.length ? ` (achados: ${achP.join(', ')})` : ''}.`);
log('');
// a malha preparada e o morph preparo(t)
const tp = Date.now();
dente.preparar('preparo-corte');
log(`Malha do canal preparado (dentina, ${QUAL}): ${Math.round(dente.canalPreparado.info.triangulos).toLocaleString('pt-BR')} triângulos, ${Date.now() - tp} ms (com o corte); ${dente.canalPreparado.info.vertMorph.toLocaleString('pt-BR')} vértices no morph.`);
dente.pose('acesso-preparado', { instantaneo: true });
const geoDent = (() => { let g = null; dente.grupo.traverse((o) => { if (o.name === 'preparo-dentina') g = o.geometry; }); return g; })();
const geoPolpa = (() => { let g = null; dente.grupo.traverse((o) => { if (o.name === 'preparo-polpa') g = o.geometry; }); return g; })();
const Pfinal = geoDent.attributes.position.array.slice();
dente.preparo(0.001);
const P0m = geoDent.attributes.position.array;
let naParede = 0; let movidos = 0;
for (let v = 0; v < P0m.length; v += 3) {
  if (P0m[v] === Pfinal[v] && P0m[v + 1] === Pfinal[v + 1] && P0m[v + 2] === Pfinal[v + 2]) continue;
  movidos++; D.campoAcesso(P0m[v], P0m[v + 1], P0m[v + 2], oP); if (Math.abs(oP[5]) < 0.03 || oP[5] > 0) naParede++;
}
dente.preparo(1);
let iguaisPrep = true; const P1m = geoDent.attributes.position.array; for (let v = 0; v < P1m.length; v++) if (P1m[v] !== Pfinal[v]) iguaisPrep = false;
// polpa: no fim, a que a lima alcançou fica atrás da parede (dentro da dentina do campo preparado)
let atras = 0; let empurrados = 0; const PP0 = geoPolpa.attributes.position.array;
dente.preparo(0.001); const Pnat = PP0.slice(); dente.preparo(1);
for (let v = 0; v < PP0.length; v += 3) { if (PP0[v] === Pnat[v] && PP0[v + 1] === Pnat[v + 1] && PP0[v + 2] === Pnat[v + 2]) continue; empurrados++; D.campoPreparo(PP0[v], PP0[v + 1], PP0[v + 2], oP); if (oP[5] < 0) atras++; }
log(`- preparo(t), sem regerar malha: com t ≈ 0, ${naParede}/${movidos} vértices das paredes novas sobre a parede natural do canal (|corpo| < 0,03 mm) ${ok(naParede / Math.max(1, movidos) > 0.97)}; com t = 1, a malha preparada exata ${ok(iguaisPrep)}; ${atras}/${empurrados} vértices da polpa que a lima alcança atrás da parede (dentro da dentina) ${ok(atras / Math.max(1, empurrados) > 0.97)}.`);
log('');
log(falhas ? `**${falhas} falha(s).**` : 'Todas as conferências passaram.');
writeFileSync(path.join(SAIDA, 'conferencia.md'), `${linhas.join('\n')}\n`);
console.log(`\n${path.relative(process.cwd(), path.join(SAIDA, 'conferencia.md'))}`);
process.exit(falhas ? 1 : 0);
