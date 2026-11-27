#!/usr/bin/env node
// Importa um modelo 3D de TERCEIROS para o acervo (acervo/externos/<id>/), no padrão do acervo.
//
//   node acervo/ferramentas/importar.mjs <arquivo .glb|.gltf|.obj|.stl|.ply> --id <id> --nome "…"
//        [--tipo camadas|dente] [--partes polpa=0 | dente=0,dentina=1,polpa=2 | nome=<malha>@<material>,…]
//        [--escala mm|m|cm|auto] [--alvo-mm <comprimento no eixo y>]
//        [--orientar pca|nao] [--virar] [--espelhar-x] [--girar rx,ry,rz (graus, depois do PCA)]
//        [--passo-campo 0.05] [--faixa 0.8] [--suavizar 0] [--min-componente 0.002]
//        [--ultra 0.05 --padrao 0.08] (passo da malha de cada qualidade, mm)
//        [--familia dente|polpa|osso|cenario] [--licenca "…" --autor "…" --fonte URL --obra "título original" --data AAAA-MM-DD]
//        [--sem-malhas] (não pré-gera as malhas) [--direto] (só para CENÁRIO: malha direta, sem campo)
//
// O CAMINHO PADRÃO é malha → campo de distância → núcleo (o mesmo dos objetos procedurais):
//   1. lê o arquivo (parsers próprios: GLB/glTF sem compressão, OBJ, STL binário/ASCII, PLY ASCII/binário);
//      nada do arquivo é executado (dados não confiáveis: só números);
//   2. limpa a malha: solda vértices, tira triângulos degenerados e componentes soltos pequenos
//      (< --min-componente da área total: ruído/poeira de escaneamento) e mede o que sobrou
//      (bordas abertas = buracos, arestas não-manifold);
//   3. põe em mm (--escala), centraliza e orienta (PCA: o eixo mais longo vira +y, o lado mais largo
//      para cima — coroa/câmara —; o segundo vira x, o terceiro z);
//   4. campo de distância COM SINAL numa grade de --passo-campo mm, por camada: distância exata aos
//      triângulos numa faixa fina + propagação do ponto mais próximo até ± --faixa mm; sinal por
//      paridade de raios nos 3 eixos com voto (aguenta buracos pequenos). Guardado em 8 bits
//      (passo faixa/127) e compactado (deflate) DENTRO do módulo do item;
//   5. gera externos/<id>/<id>.js = máquina comum (externos/externo.js) + config + campo. Malhas:
//      nucleo.malhar (surface nets adaptativo, normais do gradiente), qualidades ultra/padrão,
//      cavidade assada, cortar(plano) com tampa pintada pelo campo, materiais da biblioteca;
//   6. pré-gera as malhas (externos/<id>/<id>.<qualidade>.malha.js), cortes de conferência
//      (secoes/*.png + contornos.json, para scripts/geometria.py) e o relatório de fidelidade
//      (distância dos vértices da malha ORIGINAL até a superfície reconstruída);
//   7. escreve LICENCA.md (fonte, autor, licença, data, o que mudou), catalogo.entrada.json
//      ("origem": "externo", nível "externo") e o esqueleto da ficha.md (medidas tiradas do dado).
//
// --direto (cenário: frasco, bandeja): grava a malha limpa como está (posições/normais/índices),
// sem campo — não serve para anatomia (sem corte, sem camadas).
//
// Tipos:  camadas (padrão) cada parte é uma forma fechada independente (ex.: --partes polpa=0)
//         dente   --partes dente=…,dentina=…[,polpa=…]: esmalte = dente − dentina, corpo = dentina − polpa
// Se o dado só tem a superfície externa, NÃO invente estrutura interna: importe como camadas.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes(`--${k}`);
const arquivo = args[0];
const ID = opt('id');
if (!arquivo || arquivo.startsWith('--') || !ID) {
  console.error('Uso: node acervo/ferramentas/importar.mjs <arquivo.glb|.gltf|.obj|.stl|.ply> --id <id> [--nome "…"] [--partes polpa=0] [--licenca "…" --autor "…" --fonte URL] (veja o cabeçalho)');
  process.exit(1);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(ID)) { console.error('--id: só letras minúsculas, números e hífen'); process.exit(1); }
// --saida <pasta>: ensaio fora do acervo (ex.: no scratchpad); padrão acervo/externos/<id>
const SAIDA = path.resolve(opt('saida', path.join(ACERVO, 'externos', ID)));
mkdirSync(path.join(SAIDA, 'secoes'), { recursive: true });
const t0 = Date.now();
const log = (...a) => console.log(...a);

// =====================================================================================
// 1. leitura (parsers próprios; nada do arquivo é executado)
// =====================================================================================
function lerGLTF(arq) {
  const buf = readFileSync(arq);
  let json; let bin = null;
  if (buf.readUInt32LE(0) === 0x46546c67) {   // 'glTF'
    const n = buf.readUInt32LE(12); json = JSON.parse(buf.subarray(20, 20 + n).toString('utf8'));
    const o = 20 + n; if (o + 8 <= buf.length) { const ln = buf.readUInt32LE(o); bin = buf.subarray(o + 8, o + 8 + ln); }
  } else json = JSON.parse(buf.toString('utf8'));
  // materiais/texturas do arquivo não importam (o acervo usa os seus); geometria comprimida, sim
  const comprimida = (json.extensionsRequired || []).filter((e) => /draco|meshopt|quantiz/i.test(e));
  if (comprimida.length) throw new Error(`glTF com geometria comprimida (${comprimida.join(', ')}): descomprima (ex.: gltf-transform) antes de importar`);
  const buffers = (json.buffers || []).map((b, i) => {
    if (!b.uri) return bin;
    if (b.uri.startsWith('data:')) return Buffer.from(b.uri.split(',')[1], 'base64');
    const alvo = path.resolve(path.dirname(arq), decodeURIComponent(b.uri));
    if (path.dirname(alvo) !== path.dirname(path.resolve(arq))) throw new Error(`buffer ${i} fora da pasta do arquivo: recusado`);
    return readFileSync(alvo);
  });
  const TIPO = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acessor = (i) => {
    const a = json.accessors[i]; const bv = json.bufferViews[a.bufferView]; const T = TIPO[a.componentType]; const nc = NC[a.type];
    const b = buffers[bv.buffer]; const passo = bv.byteStride || T.BYTES_PER_ELEMENT * nc; const ini = (bv.byteOffset || 0) + (a.byteOffset || 0);
    const out = new Float64Array(a.count * nc); const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const ler = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
    for (let k = 0; k < a.count; k++) for (let c = 0; c < nc; c++) out[k * nc + c] = dv[ler](ini + k * passo + c * T.BYTES_PER_ELEMENT, true);
    return out;
  };
  const mul = (a, b) => { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const trs = (n) => {
    if (n.matrix) return n.matrix.slice();
    const [tx, ty, tz] = n.translation || [0, 0, 0]; const [x, y, z, w] = n.rotation || [0, 0, 0, 1]; const [sx, sy, sz] = n.scale || [1, 1, 1];
    return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
      2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
      2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
  };
  const malhas = [];
  const visitar = (ni, pai) => {
    const n = json.nodes[ni]; const m = mul(pai, trs(n));
    if (n.mesh !== undefined) {
      const me = json.meshes[n.mesh];
      me.primitives.forEach((pr, k) => {
        if (pr.mode !== undefined && pr.mode !== 4) return;   // só triângulos
        const P = acessor(pr.attributes.POSITION); const nv = P.length / 3;
        const pos = new Float64Array(P.length);
        for (let v = 0; v < nv; v++) for (let c = 0; c < 3; c++) pos[3 * v + c] = m[c] * P[3 * v] + m[4 + c] * P[3 * v + 1] + m[8 + c] * P[3 * v + 2] + m[12 + c];
        const ind = pr.indices !== undefined ? Uint32Array.from(acessor(pr.indices)) : Uint32Array.from({ length: nv }, (_, i) => i);
        malhas.push({ nome: me.name || n.name || `malha${malhas.length}`, posicoes: pos, indices: ind, material: pr.material });
      });
    }
    (n.children || []).forEach((c) => visitar(c, m));
  };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const cena = json.scenes ? json.scenes[json.scene || 0] : { nodes: json.nodes.map((_, i) => i) };
  cena.nodes.forEach((n) => visitar(n, I));
  return { malhas, gerador: (json.asset || {}).generator || '' };
}
function lerOBJ(arq) {
  const linhas = readFileSync(arq, 'utf8').split(/\r?\n/);
  const V = []; const malhas = []; let atual = null;
  const nova = (nome) => { atual = { nome, tri: [] }; malhas.push(atual); };
  for (const l of linhas) {
    const t = l.trim().split(/\s+/);
    if (t[0] === 'v') V.push(+t[1], +t[2], +t[3]);
    else if (t[0] === 'o' || t[0] === 'g') nova(t.slice(1).join(' ') || `malha${malhas.length}`);
    else if (t[0] === 'f') {
      if (!atual) nova('malha0');
      const ids = t.slice(1).map((s) => { const k = parseInt(s.split('/')[0], 10); return k < 0 ? V.length / 3 + k : k - 1; });
      for (let k = 1; k + 1 < ids.length; k++) atual.tri.push(ids[0], ids[k], ids[k + 1]);
    }
  }
  const pos = Float64Array.from(V);
  return { malhas: malhas.filter((m) => m.tri.length).map((m) => ({ nome: m.nome, posicoes: pos, indices: Uint32Array.from(m.tri) })), gerador: '' };
}
function lerSTL(arq) {
  const b = readFileSync(arq);
  const n = b.length >= 84 ? b.readUInt32LE(80) : 0;
  let pos;
  if (b.length === 84 + 50 * n && n > 0) {
    pos = new Float64Array(n * 9);
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) pos[i * 9 + k] = b.readFloatLE(84 + i * 50 + 12 + k * 4);
  } else {
    const v = []; const re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g; const txt = b.toString('utf8'); let m;
    while ((m = re.exec(txt))) v.push(+m[1], +m[2], +m[3]);
    pos = Float64Array.from(v);
  }
  return { malhas: [{ nome: path.basename(arq, path.extname(arq)), posicoes: pos, indices: Uint32Array.from({ length: pos.length / 3 }, (_, i) => i) }], gerador: '' };
}
function lerPLY(arq) {
  const b = readFileSync(arq);
  const fimCab = b.indexOf('end_header');
  const cab = b.subarray(0, fimCab).toString('latin1').split(/\r?\n/);
  let ini = fimCab + 'end_header'.length; while (b[ini] === 13 || b[ini] === 10) { ini++; if (b[ini - 1] === 10) break; }
  const formato = (cab.find((l) => l.startsWith('format')) || '').split(/\s+/)[1];
  const elems = []; let el = null;
  cab.forEach((l) => {
    const t = l.trim().split(/\s+/);
    if (t[0] === 'element') { el = { nome: t[1], n: +t[2], props: [] }; elems.push(el); }
    if (t[0] === 'property' && el) el.props.push(t[1] === 'list' ? { lista: true, tc: t[2], ti: t[3], nome: t[4] } : { tipo: t[1], nome: t[2] });
  });
  const TAM = { char: 1, uchar: 1, int8: 1, uint8: 1, short: 2, ushort: 2, int16: 2, uint16: 2, int: 4, uint: 4, int32: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
  const LER = { char: 'getInt8', int8: 'getInt8', uchar: 'getUint8', uint8: 'getUint8', short: 'getInt16', int16: 'getInt16', ushort: 'getUint16', uint16: 'getUint16', int: 'getInt32', int32: 'getInt32', uint: 'getUint32', uint32: 'getUint32', float: 'getFloat32', float32: 'getFloat32', double: 'getFloat64', float64: 'getFloat64' };
  const V = []; const F = [];
  if (formato === 'ascii') {
    const tk = b.subarray(ini).toString('latin1').split(/\s+/).filter(Boolean); let p = 0;
    elems.forEach((e) => {
      for (let i = 0; i < e.n; i++) {
        const reg = {};
        e.props.forEach((pr) => { if (pr.lista) { const k = +tk[p++]; reg[pr.nome] = tk.slice(p, p + k).map(Number); p += k; } else reg[pr.nome] = +tk[p++]; });
        if (e.nome === 'vertex') V.push(reg.x, reg.y, reg.z);
        if (e.nome === 'face') { const f = reg.vertex_indices || reg.vertex_index; for (let k = 1; k + 1 < f.length; k++) F.push(f[0], f[k], f[k + 1]); }
      }
    });
  } else {
    const le = formato === 'binary_little_endian'; const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); let p = ini;
    const ler = (t) => { const v = dv[LER[t]](p, le); p += TAM[t]; return v; };
    elems.forEach((e) => {
      for (let i = 0; i < e.n; i++) {
        const reg = {};
        e.props.forEach((pr) => { if (pr.lista) { const k = ler(pr.tc); const l = []; for (let j = 0; j < k; j++) l.push(ler(pr.ti)); reg[pr.nome] = l; } else reg[pr.nome] = ler(pr.tipo); });
        if (e.nome === 'vertex') V.push(reg.x, reg.y, reg.z);
        if (e.nome === 'face') { const f = reg.vertex_indices || reg.vertex_index; for (let k = 1; k + 1 < f.length; k++) F.push(f[0], f[k], f[k + 1]); }
      }
    });
  }
  return { malhas: [{ nome: path.basename(arq, path.extname(arq)), posicoes: Float64Array.from(V), indices: Uint32Array.from(F) }], gerador: '' };
}
const ext = path.extname(arquivo).toLowerCase();
const LEITORES = { '.glb': lerGLTF, '.gltf': lerGLTF, '.obj': lerOBJ, '.stl': lerSTL, '.ply': lerPLY };
if (!LEITORES[ext]) { console.error(`formato ${ext} não suportado (glb, gltf, obj, stl, ply)`); process.exit(1); }
// vários arquivos (um por camada): --partes dente=a.stl,dentina=b.stl usa caminhos em vez de índices
const lido = LEITORES[ext](arquivo);
log(`${path.basename(arquivo)}: ${lido.malhas.length} malha(s) ${lido.malhas.map((m, i) => `[${i}] ${m.nome} (${m.indices.length / 3} tri)`).join(', ')}`);

// --partes nome=malha[@material]: malha = índice, nome da malha ou outro arquivo
const TIPO = opt('tipo', 'camadas');
const MATERIAL_PADRAO = { polpa: 'polpa', dente: 'esmalte', dentina: 'dentina', osso: 'ossoCortical', esmalte: 'esmalte' };
const partesArg = opt('partes', `${opt('camada', 'forma')}=*`);
const PARTES = partesArg.split(',').map((s) => {
  const [nome, resto] = s.split('='); const [ref, material] = (resto || '*').split('@');
  let malhas;
  if (ref === '*') malhas = lido.malhas;
  else if (/^\d+(\+\d+)*$/.test(ref)) malhas = ref.split('+').map((i) => lido.malhas[+i]);
  else if (existsSync(ref)) { const e2 = path.extname(ref).toLowerCase(); malhas = LEITORES[e2](ref).malhas; }
  else malhas = lido.malhas.filter((m) => m.nome === ref);
  if (!malhas.length || malhas.some((m) => !m)) { console.error(`--partes: não achei "${ref}"`); process.exit(1); }
  return { nome, material: material || MATERIAL_PADRAO[nome] || 'dentina', malhas };
});
if (TIPO === 'dente' && !(PARTES.some((p) => p.nome === 'dente') && PARTES.some((p) => p.nome === 'dentina'))) {
  console.error('--tipo dente precisa de --partes dente=…,dentina=…[,polpa=…] (sem a dentina segmentada, importe como camadas: não invente estrutura interna)'); process.exit(1);
}

// =====================================================================================
// 2. limpeza da malha (por parte)
// =====================================================================================
function limpar(malhas, nome) {
  // junta as malhas da parte e solda vértices (tolerância relativa ao tamanho)
  let mn = [Infinity, Infinity, Infinity]; let mx = [-Infinity, -Infinity, -Infinity];
  malhas.forEach((m) => { for (let i = 0; i < m.posicoes.length; i++) { const c = i % 3; if (m.posicoes[i] < mn[c]) mn[c] = m.posicoes[i]; if (m.posicoes[i] > mx[c]) mx[c] = m.posicoes[i]; } });
  const diag = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); const tol = diag * 1e-6;
  const mapa = new Map(); const P = []; const T = [];
  malhas.forEach((m) => {
    const loc = new Int32Array(m.posicoes.length / 3).fill(-1);
    const id = (v) => {
      if (loc[v] >= 0) return loc[v];
      const x = m.posicoes[3 * v]; const y = m.posicoes[3 * v + 1]; const z = m.posicoes[3 * v + 2];
      const k = `${Math.round(x / tol)},${Math.round(y / tol)},${Math.round(z / tol)}`;
      let r = mapa.get(k); if (r === undefined) { r = P.length / 3; P.push(x, y, z); mapa.set(k, r); }
      loc[v] = r; return r;
    };
    for (let t = 0; t < m.indices.length; t += 3) T.push(id(m.indices[t]), id(m.indices[t + 1]), id(m.indices[t + 2]));
  });
  const area = (a, b, c) => { const ux = P[3 * b] - P[3 * a]; const uy = P[3 * b + 1] - P[3 * a + 1]; const uz = P[3 * b + 2] - P[3 * a + 2]; const vx = P[3 * c] - P[3 * a]; const vy = P[3 * c + 1] - P[3 * a + 1]; const vz = P[3 * c + 2] - P[3 * a + 2]; return 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
  // degenerados e duplicados
  const vistos = new Set(); const T2 = []; let degenerados = 0; let duplicados = 0;
  for (let t = 0; t < T.length; t += 3) {
    const [a, b, c] = [T[t], T[t + 1], T[t + 2]];
    if (a === b || b === c || a === c || area(a, b, c) < tol * tol) { degenerados++; continue; }
    const k = [a, b, c].sort((x, y) => x - y).join(',');
    if (vistos.has(k)) { duplicados++; continue; }
    vistos.add(k); T2.push(a, b, c);
  }
  // componentes (união por vértices)
  const pai = new Int32Array(P.length / 3).map((_, i) => i);
  const achar = (x) => { while (pai[x] !== x) { pai[x] = pai[pai[x]]; x = pai[x]; } return x; };
  for (let t = 0; t < T2.length; t += 3) { const a = achar(T2[t]); const b = achar(T2[t + 1]); const c = achar(T2[t + 2]); pai[b] = a; pai[achar(c)] = a; }
  const areaComp = new Map(); let areaTotal = 0;
  for (let t = 0; t < T2.length; t += 3) { const r = achar(T2[t]); const s = area(T2[t], T2[t + 1], T2[t + 2]); areaComp.set(r, (areaComp.get(r) || 0) + s); areaTotal += s; }
  const minComp = Number(opt('min-componente', 0.002)) * areaTotal;
  const fica = new Set([...areaComp].filter(([, s]) => s >= minComp).map(([r]) => r));
  const T3 = []; let tirados = 0; let areaTirada = 0;
  for (let t = 0; t < T2.length; t += 3) { if (fica.has(achar(T2[t]))) T3.push(T2[t], T2[t + 1], T2[t + 2]); else { tirados++; areaTirada += area(T2[t], T2[t + 1], T2[t + 2]); } }
  // bordas abertas (aresta usada 1×) e não-manifold (> 2×)
  const arestas = new Map();
  for (let t = 0; t < T3.length; t += 3) for (let k = 0; k < 3; k++) { const a = T3[t + k]; const b = T3[t + (k + 1) % 3]; const key = a < b ? a * 4294967296 + b : b * 4294967296 + a; arestas.set(key, (arestas.get(key) || 0) + 1); }
  let bordas = 0; let naoManifold = 0; arestas.forEach((n) => { if (n === 1) bordas++; else if (n > 2) naoManifold++; });
  // comprimento médio de aresta (resolução do dado)
  let somaA = 0; let nA = 0;
  for (let t = 0; t < Math.min(T3.length, 60000); t += 3) for (let k = 0; k < 3; k++) { const a = T3[t + k]; const b = T3[t + (k + 1) % 3]; somaA += Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]); nA++; }
  const r = {
    nome, posicoes: Float64Array.from(P), indices: Uint32Array.from(T3),
    qa: { triangulosOrigem: T.length / 3, triangulos: T3.length / 3, vertices: P.length / 3, degenerados, duplicados, componentes: areaComp.size, componentesTirados: areaComp.size - fica.size, triangulosTirados: tirados, fracaoAreaTirada: areaTirada / areaTotal, bordasAbertas: bordas, arestasNaoManifold: naoManifold, arestaMedia: somaA / nA },
  };
  return r;
}
const LIMPAS = PARTES.map((p) => ({ ...p, ...limpar(p.malhas, p.nome) }));
LIMPAS.forEach((p) => log(`limpeza ${p.nome}: ${p.qa.triangulosOrigem} → ${p.qa.triangulos} tri; ${p.qa.componentes} componente(s), ${p.qa.componentesTirados} solto(s) tirado(s) (${(p.qa.fracaoAreaTirada * 100).toFixed(2)}% da área); ${p.qa.bordasAbertas} borda(s) aberta(s), ${p.qa.arestasNaoManifold} não-manifold; aresta média ${p.qa.arestaMedia.toExponential(2)} (unid. do arquivo)`));

// =====================================================================================
// 3. escala, centro e orientação (aplicados a todas as partes juntas)
// =====================================================================================
const todas = LIMPAS.flatMap((p) => [p]);
{
  let mn = [Infinity, Infinity, Infinity]; let mx = [-Infinity, -Infinity, -Infinity];
  todas.forEach((p) => { for (let i = 0; i < p.posicoes.length; i++) { const c = i % 3; mn[c] = Math.min(mn[c], p.posicoes[i]); mx[c] = Math.max(mx[c], p.posicoes[i]); } });
  const diag = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
  const esc = opt('escala', 'auto');
  let s = { mm: 1, cm: 10, m: 1000 }[esc];
  if (esc === 'auto') s = diag < 1 ? 1000 : 1;   // diagonal < 1: estava em metros
  var ESCALA = s; var DIAG_ORIG = diag;
}
// PCA ponderado por área (centroides dos triângulos)
function pca() {
  let W = 0; const c = [0, 0, 0]; const pts = [];
  todas.forEach((p) => {
    const P = p.posicoes; const I = p.indices;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3; const b = I[t + 1] * 3; const d = I[t + 2] * 3;
      const ux = P[b] - P[a]; const uy = P[b + 1] - P[a + 1]; const uz = P[b + 2] - P[a + 2];
      const vx = P[d] - P[a]; const vy = P[d + 1] - P[a + 1]; const vz = P[d + 2] - P[a + 2];
      const w = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
      const x = (P[a] + P[b] + P[d]) / 3; const y = (P[a + 1] + P[b + 1] + P[d + 1]) / 3; const z = (P[a + 2] + P[b + 2] + P[d + 2]) / 3;
      pts.push(x, y, z, w); W += w; c[0] += w * x; c[1] += w * y; c[2] += w * z;
    }
  });
  c[0] /= W; c[1] /= W; c[2] /= W;
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < pts.length; i += 4) { const d = [pts[i] - c[0], pts[i + 1] - c[1], pts[i + 2] - c[2]]; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) C[r][k] += pts[i + 3] * d[r] * d[k]; }
  // Jacobi
  const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 50; it++) {
    let p = 0; let q = 1; for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) if (Math.abs(C[a][b]) > Math.abs(C[p][q])) { p = a; q = b; }
    if (Math.abs(C[p][q]) < 1e-14) break;
    const th = 0.5 * Math.atan2(2 * C[p][q], C[q][q] - C[p][p]); const co = Math.cos(th); const si = Math.sin(th);
    for (let k = 0; k < 3; k++) { const a = C[k][p]; const b = C[k][q]; C[k][p] = co * a - si * b; C[k][q] = si * a + co * b; }
    for (let k = 0; k < 3; k++) { const a = C[p][k]; const b = C[q][k]; C[p][k] = co * a - si * b; C[q][k] = si * a + co * b; }
    for (let k = 0; k < 3; k++) { const a = V[k][p]; const b = V[k][q]; V[k][p] = co * a - si * b; V[k][q] = si * a + co * b; }
  }
  const ev = [0, 1, 2].map((i) => ({ val: C[i][i], vec: [V[0][i], V[1][i], V[2][i]] })).sort((a, b) => b.val - a.val);
  return { centro: c, eixos: ev.map((e) => e.vec), valores: ev.map((e) => e.val), pts };
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];   // linhas = novos eixos x, y, z nas coordenadas do arquivo
let CENTRO0 = [0, 0, 0];
if (opt('orientar', 'pca') === 'pca') {
  const { centro, eixos, pts } = pca();
  CENTRO0 = centro;
  let ey = eixos[0]; let ex = eixos[1];
  // o lado mais largo para cima (coroa / câmara pulpar): raio médio no plano perpendicular a y
  const proj = []; for (let i = 0; i < pts.length; i += 4) { const d = [pts[i] - centro[0], pts[i + 1] - centro[1], pts[i + 2] - centro[2]]; const h = dot(d, ey); proj.push([h, Math.hypot(dot(d, ex), dot(d, cross(ey, ex))), pts[i + 3]]); }
  const hs = proj.map((p) => p[0]).sort((a, b) => a - b); const h15 = hs[Math.floor(hs.length * 0.15)]; const h85 = hs[Math.floor(hs.length * 0.85)];
  let rb = 0; let wb = 0; let rt = 0; let wt = 0; proj.forEach(([h, r, w]) => { if (h < h15) { rb += r * w; wb += w; } if (h > h85) { rt += r * w; wt += w; } });
  // dente/osso: a coroa (mais larga) para cima; polpa: a câmara (mais área de superfície; os canais
  // são finos e se abrem em leque para os ápices, então "mais largo" engana) — --cima largura|massa
  const cima = opt('cima', PARTES.every((p) => p.material === 'polpa') ? 'massa' : 'largura');
  if (cima === 'massa' ? wb > wt : rb / wb > rt / wt) ey = ey.map((v) => -v);
  if (flag('virar')) ey = ey.map((v) => -v);
  if (flag('espelhar-x')) ex = ex.map((v) => -v);
  const ez = cross(ex, ey);
  R = [ex, ey, ez];
}
if (opt('girar')) {
  const [rx, ry, rz] = opt('girar').split(',').map((v) => (Number(v) * Math.PI) / 180);
  const Rx = [[1, 0, 0], [0, Math.cos(rx), -Math.sin(rx)], [0, Math.sin(rx), Math.cos(rx)]];
  const Ry = [[Math.cos(ry), 0, Math.sin(ry)], [0, 1, 0], [-Math.sin(ry), 0, Math.cos(ry)]];
  const Rz = [[Math.cos(rz), -Math.sin(rz), 0], [Math.sin(rz), Math.cos(rz), 0], [0, 0, 1]];
  const mm3 = (A_, B_) => A_.map((l) => [0, 1, 2].map((j) => l[0] * B_[0][j] + l[1] * B_[1][j] + l[2] * B_[2][j]));
  R = mm3(mm3(mm3(Rz, Ry), Rx), R);
}
// --rotacao r00,r01,…,r22: giro extra (matriz 3×3, linha a linha) depois do PCA — ex.: o alinhamento
// ao dente-36 que o comparar-36.mjs encontrou (T.R), para o item nascer no referencial do acervo
if (opt('rotacao')) {
  const v = opt('rotacao').split(',').map(Number);
  const Rx_ = [[v[0], v[1], v[2]], [v[3], v[4], v[5]], [v[6], v[7], v[8]]];
  R = Rx_.map((l) => [0, 1, 2].map((j) => l[0] * R[0][j] + l[1] * R[1][j] + l[2] * R[2][j]));
}
// aplica: p' = s · R (p − centro); depois centraliza na caixa e (opcional) ajusta o comprimento em y
todas.forEach((p) => { const P = p.posicoes; for (let v = 0; v < P.length; v += 3) { const d = [P[v] - CENTRO0[0], P[v + 1] - CENTRO0[1], P[v + 2] - CENTRO0[2]]; for (let c = 0; c < 3; c++) P[v + c] = ESCALA * dot(R[c], d); } });
function caixaDe(lista) { const mn = [Infinity, Infinity, Infinity]; const mx = [-Infinity, -Infinity, -Infinity]; lista.forEach((p) => { for (let i = 0; i < p.posicoes.length; i++) { const c = i % 3; mn[c] = Math.min(mn[c], p.posicoes[i]); mx[c] = Math.max(mx[c], p.posicoes[i]); } }); return { min: mn, max: mx }; }
let CX = caixaDe(todas);
const alvoMm = opt('alvo-mm') ? Number(opt('alvo-mm')) : null;
let ESCALA_ALVO = 1;
if (alvoMm) ESCALA_ALVO = alvoMm / (CX.max[1] - CX.min[1]);
const meio = [0, 1, 2].map((c) => (CX.min[c] + CX.max[c]) / 2);
todas.forEach((p) => { const P = p.posicoes; for (let v = 0; v < P.length; v += 3) for (let c = 0; c < 3; c++) P[v + c] = (P[v + c] - meio[c]) * ESCALA_ALVO; });
CX = caixaDe(todas);
const DIM = [0, 1, 2].map((c) => CX.max[c] - CX.min[c]);
log(`escala ×${(ESCALA * ESCALA_ALVO).toPrecision(4)} → caixa ${DIM.map((v) => v.toFixed(2)).join(' × ')} mm (x × y × z${opt('orientar', 'pca') === 'pca' ? '; y = eixo longo' : ''})`);

// =====================================================================================
// --direto: cenário, malha limpa como está (sem campo)
// =====================================================================================
if (flag('direto')) await direto();

// --direto: grava a malha limpa (normais suaves com vinco acima de --vinco graus) e sai
async function direto() {
  const VINCO = Math.cos((Number(opt('vinco', 35)) * Math.PI) / 180);
  globalThis.window = globalThis; globalThis.performance = globalThis.performance || { now: () => Date.now() };
  const carregar = (rel) => vm.runInThisContext(readFileSync(path.join(ACERVO, rel), 'utf8'), { filename: rel });
  carregar('nucleo/nucleo.js');
  const RUNTIME = readFileSync(path.join(ACERVO, 'externos/externo.js'), 'utf8');
  const N = globalThis.SlidexAcervo.nucleo;
  const malhas = LIMPAS.map((p) => {
    const P = p.posicoes; const I = p.indices; const nt = I.length / 3;
    const fn = new Float64Array(nt * 3); const fu = new Float64Array(nt * 3);
    for (let t = 0; t < nt; t++) {
      const a = 3 * I[3 * t]; const b = 3 * I[3 * t + 1]; const c = 3 * I[3 * t + 2];
      const n = cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]);
      const l = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) { fn[3 * t + k] = n[k]; fu[3 * t + k] = n[k] / l; }
    }
    const inc = Array.from({ length: P.length / 3 }, () => []);
    for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) inc[I[3 * t + k]].push(t);
    const pos = []; const nor = []; const idx = []; const mapa = new Map();
    for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
      const v = I[3 * t + k]; const s = [0, 0, 0];
      inc[v].forEach((u) => { if (fu[3 * t] * fu[3 * u] + fu[3 * t + 1] * fu[3 * u + 1] + fu[3 * t + 2] * fu[3 * u + 2] >= VINCO) for (let c = 0; c < 3; c++) s[c] += fn[3 * u + c]; });
      const l = Math.hypot(...s) || 1; const n = s.map((x) => x / l);
      const key = `${v}|${n.map((x) => Math.round(x * 500)).join(',')}`;
      let id = mapa.get(key);
      if (id === undefined) { id = pos.length / 3; pos.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); nor.push(...n); mapa.set(key, id); }
      idx.push(id);
    }
    const nv = pos.length / 3;
    return { campo: 0, posicoes: Float32Array.from(pos), normais: Float32Array.from(nor), indices: nv > 65535 ? Uint32Array.from(idx) : Uint16Array.from(idx) };
  });
  const pac = N.cache.pacoteDeMalhas({ malhas, grade: [0, 0, 0], passo: 0, avaliacoes: 0, ms: 0 });
  const b64 = Buffer.from(N.cache.envelopar(zlib.deflateRawSync(pac, { level: 9 }), true, pac.length)).toString('base64');
  const hoje = opt('data', new Date().toISOString().slice(0, 10));
  const cfg = { id: ID, nome: opt('nome', ID), partes: PARTES.map((p) => ({ nome: p.nome, material: p.material })), medidas: { caixa: { x: +DIM[0].toFixed(2), y: +DIM[1].toFixed(2), z: +DIM[2].toFixed(2) }, origem: 'do próprio arquivo' }, fonte: opt('fonte', ''), licenca: opt('licenca', ''), credito: opt('autor', '') };
  const modulo = `/* Slidex · acervo 3D · ${ID} — item EXTERNO de CENÁRIO (malha direta, sem campo; licença própria: veja LICENCA.md)
   Gerado por acervo/ferramentas/importar.mjs --direto em ${hoje} a partir de ${path.basename(arquivo)}. Não edite: rode o importador de novo. */
${RUNTIME}
(function (r) { r.SlidexAcervo.externo.registrarMalha(${JSON.stringify(cfg)}, '${b64}'); })(typeof window !== 'undefined' ? window : globalThis);
`;
  writeFileSync(path.join(SAIDA, `${ID}.js`), modulo);
  writeFileSync(path.join(SAIDA, 'LICENCA.md'), `# ${ID} — licença e origem (cenário)\n\n| | |\n|---|---|\n| Nome | ${cfg.nome} |\n| Fonte | ${cfg.fonte || '—'} |\n| Autor / crédito | ${cfg.credito || '—'} |\n| Licença | ${cfg.licenca || '—'} |\n| Arquivo de origem | \`${path.basename(arquivo)}\` |\n| Data | ${hoje} |\n\n## O que foi alterado\n\n- malha limpa (solda, degenerados, componentes soltos), em mm, centralizada e orientada (PCA)\n- normais suaves com vinco acima de ${opt('vinco', 35)}°; materiais, texturas e cores do arquivo descartados (materiais do acervo)\n- malha direta (sem campo): sem corte, sem camadas — só para cenário\n`);
  writeFileSync(path.join(SAIDA, 'catalogo.entrada.json'), `${JSON.stringify({ id: ID, nome: cfg.nome, categoria: 'cenario', nivel: 'externo', origem: 'externo', arquivo: path.relative(ACERVO, path.join(SAIDA, `${ID}.js`)).split(path.sep).join('/'), depende: [], ficha: null, previa: path.relative(ACERVO, path.join(SAIDA, 'previa.png')).split(path.sep).join('/'), poses: ['inteiro'], recursos: ['malha direta (cenário), sem campo'], fonte: cfg.fonte, licenca: cfg.licenca, credito: cfg.credito }, null, 1)}\n`);
  log(`--direto: ${malhas.reduce((a, m) => a + m.indices.length / 3, 0)} triângulos → ${path.relative(process.cwd(), path.join(SAIDA, `${ID}.js`))} (${(modulo.length / 1e6).toFixed(2)} MB)`);
  process.exit(0);
}

// =====================================================================================
// 4. campo de distância com sinal (por parte)
// =====================================================================================
const H = Number(opt('passo-campo', 0.05));
const FAIXA = Number(opt('faixa', Math.max(0.8, 10 * H)));
const SUAV = Number(opt('suavizar', 0));
// ponto mais próximo num triângulo (Ericson, Real-Time Collision Detection 5.1.5)
function maisProximo(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz, out) {
  const abx = bx - ax; const aby = by - ay; const abz = bz - az; const acx = cx - ax; const acy = cy - ay; const acz = cz - az;
  const apx = px - ax; const apy = py - ay; const apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz; const d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) { out[0] = ax; out[1] = ay; out[2] = az; return; }
  const bpx = px - bx; const bpy = py - by; const bpz = pz - bz;
  const d3 = abx * bpx + aby * bpy + abz * bpz; const d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) { out[0] = bx; out[1] = by; out[2] = bz; return; }
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); out[0] = ax + v * abx; out[1] = ay + v * aby; out[2] = az + v * abz; return; }
  const cpx = px - cx; const cpy = py - cy; const cpz = pz - cz;
  const d5 = abx * cpx + aby * cpy + abz * cpz; const d6 = acx * cpx + acy * cpy + acz * cpz;
  if (d6 >= 0 && d5 <= d6) { out[0] = cx; out[1] = cy; out[2] = cz; return; }
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); out[0] = ax + w * acx; out[1] = ay + w * acy; out[2] = az + w * acz; return; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); out[0] = bx + w * (cx - bx); out[1] = by + w * (cy - by); out[2] = bz + w * (cz - bz); return; }
  const den = 1 / (va + vb + vc); const v = vb * den; const w = vc * den;
  out[0] = ax + abx * v + acx * w; out[1] = ay + aby * v + acy * w; out[2] = az + abz * v + acz * w;
}
function campoDeMalha(p) {
  const P = p.posicoes; const I = p.indices; const nt = I.length / 3;
  const cx = caixaDe([p]); const m = FAIXA + 3 * H;
  const o = [0, 1, 2].map((c) => Math.floor((cx.min[c] - m) / H) * H);
  const n = [0, 1, 2].map((c) => Math.ceil((cx.max[c] + m - o[c]) / H) + 1);
  const [nx, ny, nz] = n; const NV = nx * ny * nz; const sy = nx; const sz = nx * ny;
  log(`campo ${p.nome}: grade ${n.join(' × ')} = ${(NV / 1e6).toFixed(1)} M pontos, passo ${H} mm, faixa ±${FAIXA} mm`);
  const dist = new Float32Array(NV).fill(Infinity); const cp = new Float32Array(NV * 3);
  // (a) distância exata numa faixa fina em volta de cada triângulo
  const r0 = 2.2 * H; const q = [0, 0, 0];
  for (let t = 0; t < nt; t++) {
    const a = 3 * I[3 * t]; const b = 3 * I[3 * t + 1]; const c = 3 * I[3 * t + 2];
    const lo = [0, 1, 2].map((k) => Math.max(0, Math.floor((Math.min(P[a + k], P[b + k], P[c + k]) - r0 - o[k]) / H)));
    const hi = [0, 1, 2].map((k) => Math.min(n[k] - 1, Math.ceil((Math.max(P[a + k], P[b + k], P[c + k]) + r0 - o[k]) / H)));
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) {
      const x = o[0] + i * H; const y = o[1] + j * H; const z = o[2] + k * H;
      maisProximo(x, y, z, P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], q);
      const d = Math.hypot(x - q[0], y - q[1], z - q[2]); const v = i + j * sy + k * sz;
      if (d < dist[v]) { dist[v] = d; cp[3 * v] = q[0]; cp[3 * v + 1] = q[1]; cp[3 * v + 2] = q[2]; }
    }
  }
  // (b) propagação do ponto mais próximo (duas varreduras, 2 rodadas) até a faixa
  const viz = []; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy || dz) viz.push([dx, dy, dz]);
  const frente = viz.filter(([dx, dy, dz]) => dz < 0 || (dz === 0 && (dy < 0 || (dy === 0 && dx < 0))));
  const tras = frente.map(([dx, dy, dz]) => [-dx, -dy, -dz]);
  const lim = FAIXA + 2 * H;
  const varrer = (vs, ordem) => {
    const off = vs.map(([dx, dy, dz]) => dx + dy * sy + dz * sz);
    const [k0, k1, dk] = ordem > 0 ? [0, nz, 1] : [nz - 1, -1, -1];
    const [j0, j1] = ordem > 0 ? [0, ny] : [ny - 1, -1]; const [i0, i1] = ordem > 0 ? [0, nx] : [nx - 1, -1];
    for (let k = k0; k !== k1; k += dk) for (let j = j0; j !== j1; j += dk) for (let i = i0; i !== i1; i += dk) {
      const v = i + j * sy + k * sz; const x = o[0] + i * H; const y = o[1] + j * H; const z = o[2] + k * H;
      for (let e = 0; e < vs.length; e++) {
        const ii = i + vs[e][0]; const jj = j + vs[e][1]; const kk = k + vs[e][2];
        if (ii < 0 || jj < 0 || kk < 0 || ii >= nx || jj >= ny || kk >= nz) continue;
        const w = v + off[e]; if (!(dist[w] < lim)) continue;
        const d = Math.hypot(x - cp[3 * w], y - cp[3 * w + 1], z - cp[3 * w + 2]);
        if (d < dist[v]) { dist[v] = d; cp[3 * v] = cp[3 * w]; cp[3 * v + 1] = cp[3 * w + 1]; cp[3 * v + 2] = cp[3 * w + 2]; }
      }
    }
  };
  for (let r = 0; r < 2; r++) { varrer(frente, 1); varrer(tras, -1); }
  // (c) sinal: paridade de raios ao longo de x, y e z (voto; linha com nº ímpar de cruzamentos não vota)
  const dentro = new Uint8Array(NV); const votos = new Uint8Array(NV);
  for (let eixo = 0; eixo < 3; eixo++) {
    const [ua, va] = [[1, 2], [0, 2], [0, 1]][eixo];
    const nu = n[ua]; const nvv = n[va]; const linhas = Array.from({ length: nu * nvv }, () => null);
    const eps = [H * 1.37e-4, H * 0.73e-4];
    for (let t = 0; t < nt; t++) {
      const A3 = [0, 1, 2].map((k) => 3 * I[3 * t + k]);
      const U = A3.map((a) => P[a + ua]); const Vv = A3.map((a) => P[a + va]); const W = A3.map((a) => P[a + eixo]);
      const den = (Vv[1] - Vv[2]) * (U[0] - U[2]) + (U[2] - U[1]) * (Vv[0] - Vv[2]);
      if (Math.abs(den) < 1e-18) continue;
      const iu0 = Math.max(0, Math.ceil((Math.min(...U) - o[ua] - eps[0]) / H)); const iu1 = Math.min(nu - 1, Math.floor((Math.max(...U) - o[ua] - eps[0]) / H));
      const iv0 = Math.max(0, Math.ceil((Math.min(...Vv) - o[va] - eps[1]) / H)); const iv1 = Math.min(nvv - 1, Math.floor((Math.max(...Vv) - o[va] - eps[1]) / H));
      for (let iv = iv0; iv <= iv1; iv++) for (let iu = iu0; iu <= iu1; iu++) {
        const u = o[ua] + iu * H + eps[0]; const vq = o[va] + iv * H + eps[1];
        const l1 = ((Vv[1] - Vv[2]) * (u - U[2]) + (U[2] - U[1]) * (vq - Vv[2])) / den;
        const l2 = ((Vv[2] - Vv[0]) * (u - U[2]) + (U[0] - U[2]) * (vq - Vv[2])) / den;
        const l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        const w = l1 * W[0] + l2 * W[1] + l3 * W[2];
        const li = iu + iv * nu; (linhas[li] || (linhas[li] = [])).push(w);
      }
    }
    const nw = n[eixo]; const passoW = [1, sy, sz][eixo]; const passoU = [1, sy, sz][ua]; const passoV = [1, sy, sz][va];
    for (let iv = 0; iv < nvv; iv++) for (let iu = 0; iu < nu; iu++) {
      const hs = linhas[iu + iv * nu]; const base = iu * passoU + iv * passoV;
      if (hs && hs.length % 2) continue;   // buraco no caminho: esta linha não vota
      for (let iw = 0; iw < nw; iw++) votos[base + iw * passoW]++;
      if (!hs) continue;
      hs.sort((a, b) => a - b);
      for (let h = 0; h < hs.length; h += 2) {
        const w0 = Math.ceil((hs[h] - o[eixo]) / H); const w1 = Math.floor((hs[h + 1] - o[eixo]) / H);
        for (let iw = Math.max(0, w0); iw <= Math.min(nw - 1, w1); iw++) dentro[base + iw * passoW]++;
      }
    }
  }
  let semVoto = 0;
  const sdf = new Float32Array(NV);
  for (let v = 0; v < NV; v++) {
    let s;
    if (votos[v]) s = dentro[v] * 2 > votos[v] ? -1 : 1; else { s = 1; semVoto++; }
    sdf[v] = s * Math.min(dist[v], FAIXA);
  }
  // (d) suavização opcional (gaussiana separável, ruído de escaneamento)
  if (SUAV > 0) {
    const sig = SUAV / H; const R_ = Math.ceil(3 * sig); const k = []; let ks = 0;
    for (let i = -R_; i <= R_; i++) { const w = Math.exp(-(i * i) / (2 * sig * sig)); k.push(w); ks += w; }
    const kn = k.map((w) => w / ks); const tmp = new Float32Array(NV);
    [[1, nx], [sy, ny], [sz, nz]].forEach(([st, len], eixo) => {
      for (let v = 0; v < NV; v++) {
        const idx = eixo === 0 ? v % nx : eixo === 1 ? Math.floor(v / sy) % ny : Math.floor(v / sz);
        let s = 0; for (let i = -R_; i <= R_; i++) { const ii = Math.min(len - 1, Math.max(0, idx + i)); s += kn[i + R_] * sdf[v + (ii - idx) * st]; }
        tmp[v] = s;
      }
      sdf.set(tmp);
    });
  }
  const q8 = new Int8Array(NV); let volume = 0;
  for (let v = 0; v < NV; v++) { q8[v] = Math.round(Math.max(-1, Math.min(1, sdf[v] / FAIXA)) * 127); if (sdf[v] < 0) volume++; }
  return { nome: p.nome, material: p.material, o, h: H, n, faixa: FAIXA, q8, volume: volume * H * H * H, semVoto };
}
const CAMPOS = LIMPAS.map((p) => campoDeMalha(p));
CAMPOS.forEach((c) => { if (c.semVoto) log(`  aviso: ${c.semVoto} ponto(s) de ${c.nome} sem voto de sinal (buracos nos 3 eixos): ficaram "fora"`); });
log(`campos prontos em ${((Date.now() - t0) / 1000).toFixed(1)} s`);

// =====================================================================================
// 5. núcleo + máquina comum em Node (para medir, pré-gerar e conferir)
// =====================================================================================
globalThis.window = globalThis;
globalThis.performance = globalThis.performance || { now: () => Date.now() };
vm.runInThisContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'));
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, globalThis.SLIDEX_THREE_SRC);
const THREE = await import(pathToFileURL(tmp).href);
const carregar = (rel) => vm.runInThisContext(readFileSync(path.join(ACERVO, rel), 'utf8'), { filename: rel });
carregar('nucleo/nucleo.js'); carregar('materiais/materiais.js');
const RUNTIME = readFileSync(path.join(ACERVO, 'externos/externo.js'), 'utf8');
vm.runInThisContext(RUNTIME, { filename: 'externos/externo.js' });
const AC = globalThis.SlidexAcervo; const N = AC.nucleo;

const empacotarCampo = (c) => {
  const pac = N.cache.empacotar({ tipo: 'campo', nome: c.nome, n: c.n }, [{ dados: c.q8, enc: 0 }]);
  const z = zlib.deflateRawSync(pac, { level: 9 });
  return Buffer.from(N.cache.envelopar(z, true, pac.length)).toString('base64');
};
const B64 = Object.fromEntries(CAMPOS.map((c) => [c.nome, empacotarCampo(c)]));
const NOME = opt('nome', ID);
const FAMILIA = opt('familia', TIPO === 'dente' ? 'dente' : PARTES[0].material === 'polpa' ? 'polpa' : 'externo');
const caixa = { min: CX.min.map((v) => v - 0.6), max: CX.max.map((v) => v + 0.6) };
const config = {
  id: ID, nome: NOME, tipo: TIPO, familia: FAMILIA,
  camadas: CAMPOS.map((c) => ({ nome: c.nome, material: c.material, o: c.o, h: c.h, n: c.n, faixa: c.faixa })),
  caixa,
  qualidades: { ultra: { passo: Number(opt('ultra', 0.05)), tampa: 0.02 }, padrao: { passo: Number(opt('padrao', 0.08)), tampa: 0.04 } },
  // cortes: longitudinal pelo plano xy (normal z: o 3º eixo do PCA, o mais estreito) e transversal
  cortes: {
    longitudinal: { o: [0, 0, 0], n: [0, 0, 1], u: [0, 1, 0] },
    transversal: { o: [0, Number(opt('corte-y', (CX.min[1] + (CX.max[1] - CX.min[1]) * 0.45).toFixed(2))), 0], n: [0, 1, 0], u: [0, 0, -1] },
  },
  afastar: Math.max(8, DIM[2] * 2.2),
  ancoras: {}, medidas: {},
  fonte: opt('fonte', ''), licenca: opt('licenca', ''), credito: opt('autor', ''),
};

// medidas e âncoras tiradas do DADO (superfície reconstruída)
{
  const g = Object.fromEntries(CAMPOS.map((c) => [c.nome, AC.externo.amostrador(AC.externo.abrirGrade(config.camadas.find((k) => k.nome === c.nome), B64[c.nome]))]));
  const principal = CAMPOS[0].nome;
  const f = g[principal];
  // fatias transversais: área e nº de componentes (canais/raízes) a cada 0,5 mm
  const passoF = 0.05; const fatias = [];
  for (let y = Math.ceil(CX.min[1] * 2) / 2; y <= CX.max[1]; y += 0.5) {
    const nx2 = Math.ceil((CX.max[0] - CX.min[0] + 1) / passoF); const nz2 = Math.ceil((CX.max[2] - CX.min[2] + 1) / passoF);
    const grade = new Float32Array(nx2 * nz2); let area = 0;
    for (let k = 0; k < nz2; k++) for (let i = 0; i < nx2; i++) { const v = f(CX.min[0] - 0.5 + i * passoF, y, CX.min[2] - 0.5 + k * passoF); grade[k * nx2 + i] = v; if (v < 0) area += passoF * passoF; }
    // componentes conexos (4-vizinhança) com área > 0,01 mm²
    const rot = new Int32Array(nx2 * nz2).fill(-1); const comps = [];
    for (let s = 0; s < grade.length; s++) {
      if (grade[s] >= 0 || rot[s] >= 0) continue;
      const pilha = [s]; rot[s] = comps.length; let nPx = 0; let sx = 0; let sz2 = 0;
      while (pilha.length) {
        const u = pilha.pop(); nPx++; sx += u % nx2; sz2 += Math.floor(u / nx2);
        [u - 1, u + 1, u - nx2, u + nx2].forEach((w) => { if (w >= 0 && w < grade.length && Math.abs((w % nx2) - (u % nx2)) <= 1 && grade[w] < 0 && rot[w] < 0) { rot[w] = comps.length; pilha.push(w); } });
      }
      comps.push({ area: nPx * passoF * passoF, centro: [CX.min[0] - 0.5 + (sx / nPx) * passoF, y, CX.min[2] - 0.5 + (sz2 / nPx) * passoF] });
    }
    const sig = comps.filter((c) => c.area > 0.01);
    fatias.push({ y: +y.toFixed(2), area: +area.toFixed(3), componentes: sig.length, centros: sig.map((c) => c.centro.map((v) => +v.toFixed(2))), areas: sig.map((c) => +c.area.toFixed(3)) });
  }
  config.medidas = {
    origem: 'tiradas do próprio dado (superfície reconstruída do campo), não de tabela; UM indivíduo',
    caixa: { x: +DIM[0].toFixed(2), y: +DIM[1].toFixed(2), z: +DIM[2].toFixed(2), nota: opt('rotacao') ? 'referencial girado por --rotacao (ex.: o do dente-36 achado pelo comparar-36.mjs: x distal, y oclusal, z vestibular — estimado, veja a ficha)' : opt('orientar', 'pca') === 'pca' ? 'x = 2º eixo do PCA, y = eixo longo (coroa/câmara para cima), z = 3º eixo' : 'eixos do arquivo' },
    volumes: Object.fromEntries(CAMPOS.map((c) => [c.nome, +c.volume.toFixed(2)])),
    fatias,
  };
  // âncoras: topo e base do eixo y e, nas fatias de baixo, as pontas (forames/ápices) por componente
  let topo = null; let base = null;
  fatias.forEach((s) => { if (s.componentes) { if (!base) base = s; topo = s; } });
  if (topo) config.ancoras.topo = topo.centros[0];
  if (base) base.centros.forEach((c, i) => { config.ancoras[`ponta${i + 1}`] = c; });
  config.ancoras.centro = [0, 0, 0];
}

// =====================================================================================
// 6. módulo, malhas pré-geradas, cortes de conferência e fidelidade
// =====================================================================================
const hoje = opt('data', new Date().toISOString().slice(0, 10));
const cabecalho = `/* Slidex · acervo 3D · ${ID} — item EXTERNO (forma de terceiros, licença própria: veja LICENCA.md)
   ${NOME}
   Fonte: ${config.fonte || '—'} · Autor: ${config.credito || '—'} · Licença: ${config.licenca || '—'}
   Gerado por acervo/ferramentas/importar.mjs em ${hoje} a partir de ${path.basename(arquivo)}: campo de distância
   (grade ${H} mm, faixa ±${FAIXA} mm, 8 bits, deflate) + a máquina comum externos/externo.js (núcleo do acervo).
   Não edite: rode o importador de novo. */
`;
const modulo = `${cabecalho}${RUNTIME}
(function (r) {
  const A = r.SlidexAcervo;
  A.externo.registrar(${JSON.stringify(config)}, {
${Object.entries(B64).map(([k, v]) => `    ${JSON.stringify(k)}: '${v}',`).join('\n')}
  });
})(typeof window !== 'undefined' ? window : globalThis);
`;
writeFileSync(path.join(SAIDA, `${ID}.js`), modulo);
vm.runInThisContext(modulo, { filename: `externos/${ID}/${ID}.js` });
const OBJ = AC.objetos[ID];
log(`módulo: externos/${ID}/${ID}.js (${(modulo.length / 1e6).toFixed(2)} MB)`);

// fidelidade: distância (pelo campo) dos vértices da malha ORIGINAL limpa até a superfície reconstruída
const fidelidade = {};
LIMPAS.forEach((p, k) => {
  const o = new Float64Array(OBJ.NCAMPOS); const idx = TIPO === 'dente' ? { dente: 0, dentina: 2, polpa: 3 }[p.nome] : k;
  const ds = []; const P = p.posicoes; const passoV = Math.max(1, Math.floor(P.length / 3 / 40000));
  for (let v = 0; v < P.length / 3; v += passoV) { OBJ.campo(P[3 * v], P[3 * v + 1], P[3 * v + 2], o); ds.push(Math.abs(o[idx])); }
  ds.sort((a, b) => a - b);
  fidelidade[p.nome] = { media: +(ds.reduce((s, v) => s + v, 0) / ds.length).toFixed(4), p95: +ds[Math.floor(ds.length * 0.95)].toFixed(4), max: +ds[ds.length - 1].toFixed(4), amostras: ds.length };
  log(`fidelidade ${p.nome}: |d| médio ${fidelidade[p.nome].media} mm · p95 ${fidelidade[p.nome].p95} · máx ${fidelidade[p.nome].max} (vértices da malha original até a superfície reconstruída)`);
});

// malhas pré-geradas (mesmo formato do pregerar-malha.mjs)
const malhasGeradas = {}; const infoQ = {}; let POSES = [];
if (!flag('sem-malhas')) {
  for (const qn of ['padrao', 'ultra']) {
    N.cache.memoria.clear();
    const t1 = Date.now();
    const obj = OBJ.criar(THREE, { qualidade: qn, sincrono: true });
    infoQ[qn] = { triangulos: obj.info.triangulos, ms: Date.now() - t1 }; POSES = Object.keys(obj.poses);
    const linhas = []; let total = 0;
    for (const [chave, valor] of N.cache.memoria) {
      if (valor.meta && valor.meta.tipo === 'corte') continue;
      if (!valor.malhas) continue;
      const pac = N.cache.pacoteDeMalhas(valor);
      const b64 = Buffer.from(N.cache.envelopar(zlib.deflateRawSync(pac, { level: 9 }), true, pac.length)).toString('base64');
      total += b64.length; linhas.push(`E['${chave}'] = '${b64}';`);
    }
    const rel = path.relative(ACERVO, path.join(SAIDA, `${ID}.${qn}.malha.js`)).split(path.sep).join('/');
    writeFileSync(path.join(ACERVO, rel), `/* Slidex · acervo 3D · ${ID} — malha pré-gerada (qualidade ${qn}). Item externo: veja LICENCA.md.
   Gerado por acervo/ferramentas/importar.mjs em ${hoje} (núcleo ${N.cache.FORMATO}). Não edite: rode o importador de novo.
   O objeto acha a malha pela chave (impressão digital do campo). Carregue antes da cena. */
(function (r) {
  const A = (r.SlidexAcervo = r.SlidexAcervo || {}); const E = (A.malhasEmbutidas = A.malhasEmbutidas || {});
${linhas.join('\n')}
})(typeof window !== 'undefined' ? window : globalThis);
`);
    malhasGeradas[qn] = rel;
    log(`malha ${qn}: ${obj.info.triangulos.toLocaleString('pt-BR')} triângulos, passo ${obj.info.passo} mm, ${(total / 1e6).toFixed(2)} MB (${rel})`);
    obj.dispose();
  }
}

// cortes de conferência: PNG (para olhar) + contornos.json (scripts/geometria.py)
function png(arq, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([len, t, dados, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arq, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const PX = 40;
const cortesQA = [
  { id: 'longitudinal-xy', titulo: 'Longitudinal pelo plano xy (z = 0)', pl: N.plano([0, 0, 0], [0, 0, 1], [0, 1, 0]), ret: [CX.min[0] - 0.5, CX.max[0] + 0.5, CX.min[1] - 0.5, CX.max[1] + 0.5] },
  { id: 'longitudinal-zy', titulo: 'Longitudinal pelo plano zy (x = 0)', pl: N.plano([0, 0, 0], [1, 0, 0], [0, 1, 0]), ret: [CX.min[2] - 0.5, CX.max[2] + 0.5, CX.min[1] - 0.5, CX.max[1] + 0.5] },
];
[0.85, 0.7, 0.45, 0.25, 0.1].forEach((fr) => { const y = +(CX.min[1] + fr * DIM[1]).toFixed(2); cortesQA.push({ id: `trans${String(y).replace('.', ',')}`, titulo: `Transversal y = ${y} mm`, pl: N.plano([0, y, 0], [0, 1, 0], [0, 0, -1]), ret: [CX.min[0] - 0.5, CX.max[0] + 0.5, CX.min[2] - 0.5, CX.max[2] + 0.5] }); });
const COR = { fora: [12, 13, 16], esmalte: [226, 232, 238], dentina: [232, 211, 164], polpa: [184, 52, 64], cemento: [196, 168, 110] };
const contornosJSON = {}; const relCortes = [];
for (const c of cortesQA) {
  // retângulo em coordenadas do mundo: horizontal = x (ou z no corte zy), vertical = y (ou z na transversal)
  const amostra = (() => {
    const [u0, u1, v0, v1] = c.ret; const passo = 1 / PX;
    const w = Math.ceil((u1 - u0) / passo) + 1; const hh = Math.ceil((v1 - v0) / passo) + 1;
    const dados = new Float32Array(w * hh * 4); const out = new Float64Array(4);
    for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
      const uu = u0 + i * passo; const vv = v0 + j * passo;
      let x; let y; let z;
      if (c.pl.n[1]) { x = uu; y = c.pl.o[1]; z = vv; } else if (c.pl.n[2]) { x = uu; y = vv; z = 0; } else { x = 0; y = vv; z = uu; }
      OBJ.campoTampa(x, y, z, out);
      dados.set(out, (j * w + i) * 4);
    }
    return { dados, largura: w, altura: hh };
  })();
  const { largura: w, altura: hh, dados } = amostra;
  const rgb = Buffer.alloc(w * hh * 3); const gT = new Float32Array(w * hh); const gP = new Float32Array(w * hh);
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const src = ((hh - 1 - j) * w + i) * 4; const [dt, dd, dp, e] = [dados[src], dados[src + 1], dados[src + 2], dados[src + 3]];
    gT[j * w + i] = dt; gP[j * w + i] = dp;
    let cor = COR.fora;
    if (dt < 0) cor = dp < 0 ? COR.polpa : dd < 0 ? COR.dentina : e > 0 ? COR.esmalte : COR.cemento;
    rgb.set(cor, (j * w + i) * 3);
  }
  for (let i = 0; i < w; i += PX) for (let j = 0; j < 8; j++) rgb.set([120, 120, 120], (j * w + i) * 3);
  png(path.join(SAIDA, 'secoes', `${c.id}.png`), w, hh, rgb);
  const caminho = (aneis) => aneis.map((r) => `M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`).join(' ');
  const aT = N.contornos(gT, w, hh); const aP = N.contornos(gP, w, hh);
  contornosJSON[c.id] = { externo: caminho(aT), polpa: caminho(aP) };
  aT.forEach((r, k) => { contornosJSON[c.id][`externo${k + 1}`] = caminho([r]); });
  aP.forEach((r, k) => { contornosJSON[c.id][`polpa${k + 1}`] = caminho([r]); });
  relCortes.push({ id: c.id, titulo: c.titulo, componentesExterno: aT.length, componentesPolpa: aP.length });
}
writeFileSync(path.join(SAIDA, 'secoes', 'contornos.json'), JSON.stringify(contornosJSON, null, 1));
relCortes.forEach((r) => log(`corte ${r.id.padEnd(16)} ${String(r.componentesExterno).padStart(2)} contorno(s) externo(s) · ${String(r.componentesPolpa).padStart(2)} da polpa · ${r.titulo}`));

// =====================================================================================
// 7. LICENCA.md, catalogo.entrada.json, relatório (e esqueleto da ficha, se não existir)
// =====================================================================================
const qaFonte = Object.fromEntries(LIMPAS.map((p) => [p.nome, p.qa]));
const relatorio = {
  id: ID, arquivo: path.basename(arquivo), gerador: lido.gerador, data: hoje, tipo: TIPO,
  escala: ESCALA * ESCALA_ALVO, rotacao: R, centroOrigem: CENTRO0, campo: { passo: H, faixa: FAIXA, suavizar: SUAV, bits: 8 },
  limpeza: qaFonte, fidelidade, qualidades: infoQ, cortes: relCortes, medidas: config.medidas,
  tamanhos: { modulo: modulo.length, ...Object.fromEntries(Object.entries(malhasGeradas).map(([k, rel]) => [k, readFileSync(path.join(ACERVO, rel)).length])) },
};
writeFileSync(path.join(SAIDA, 'importacao.json'), JSON.stringify(relatorio, null, 1));
const alteracoes = [
  `solda de vértices; ${LIMPAS.map((p) => `${p.nome}: ${p.qa.degenerados} triângulo(s) degenerado(s) e ${p.qa.duplicados} duplicado(s) tirados; ${p.qa.componentesTirados} componente(s) solto(s) com < ${(Number(opt('min-componente', 0.002)) * 100).toFixed(1)}% da área tirado(s) (${(p.qa.fracaoAreaTirada * 100).toFixed(2)}% da área)`).join('; ')}`,
  `escala ×${(ESCALA * ESCALA_ALVO).toPrecision(4)} para mm; centralizado; girado para o eixo longo em +y (PCA${flag('virar') ? ', virado' : ''}${flag('espelhar-x') ? ', espelhado em x' : ''}${opt('girar') ? `, + giro ${opt('girar')}°` : ''}${opt('rotacao') ? ', + rotação para o referencial do dente-36 (alinhamento ICP do comparar-36.mjs)' : ''})`,
  `convertido em campo de distância com sinal (grade ${H} mm, faixa ±${FAIXA} mm, 8 bits${SUAV ? `, suavização gaussiana σ = ${SUAV} mm` : ''}); a superfície exibida é a do campo, interpolada por B-spline cúbica (suaviza ~${(0.6 * H).toFixed(2)} mm) e malhada pelo núcleo do acervo (passos ${config.qualidades.ultra.passo} e ${config.qualidades.padrao.passo} mm)`,
  `fidelidade: ${Object.entries(fidelidade).map(([k, f]) => `${k} |d| médio ${f.media} mm, p95 ${f.p95} mm, máximo ${f.max} mm`).join('; ')}`,
  'materiais, luz e render do acervo (nenhuma textura ou cor do arquivo de origem)',
];
writeFileSync(path.join(SAIDA, 'LICENCA.md'), `# ${ID} — licença e origem

**Item externo**: a forma é de terceiros. Fica separado do núcleo aberto do acervo (\`acervo/externos/\`) para poder sair se o plugin um dia for aberto.

| | |
|---|---|
| Nome | ${NOME} |
| Fonte | ${config.fonte || '—'} |
| Autor / crédito | ${config.credito || '—'} |
| Licença | ${config.licenca || '—'} |
| Arquivo de origem | \`${path.basename(arquivo)}\`${lido.gerador ? ` (gerado por ${lido.gerador})` : ''} |
| Data do download / importação | ${hoje} |

## Crédito a exibir

${config.credito || '—'} — ${opt('obra') ? `"${opt('obra')}"` : NOME}. ${config.fonte || ''} — ${config.licenca || ''}. Alterado (veja abaixo).

## O que foi alterado

${alteracoes.map((a) => `- ${a}`).join('\n')}

## Do dado de origem

${LIMPAS.map((p) => `- **${p.nome}**: ${p.qa.triangulosOrigem.toLocaleString('pt-BR')} triângulos na origem, ${p.qa.bordasAbertas} borda(s) aberta(s) depois da limpeza, ${p.qa.arestasNaoManifold} aresta(s) não-manifold, aresta média ${(p.qa.arestaMedia * ESCALA * ESCALA_ALVO).toFixed(3)} mm`).join('\n')}
- Estruturas presentes no dado: ${PARTES.map((p) => p.nome).join(', ')}. ${TIPO === 'dente' ? '' : 'Nenhuma estrutura interna foi inventada: o corte mostra só o que o dado tem.'}
`);
const entrada = {
  id: ID, nome: NOME, categoria: FAMILIA === 'polpa' ? 'dente' : FAMILIA, nivel: 'externo', origem: 'externo',
  arquivo: path.relative(ACERVO, path.join(SAIDA, `${ID}.js`)).split(path.sep).join('/'), depende: [],
  malhasPreGeradas: malhasGeradas,
  ficha: `externos/${ID}/ficha.md`, previa: `externos/${ID}/previa.png`,
  poses: POSES.length ? POSES : (() => { const o = OBJ.criar(THREE, { qualidade: 'padrao' }); const p = Object.keys(o.poses); o.dispose(); return p; })(),
  recursos: ['forma real (escaneamento de terceiros), não procedural', 'campo de distância → malha do núcleo (ultra/padrão)', 'cortar(plano) com tampa pintada pelo campo', 'giro (turntable)', 'âncoras tiradas do dado', 'esfera(pose)/enquadramento(pose)'],
  fonte: config.fonte, licenca: config.licenca, credito: config.credito,
  conferencias: `externos/${ID}/secoes/`,
  importar: `node acervo/ferramentas/usar.mjs <deck> ${ID}`,
  addons: ['postprocessing/EffectComposer'],
};
writeFileSync(path.join(SAIDA, 'catalogo.entrada.json'), `${JSON.stringify(entrada, null, 1)}\n`);
log(`\nexternos/${ID}/: ${ID}.js, ${Object.values(malhasGeradas).map((r) => path.basename(r)).join(', ')}, LICENCA.md, catalogo.entrada.json, importacao.json, secoes/ — em ${((Date.now() - t0) / 1000).toFixed(1)} s`);
log('Falta: ficha.md (medidas do dado, o que conferir), prévias (previa.mjs objeto <id>) e o deck de teste.');
process.exit(0);
