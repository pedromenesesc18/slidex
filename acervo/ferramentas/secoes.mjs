#!/usr/bin/env node
// Cortes 2D de um objeto do acervo feito de campo (dente-36…): imagem colorida de cada corte (para
// OLHAR) e os contornos em JSON (caminhos SVG em px) para conferir com scripts/geometria.py.
//
//   node acervo/ferramentas/secoes.mjs dente-36 [--saida acervo/objetos/dente-36/secoes] [--px 40]
//   node acervo/ferramentas/secoes.mjs dente-36 --variante acesso [--saida acervo/objetos/dente-36/secoes/acesso]
//     (o campo do dente COM a cavidade de acesso: os mesmos cortes + VL pelas entradas e
//      transversais na altura da cavidade)
//   node acervo/ferramentas/secoes.mjs dente-36 --variante preparo   (o espaço do canal PREPARADO — natural ∪
//     volume da lima 25/.08 no CT, campoCanalPreparado do gerador — como "polpa"; os cortes do acesso)
//   node acervo/ferramentas/secoes.mjs dente-46 …   (qualquer dente do gerador de dente: dente-36, dente-46…)
//
// Cortes de um dente (dente-36, dente-46…): o longitudinal do objeto (MD, pelos canais do plano
// longitudinal da espécie: MV e D no 36/46), MD central, um vestibulolingual por raiz (MV e ML na
// mesial, D na distal) e transversais em várias alturas. O objeto é carregado com as dependências do
// catálogo (o gerador de dente e, no 46, a espécie 36).
// --px = pixels por mm no SVG/PNG (40: parede de 1 mm = 40 px no geometria.py).
// Saída: <saida>/<corte>.png, <saida>/contornos.json ({ corte: { dente, polpa, raizM, …: "M…Z" } })
// e <saida>/cortes.json (planos e escala), além do relatório no terminal.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const nome = args[0] || 'dente-36';
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const variante = opt('variante', '');
const saida = path.resolve(opt('saida', path.join(ACERVO, 'objetos', nome, 'secoes', variante)));
const PX = Number(opt('px', 40));
mkdirSync(saida, { recursive: true });

globalThis.performance = globalThis.performance || { now: () => Date.now() };
vm.runInThisContext(readFileSync(path.join(ACERVO, 'nucleo/nucleo.js'), 'utf8'));
{
  // o objeto e as dependências dele (catálogo: ids ou arquivos .js), na ordem
  const cat = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
  const item = (x) => cat.objetos.find((o) => o.id === x) || { id: x, arquivo: `objetos/${x}/${x}.js` };
  const arqs = []; const visto = new Set();
  const visitar = (x) => { if (visto.has(x)) return; visto.add(x); if (/\.m?js$/.test(x)) { arqs.push(x); return; } (item(x).depende || []).forEach(visitar); arqs.push(item(x).arquivo); };
  visitar(nome);
  arqs.forEach((f) => vm.runInThisContext(readFileSync(path.join(ACERVO, f), 'utf8'), { filename: f }));
}
const N = globalThis.SlidexAcervo.nucleo;
const O = globalThis.SlidexAcervo.objetos[nome];
if (!O || !O.campo) { console.error(`${nome}: objeto sem campo()`); process.exit(1); }
O.definirLado && O.definirLado(O.lado || '36');
// preparo: o ESPAÇO DO CANAL preparado (canal natural ∪ volume da lima 25/.08 no CT, gerador de dente) como "polpa"
const CAMPO = variante === 'acesso' ? O.campoAcesso : variante === 'preparo' ? O.campoCanalPreparado : O.campo;
if (!CAMPO) { console.error(`${nome}: sem a variante "${variante}"`); process.exit(1); }

// ------------------------------------------------------------ PNG mínimo (RGB)
function png(arquivo, w, h, rgb) {
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (tipo, dados) => {
    const t = Buffer.from(tipo); const len = Buffer.alloc(4); len.writeUInt32BE(dados.length);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([t, dados])));
    return Buffer.concat([len, t, dados, c]);
  };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(arquivo, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

// ------------------------------------------------------------ cortes
const out = new Float64Array(O.NCAMPOS || 6);
const cortes = [];
if (O.dente) {
  const plL = O.planoLongitudinal();
  const I = O.internos;
  const L = I.LADO;   // x = L·m (36: −1, mesial em −x; 46: +1)
  const yMid = -8;
  cortes.push({ id: 'longitudinal', titulo: 'Longitudinal MD pelos canais MV e D (o corte do objeto)', pl: plL, ret: [-7.5, 7.5, -12.5, 12.5] });
  cortes.push({ id: 'md-central', titulo: 'MD central (z = 0): passa ENTRE MV e ML', pl: N.plano([0, -3, 0], [0, 0, 1], [0, 1, 0]), ret: [-7.5, 7.5, -12.5, 12.5] });
  // vestibulolingual pela raiz mesial (plano x = centro da raiz no terço médio) e pela distal
  // o plano acompanha a INCLINAÇÃO da raiz no sentido MD (o eixo do desenho, da furca ao ápice): numa
  // raiz inclinada para distal (o 36 desde 28/11/2026), um plano vertical cortaria o canal na diagonal
  const planoVL = (R) => {
    const yF = Math.max(R.apice + 2, yMid + 4.6); const t = [L * (R.cm(R.apice) - R.cm(yF)), R.apice - yF, 0]; const l = Math.hypot(t[0], t[1]);
    const n = [-t[1] / l, t[0] / l, 0]; const x0 = L * R.cm(yMid) + (-3 - yMid) * (t[0] / t[1]);
    return N.plano([x0, -3, 0], n, [0, 1, 0]);
  };
  cortes.push({ id: 'vl-mesial', titulo: 'VL pela raiz mesial (canais MV e ML), no eixo MD da raiz', pl: planoVL(I.RAIZ.M), ret: [-7.5, 7.5, -12.5, 12.5] });
  cortes.push({ id: 'vl-distal', titulo: 'VL pela raiz distal (canal D), no eixo MD da raiz', pl: planoVL(I.RAIZ.D), ret: [-7.5, 7.5, -12.5, 12.5] });
  if (variante === 'acesso' || variante === 'preparo') {
    // pelas entradas dos canais (elipses das entradas, tiradas da polpa)
    const orif = O.orificios();
    const mM = (orif.find((o) => o.id === 'MV').m + orif.find((o) => o.id === 'ML').m) / 2; const mD = orif.find((o) => o.id === 'D').m;
    cortes.push({ id: 'vl-entradas-mesiais', titulo: 'VL pelas entradas MV e ML', pl: N.plano([L * mM, -3, 0], [1, 0, 0], [0, 1, 0]), ret: [-7.5, 7.5, -12.5, 12.5] });
    cortes.push({ id: 'vl-entrada-distal', titulo: 'VL pela entrada D', pl: N.plano([L * mD, -3, 0], [1, 0, 0], [0, 1, 0]), ret: [-7.5, 7.5, -12.5, 12.5] });
  }
  [...(variante === 'acesso' || variante === 'preparo' ? [7.0, 6.0, 4.0, 1.0] : []), 5.5, 2.0, 0.0, -2.0, O.PLANO_TRANSVERSAL_Y, -8, -10.5, -12.5].forEach((y) => {
    cortes.push({ id: `trans${String(y).replace('.', ',')}`, titulo: `Transversal y = ${y} mm`, pl: N.plano([0, y, 0], [0, 1, 0], [0, 0, -1]), ret: [-7, 7, -7, 7] });
  });
}

const COR = { fora: [12, 13, 16], esmalte: [226, 232, 238], dentina: [232, 211, 164], polpa: [184, 52, 64], cemento: [196, 168, 110], borda: [255, 255, 255] };
const contornosJSON = {};
const relatorio = [];
for (const c of cortes) {
  const amostra = N.campoDoCorte(CAMPO, O.NCAMPOS, c.pl, c.ret, 1 / PX, [0, 2, 3, 4]);
  const { largura: w, altura: h, dados } = amostra;
  const rgb = Buffer.alloc(w * h * 3);
  const gDente = new Float32Array(w * h); const gPolpa = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    // imagem com +v para cima: linha 0 = v máximo
    const src = ((h - 1 - j) * w + i) * 4;
    const [dt, dd, dp, e] = [dados[src], dados[src + 1], dados[src + 2], dados[src + 3]];
    gDente[j * w + i] = dt; gPolpa[j * w + i] = dp;
    let cor = COR.fora;
    if (dt < 0) cor = dp < 0 ? COR.polpa : dd < 0 ? COR.dentina : e > 0 ? COR.esmalte : COR.cemento;
    rgb.set(cor, (j * w + i) * 3);
  }
  // régua: 1 mm a cada 40 px na borda
  for (let i = 0; i < w; i += PX) for (let j = 0; j < 8; j++) rgb.set([120, 120, 120], (j * w + i) * 3);
  png(path.join(saida, `${c.id}.png`), w, h, rgb);
  const caminho = (aneis) => aneis.map((r) => `M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} Z`).join(' ');
  const aneisDente = N.contornos(gDente, w, h);
  const aneisPolpa = N.contornos(gPolpa, w, h);
  contornosJSON[c.id] = { dente: caminho(aneisDente), polpa: caminho(aneisPolpa) };
  // cada componente da polpa separado (canais num transversal)
  aneisPolpa.forEach((r, k) => { contornosJSON[c.id][`polpa${k + 1}`] = caminho([r]); });
  aneisDente.forEach((r, k) => { contornosJSON[c.id][`dente${k + 1}`] = caminho([r]); });
  relatorio.push({ id: c.id, titulo: c.titulo, px: [w, h], componentesDente: aneisDente.length, componentesPolpa: aneisPolpa.length });
}
writeFileSync(path.join(saida, 'contornos.json'), JSON.stringify(contornosJSON, null, 1));
writeFileSync(path.join(saida, 'cortes.json'), JSON.stringify({ pxPorMm: PX, cortes: cortes.map((c) => ({ id: c.id, titulo: c.titulo, origem: c.pl.o, normal: c.pl.n, u: c.pl.u, v: c.pl.v, retangulo: c.ret })) }, null, 1));
relatorio.forEach((r) => console.log(`${r.id.padEnd(14)} ${String(r.componentesDente).padStart(2)} contorno(s) do dente · ${String(r.componentesPolpa).padStart(2)} da polpa · ${r.titulo}`));
console.log(`\n${cortes.length} cortes em ${path.relative(process.cwd(), saida) || saida} (PNG para olhar + contornos.json para scripts/geometria.py, ${PX} px/mm)`);
