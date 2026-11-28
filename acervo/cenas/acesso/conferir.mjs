#!/usr/bin/env node
// Conferência da cena pronta "acesso" — em CADA PASSO, no 36 e no 46 (ferramentas/encaixe.mjs).
//
//   node acervo/cenas/acesso/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46]
//
// Por passo (estado instantâneo):
//   fechado — sem cavidade nem corte; as âncoras das cúspides na superfície (|d| < 0,3 mm) e do LADO
//             certo: M… na mesial e D… na distal do próprio dente (encaixe.ladoDoDente), V em +z;
//   abrindo — cavidade aberta (estado.acesso = 1); as entradas MV, ML e D no espaço livre (cavidade
//             ou canal: o acesso chega a elas); a âncora "cavidade" dentro da cavidade;
//   corte   — o corte do acesso ativo; as âncoras no plano do corte (≤ 0,01 mm) e cada uma na camada
//             que nomeia: câmara e canais na polpa ou na cavidade, esmalte no esmalte, dentina na
//             dentina, cavidade na cavidade, assoalho a ≤ 0,3 mm da cavidade.
// Animado (fechado → abrindo → corte, quadros de 1/30 s): a abertura cresce sem voltar (monótona) e o
// fim é o MESMO estado do passo instantâneo (vértices até 0,01 mm).
// Saída: relatório e cenas/acesso/conferencia.md; código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { relatorio, pontos, conferirEncaixe, tabelaRegras, ladoDoDente } from '../../ferramentas/encaixe.mjs';
import { carregarCena, camadasDoDente, percorrer, posicoes, maiorDiferenca } from '../conferir-comum.mjs';
import { versoes } from '../conferir-comum.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const { THREE, A, cena } = await carregarCena('acesso');
const rel = relatorio(AQUI);
const { log, confere } = rel;
const f3 = (v) => (Number.isFinite(v) ? v.toFixed(3).replace('.', ',') : '—');

log('# Cena pronta · acesso · conferência');
log('');
log(`Gerado por \`node acervo/cenas/acesso/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}). Coordenadas do modelo de cada dente (mm).`);

for (const idDente of DENTES) {
  const D = A.objetos[idDente];
  const raiz = new THREE.Group();
  const c = cena.montar(THREE, { pai: raiz, dente: idDente, qualidade });
  D.definirLado(D.lado);
  const L = ladoDoDente(D);
  const cam = camadasDoDente(D);
  const o = new Float64Array(D.NCAMPOS);
  const campo = (k) => (x, y, z) => { D.campo(x, y, z, o); return o[k]; };   // sem `so` (com 0, só o[0])
  const cavidade = (x, y, z) => { D.campoAcesso(x, y, z, o); const fora = o[0]; D.campo(x, y, z, o); return Math.max(o[0], -fora); };   // < 0: era dente e o acesso tirou
  const noModelo = (obj) => obj.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(c.dente.modelo.matrixWorld).invert()).toArray();
  const de = (nomes) => pontos(nomes.map((k) => ({ p: noModelo(c.ancoras[k]), k })));
  log('');
  log(`## No ${idDente.replace('dente-', '')} (distal em ${L.distal > 0 ? '+x' : '−x'})`);
  const retratos = [];
  for (let i = 0; i < c.passos.length; i++) {
    c.passo(i, { instantaneo: true });
    raiz.updateMatrixWorld(true);
    const est = c.dente.estado;
    log('');
    log(`### Passo ${i} · ${c.passos[i]} (instantâneo: acesso ${est.acesso.toFixed(2)}, corte ${est.corte || '—'}, abertura ${est.abertura.toFixed(2)})`);
    log('');
    let regras = [];
    if (i === 0) {
      log(`- Sem cavidade e sem corte: ${confere(est.acesso === 0 && !est.corte)}`);
      const nomes = ['cuspideMV', 'cuspideDV', 'cuspideD', 'cuspideML', 'cuspideDL'];
      regras = conferirEncaixe({ pontos: de(nomes), camadas: { dente: cam.dente }, regras: [
        { nome: 'cúspides na superfície (|d| < 0,3 mm)', tipo: 'toca', camada: 'dente', entre: [-0.3, 0.3] },
        ...nomes.map((k) => ({ nome: `${k}: lado ${k.includes('M') ? 'mesial' : 'distal'}${k.endsWith('V') ? ', vestibular' : k.endsWith('L') ? ', lingual' : ''}`, tipo: 'medida', unidade: 'sinal',
          valor: (P) => { const q = P.dados.find((d) => d.k === k).p; const md = Math.sign(q[0]) * L.distal; const certo = (k.includes('M') ? md < 0 : md > 0) && (!k.endsWith('V') || q[2] > 0) && (!k.endsWith('L') || q[2] < 0); return certo ? 1 : 0; }, entre: [1, 1] })),
      ] }).regras;
      // 'toca' mede o menor |d|; confira também o maior
      const P = de(nomes); let maior = 0; for (let k = 0; k < P.n; k++) maior = Math.max(maior, Math.abs(cam.dente(P.xyz[3 * k], P.xyz[3 * k + 1], P.xyz[3 * k + 2])));
      regras.push({ nome: 'cúspides: maior |d| à superfície', tipo: 'medida', valor: maior, entre: [0, 0.3], unidade: 'mm', ok: maior < 0.3 });
    }
    if (i === 1) {
      log(`- Cavidade aberta (acesso = 1) e sem corte: ${confere(Math.abs(est.acesso - 1) < 1e-6 && !(est.abertura > 0.001))}`);
      regras = conferirEncaixe({ pontos: de(['entradaMV', 'entradaML', 'entradaD', 'cavidade']), camadas: { livre: cam.livre, cavidade }, regras: [
        { nome: 'entradas MV, ML, D no espaço livre (o acesso chega a elas)', tipo: 'dentro', camada: 'livre', pontos: (q) => q.dados.k.startsWith('entrada') },
        { nome: 'âncora "cavidade" dentro da cavidade', tipo: 'dentro', camada: 'cavidade', pontos: (q) => q.dados.k === 'cavidade' },
      ] }).regras;
    }
    if (i === 2) {
      const pl = (c.dente.cortes.acesso || c.dente.cortes.longitudinal).plano;
      log(`- Corte do acesso ativo (abertura 1): ${confere(est.corte === 'acesso' && est.abertura > 0.999)}`);
      const nomes = ['cavidadeCorte', 'camara', 'assoalho', 'canalMV', 'canalD', 'esmalte', 'dentina'];
      const P = de(nomes);
      let fora = 0; for (let k = 0; k < P.n; k++) { const q = P.dados[k].p; fora = Math.max(fora, Math.abs((q[0] - pl.o[0]) * pl.n[0] + (q[1] - pl.o[1]) * pl.n[1] + (q[2] - pl.o[2]) * pl.n[2])); }
      const camaraOuCavidade = (x, y, z) => Math.min(cam.livre(x, y, z) === -Infinity ? -1 : cam.livre(x, y, z), cavidade(x, y, z));
      regras = conferirEncaixe({ pontos: P, camadas: { polpa: camaraOuCavidade, esmalte: campo(1), dentina: (x, y, z) => { D.campo(x, y, z, o); return Math.max(o[5], -o[3], -o[1]); }, cavidade, perto: (x, y, z) => Math.abs(cavidade(x, y, z)) - 0.3 }, regras: [
        { nome: 'câmara e canais MV, D na polpa (ou na cavidade)', tipo: 'dentro', camada: 'polpa', pontos: (q) => ['camara', 'canalMV', 'canalD'].includes(q.dados.k) },
        { nome: 'esmalte no esmalte', tipo: 'dentro', camada: 'esmalte', pontos: (q) => q.dados.k === 'esmalte' },
        { nome: 'dentina na dentina', tipo: 'dentro', camada: 'dentina', pontos: (q) => q.dados.k === 'dentina' },
        { nome: 'cavidade (corte) na cavidade', tipo: 'dentro', camada: 'cavidade', pontos: (q) => q.dados.k === 'cavidadeCorte' },
        { nome: 'assoalho a ≤ 0,3 mm da cavidade', tipo: 'dentro', camada: 'perto', pontos: (q) => q.dados.k === 'assoalho' },
      ] }).regras;
      regras.push({ nome: 'âncoras no plano do corte (maior distância)', tipo: 'medida', valor: fora, entre: [0, 0.01], unidade: 'mm', ok: fora <= 0.01 });
    }
    tabelaRegras({ regras }, { ok: confere }).forEach((l2) => log(l2));
    retratos[i] = posicoes(c.dente.grupo);
  }
  // animado
  log('');
  log(`### Animado (fechado → abrindo → corte), no ${idDente.replace('dente-', '')}`);
  log('');
  log('| Passo | Duração (s) | Abertura da cavidade durante o passo | Fim = estado instantâneo (maior diferença, mm) |');
  log('|---|---|---|---|');
  c.passo(0, { instantaneo: true });
  for (let i = 1; i < c.passos.length; i++) {
    const ac = [];
    const { duracao } = percorrer(c, i, () => ac.push(c.dente.estado.acesso), { dt: 1 / 30, cadaQuadros: 1 });
    let monot = true; for (let k = 1; k < ac.length; k++) if (ac[k] < ac[k - 1] - 1e-9) monot = false;
    const dif = maiorDiferenca(posicoes(c.dente.grupo), retratos[i]);
    log(`| ${i} · ${c.passos[i]} | ${duracao.toFixed(1)} | ${ac[0].toFixed(2)} → ${ac[ac.length - 1].toFixed(2)}, sem voltar ${confere(monot && ac[ac.length - 1] > 0.999)} | ${f3(dif)} ${confere(dif < 0.01)} |`);
  }
  c.dispose();
}
log('');
log('## Versões conferidas');
log('');
versoes('acesso').forEach((l) => log(l));
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
