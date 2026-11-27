#!/usr/bin/env node
// Conferência automática de sonda-endodontica (esqueleto de acervo/ferramentas/novo-objeto.mjs: complete os TODO).
//
//   node acervo/objetos/sonda-endodontica/conferir.mjs [--saida <pasta>] [--qualidade ultra|padrao] [--canal MV|ML|D]
//
// Usa o módulo comum ferramentas/encaixe.mjs (carregarAcervo, relatorio, coletarVertices,
// conferirEncaixe, corte, geometriaChecar…; receitas no cabeçalho dele). Mede a MALHA gerada, não os
// parâmetros. Saída: relatório no terminal e <saida>/conferencia.md; código 1 se algo reprovar
// (o esqueleto reprova de propósito enquanto houver TODO nas medidas ou a forma não for conferida).
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ACERVO, carregarAcervo, relatorio, coletarVertices, conferirEncaixe, tabelaRegras } from '../../ferramentas/encaixe.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
const qualidade = opt('qualidade', 'ultra');
const { THREE, A } = await carregarAcervo(['materiais/instrumentos.js', 'instrumental-mao', path.join(AQUI, 'sonda-endodontica.js')]);
const rel = relatorio(saida);
const { log, confere } = rel;

log('# Conferência automática · sonda-endodontica');
log('');
log('Gerado por `node acervo/objetos/sonda-endodontica/conferir.mjs` em ' + new Date().toISOString().slice(0, 10) + ' (qualidade ' + qualidade + ').');
log('');
const o = A.objetos['sonda-endodontica'].criar(THREE, { qualidade });

// 1) API comum do acervo
log('## API comum');
log('');
log('| Campo | Presente |');
log('|---|---|');
for (const k of ['grupo', 'partes', 'poses', 'pose', 'atualizar', 'materiais', 'ancoras', 'medidas', 'info', 'dispose']) log('| ' + k + ' | ' + confere(o[k] !== undefined) + ' |');
log('');

// 2) todas as poses rodam (instantânea e animada)
log('## Poses');
log('');
for (const p of Object.keys(o.poses || {})) {
  let ok = true; let erro = '';
  try { o.pose(p, { instantaneo: true }); o.atualizar(0.016); const d = o.pose(p); for (let t = 0; t < d + 0.1; t += 0.1) o.atualizar(0.1); } catch (e) { ok = false; erro = ' (' + e.message + ')'; }
  log('- ' + p + ': ' + confere(ok) + erro);
}
log('');

// 3) medidas: cada uma com a origem (tabela com fonte, ou forma desenhada) — reprova com TODO
log('## Medidas');
log('');
log('| Medida | Valor | Origem | |');
log('|---|---|---|---|');
for (const [k, v] of Object.entries(o.medidas || {})) {
  if (!v || typeof v !== 'object' || !('origem' in v)) continue;
  const okOrigem = !!v.origem && !/TODO/.test(v.origem);
  log('| ' + k + ' | ' + JSON.stringify(v.valor) + ' | ' + v.origem + ' | ' + confere(okOrigem) + ' |');
}
log('');

// 4) a malha: tamanho medido (compare com a tabela de medidas) — TODO: medidas específicas
//    (diâmetros por altura, conicidade, ângulos…: veja objetos/lima-niti/conferir.mjs, medir())
o.pose(Object.keys(o.poses)[0], { instantaneo: true });
o.grupo.updateMatrixWorld(true);
const caixa = new THREE.Box3().setFromObject(o.grupo); const tam = caixa.getSize(new THREE.Vector3());
log('Malha: ' + Math.round(o.info.triangulos || 0) + ' triângulos · caixa ' + tam.toArray().map((x) => x.toFixed(2)).join(' × ') + ' mm');
log('');
// TODO: quando a forma estiver conferida (cortes + scripts/geometria.py, ou medidas da malha acima), troque para true
const FORMA_CONFERIDA = false;
log('- Forma conferida (cortes/medidas da malha contra a tabela): ' + confere(FORMA_CONFERIDA) + (FORMA_CONFERIDA ? '' : ' — TODO no conferir.mjs'));
log('');

// 5) encaixe (opcional): o objeto seguindo um canal do dente-36 (família instrumentos, com seguir)
const canal = opt('canal');
if (canal) {
  if (!o.seguir) { log('- --canal: este objeto não tem seguir(): ' + confere(false)); } else {
    const gerador = path.join(ACERVO, 'objetos', 'dente', 'dente.js');   // o gerador de dente, se existir
    await carregarAcervo([...(existsSync(gerador) ? [gerador] : []), 'dente-36']);
    const D = A.objetos['dente-36']; D.definirLado('36');
    const canais = D.canais(); const cn = canais[canal];
    if (!cn) throw new Error('--canal ' + canal + ': ' + Object.keys(canais).join(', '));
    const out = new Float64Array(D.NCAMPOS);
    // camadas do 36 (distância assinada, < 0 dentro); livre = cavidade de acesso/fora (−∞) ou espaço do canal
    const camadas = {
      livre: (x, y, z) => { D.campoAcesso(x, y, z, out); if (out[0] > 0) return -Infinity; D.campo(x, y, z, out); return out[3]; },
      polpa: (x, y, z) => { D.campo(x, y, z, out); return out[3]; },
    };
    const hosp = new THREE.Group(); hosp.add(o.grupo);           // no deck: dente.modelo.add(o.grupo)
    log('## Encaixe no canal ' + canal + ' do dente-36');
    log('');
    const info = o.seguir(cn, { profundidade: 0, acima: 9 });
    log('Trilho: ' + info.comprimento.toFixed(2) + ' mm · CT ' + info.ct.toFixed(2) + ' mm');
    log('');
    for (const p of [0.5, 1]) {
      o.estado.profundidade = p; o.aplicar(); hosp.updateMatrixWorld(true);
      // TODO: as regras do objeto (receitas: cabeçalho de ferramentas/encaixe.mjs)
      const r = conferirEncaixe({
        pontos: coletarVertices(o.grupo, { filtro: (q) => !(q.y > 9) }),
        camadas,
        regras: [
          { nome: 'nada em esmalte/dentina', tipo: 'dentro', camada: 'livre' },
          { nome: 'ponta (1 mm) na polpa', tipo: 'ponta', camada: 'polpa', pontos: (q) => q.ly >= 0 && q.ly < 1 && o.seguindo.sPonta > 1.2 },
          // ponta → CT pelo trilho (a âncora "ponta" acompanha a curva); TODO: a tolerância do objeto
          ...(p === 1 && o.ancoras.ponta ? [{ nome: 'ponta no CT (s da ponta − CT)', tipo: 'medida', unidade: 'mm', entre: [-0.05, 0.05],
            valor: () => o.seguindo.trilho.maisProximo(o.ancoras.ponta.getWorldPosition(new THREE.Vector3()).toArray()).s - info.ct }] : []),
        ],
      });
      log('Profundidade ' + p + ':');
      log('');
      tabelaRegras(r, { ok: confere }).forEach((l) => log(l));
      log('');
    }
  }
}

log(rel.falhas ? '**' + rel.falhas + ' falha(s).**' : 'Todas as conferências passaram.');
rel.fim();
