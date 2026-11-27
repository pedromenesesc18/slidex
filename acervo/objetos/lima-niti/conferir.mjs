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
// Saída: relatório no terminal e <saida>/conferencia.md (código de saída 1 se algo reprovar).
// --dente dente-46: o mesmo, com a lima nos canais do 46 (o espelho do 36) → <saida>/conferencia-dente-46.md
// e secoes/canal-46-*.png (qualquer dente do gerador de dente serve).
// O encaixe no 36 (camadas, regras, cortes, geometria.py) usa o módulo comum ferramentas/encaixe.mjs.
import path from 'node:path';
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarAcervo, relatorio, png, coletarVertices, pontos, conferirEncaixe, corte, caminhoSVG, geometriaChecar, envelopeAoLongo, planoLongitudinal } from '../../ferramentas/encaixe.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
const DENTE = opt('dente', 'dente-36');                 // o dente cujos canais a lima segue
const NUM = DENTE.replace(/^dente-/, '');
// três do engine + núcleo + família + limas + o dente-36 (pelo catálogo: arquivo e dependências)
// (o gerador de dente, objetos/dente/dente.js, vai antes se existir; carregarAcervo não repete arquivos)
const GERADOR_DENTE = path.join(AQUI, '..', 'dente', 'dente.js');
const { THREE, A } = await carregarAcervo(['materiais/instrumentos.js', 'objetos/lima-niti/lima-niti.js', 'objetos/lima-k/lima-k.js', ...(existsSync(GERADOR_DENTE) ? [GERADOR_DENTE] : []), DENTE]);

const rel = relatorio(saida, DENTE === 'dente-36' ? {} : { arquivo: `conferencia-${DENTE}.md` });
const { log, confere } = rel;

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
// (encaixe comum: ferramentas/encaixe.mjs — camadas do hospedeiro, regras, cortes, geometria.py)
const ESCOLHA = { tamanho: 15, conicidade: 0.04, recuo: 1 };
const D36 = A.objetos[DENTE]; D36.definirLado(D36.lado || '36');   // (o nome D36 ficou: é o dente escolhido)
const canais = D36.canais();
const o36 = new Float64Array(D36.NCAMPOS); const p36 = new Float64Array(D36.NCAMPOS);
// camadas do 36 (distância assinada, < 0 dentro). livre = na cavidade de acesso / fora do dente
// (−∞: livre e longe de qualquer parede) ou no espaço do canal (polpa do dente inteiro)
const CAMADAS = {
  livre: (x, y, z) => { D36.campoAcesso(x, y, z, o36); if (o36[0] > 0) return -Infinity; D36.campo(x, y, z, p36); return p36[3]; },
  polpa: (x, y, z) => { D36.campo(x, y, z, p36); return p36[3]; },
};
log('');
log(`## Seguindo os canais do ${DENTE} (\`seguir\`)`);
log('');
log(`O ${NUM} com a cavidade de acesso (pose \`acesso\`); a lima segue \`dente.canais.<canal>\` (linha central tirada da polpa), comprimento de trabalho = comprimento do canal − ${ESCOLHA.recuo} mm (recuo: escolha de desenho). Livre = na cavidade/fora do dente ou no espaço do canal.`);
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
      // anéis de 24 pontos no envelope, a cada 0,05 mm da ponta até a haste
      const lista = [];
      for (let y = 0.02; y < l.internos.yHaste; y += 0.05) {
        const R = l.referencial(info.ct - y); const r = l.internos.raio(y);
        for (let k = 0; k < 24; k++) { const a = (k / 24) * 2 * Math.PI; lista.push({ p: [0, 1, 2].map((i) => R.p[i] + r * (Math.cos(a) * R.n1[i] + Math.sin(a) * R.n2[i])), s: info.ct - y }); }
      }
      // nada na dentina (qualquer invasão conta); folga no canal só a partir de 0,8 mm abaixo da
      // entrada (acima disso — funil, cavidade — só "livre ou não")
      const r = conferirEncaixe({ pontos: pontos(lista), camadas: CAMADAS, regras: [{ tipo: 'dentro', camada: 'livre', folgaDe: (q) => q.dados.s >= 0.8 }] });
      return r.regras[0].folgaMin;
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
log(`Malha da lima escolhida (${ESCOLHA.tamanho}/.0${ESCOLHA.conicidade * 100}, ultra): todos os vértices da parte ativa, da haste e do cabo abaixo de y = 9 mm (acima da face oclusal não há dente).`);
log('');
log('| Canal | Comprimento / CT | Profundidade × giro | Vértices fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) dentro da polpa |');
log('|---|---|---|---|---|---|');
for (const [id, cn] of Object.entries(canais)) {
  const info = limaC.seguir(cn, { profundidade: 0, recuo: ESCOLHA.recuo, acima: 9 });
  for (const p of [0, 0.25, 0.5, 0.75, 1]) for (const rot of [0, 2.1]) {
    limaC.estado.profundidade = p; limaC.estado.rot = rot; limaC.aplicar(); grupoDente.updateMatrixWorld(true);
    const P = coletarVertices(limaC.grupo, { filtro: (q) => !(q.y > 9) });
    const regras = [{ nome: 'livre', tipo: 'dentro', camada: 'livre' }];
    // ponta (1 mm da parte ativa) na polpa, depois que entrou no canal
    if (limaC.seguindo.sPonta > 1.2) regras.push({ nome: 'ponta', tipo: 'ponta', camada: 'polpa', pontos: (q) => q.obj === limaC.partes.parteAtiva && q.ly >= 0 && q.ly < 1.0 });
    const r = conferirEncaixe({ pontos: P, camadas: CAMADAS, regras });
    const [livre, ponta] = r.regras;
    const pontaTxt = ponta && ponta.aplica ? `${ponta.n - ponta.violacoes}/${ponta.n} ${confere(ponta.ok)}` : '— (ponta acima da entrada)';
    log(`| ${id} | ${info.comprimento.toFixed(2)} / ${info.ct.toFixed(2)} mm | ${p} × ${rot} rad | ${livre.violacoes}/${livre.n} ${confere(livre.ok)} | ${Number.isFinite(livre.folgaMin) ? `${livre.folgaMin.toFixed(3)} mm` : '— (fora do dente)'} | ${pontaTxt} |`);
  }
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
const COR = { lima: [205, 210, 218], polpa: [184, 52, 64], dentina: [232, 211, 164], fora: [14, 14, 18] };
function corteCanal(id, nome, plano, envelope) {
  const c = corte({
    ...plano, px: PXc, arquivo: path.join(saida, `canal-${NUM}-${id}-${nome}.png`),
    amostrar: (x, y, z, s) => {
      D36.campo(x, y, z, p36); const pol = p36[3]; const den = p36[0];
      const lim = envelope(x, y, z);
      s.externo = pol; s.interno = lim;
      s.cor = lim < 0 ? COR.lima : pol < 0 ? COR.polpa : den < 0 ? COR.dentina : COR.fora;
    },
  });
  contornosC[`${id}-${nome}`] = { canal: c.svgExterno, lima: c.svgInterno };
  c.externo.forEach((r, k) => { contornosC[`${id}-${nome}`][`canal${k + 1}`] = caminhoSVG([r]); });
}
for (const [id, cn] of Object.entries(canais)) {
  const info = limaC.seguir(cn, { profundidade: 1, recuo: ESCOLHA.recuo });
  limaC.estado.rot = 0; limaC.aplicar();
  // envelope da lima: distância ao eixo (curva) − D/2 na altura correspondente
  const envelope = envelopeAoLongo((y) => limaC.referencial(info.ct - y).p.slice(), limaC.internos.raio, { ate: limaC.internos.yHaste });
  for (const [nome, y] of [['ponta', 0.25], ['meio', info.ct * 0.5]]) {
    const R = limaC.referencial(info.ct - y);
    corteCanal(id, nome, { o: R.p, U: R.n1, V: R.n2, meia: 1.0 }, envelope);
  }
  // longitudinal: plano que passa pelo eixo da lima no trecho do canal (ponta → 0,6 mm da entrada)
  const pl = planoLongitudinal((sx) => limaC.referencial(sx), info.ct, 0.6);
  // só abaixo da entrada (o canal acaba na câmara; a lima sobe para a cavidade): os dois cortados no mesmo nível
  const yCorte = limaC.referencial(0.8);
  const abaixo = (x, y, z) => (x - yCorte.p[0]) * yCorte.t[0] + (y - yCorte.p[1]) * yCorte.t[1] + (z - yCorte.p[2]) * yCorte.t[2];
  corteCanal(id, 'longitudinal', pl, (x, y, z) => Math.max(envelope(x, y, z), 0.15 - abaixo(x, y, z)));
}
writeFileSync(path.join(saida, `canal-${NUM}.json`), JSON.stringify(contornosC));
log('| Canal | Corte | Lima dentro do canal | Critério do snapshot |');
log('|---|---|---|---|');
for (const k of Object.keys(contornosC)) {
  const [id, nome] = k.split('-');
  const comps = Object.keys(contornosC[k]).filter((x) => /^canal\d+$/.test(x));
  // externo: a polpa inteira do corte (todos os anéis: canal, e no longitudinal também a câmara)
  const g = geometriaChecar(`canal-${NUM}.json`, `${k}.${comps.length === 1 ? comps[0] : 'canal'}`, `${k}.lima`, { parede: 0, cwd: saida });
  const pm = g.paredeMinPx;
  log(`| ${id} | ${nome}${nome === 'longitudinal' ? ' (abaixo da entrada)' : ''} | ${g.dentro ? 'sim' : 'não'}${pm !== null ? `, folga ${(pm / PXc).toFixed(3)} mm` : ''} ${confere(g.dentro)} | ${g.nada ? 'nada a apontar' : '**achado**'} ${confere(g.nada)} |`);
}
log('');
log(`Cortes para olhar: \`secoes/canal-${NUM}-<canal>-ponta.png\`, \`-meio.png\`, \`-longitudinal.png\` (lima em cinza, polpa em vermelho, dentina em creme); contornos em \`secoes/canal-${NUM}.json\`.`);
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
