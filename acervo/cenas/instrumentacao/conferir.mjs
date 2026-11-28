#!/usr/bin/env node
// Conferência da cena pronta "instrumentacao" — em CADA PASSO, nos canais MV, ML e D, no 36 e no 46
// (ferramentas/encaixe.mjs; as mesmas regras de objetos/lima-niti/conferir.mjs).
//
//   node acervo/cenas/instrumentacao/conferir.mjs [--qualidade padrao|ultra] [--dente dente-36|dente-46] [--canal MV]
//
// Por passo (instantâneo) e por fase do giro (0°, 40°, 80°… da lima girando no CT):
//   - nada da lima (parte ativa, haste, cabo; abaixo de y = 9 mm) em esmalte ou dentina: tudo no espaço
//     livre (cavidade de acesso / fora do dente, ou o espaço do canal);
//   - a ponta (1 mm) dentro da polpa quando a lima está no canal;
//   - no CT: a ponta a ±0,05 mm do CT, medido no trilho do canal (maisProximo(ponta).s − ct);
//   - passo canal: a ponta `acima` mm sobre a entrada (fora do canal); canal natural;
//   - o espaço livre é o do canal PREPARADO (lima 25/.08 no CT; decisão do autor de 2026-11-28) e o
//     canal do passo está preparado nos passos 1 e 2 (os outros, naturais).
// Animado (canal → rotação → reciprocação, quadros de 1/30 s): a lima não atravessa a parede durante
// a entrada (amostrado a cada 3 quadros), o canal acompanha a ponta (preparo do dente = posição da
// ponta), o modo do motor do passo, e a ponta e o preparo no fim = os do passo instantâneo.
// Saída: relatório e cenas/instrumentacao/conferencia.md; código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { relatorio, coletarVertices, conferirEncaixe, tabelaRegras } from '../../ferramentas/encaixe.mjs';
import { carregarCena, camadasDoDente, percorrer } from '../conferir-comum.mjs';
import { versoes } from '../conferir-comum.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'padrao');
const DENTES = opt('dente') ? [opt('dente')] : ['dente-36', 'dente-46'];
const CANAIS = opt('canal') ? [opt('canal')] : ['MV', 'ML', 'D'];
const { THREE, A, cena } = await carregarCena('instrumentacao');
const rel = relatorio(AQUI);
const { log, confere } = rel;
const f3 = (v) => (Number.isFinite(v) ? v.toFixed(3).replace('.', ',') : '—');

const c0 = { preparo: A.objetos[DENTES[0]].preparoPadrao().parametros };   // a configuração das cenas (a padrão do gerador)
log('# Cena pronta · instrumentação · conferência');
log('');
log(`Gerado por \`node acervo/cenas/instrumentacao/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}). Lima ${c0.preparo.tamanho}/.0${Math.round(c0.preparo.conicidade * 100)} (decisão do autor de 2026-11-28: lima e cone 25/.08), CT = canal − ${c0.preparo.recuo} mm; o canal se alarga conforme a ponta da lima avança (preparo(t) do dente): o espaço do canal conferido é o do canal PREPARADO (natural ∪ volume da lima no CT). Coordenadas do modelo de cada dente (mm).`);

for (const idDente of DENTES) {
  for (const CANAL of CANAIS) {
    const D = A.objetos[idDente];
    const raiz = new THREE.Group();
    const c = cena.montar(THREE, { pai: raiz, dente: idDente, qualidade, canal: CANAL });
    D.definirLado(D.lado);
    const cam = camadasDoDente(D, { preparado: true });
    const { lima } = c.objetos;
    const tr = lima.seguindo.trilho;
    const noModelo = (obj) => obj.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(c.dente.modelo.matrixWorld).invert()).toArray();
    const regrasLima = (noCanal, noCT) => [
      { nome: 'nada em esmalte/dentina', tipo: 'dentro', camada: 'livre' },
      ...(noCanal ? [{ nome: 'ponta (1 mm) na polpa', tipo: 'ponta', camada: 'polpa', pontos: (q) => q.malha === 'parteAtiva' && q.ly >= 0 && q.ly < 1 }] : []),
      ...(noCT ? [{ nome: 'ponta no CT (s da ponta − CT)', tipo: 'medida', unidade: 'mm', entre: [-0.05, 0.05], valor: () => tr.maisProximo(noModelo(lima.ancoras.ponta)).s - c.ct }] : []),
    ];
    const conferir = (noCanal, noCT) => {
      raiz.updateMatrixWorld(true);
      const P = coletarVertices(lima.grupo, { em: c.dente.modelo, filtro: (q) => !(q.y > 9) });
      return conferirEncaixe({ pontos: P, camadas: cam, regras: regrasLima(noCanal, noCT) });
    };
    log('');
    log(`## No ${idDente.replace('dente-', '')}, canal ${CANAL} (comprimento ${c.comprimento.toFixed(2)} mm, CT ${c.ct.toFixed(2)} mm)`);
    const pontasInst = [];
    for (let i = 0; i < c.passos.length; i++) {
      c.passo(i, { instantaneo: true });
      log('');
      log(`### Passo ${i} · ${c.passos[i]} (instantâneo: profundidade ${lima.estado.profundidade}, motor ${lima.estado.motor}, ${lima.estado.modo})`);
      log('');
      if (i === 0) {
        const r = conferir(false, false);
        tabelaRegras(r, { ok: confere }).forEach((l) => log(l));
        // altura da ponta sobre a entrada, ao longo da tangente da entrada (o trilho é reto antes dela)
        const F0 = tr.em(0); const q = noModelo(lima.ancoras.ponta);
        const acima = -((q[0] - F0.p[0]) * F0.t[0] + (q[1] - F0.p[1]) * F0.t[1] + (q[2] - F0.p[2]) * F0.t[2]);
        log(`- Ponta ${f3(acima)} mm acima da entrada, fora do canal (opção acima = 9): ${confere(Math.abs(acima - 9) < 0.05)}`);
      } else {
        // várias fases do giro: a lima (seção triangular) gira no canal
        let pior = null;
        for (let k = 0; k < 6; k++) {
          lima.estado.rot = (k * 40 * Math.PI) / 180; lima.aplicar();
          const r = conferir(true, true);
          r.regras.forEach((g) => { if (!pior) pior = {}; const p = pior[g.nome]; const v = g.tipo === 'medida' ? g.valor : g.folgaMin; if (!p || !g.ok || (Number.isFinite(v) && (!Number.isFinite(p.v) || v < p.v))) pior[g.nome] = { ...g, v }; });
        }
        tabelaRegras({ regras: Object.values(pior) }, { ok: confere }).forEach((l) => log(l));
        log(`- Motor no modo do passo (${c.passos[i] === 'rotacao' ? 'rotação' : 'reciprocação'}): ${confere(lima.estado.modo === (i === 1 ? 'rotacao' : 'reciprocacao') && lima.estado.motor === 1)}`);
      }
      // o canal: natural no passo 0; preparado (só o deste passo) depois
      const pv = Object.fromEntries(Object.keys(c.dente.canais).map((k) => [k, c.dente.estado[`preparo${k}`] || 0]));
      const esperado = Object.fromEntries(Object.keys(pv).map((k) => [k, i >= 1 && k === CANAL ? 1 : 0]));
      log(`- Canal ${i >= 1 ? 'preparado' : 'natural'}: preparo ${Object.entries(pv).map(([k, v]) => `${k} ${v}`).join(' · ')} ${confere(Object.keys(pv).every((k) => Math.abs(pv[k] - esperado[k]) < 1e-9))}`);
      pontasInst[i] = noModelo(lima.ancoras.ponta);
    }
    // animado
    log('');
    log('| Passo (animado) | Duração (s) | Vértices em esmalte/dentina durante a coreografia | Ponta no fim × instantâneo (mm) | Canal × ponta da lima (maior diferença de preparo) | Preparo no fim (= instantâneo: 1) |');
    log('|---|---|---|---|---|---|');
    c.passo(0, { instantaneo: true });
    for (let i = 1; i < c.passos.length; i++) {
      let viol = 0; let amostras = 0;
      let dessinc = 0;
      const amostrar = () => {
        raiz.updateMatrixWorld(true); const P = coletarVertices(lima.grupo, { em: c.dente.modelo, filtro: (q) => !(q.y > 9) }); const r = conferirEncaixe({ pontos: P, camadas: cam, regras: [{ nome: 'livre', tipo: 'dentro', camada: 'livre' }] }); viol += r.regras[0].violacoes; amostras++;
        // o canal acompanha a ponta: preparo = (s da ponta − sTop) / (CT − sTop), limitado a [0, 1]
        const cp = c.dente.canalPreparado.canais[CANAL]; const tEsp = Math.max(0, Math.min(1, (lima.seguindo.sPonta - cp.sTop) / (cp.ct - cp.sTop)));
        dessinc = Math.max(dessinc, Math.abs((c.dente.estado[`preparo${CANAL}`] || 0) - tEsp));
      };
      const { duracao } = percorrer(c, i, amostrar, { dt: 1 / 30, cadaQuadros: 3 });
      const p = noModelo(lima.ancoras.ponta);
      const d = Math.hypot(p[0] - pontasInst[i][0], p[1] - pontasInst[i][1], p[2] - pontasInst[i][2]);
      const pFim = c.dente.estado[`preparo${CANAL}`];
      log(`| ${i} · ${c.passos[i]} | ${duracao.toFixed(1)} | ${viol} em ${amostras} quadros amostrados ${confere(viol === 0)} | ${f3(d)} ${confere(d < 0.01)} | ${f3(dessinc)} ${confere(dessinc < 1e-6)} | ${pFim} ${confere(pFim === 1)} |`);
    }
    c.dispose();
  }
}
log('');
log('## Versões conferidas');
log('');
versoes('instrumentacao').forEach((l) => log(l));
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
