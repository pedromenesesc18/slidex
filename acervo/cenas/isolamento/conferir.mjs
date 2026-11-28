#!/usr/bin/env node
// Conferência da cena pronta "isolamento" — em CADA PASSO, no 36 e no 46 (ferramentas/encaixe.mjs).
//
//   node acervo/cenas/isolamento/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46]
//        [--grampo molar-asas,205,W8A]   (grampos a conferir; padrão: o da cena, 'molar-asas')
//
// Por passo, no estado instantâneo (o que o PDF e um salto mostram):
//   - grampo (quando em cena): nada entra no dente (folga −0,01 mm), as 4 pontas tocam o colo
//     (0 a 0,05 mm), o ARCO pela DISTAL do próprio dente (objetos/grampo/lado.mjs);
//   - lençol (quando em cena): nada dentro do dente nem do grampo (−0,02 mm), na região do dente;
//   - arco de Young (quando em cena): nada dentro do dente;
//   - pinça: fora de cena no fim de cada passo.
// Animado (do passo i − 1 ao i, quadros de 1/30 s): durante a coreografia o grampo e o lençol não
// atravessam o dente (−0,05 mm: a malha é amostrada), a pinça segura o grampo com os cabos para a
// mesial, e o fim da animação é o MESMO estado do passo instantâneo (vértices até 0,01 mm).
// Saída: relatório e cenas/isolamento/conferencia.md; código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { relatorio, coletarVertices, conferirEncaixe, tabelaRegras, ladoDoDente } from '../../ferramentas/encaixe.mjs';
import { conferirLadoDoArco } from '../../objetos/grampo/lado.mjs';
import { carregarCena, camadasDoDente, percorrer, posicoes, maiorDiferenca } from '../conferir-comum.mjs';
import { versoes } from '../conferir-comum.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const GRAMPOS = opt('grampo') ? opt('grampo').split(',') : [null];
const { THREE, A, cena } = await carregarCena('isolamento');
const rel = relatorio(AQUI, opt('grampo') ? { arquivo: 'conferencia-grampos.md' } : {});   // --grampo: relatório à parte (o da cena fica com o grampo padrão)
const { log, confere } = rel;
const f3 = (v) => (Number.isFinite(v) ? v.toFixed(3).replace('.', ',') : '—');

log('# Cena pronta · isolamento · conferência');
log('');
log(`Gerado por \`node acervo/cenas/isolamento/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}). Coordenadas do modelo de cada dente (mm). Encaixe pelo módulo comum \`ferramentas/encaixe.mjs\`.`);

for (const tipoGrampo of GRAMPOS) for (const idDente of DENTES) {
  const D = A.objetos[idDente];
  const raiz = new THREE.Group();
  const c = cena.montar(THREE, { pai: raiz, dente: idDente, qualidade, ...(tipoGrampo ? { grampo: tipoGrampo } : {}) });
  D.definirLado(D.lado);
  const L = ladoDoDente(D);
  const cam = camadasDoDente(D);
  const { grampo, lencol, arco, pinca } = c.objetos;
  const oG = new Float64Array(1);
  const camadas = { dente: cam.dente, grampo: (x, y, z) => grampo.campo(x, y, z, oG)[0] };
  const perto = (nome, r = 1.2) => { const a = grampo.ancoras[nome].getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(c.dente.modelo.matrixWorld).invert()); return (q) => (q.x - a.x) ** 2 + (q.y - a.y) ** 2 + (q.z - a.z) ** 2 < r * r; };
  log('');
  log(`## No ${idDente.replace('dente-', '')}, ${c.objetos.grampo.nome} (distal em ${L.distal > 0 ? '+x' : '−x'}; grampo.distal = ${c.distal > 0 ? '+1' : '−1'})`);
  const retratos = [];
  c.passos.forEach((nome, i) => {
    c.passo(i, { instantaneo: true });
    raiz.updateMatrixWorld(true);
    log('');
    log(`### Passo ${i} · ${nome} (instantâneo)`);
    log('');
    const regras = [];
    let n = 0;
    if (grampo.grupo.visible && grampo.estado.descida < 0.5) {
      const Pg = coletarVertices(grampo.grupo, { em: c.dente.modelo });
      const r = conferirEncaixe({ pontos: Pg, camadas, regras: [
        { nome: 'grampo: nada entra no dente', tipo: 'fora', camada: 'dente', folga: -0.01 },
        ...['MV', 'DV', 'ML', 'DL'].map((k) => ({ nome: `grampo: ponta ${k} toca o colo`, tipo: 'toca', camada: 'dente', entre: [-0.01, 0.05], pontos: perto(`ponta${k}`) })),
      ] });
      regras.push(...r.regras); n += Pg.n;
      const R = conferirLadoDoArco(grampo, L);
      regras.push({ nome: 'grampo: arco pela distal (objetos/grampo/lado.mjs)', tipo: 'lado', ok: R.ok, n: R.n, violacoes: R.errados, folgaMin: R.minAlem, aplica: true });
    }
    if (lencol.grupo.visible) {
      const Pl = coletarVertices(lencol.grupo, { em: c.dente.modelo, filtro: (q) => Math.abs(q.x) < 16 && Math.abs(q.z) < 16 });
      const r = conferirEncaixe({ pontos: Pl, camadas, regras: [
        { nome: 'lençol: nada dentro do dente', tipo: 'fora', camada: 'dente', folga: -0.02 },
        { nome: 'lençol: nada dentro do grampo', tipo: 'fora', camada: 'grampo', folga: -0.02 },
      ] });
      regras.push(...r.regras); n += Pl.n;
    }
    if (arco.grupo.visible) {
      const Pa = coletarVertices(arco.grupo, { em: c.dente.modelo });
      const r = conferirEncaixe({ pontos: Pa, camadas, regras: [{ nome: 'arco: nada dentro do dente', tipo: 'fora', camada: 'dente', folga: 0 }] });
      regras.push(...r.regras); n += Pa.n;
    }
    const pincaFora = !pinca || !pinca.grupo.visible;
    if (regras.length) tabelaRegras({ regras }, { ok: confere }).forEach((l) => log(l));
    else log('- Só o dente em cena (nada para encaixar).');
    log(`- Pinça fora de cena no fim do passo: ${confere(pincaFora)}`);
    retratos[i] = Object.fromEntries(Object.entries(c.objetos).map(([k, o]) => [k, posicoes(o.grupo)]));
  });
  // animado: de i − 1 a i
  log('');
  log(`### Animado, passo a passo (do anterior ao seguinte), no ${idDente.replace('dente-', '')}`);
  log('');
  log('| Passo | Duração (s) | Menor distância ao dente durante a coreografia (grampo / lençol, mm) | Pinça: cabos para a mesial | Fim = estado instantâneo (maior diferença, mm) |');
  log('|---|---|---|---|---|');
  c.passo(0, { instantaneo: true });
  for (let i = 1; i < c.passos.length; i++) {
    let mG = Infinity; let mL = Infinity; let pincaVista = false; let pincaMesial = true;
    const amostrar = () => {
      raiz.updateMatrixWorld(true);
      if (grampo.grupo.visible) { const Pg = coletarVertices(grampo.grupo, { em: c.dente.modelo }); for (let k = 0; k < Pg.n; k += 5) mG = Math.min(mG, cam.dente(Pg.xyz[3 * k], Pg.xyz[3 * k + 1], Pg.xyz[3 * k + 2])); }
      if (lencol.grupo.visible) { const Pl = coletarVertices(lencol.grupo, { em: c.dente.modelo, filtro: (q) => Math.abs(q.x) < 12 && Math.abs(q.z) < 12 }); for (let k = 0; k < Pl.n; k += 3) mL = Math.min(mL, cam.dente(Pl.xyz[3 * k], Pl.xyz[3 * k + 1], Pl.xyz[3 * k + 2])); }
      if (pinca && pinca.grupo.visible) {
        pincaVista = true;
        const a = pinca.ancoras.anel.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(c.dente.modelo.matrixWorld).invert());
        if (Math.sign(a.x) !== -L.distal) pincaMesial = false;
      }
    };
    const { duracao } = percorrer(c, i, amostrar, { dt: 1 / 30, cadaQuadros: 3 });
    const difs = Object.entries(c.objetos).map(([k, o]) => [k, maiorDiferenca(posicoes(o.grupo), retratos[i][k])]);
    const dif = Math.max(...difs.map((d) => d[1]));
    if (dif >= 0.01) log(`  (diferenças por objeto: ${difs.map(([k, d]) => `${k} ${f3(d)}`).join(', ')})`);
    const okD = mG >= -0.05 && mL >= -0.05;
    log(`| ${i} · ${c.passos[i]} | ${duracao.toFixed(1)} | ${f3(mG)} / ${f3(mL)} ${confere(okD)} | ${pincaVista ? confere(pincaMesial) : '—'} | ${f3(dif)} ${confere(dif < 0.01)} |`);
  }
  c.dispose();
}
log('');
log('## Versões conferidas');
log('');
versoes('isolamento').forEach((l) => log(l));
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
