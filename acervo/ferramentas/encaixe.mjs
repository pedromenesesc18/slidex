// Slidex · acervo 3D · ferramentas/encaixe.mjs — conferência de ENCAIXE comum (Node, ESM).
//
// Para qualquer objeto que ENTRA em outro (lima/cone/espaçador/agulha no canal, obturação
// preenchendo o canal, grampo no colo do dente): junta os pontos do objeto em coordenadas do
// HOSPEDEIRO, mede contra as CAMADAS do hospedeiro (funções de distância assinada, mm, < 0 =
// dentro), aplica REGRAS (dentro de X, fora de Y, ponta em Z, toca W, medida entre a e b), faz
// CORTES (PNG para olhar + contornos para `scripts/geometria.py checar`, o critério do snapshot)
// e escreve o relatório (`conferencia.md`), com código de saída ≠ 0 se reprovar.
// Usado por acervo/objetos/lima-niti/conferir.mjs (a lima nos canais do 36) e pelos esqueletos de
// ferramentas/novo-objeto.mjs.
//
// ------------------------------------------------------------------ API (tudo exportado)
//   carregarAcervo(lista)              → { THREE, A }  three r160 do engine + scripts do acervo
//       lista: caminhos (relativos a acervo/ ou absolutos) e/ou ids do catálogo ('dente-36': o
//       arquivo do objeto e o `depende` dele, em ordem; os materiais da família NÃO — liste-os).
//       O núcleo vai sempre primeiro. Scripts clássicos rodam no contexto global (como no deck).
//   relatorio(saida, { arquivo })      → { log, confere, ok, falhas, linhas, gravar(), fim() }
//       log(s) imprime e guarda; confere(c) conta a falha e devolve 'OK' / '**FALHA**';
//       gravar() escreve <saida>/conferencia.md; fim() grava e sai com 1 se houve falha.
//   coletarVertices(raiz, { em, filtro, partes }) → Pontos   vértices das malhas VISÍVEIS de raiz
//       em: Object3D do hospedeiro (coordenadas dele; sem `em`, as do mundo — atualize as
//       matrizes antes: raiz.updateMatrixWorld(true)); partes: nomes de malha aceitos;
//       filtro(q): q = { x, y, z, malha (nome), obj (Mesh), i, lx, ly, lz }. lx, ly, lz = posição na
//       PEÇA RETA: geometry.userData.reta se a malha se deforma (lima/cone seguindo um canal guardam
//       ali a forma reta — convenção do acervo), senão o atributo position. Instrumentos: ponta em
//       ly = 0, então "1 mm da ponta" = q.ly < 1.
//   pontos(lista)                      → Pontos   de [[x, y, z], …] ou [{ p: [x, y, z], …dados }]
//       (no filtro de uma regra, q.dados é o item original)
//   conferirEncaixe({ pontos, camadas, regras }) → { ok, regras: [resultado] }
//       camadas: { nome: (x, y, z) => distância assinada em mm (< 0 dentro; −Infinity = "livre,
//       longe de tudo"; +Infinity = "longe, fora") }.
//       regras (cada uma com `nome` opcional e `pontos: q => bool` opcional, o subconjunto):
//         { tipo: 'dentro', camada, folga = 0, folgaDe }   passa se f < −folga em todos
//             folgaMin = menor −f entre os que violam e os que `folgaDe(q)` aceita (padrão: todos)
//         { tipo: 'fora', camada, folga = 0 }               passa se f ≥ folga em todos
//             folgaMin = menor f (quanto falta para tocar; negativo = entrou)
//         { tipo: 'ponta', camada, pontos, folga = 0 }      'dentro' só nos pontos da ponta;
//             subconjunto vazio = não se aplica (ok, n = 0)
//         { tipo: 'toca', camada, entre: [min, max], pontos }  menor f do subconjunto entre min e max
//         { tipo: 'medida', valor: número | (pontos) => número, entre: [min, max], unidade }
//       resultado: { nome, tipo, camada, ok, n, violacoes, folgaMin, onde: [x, y, z] | null,
//         valor (toca/medida), aplica (false = subconjunto vazio) }
//   tabelaRegras(res)                  → linhas markdown (| Regra | Pontos | Violações | Folga | |)
//   corte({ o, U, V, meia | ret, px, amostrar, arquivo, borda }) → { w, h, externo, interno, … }
//       plano o + u·U + v·V; ret = [u0, u1, v0, v1] (mm) ou meia (quadrado ±meia); px por mm.
//       amostrar(x, y, z, s) preenche s.externo e s.interno (distâncias assinadas: o hospedeiro e o
//       objeto) e s.cor ([r, g, b] do pixel). Borda da imagem = fora (os contornos fecham).
//       Devolve os anéis (N.contornos) e os caminhos SVG (px) — guarde-os num JSON para checar().
//   caminhoSVG(aneis)                  → "M… Z" (px)
//   geometriaChecar(json, externo, interno, { parede = 0, cwd, extra }) → { texto, dentro, nada, paredeMinPx }
//       roda `python3 scripts/geometria.py checar <json>::<externo> <json>::<interno> --parede …`;
//       dentro = "fora do externo: 0.00% da área"; nada = critério do snapshot sem achados.
//   envelopeAoLongo(eixoEm, raio, { ate, passo = 0.02, salto = 5 }) → (x, y, z) => distância
//       envelope de revolução de uma peça de eixo curvo: eixoEm(y) → [x, y, z] (y = altura na peça,
//       0 = ponta), raio(y) → mm. Distância ao eixo − raio na altura mais perto.
//   planoLongitudinal(em, sA, sB, { passo = 0.2, margem = 0.6, minimo = 1 }) → { o, U, V, meia, comprimento }
//       plano que contém o eixo entre sA e sB (em(s) → { p }): U de em(sA) para em(sB), V = a
//       curvatura principal (soma das projeções); para o corte longitudinal de um canal.
//   ladoDoDente(D)                     → { distal: ±1, xDistal }  sinal de x da DISTAL tirado da anatomia
//       do próprio dente (ápice D − ápice M e cúspide DV − MV, que têm de concordar) e o x da face
//       distal no colo. Para conferir objetos que encostam num dente espelhado (grampo no 46).
//   png(arquivo, w, h, rgb)            PNG RGB mínimo (sem dependências)
//   ACERVO, RAIZ                       caminhos
//
// ------------------------------------------------------------------ receitas
// Camadas do dente-36 (D = SlidexAcervo.objetos['dente-36'], o = new Float64Array(D.NCAMPOS)):
//   D.campo(x, y, z, o): o[0] dente (esmalte ∪ dentina ∪ polpa), o[3] polpa (espaço do canal)
//   D.campoAcesso(...): o mesmo com a cavidade de acesso aberta (o[0] > 0 = cavidade/fora)
//   const livre = (x, y, z) => { D.campoAcesso(x, y, z, o); if (o[0] > 0) return -Infinity; D.campo(x, y, z, o); return o[3]; };
//
// 1) CONE DE GUTA-PERCHA NO CANAL (até o CT, encostando na parede apical):
//   const info = cone.seguir(dente.canais.MV, { profundidade: 1 });   // seguir pelo trilho do núcleo
//   const tr = cone.seguindo.trilho;                                   // (ou A.nucleo.trilho(dente.canais.MV))
//   const hosp = new THREE.Group(); hosp.add(cone.grupo);              // = dente.modelo (coordenadas dos canais)
//   const P = coletarVertices(cone.grupo, { em: hosp });
//   const ponta = cone.ancoras.ponta.getWorldPosition(new THREE.Vector3()).toArray();
//   conferirEncaixe({ pontos: P, camadas: { livre, polpa: (x, y, z) => (D.campo(x, y, z, o), o[3]) }, regras: [
//     { nome: 'nada em esmalte/dentina', tipo: 'dentro', camada: 'livre' },
//     { nome: 'ponta (1 mm) na polpa', tipo: 'ponta', camada: 'polpa', pontos: (q) => q.ly >= 0 && q.ly < 1 },
//     { nome: 'ponta no CT', tipo: 'medida', valor: () => tr.maisProximo(ponta).s - info.ct, entre: [-0.05, 0.05], unidade: 'mm' }] });
//   (cone "travado" no terço apical: `folgaDe: (q) => q.ly < 3` e confira que a folgaMin é pequena)
//
// 2) AGULHA DE IRRIGAÇÃO ATÉ X mm DO CT (sem prender: folga em volta da agulha):
//   agulha.seguir(canal, { ct: info.ct - X, … }) e as regras
//   { nome: 'não prende', tipo: 'dentro', camada: 'livre', folga: 0.05 }          // ≥ 0,05 mm da parede
//   { nome: 'ponta → CT', tipo: 'medida', valor: () => ct - tr.maisProximo(pontaDaAgulha).s, entre: [X - 0.1, X + 0.1], unidade: 'mm' }
//
// 3) GRAMPO NO DENTE (garras tocando o colo, sem penetrar) — testado com o grampo do acervo:
//   g.pose('assentado', { instantaneo: true }); const hosp = new THREE.Group(); hosp.add(g.grupo);
//   const P = coletarVertices(g.grupo, { em: hosp });
//   const perto = (nome, r = 1.2) => { const a = g.ancoras[nome].getWorldPosition(new THREE.Vector3());
//     return (q) => (q.x - a.x) ** 2 + (q.y - a.y) ** 2 + (q.z - a.z) ** 2 < r * r; };
//   conferirEncaixe({ pontos: P, camadas: { dente: (x, y, z) => (D.campo(x, y, z, o, 0), o[0]) }, regras: [
//     { nome: 'nada entra no dente', tipo: 'fora', camada: 'dente', folga: -0.01 },
//     ...['MV', 'DV', 'ML', 'DL'].map((k) => ({ nome: `ponta ${k} toca o colo`, tipo: 'toca', camada: 'dente', entre: [-0.01, 0.05], pontos: perto(`ponta${k}`) }))] });
//   (dá 0,020 mm sem penetrar e 0,020–0,037 mm por ponta, como objetos/grampo/conferir.mjs)
//
// 4) OBTURAÇÃO PREENCHENDO O CANAL: o objeto é a obturação; 'dentro' da polpa com folga 0 e, ao
//   contrário, amostre a polpa (pontos de uma grade no canal) com 'dentro' da obturação para medir
//   vazios (folgaMin = maior vazio em mm, com o sinal trocado).
//
// Cortes: perpendicular em s → corte({ o: R.p, U: R.n1, V: R.n2, meia: 1, … }) com R = trilho.em(s);
// longitudinal → planoLongitudinal(...); grave { id: { canal: caminhoSVG(externo), lima: caminhoSVG(interno) } }
// num JSON na pasta de saída e chame geometriaChecar('x.json', 'id.canal', 'id.lima', { cwd: saida }).
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RAIZ = path.resolve(ACERVO, '..');

// ------------------------------------------------------------------ carregar
let THREE_CACHE = null;
const carregados = new Set();
export async function carregarAcervo(lista = []) {
  if (!THREE_CACHE) {
    // three r160 do engine (guardado como texto para abrir por file://) → módulo temporário
    const ctx = { window: {} };
    vm.runInNewContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'), ctx);
    const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
    writeFileSync(tmp, ctx.window.SLIDEX_THREE_SRC);
    THREE_CACHE = await import(pathToFileURL(tmp).href);
    process.on('exit', () => { try { unlinkSync(tmp); } catch (e) { /* já foi */ } });
    globalThis.performance = globalThis.performance || { now: () => Date.now() };
  }
  let catalogo = null;
  const item = (id) => {
    catalogo = catalogo || JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
    const o = catalogo.objetos.find((x) => x.id === id);
    if (!o) throw new Error(`[encaixe] "${id}" não está no catálogo (nem é um caminho .js)`);
    return o;
  };
  const arquivos = [];
  const visitar = (x, pilha = []) => {
    if (/\.m?js$/.test(x)) { arquivos.push(x); return; }
    if (pilha.includes(x)) throw new Error(`[encaixe] dependência circular: ${[...pilha, x].join(' → ')}`);
    const o = item(x);
    (o.depende || []).forEach((d) => visitar(d, [...pilha, x]));
    arquivos.push(o.arquivo);
  };
  ['nucleo/nucleo.js', ...lista].forEach((x) => visitar(x));
  for (const f of arquivos) {
    const abs = path.isAbsolute(f) ? f : path.join(ACERVO, f);
    if (carregados.has(abs)) continue;
    if (!existsSync(abs)) throw new Error(`[encaixe] não achei ${abs}`);
    vm.runInThisContext(readFileSync(abs, 'utf8'), { filename: abs });
    carregados.add(abs);
  }
  return { THREE: THREE_CACHE, A: globalThis.SlidexAcervo };
}

// ------------------------------------------------------------------ lado do dente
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

// ------------------------------------------------------------------ relatório
export function relatorio(saida, { arquivo = 'conferencia.md' } = {}) {
  mkdirSync(saida, { recursive: true });
  const linhas = [];
  let falhas = 0;
  const R = {
    linhas,
    get falhas() { return falhas; },
    log(s = '') { console.log(s); linhas.push(s); },
    ok: (c) => (c ? 'OK' : '**FALHA**'),
    confere(c) { if (!c) falhas++; return c ? 'OK' : '**FALHA**'; },
    falhou(n = 1) { falhas += n; },
    gravar() { const f = path.join(saida, arquivo); writeFileSync(f, `${linhas.join('\n')}\n`); return f; },
    fim() { R.gravar(); process.exit(falhas ? 1 : 0); },
  };
  return R;
}

// ------------------------------------------------------------------ PNG mínimo (RGB)
export function png(arquivo, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => { const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([len, t, dados, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arquivo, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

// ------------------------------------------------------------------ pontos
// Pontos = { n, xyz: Float64Array(3n), local: Float64Array(3n) | null, malha: Int32Array | null,
//            nomes: [nome da malha], malhas: [Mesh], dados: [item] | null }
export function coletarVertices(raiz, { em = null, filtro = null, partes = null } = {}) {
  const lista = Array.isArray(raiz) ? raiz : [raiz];
  const xyz = []; const local = []; const malha = []; const nomes = []; const malhas = [];
  const q = { x: 0, y: 0, z: 0, malha: '', obj: null, i: 0, lx: 0, ly: 0, lz: 0 };
  let inv = null;
  if (em) { em.updateMatrixWorld(true); inv = em.matrixWorld.clone().invert(); }
  const visivel = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  for (const r of lista) {
    r.traverse((o) => {
      if (!o.isMesh || !visivel(o)) return;
      if (partes && !partes.includes(o.name)) return;
      const M = inv ? inv.clone().multiply(o.matrixWorld) : o.matrixWorld;
      const e = M.elements;
      const P = o.geometry.attributes.position;
      // malha que se deforma (curvar, seguir um canal): a forma reta fica em geometry.userData.reta
      // (convenção do acervo) e é ela que vai em lx, ly, lz — "a ponta" = ly perto de 0 na peça reta
      const reta = o.geometry.userData && o.geometry.userData.reta && o.geometry.userData.reta.length === P.count * 3 ? o.geometry.userData.reta : null;
      const k = malhas.length; malhas.push(o); nomes.push(o.name);
      q.malha = o.name; q.obj = o;
      for (let i = 0; i < P.count; i++) {
        const vx = P.getX(i); const vy = P.getY(i); const vz = P.getZ(i);
        // o mesmo que Vector3.applyMatrix4 (com a divisão por w)
        const w = 1 / (e[3] * vx + e[7] * vy + e[11] * vz + e[15]);
        const x = (e[0] * vx + e[4] * vy + e[8] * vz + e[12]) * w;
        const y = (e[1] * vx + e[5] * vy + e[9] * vz + e[13]) * w;
        const z = (e[2] * vx + e[6] * vy + e[10] * vz + e[14]) * w;
        const lx = reta ? reta[3 * i] : vx; const ly = reta ? reta[3 * i + 1] : vy; const lz = reta ? reta[3 * i + 2] : vz;
        if (filtro) { q.x = x; q.y = y; q.z = z; q.i = i; q.lx = lx; q.ly = ly; q.lz = lz; if (!filtro(q)) continue; }
        xyz.push(x, y, z); local.push(lx, ly, lz); malha.push(k);
      }
    });
  }
  return { n: malha.length, xyz: Float64Array.from(xyz), local: Float64Array.from(local), malha: Int32Array.from(malha), nomes, malhas, dados: null };
}
export function pontos(lista) {
  const xyz = new Float64Array(3 * lista.length); const dados = [];
  lista.forEach((it, i) => { const p = Array.isArray(it) ? it : it.p; xyz[3 * i] = p[0]; xyz[3 * i + 1] = p[1]; xyz[3 * i + 2] = p[2]; dados.push(it); });
  return { n: lista.length, xyz, local: null, malha: null, nomes: [], malhas: [], dados };
}

// ------------------------------------------------------------------ regras
export function conferirEncaixe({ pontos: P, camadas = {}, regras = [] }) {
  const q = { x: 0, y: 0, z: 0, malha: '', obj: null, i: 0, lx: 0, ly: 0, lz: 0, dados: null };
  const carregar = (k) => {
    q.x = P.xyz[3 * k]; q.y = P.xyz[3 * k + 1]; q.z = P.xyz[3 * k + 2]; q.i = k;
    if (P.local) { q.lx = P.local[3 * k]; q.ly = P.local[3 * k + 1]; q.lz = P.local[3 * k + 2]; }
    if (P.malha) { q.malha = P.nomes[P.malha[k]]; q.obj = P.malhas[P.malha[k]]; }
    q.dados = P.dados ? P.dados[k] : null;
    return q;
  };
  const res = regras.map((rg) => {
    const tipo = rg.tipo;
    const nome = rg.nome || `${tipo}${rg.camada ? ` ${rg.camada}` : ''}`;
    const base = { nome, tipo, camada: rg.camada || null, ok: true, n: 0, violacoes: 0, folgaMin: Infinity, onde: null, aplica: true };
    if (tipo === 'medida') {
      const v = typeof rg.valor === 'function' ? rg.valor(P) : rg.valor;
      const [a, b] = rg.entre || [-Infinity, Infinity];
      return { ...base, valor: v, unidade: rg.unidade || '', entre: rg.entre || null, ok: Number.isFinite(v) && v >= a && v <= b };
    }
    const f = camadas[rg.camada];
    if (typeof f !== 'function') throw new Error(`[encaixe] regra "${nome}": camada "${rg.camada}" não existe (${Object.keys(camadas).join(', ')})`);
    const folga = rg.folga ?? 0;
    let n = 0; let viol = 0; let fm = Infinity; let onde = null; let minF = Infinity;
    for (let k = 0; k < P.n; k++) {
      if (rg.pontos && !rg.pontos(carregar(k))) continue;
      const x = P.xyz[3 * k]; const y = P.xyz[3 * k + 1]; const z = P.xyz[3 * k + 2];
      const d = f(x, y, z);
      n++;
      if (tipo === 'dentro' || tipo === 'ponta') {
        const viola = !(d < -folga);
        if (viola) viol++;
        if (viola || !rg.folgaDe || rg.folgaDe(carregar(k))) { if (-d < fm) { fm = -d; onde = [x, y, z]; } }
      } else if (tipo === 'fora') {
        if (!(d >= folga)) viol++;
        if (d < fm) { fm = d; onde = [x, y, z]; }
      } else if (tipo === 'toca') {
        if (d < minF) { minF = d; onde = [x, y, z]; }
      } else throw new Error(`[encaixe] regra "${nome}": tipo "${tipo}" desconhecido (dentro, fora, ponta, toca, medida)`);
    }
    if (tipo === 'toca') {
      const [a, b] = rg.entre || [-0.01, 0.05];
      return { ...base, n, valor: minF, folgaMin: minF, onde, entre: [a, b], unidade: 'mm', aplica: n > 0, ok: n > 0 && minF >= a && minF <= b };
    }
    if (tipo === 'ponta' && n === 0) return { ...base, aplica: false };
    return { ...base, n, violacoes: viol, folgaMin: fm, onde, ok: viol === 0 };
  });
  return { ok: res.every((r) => r.ok), regras: res };
}

const mm = (v) => (Number.isFinite(v) ? `${v.toFixed(3)} mm` : '—');
export function tabelaRegras(resultado, { ok = (c) => (c ? 'OK' : '**FALHA**') } = {}) {
  const L = ['| Regra | Pontos | Violações | Folga mínima / valor | |', '|---|---|---|---|---|'];
  resultado.regras.forEach((r) => {
    if (r.tipo === 'medida') L.push(`| ${r.nome} | — | — | ${Number.isFinite(r.valor) ? r.valor.toFixed(3) : r.valor}${r.unidade ? ` ${r.unidade}` : ''}${r.entre ? ` (entre ${r.entre[0]} e ${r.entre[1]})` : ''} | ${ok(r.ok)} |`);
    else if (!r.aplica) L.push(`| ${r.nome} | 0 | — | — (não se aplica) | ${ok(true)} |`);
    else if (r.tipo === 'toca') L.push(`| ${r.nome} | ${r.n} | — | ${mm(r.valor)} (entre ${r.entre[0]} e ${r.entre[1]})${r.onde ? ` em (${r.onde.map((v) => v.toFixed(2)).join(', ')})` : ''} | ${ok(r.ok)} |`);
    else L.push(`| ${r.nome} | ${r.n} | ${r.violacoes} | ${mm(r.folgaMin)}${r.onde && Number.isFinite(r.folgaMin) ? ` em (${r.onde.map((v) => v.toFixed(2)).join(', ')})` : ''} | ${ok(r.ok)} |`);
  });
  return L;
}

// ------------------------------------------------------------------ cortes
export const caminhoSVG = (aneis) => aneis.map((r) => `M${r.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L')} Z`).join(' ');
export function corte({ o, U, V, meia = 1, ret = null, px = 200, amostrar, arquivo = null, borda = true }) {
  const N = globalThis.SlidexAcervo && globalThis.SlidexAcervo.nucleo;
  if (!N) throw new Error('[encaixe] corte(): carregue o núcleo (carregarAcervo)');
  const [u0, u1, v0, v1] = ret || [-meia, meia, -meia, meia];
  const W = Math.round((u1 - u0) * px) + 1; const H = Math.round((v1 - v0) * px) + 1;
  const gE = new Float32Array(W * H); const gI = new Float32Array(W * H); const rgb = Buffer.alloc(W * H * 3);
  const s = { externo: 1, interno: 1, cor: [0, 0, 0] };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = u0 + i / px; const v = v1 - j / px;
    const x = o[0] + U[0] * u + V[0] * v; const y = o[1] + U[1] * u + V[1] * v; const z = o[2] + U[2] * u + V[2] * v;
    amostrar(x, y, z, s);
    // borda da imagem = fora (os contornos fecham; o canal continua além do corte)
    const b = borda && (i === 0 || j === 0 || i === W - 1 || j === H - 1);
    gE[j * W + i] = b ? 1 : s.externo; gI[j * W + i] = b ? 1 : s.interno;
    rgb.set(s.cor, (j * W + i) * 3);
  }
  const externo = N.contornos(gE, W, H); const interno = N.contornos(gI, W, H);
  if (arquivo) png(arquivo, W, H, rgb);
  return { w: W, h: H, px, externo, interno, svgExterno: caminhoSVG(externo), svgInterno: caminhoSVG(interno), rgb };
}
export function geometriaChecar(json, externo, interno, { parede = 0, cwd = process.cwd(), extra = [] } = {}) {
  let texto;
  try { texto = execFileSync('python3', [path.join(RAIZ, 'scripts/geometria.py'), 'checar', `${json}::${externo}`, `${json}::${interno}`, '--parede', String(parede), ...extra], { cwd, encoding: 'utf8' }); } catch (e) { texto = `${e.stdout || ''}${e.stderr || ''}`; }
  const pm = (texto.match(/parede mínima: ([\d.]+) px/) || [])[1];
  return { texto, dentro: /fora do externo: 0\.00% da área/.test(texto), nada: /critério do snapshot: nada a apontar/.test(texto), paredeMinPx: pm === undefined ? null : Number(pm) };
}

// ------------------------------------------------------------------ envelope e planos de um eixo curvo
export function envelopeAoLongo(eixoEm, raio, { de = 0, ate, passo = 0.02, salto = 5 } = {}) {
  const eixo = []; for (let y = de; y <= ate; y += passo) eixo.push({ y, p: eixoEm(y) });
  return (x, y, z) => {
    let best = Infinity; let by = 0;
    for (let k = 0; k < eixo.length; k += salto) { const e = eixo[k].p; const d = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2; if (d < best) { best = d; by = k; } }
    for (let k = Math.max(0, by - salto); k < Math.min(eixo.length, by + salto + 1); k++) { const e = eixo[k].p; const d = (x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2; if (d < best) { best = d; by = k; } }
    return Math.sqrt(best) - raio(Math.max(0.001, eixo[by].y));
  };
}
export function planoLongitudinal(em, sA, sB, { passo = 0.2, margem = 0.6, minimo = 1 } = {}) {
  const a = em(sA).p.slice(); const c = em(sB).p.slice();
  const e1 = [0, 1, 2].map((k) => c[k] - a[k]); const l1 = Math.hypot(...e1); const U = e1.map((v) => v / l1);
  let V = [0, 0, 0];
  const [s0, s1] = sB < sA ? [sB, sA] : [sA, sB];
  for (let sx = s0; sx < s1; sx += passo) { const q = em(sx).p; const w = [0, 1, 2].map((k) => q[k] - a[k]); const d = w[0] * U[0] + w[1] * U[1] + w[2] * U[2]; const pr = w.map((v, k) => v - d * U[k]); const sg = pr[0] * V[0] + pr[1] * V[1] + pr[2] * V[2] < 0 ? -1 : 1; V = V.map((v, k) => v + sg * pr[k]); }
  const lv = Math.hypot(...V); V = lv > 1e-6 ? V.map((v) => v / lv) : [0, 0, 1];
  return { o: [0, 1, 2].map((k) => (a[k] + c[k]) / 2), U, V, meia: Math.max(l1 / 2 + margem, minimo), comprimento: l1 };
}
