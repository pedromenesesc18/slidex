#!/usr/bin/env node
// Conferência da cena pronta "obturacao" — em CADA PASSO, no 36 e no 46 (ferramentas/encaixe.mjs;
// receitas do cabeçalho dele: cone no canal, agulha até X mm do CT, obturação preenchendo o canal).
//
//   node acervo/cenas/obturacao/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46] [--canal MV]
//
// Por passo (instantâneo):
//   irrigacao  agulha: nada em esmalte/dentina e sem prender (≥ 0,05 mm da parede); ponta a 2,5 mm do
//              CT (±0,1); o líquido dentro do canal (polpa ∪ cavidade), cheio;
//   papel      cone de papel: nada em esmalte/dentina; ponta (1 mm) na polpa; ponta no CT (±0,05);
//              úmido; o líquido baixou (vazio);
//   guta       cone de guta: idem papel;
//   espacador  espaçador: nada em esmalte/dentina; ponta na polpa; ponta a 1 mm do CT (±0,05);
//   obturacao  a obturação dentro da polpa (folga 0), cheia (preenchimento 1); nenhum instrumento em cena;
//   em todos   só o instrumento do passo em cena.
// Animado (passo a passo, quadros de 1/30 s): nada em esmalte/dentina durante a entrada (amostrado) e
// o fim = o estado instantâneo (vértices visíveis até 0,01 mm).
// Saída: relatório e cenas/obturacao/conferencia.md; código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { relatorio, coletarVertices, conferirEncaixe, tabelaRegras } from '../../ferramentas/encaixe.mjs';
import { carregarCena, camadasDoDente, percorrer, posicoes, maiorDiferenca } from '../conferir-comum.mjs';
import { versoes } from '../conferir-comum.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const CANAL = opt('canal', 'MV');
const { THREE, A, cena } = await carregarCena('obturacao');
const rel = relatorio(AQUI);
const { log, confere } = rel;
const f3 = (v) => (Number.isFinite(v) ? v.toFixed(3).replace('.', ',') : '—');
const INSTR = ['agulha', 'papel', 'guta', 'espacador'];

log('# Cena pronta · obturação · conferência');
log('');
log(`Gerado por \`node acervo/cenas/obturacao/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}), canal ${CANAL}. No canal PREPARADO (natural ∪ volume da lima 25/.08 no CT; o espaço do canal conferido é esse). Tamanhos da cena: guta 25/.08 e papel 25/.08 com a forma da lima (decisão do autor de 2026-11-28: lima e cone iguais, 25/.08), espaçador 25 (.02) a 1 mm do CT, agulha 30 G a 2,5 mm do CT; CT = canal − 1 mm. Coordenadas do modelo de cada dente (mm).`);

for (const idDente of DENTES) {
  const D = A.objetos[idDente];
  const raiz = new THREE.Group();
  const c = cena.montar(THREE, { pai: raiz, dente: idDente, qualidade, canal: CANAL });
  D.definirLado(D.lado);
  const cam = camadasDoDente(D, { preparado: true });
  const O = c.objetos;
  const tr = O.guta.seguindo.trilho;
  const ct = c.info.guta.ct;
  const noModelo = (obj) => obj.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(c.dente.modelo.matrixWorld).invert()).toArray();
  const sPonta = (o) => tr.maisProximo(noModelo(o.ancoras.ponta)).s;
  const pts = (o, filtro) => { raiz.updateMatrixWorld(true); return coletarVertices(o.grupo, { em: c.dente.modelo, filtro: filtro || ((q) => !(q.y > 9)) }); };
  // dentro do canal: polpa ∪ cavidade de acesso (o líquido e a obturação sobem até perto da entrada)
  const canalOuCavidade = (x, y, z) => { const v = cam.livre(x, y, z); return v === -Infinity ? -1 : v; };
  const camadas = { ...cam, canal: canalOuCavidade };
  log('');
  log(`## No ${idDente.replace('dente-', '')}, canal ${CANAL} (comprimento ${c.info.guta.comprimento.toFixed(2)} mm, CT ${ct.toFixed(2)} mm)`);
  const retratos = [];
  const visiveis = () => Object.entries(O).filter(([k, o]) => k !== 'dente' && o.grupo.visible && (k !== 'liquido' || o.estado.preenchimento > 0.001) && (k !== 'obturacao' || o.estado.preenchimento > 0.001)).map(([k]) => k);
  for (let i = 0; i < c.passos.length; i++) {
    c.passo(i, { instantaneo: true });
    const nome = c.passos[i];
    log('');
    log(`### Passo ${i} · ${nome} (instantâneo; em cena: ${visiveis().join(', ') || 'só o dente'})`);
    log('');
    const regras = [];
    const em = { irrigacao: 'agulha', papel: 'papel', guta: 'guta', espacador: 'espacador' }[nome];
    const soOInstrumento = INSTR.every((k) => O[k].grupo.visible === (k === em));
    regras.push({ nome: `só o instrumento do passo em cena (${em || 'nenhum'})`, tipo: 'medida', valor: soOInstrumento ? 1 : 0, entre: [1, 1], unidade: '', ok: soOInstrumento });
    const prepOk = Object.keys(c.dente.canais).every((k) => (c.dente.estado[`preparo${k}`] || 0) === (k === CANAL ? 1 : 0));
    regras.push({ nome: `canal ${CANAL} preparado (os outros naturais)`, tipo: 'medida', valor: c.dente.estado[`preparo${CANAL}`], entre: [1, 1], unidade: '', ok: prepOk });
    if (em === 'agulha') {
      const r = conferirEncaixe({ pontos: pts(O.agulha), camadas, regras: [
        { nome: 'agulha: nada em esmalte/dentina, sem prender (≥ 0,05 mm)', tipo: 'dentro', camada: 'livre', folga: 0.05 },
        { nome: 'agulha: ponta → CT', tipo: 'medida', unidade: 'mm', entre: [2.4, 2.6], valor: () => ct - sPonta(O.agulha) },
      ] });
      regras.push(...r.regras);
      const rl = conferirEncaixe({ pontos: pts(O.liquido, () => true), camadas, regras: [{ nome: 'líquido dentro do canal', tipo: 'dentro', camada: 'canal', folga: 0 }] });
      regras.push(...rl.regras, { nome: 'líquido cheio', tipo: 'medida', valor: O.liquido.estado.preenchimento, entre: [1, 1], ok: O.liquido.estado.preenchimento > 0.999 });
    }
    if (em === 'papel' || em === 'guta' || em === 'espacador') {
      const o = O[em]; const alvo = em === 'espacador' ? ct - 1 : ct;
      const r = conferirEncaixe({ pontos: pts(o), camadas, regras: [
        { nome: `${em}: nada em esmalte/dentina`, tipo: 'dentro', camada: 'livre' },
        { nome: `${em}: ponta (1 mm) na polpa`, tipo: 'ponta', camada: 'polpa', pontos: (q) => q.ly >= 0 && q.ly < 1 },
        { nome: `${em}: ponta ${em === 'espacador' ? 'a 1 mm do CT' : 'no CT'}`, tipo: 'medida', unidade: 'mm', entre: [-0.05, 0.05], valor: () => sPonta(o) - alvo },
      ] });
      regras.push(...r.regras);
      if (em === 'guta' || em === 'papel') {
        // a MESMA forma da lima do preparo: diâmetro do cone (malha reta) × o da lima, ponta a ponta
        const env = D.envelopeLima(c.preparo); const gC = o.partes.corpo.geometry; const P = gC.userData.reta || (gC.attributes.aReta ? gC.attributes.aReta.array : gC.attributes.position.array); const anel = new Map();
        for (let v = 0; v < P.length; v += 3) { const k = Math.round(P[v + 1] * 1e4); anel.set(k, Math.max(anel.get(k) || 0, Math.hypot(P[v], P[v + 2]))); }
        let dMax = 0; anel.forEach((r, k) => { const y = k / 1e4; if (y < 0.3 || y > 16) return; dMax = Math.max(dMax, Math.abs(2 * r - 2 * env.raio(y))); });
        regras.push({ nome: `${em}: mesma forma que a lima ${c.preparo.tamanho}/.0${Math.round(c.preparo.conicidade * 100)} (Δ diâmetro, 0,3–16 mm da ponta; norma ±0,05)`, tipo: 'medida', unidade: 'mm', valor: dMax, entre: [0, 0.05], ok: dMax <= 0.05 });
      }
      if (em === 'papel') regras.push({ nome: 'papel úmido; líquido absorvido (vazio)', tipo: 'medida', valor: o.estado.umidade, entre: [1, 1], ok: o.estado.umidade > 0.999 && O.liquido.estado.preenchimento < 0.001 });
    }
    if (nome === 'obturacao') {
      const r = conferirEncaixe({ pontos: pts(O.obturacao, () => true), camadas, regras: [{ nome: 'obturação dentro do canal (polpa ∪ cavidade)', tipo: 'dentro', camada: 'canal', folga: 0 }] });
      regras.push(...r.regras, { nome: 'obturação cheia', tipo: 'medida', valor: O.obturacao.estado.preenchimento, entre: [1, 1], ok: O.obturacao.estado.preenchimento > 0.999 });
    }
    tabelaRegras({ regras }, { ok: confere }).forEach((l) => log(l));
    retratos[i] = posicoes(c.dente.grupo);
  }
  log('');
  log('| Passo (animado) | Duração (s) | Vértices em esmalte/dentina durante a coreografia | Fim = estado instantâneo (maior diferença, mm) |');
  log('|---|---|---|---|');
  c.passo(0, { instantaneo: true });
  for (let i = 1; i < c.passos.length; i++) {
    let viol = 0; let n = 0;
    const amostrar = () => { INSTR.forEach((k) => { if (!O[k].grupo.visible) return; const r = conferirEncaixe({ pontos: pts(O[k]), camadas, regras: [{ nome: 'l', tipo: 'dentro', camada: 'livre' }] }); viol += r.regras[0].violacoes; }); n++; };
    const { duracao } = percorrer(c, i, amostrar, { dt: 1 / 30, cadaQuadros: 4 });
    const dif = maiorDiferenca(posicoes(c.dente.grupo), retratos[i]);
    log(`| ${i} · ${c.passos[i]} | ${duracao.toFixed(1)} | ${viol} em ${n} quadros amostrados ${confere(viol === 0)} | ${f3(dif)} ${confere(dif < 0.01)} |`);
  }
  c.dispose();
}
log('');
log('## Versões conferidas');
log('');
versoes('obturacao').forEach((l) => log(l));
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
