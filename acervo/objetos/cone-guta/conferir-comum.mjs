// Conferência comum do gerador cone-guta e dos presets (cone-guta, cone-papel, espacador,
// agulha-irrigacao). Cada objeto tem o seu conferir.mjs, que chama conferirPreset(...) com o preset
// e a pasta de saída dele. Usa o módulo comum ferramentas/encaixe.mjs.
//
// Mede a MALHA gerada (não os parâmetros):
//   1) API comum e poses;
//   2) medidas com origem (tabela com fonte × forma desenhada; reprova com TODO);
//   3) a malha contra a tabela da norma (cones/espaçador: d3, d16, conicidade, D projetado,
//      comprimento; agulha: Ø externo dentro da faixa da ISO 9626, Ø interno ≥ mínimo, janela/boca);
//   4) no dente-36 (canais MV, ML e D, canal NÃO preparado do modelo): tabela "cabe / não cabe"
//      (envelope no fim do trajeto), a escolha (o maior que cabe com folga ≥ 0,05 mm nos três; na
//      agulha, o menor X), a malha da escolha em várias profundidades (nada em esmalte/dentina,
//      ponta na polpa, ponta no CT / a X mm do CT) e cortes com scripts/geometria.py (critério do
//      snapshot); 5) no canal PREPARADO (gerador de dente, lima 25/.08 no CT): cone e papel 25/.08
//      com a forma da lima, espaçador e agulha — encaixe e ponta no alvo. Saída: <saida>/conferencia.md (+ PNG e JSON dos cortes); código 1 se reprovar.
import path from 'node:path';
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarAcervo, relatorio, coletarVertices, pontos, conferirEncaixe, tabelaRegras, corte, caminhoSVG, geometriaChecar, envelopeAoLongo, planoLongitudinal } from '../../ferramentas/encaixe.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const f3 = (v) => (Number.isFinite(v) ? v.toFixed(3) : String(v));
const mmS = (v) => `${v >= 0 ? '' : '−'}${Math.abs(v).toFixed(3)}`;

export async function conferirPreset({ id, preset, saida, arquivo }) {
  const GERADOR_DENTE = path.join(AQUI, '..', 'dente', 'dente.js');
  const { THREE, A } = await carregarAcervo(['materiais/materiais.js', 'materiais/instrumentos.js', path.join(AQUI, 'cone-guta.js'), ...(arquivo ? [arquivo] : []), ...(existsSync(GERADOR_DENTE) ? [GERADOR_DENTE] : []), 'dente-36']);
  const rel = relatorio(saida);
  const { log, confere } = rel;
  const G = A.objetos['cone-guta'];
  const OBJ = A.objetos[id];
  const PR = G.presets[preset];
  const tipo = PR.tipo;
  const criar = (o = {}) => OBJ.criar(THREE, { qualidade: 'ultra', ...o });

  log(`# Conferência automática · ${id}`);
  log('');
  log(`Gerado por \`node acervo/objetos/${id}/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (preset "${preset}" do gerador \`cone-guta\`; malha ultra). Mede a MALHA gerada, não os parâmetros.`);
  log('');

  // ---------------------------------------------------------------- 1) API e poses
  const o = criar();
  log('## API comum e poses');
  log('');
  const campos = ['grupo', 'partes', 'poses', 'pose', 'atualizar', 'materiais', 'ancoras', 'medidas', 'info', 'dispose', 'enquadramento', 'seguir'].concat(tipo === 'cone' && PR.material === 'papel' ? ['umidade'] : []);
  log(`- Campos: ${campos.map((k) => `\`${k}\` ${confere(o[k] !== undefined)}`).join(' · ')}`);
  const resPoses = Object.keys(o.poses).map((p) => {
    let ok = true; let erro = '';
    try { o.pose(p, { instantaneo: true }); o.atualizar(0.016); const d = o.pose(p); for (let t = 0; t < d + 0.2; t += 0.1) o.atualizar(0.1); if (!o.enquadramento(p).raio) throw new Error('sem enquadramento'); } catch (e) { ok = false; erro = ` (${e.message})`; }
    return `\`${p}\` ${confere(ok)}${erro}`;
  });
  log(`- Poses (instantânea, animada e enquadramento): ${resPoses.join(' · ')}`);
  log(`- Malha ultra: ${Math.round(o.info.triangulos).toLocaleString('pt-BR')} triângulos (${o.info.ms} ms); padrão: ${Math.round(criar({ qualidade: 'padrao' }).info.triangulos).toLocaleString('pt-BR')}.`);
  log('');

  // ---------------------------------------------------------------- 2) medidas com origem
  log('## Medidas e origem');
  log('');
  log('| Medida | Valor | Origem | |');
  log('|---|---|---|---|');
  Object.entries(o.medidas).forEach(([k, v]) => {
    if (!v || typeof v !== 'object' || !('origem' in v)) return;
    log(`| ${k} | ${typeof v.valor === 'number' ? f3(v.valor) : v.valor} | ${v.origem} | ${confere(!!v.origem && !/TODO/.test(v.origem))} |`);
  });
  log('');

  // ---------------------------------------------------------------- 3) malha × tabela
  log('## A malha contra a tabela da norma');
  log('');
  // raio por anel da peça reta (revolução: cada anel tem um raio) → interpolado em y
  const perfilMedido = (malha) => {
    const P = malha.geometry.attributes.position.array; const m = new Map();
    for (let v = 0; v < P.length; v += 3) { const k = Math.round(P[v + 1] * 1e5); m.set(k, Math.max(m.get(k) || 0, Math.hypot(P[v], P[v + 2]))); }
    const an = [...m.entries()].map(([k, r]) => [k / 1e5, r]).sort((a, b) => a[0] - b[0]);
    const raio = (y) => { let i = 0; while (i < an.length - 2 && an[i + 1][0] < y) i++; const [y0, r0] = an[i]; const [y1, r1] = an[i + 1]; return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-9, y1 - y0); };
    return { raio, yMax: an[an.length - 1][0], yMin: an[0][0] };
  };
  const T02 = (t) => G.tabela02.find((l) => l[0] === t);
  if (tipo === 'cone' || tipo === 'espacador') {
    const casos = tipo === 'espacador'
      ? [[{ tamanho: 15 }, '15'], [{ tamanho: 25 }, '25 (padrão)'], [{ tamanho: 40 }, '40'], [{ tamanho: 45 }, '45'], [{ tamanho: 25, material: 'niti' }, '25 NiTi']]
      : PR.material === 'papel'
        ? [[{}, '25/.02 (padrão)'], [{ tamanho: 15 }, '15/.02'], [{ tamanho: 60 }, '60/.02'], [{ tamanho: 25, conicidade: 0.04 }, '25/.04']]
        : [[{}, '25/.02 (padrão)'], [{ tamanho: 15 }, '15/.02'], [{ tamanho: 40 }, '40/.02'], [{ tamanho: 80 }, '80/.02'], [{ tamanho: 25, conicidade: 0.04 }, '25/.04'], [{ tamanho: 25, conicidade: 0.06 }, '25/.06'], [{ acessorio: 'M' }, 'acessório M']];
    const nomeD = tipo === 'espacador' ? ['d1', 'd2 (3 mm)', 'd3 (16 mm)'] : ['D', 'd3', 'd16'];
    log(`| Caso | ${nomeD[1]} medido (tabela) | ${nomeD[2]} medido (tabela) | Conicidade medida (3→16 mm) | ${nomeD[0]} projetado (tabela) | Comprimento | Ponta |`);
    log('|---|---|---|---|---|---|---|');
    for (const [op, nome] of casos) {
      const c = criar({ qualidade: 'ultra', ...op });
      const pm = perfilMedido(c.partes.corpo);
      const d3 = 2 * pm.raio(3); const d16 = 2 * pm.raio(16);
      let tab;
      if (op.acessorio) { const a = G.normas.ada57[op.acessorio]; tab = [null, a.d3, a.d16]; } else {
        const tm = op.tamanho ?? PR.tamanho; const cn = op.conicidade ?? PR.conicidade; const l = T02(tm);
        tab = Math.abs(cn - 0.02) < 1e-9 && l ? [l[1], l[2], l[3]] : [tm / 100, tm / 100 + 3 * cn, tm / 100 + 16 * cn];
      }
      const conic = (d16 - d3) / 13; const Dp = d3 - 3 * conic;
      const Desp = op.acessorio ? c.internos.D0 : tab[0];
      const tolMalha = 0.002;   // a malha reproduz o número da tabela (a tolerância da norma é do produto)
      const comp = c.medidas.comprimento.valor;
      const compOk = tipo === 'cone' ? pm.yMax >= 28 - 1e-6 : Math.abs(pm.yMax - (comp + 0.6)) < 0.01;
      const pontaOk = pm.raio(0.001) < 0.03;
      log(`| ${nome} | ${f3(d3)} (${f3(tab[1])}) ${confere(Math.abs(d3 - tab[1]) < tolMalha)} | ${f3(d16)} (${f3(tab[2])}) ${confere(Math.abs(d16 - tab[2]) < tolMalha)} | ${conic.toFixed(4)} | ${f3(Dp)} (${f3(Desp)}) ${confere(Math.abs(Dp - Desp) < tolMalha)} | ${pm.yMax.toFixed(2)} mm ${confere(compOk)} | ${pontaOk ? 'fecha em 0' : '**aberta**'} ${confere(pontaOk)} |`);
      c.dispose();
    }
    log('');
    log(`- Diâmetros pelo raio de cada anel da revolução (peça reta), interpolado em y; tolerância de 0,002 mm entre a malha e o número da tabela. A tolerância da norma (${tipo === 'espacador' ? '±0,02 mm em d2 e d3' : PR.material === 'papel' ? '±0,05 mm até 060, ±0,07 mm de 070 a 140' : '±0,05 mm até 025, ±0,07 mm de 030 a 140, em d16'}) é do produto: a malha fica no valor nominal.`);
    log(`- ${nomeD[0]} projetado = d3 − 3 × conicidade (a ${tipo === 'espacador' ? 'ISO 3630-3 dá d1 como referência' : 'ISO 6877/7551 medem D pela projeção da ponta'}): a ponta arredondada/aguda fica dentro do cone projetado.`);
    log(`- Comprimento: ${tipo === 'cone' ? 'ponta → topo ≥ 28 mm (ISO 6877 e ISO 7551: não menos de 28 mm, salvo indicação do fabricante)' : 'ponta → entrada no cabo (+0,6 mm dentro do cabo): forma desenhada; parte de trabalho ≥ 16 mm (ISO 3630-3, tipo 1) — a conicidade .02 vai até 16 mm'}.`);
    log('');
  } else {
    const N9 = G.normas.iso9626;
    log('| Caso | Ø externo medido (ISO 9626) | Ø interno medido (mínimo ISO 9626) | Ponta | |');
    log('|---|---|---|---|---|');
    for (const [op, nome] of [[{}, '30 G, saída lateral (padrão)'], [{ ponta: 'aberta' }, '30 G, ponta aberta'], [{ calibre: 27 }, '27 G, saída lateral'], [{ calibre: 27, ponta: 'aberta', seringa: false }, '27 G, ponta aberta, sem seringa']]) {
      const c = criar(op);
      const cal = op.calibre ?? PR.calibre; const T = N9[cal];
      const Pc = c.partes.canula.geometry.attributes.position.array; let rMax = 0;
      for (let v = 0; v < Pc.length; v += 3) if (Pc[v + 1] > 2) rMax = Math.max(rMax, Math.hypot(Pc[v], Pc[v + 2]));
      const Pl = c.partes.lumen.geometry.attributes.position.array; let rMin = Infinity; let yMinL = Infinity;
      for (let v = 0; v < Pl.length; v += 3) { rMin = Math.min(rMin, Math.hypot(Pl[v], Pl[v + 2])); yMinL = Math.min(yMinL, Pl[v + 1]); }
      const de = 2 * rMax; const di = 2 * rMin;
      const lateral = (op.ponta ?? PR.ponta) === 'lateral';
      let pontaTxt; let pontaOk;
      if (lateral) {
        // janela: nenhum triângulo da superfície externa dentro da fenda; paredes da janela existem
        const J = c.medidas.ponta.valor; const jan = c.internos && c.partes.janela;
        const I = c.partes.canula.geometry.index.array; let dentro = 0;
        const JN = c.internos.janela; const yw = [JN.de + JN.largura / 2, JN.ate - JN.largura / 2]; const meiaAng = (0.4 * JN.largura) / rMax;
        for (let t = 0; t < I.length; t += 3) {
          let cx = 0; let cy = 0; let cz = 0; for (let k = 0; k < 3; k++) { cx += Pc[3 * I[t + k]]; cy += Pc[3 * I[t + k] + 1]; cz += Pc[3 * I[t + k] + 2]; }
          cx /= 3; cy /= 3; cz /= 3; const ang = Math.atan2(cx, cz);
          if (cy > yw[0] && cy < yw[1] && Math.abs(ang - Math.PI / 2) < meiaAng) dentro++;
        }
        const Pk = c.partes.canula.geometry.attributes.position.array; let yMin = Infinity; for (let v = 0; v < Pk.length; v += 3) yMin = Math.min(yMin, Pk[v + 1]);
        pontaOk = dentro === 0 && !!jan && yMin < 1e-6 && yMinL > 0.1;
        pontaTxt = `fechada (calota até y = ${yMin.toFixed(3)}), lúmen cego a ${yMinL.toFixed(2)} mm, janela aberta (${dentro} triângulos na fenda): ${J}`;
      } else {
        pontaOk = yMinL < 1e-6 && !!c.partes.boca;
        pontaTxt = `aberta (lúmen até y = ${yMinL.toFixed(3)}, boca anelar)`;
      }
      const intMin = T.internoMin.normal;
      log(`| ${nome} | ${de.toFixed(3)} (${T.externo[0].toFixed(3)}–${T.externo[1].toFixed(3)}) ${confere(de >= T.externo[0] && de <= T.externo[1])} | ${di.toFixed(3)} (≥ ${intMin.toFixed(3)}) ${confere(di >= intMin && di < de)} | ${pontaTxt} | ${confere(pontaOk)} |`);
      c.dispose();
    }
    log('');
    log(`- Fonte: ${N9.fonte}. Cor do canhão: ISO 6009 (tabela da família; conferir).`);
    log('');
  }

  // ---------------------------------------------------------------- 4) no dente-36
  const D36 = A.objetos['dente-36']; D36.definirLado('36');
  const canais = D36.canais();
  const o36 = new Float64Array(D36.NCAMPOS); const p36 = new Float64Array(D36.NCAMPOS);
  const CAMADAS = {
    livre: (x, y, z) => { D36.campoAcesso(x, y, z, o36); if (o36[0] > 0) return -Infinity; D36.campo(x, y, z, p36); return p36[3]; },
    polpa: (x, y, z) => { D36.campo(x, y, z, p36); return p36[3]; },
  };
  const RECUO = 1;   // ct = canal − 1 mm (o mesmo da lima; escolha de desenho)
  log('## No canal do dente-36 (`seguir`)');
  log('');
  log(`O 36 com a cavidade de acesso; a peça segue \`dente.canais.<canal>\` pelo trilho do núcleo; CT = comprimento do canal − ${RECUO} mm (escolha de desenho, a mesma da lima). O canal do modelo é o NATURAL (não preparado). Livre = cavidade/fora do dente ou espaço do canal.`);
  log('');
  // folga mínima do ENVELOPE (anéis de 24 pontos) até a parede, com a ponta no alvo; só conta folga a
  // partir de 0,8 mm abaixo da entrada (acima: funil/cavidade, só "livre ou não")
  const folgaEnvelope = (c, cn, opSeguir) => {
    const info = c.seguir(cn, { profundidade: 1, recuo: RECUO, ...opSeguir });
    const sT = info.alvo; const lista = [];
    const yAte = Math.min(c.internos.yFimDeformavel, sT + 2);
    for (let y = 0.02; y < yAte; y += 0.05) {
      const R = c.referencial(sT - y); const r = c.internos.raio(y);
      for (let k = 0; k < 24; k++) { const a = (k / 24) * 2 * Math.PI; lista.push({ p: [0, 1, 2].map((i) => R.p[i] + r * (Math.cos(a) * R.n1[i] + Math.sin(a) * R.n2[i])), s: sT - y }); }
    }
    const r = conferirEncaixe({ pontos: pontos(lista), camadas: CAMADAS, regras: [{ tipo: 'dentro', camada: 'livre', folgaDe: (q) => q.dados.s >= 0.8 }] });
    return r.regras[0].folgaMin;
  };
  const LIMIAR = 0.05;   // folga mínima para "cabe sem encostar" (o critério do snapshot reprova abaixo disso: ver a lima)
  let ESCOLHA;
  if (tipo === 'agulha') {
    // X mínimo (passo 0,5 mm) em que a agulha não prende (folga ≥ 0,05 mm) em cada canal, 30 G e 27 G
    log(`Distância X da ponta da agulha ao CT em que ela **não prende** no canal não preparado do modelo (folga do envelope ≥ ${LIMIAR} mm até a parede), passo de 0,5 mm:`);
    log('');
    log(`| Agulha | ${Object.keys(canais).join(' | ')} | X que serve nos três |`);
    log(`|---|${Object.keys(canais).map(() => '---|').join('')}---|`);
    const tabX = {};
    for (const cal of [30, 27]) {
      const c = criar({ calibre: cal, qualidade: 'rascunho', seringa: false });
      const xs = Object.values(canais).map((cn) => { for (let X = 0; X <= 10; X += 0.5) { if (folgaEnvelope(c, cn, { aquem: X }) >= LIMIAR) return X; } return Infinity; });
      tabX[cal] = Math.max(...xs);
      log(`| ${cal} G | ${xs.map((x) => `${x} mm`).join(' | ')} | ${tabX[cal]} mm |`);
      c.dispose();
    }
    log('');
    ESCOLHA = { calibre: PR.calibre, aquem: tabX[PR.calibre] };
    log(`**Escolha para as prévias e o deck: ${ESCOLHA.calibre} G a ${ESCOLHA.aquem} mm do CT** (o menor X da tabela que serve nos três canais). Preset: aquém = ${PR.aquem} mm ${confere(PR.aquem === ESCOLHA.aquem)}. No canal preparado a agulha vai mais fundo: o X da aula é do autor.`);
    log('');
  } else {
    const tams = tipo === 'espacador' ? [15, 20, 25, 30, 35, 40, 45] : [15, 20, 25, 30, 35, 40];
    const cons = tipo === 'espacador' ? [0.02] : PR.material === 'papel' ? [0.02, 0.04] : [0.02, 0.04, 0.06];
    log(`Tamanhos ${tipo === 'espacador' ? '(ISO 3630-3, .02)' : PR.material === 'papel' ? '(ISO 7551)' : '(ISO 6877)'} que cabem no canal do modelo — folga mínima do ENVELOPE até a parede, com a ponta ${tipo === 'espacador' ? `a ${PR.aquem} mm do CT (escolha de desenho)` : 'no CT'} (negativa = entra na dentina):`);
    log('');
    log(`| ${tipo === 'espacador' ? 'Espaçador' : 'Cone'} | ${Object.keys(canais).join(' | ')} | Cabe nos três | Sem encostar (≥ ${LIMIAR} mm) |`);
    log(`|---|${Object.keys(canais).map(() => '---|').join('')}---|---|`);
    const linhas = [];
    for (const t of tams) for (const cn0 of cons) {
      const c = criar({ tamanho: t, conicidade: cn0, qualidade: 'rascunho' });
      const fs = Object.values(canais).map((cn) => folgaEnvelope(c, cn, {}));
      linhas.push({ t, c: cn0, fs, min: Math.min(...fs) });
      c.dispose();
    }
    const ok = linhas.filter((l) => l.min >= LIMIAR);
    const esc = ok.sort((a, b) => b.t - a.t || b.c - a.c)[0];
    ESCOLHA = { tamanho: esc.t, conicidade: esc.c };
    linhas.sort((a, b) => a.t - b.t || a.c - b.c).forEach((l) => {
      const marca = l === esc ? ' **(escolhida)**' : '';
      log(`| ${l.t}/.0${Math.round(l.c * 100)}${marca} | ${l.fs.map((f) => `${mmS(f)} mm`).join(' | ')} | ${l.min > 0 ? 'sim' : 'não'} | ${l.min >= LIMIAR ? 'sim' : 'não'} |`);
    });
    log('');
    log(`**Escolha para as prévias e o deck: ${ESCOLHA.tamanho}/.0${Math.round(ESCOLHA.conicidade * 100)}** — o maior tamanho (e, nele, a maior conicidade) que cabe nos três canais sem encostar (folga ≥ ${LIMIAR} mm: abaixo disso o critério do snapshot aponta "encostado na parede", como na lima 20/.04). Num canal preparado cabe mais: o tamanho da aula é do autor.`);
    log('');
  }

  // malha da escolha em várias profundidades
  const opEsc = tipo === 'agulha' ? { calibre: ESCOLHA.calibre, aquem: ESCOLHA.aquem } : { tamanho: ESCOLHA.tamanho, conicidade: ESCOLHA.conicidade };
  const c = criar(opEsc);
  const hosp = new THREE.Group(); hosp.add(c.grupo);
  log(`Malha da escolha (ultra): todos os vértices visíveis abaixo de y = 9 mm (acima da face oclusal não há dente)${tipo === 'agulha' ? '; a agulha não pode prender: folga ≥ 0,05 mm da parede (receita 2 do encaixe)' : ''}.`);
  log('');
  log('| Canal | CT / alvo da ponta | Profundidade × giro | Fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) na polpa | Ponta → alvo |');
  log('|---|---|---|---|---|---|---|');
  for (const [cid, cn] of Object.entries(canais)) {
    const info = c.seguir(cn, { profundidade: 0, recuo: RECUO, acima: 9, ...(tipo === 'agulha' ? { aquem: ESCOLHA.aquem } : {}) });
    for (const p of [0, 0.5, 0.75, 1]) for (const rot of tipo === 'agulha' ? [0, 2.1] : [0]) {
      c.estado.profundidade = p; c.estado.rot = rot; c.aplicar(); hosp.updateMatrixWorld(true);
      const P = coletarVertices(c.grupo, { filtro: (q) => !(q.y > 9) });
      const regras = [{ nome: 'livre', tipo: 'dentro', camada: 'livre', folga: tipo === 'agulha' ? 0.05 : 0 }];
      if (c.seguindo.sPonta > 1.2) regras.push({ nome: 'ponta', tipo: 'ponta', camada: 'polpa', pontos: (q) => q.ly >= 0 && q.ly < 1.0 && c.internos.DEFORMAVEIS.includes(q.malha) });
      if (p === 1) {
        const pontaP = c.ancoras.ponta.getWorldPosition(new THREE.Vector3()).toArray();
        regras.push({ nome: 'ponta → alvo', tipo: 'medida', unidade: 'mm', entre: tipo === 'agulha' ? [-0.1, 0.1] : [-0.05, 0.05], valor: () => c.seguindo.trilho.maisProximo(pontaP).s - info.alvo });
      }
      const r = conferirEncaixe({ pontos: P, camadas: CAMADAS, regras });
      const [livre, ponta, med] = [r.regras[0], r.regras.find((x) => x.nome === 'ponta'), r.regras.find((x) => x.tipo === 'medida')];
      const ctTxt = `${info.ct.toFixed(2)} / ${info.alvo.toFixed(2)} mm`;
      log(`| ${cid} | ${ctTxt} | ${p} × ${rot} | ${livre.violacoes}/${livre.n} ${confere(livre.ok)} | ${Number.isFinite(livre.folgaMin) ? `${livre.folgaMin.toFixed(3)} mm` : '— (fora do dente)'} | ${ponta && ponta.aplica ? `${ponta.n - ponta.violacoes}/${ponta.n} ${confere(ponta.ok)}` : '— (acima da entrada)'} | ${med ? `${med.valor >= 0 ? '+' : ''}${med.valor.toFixed(3)} mm ${confere(med.ok)}` : '—'} |`);
    }
  }
  log('');
  log(`- **Fora do espaço livre**: vértice em esmalte ou dentina${tipo === 'agulha' ? ' ou a menos de 0,05 mm da parede (a agulha prenderia)' : ''}. Tem de ser 0. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o alvo.`);
  log(`- **Ponta → alvo**: s da âncora "ponta" no trilho − alvo (${tipo === 'agulha' ? `CT − ${ESCOLHA.aquem} mm; tolerância ±0,1` : tipo === 'espacador' ? `CT − ${PR.aquem} mm; tolerância ±0,05` : 'o CT; tolerância ±0,05'}).`);
  log('');

  // umidade do papel no canal: a frente úmida = o trecho dentro do canal
  if (tipo === 'cone' && PR.material === 'papel') {
    const info = c.seguir(canais.MV, { profundidade: 1, recuo: RECUO });
    c.umidade(1); const fr = c.materiais.corpo.userData.umidade.uUmFrente.value;
    log(`- Umidade no canal MV: \`umidade(1)\` leva a frente úmida a ${fr.toFixed(2)} mm da ponta = o trecho dentro do canal (${c.seguindo.sPonta.toFixed(2)} mm) ${confere(Math.abs(fr - c.seguindo.sPonta) < 1e-6)}; \`umidade(0)\` seca: ${(() => { c.umidade(0); return confere(c.materiais.corpo.userData.umidade.uUmFrente.value < 0); })()}; a faixa de cor do colo molha junto (uniforms compartilhados): ${confere(c.materiais.marca.userData.umidade === c.materiais.corpo.userData.umidade)}. CT ${info.ct.toFixed(2)} mm.`);
    log('');
  }

  // cortes com geometria.py (profundidade 1)
  log('Cortes do envelope da peça e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), ponta no alvo:');
  log('');
  const PX = 200; const contornos = {};
  const COR = { peca: [214, 200, 186], polpa: [184, 52, 64], dentina: [232, 211, 164], fora: [14, 14, 18] };
  const corteCanal = (cid, nome, plano, envelope) => {
    const k = `${cid}-${nome}`;
    const cc = corte({ ...plano, px: PX, arquivo: path.join(saida, `canal-36-${k}.png`), amostrar: (x, y, z, s) => { D36.campo(x, y, z, p36); const pol = p36[3]; const den = p36[0]; const e = envelope(x, y, z); s.externo = pol; s.interno = e; s.cor = e < 0 ? COR.peca : pol < 0 ? COR.polpa : den < 0 ? COR.dentina : COR.fora; } });
    contornos[k] = { canal: cc.svgExterno, peca: cc.svgInterno };
    cc.externo.forEach((r, i) => { contornos[k][`canal${i + 1}`] = caminhoSVG([r]); });
  };
  for (const [cid, cn] of Object.entries(canais)) {
    const info = c.seguir(cn, { profundidade: 1, recuo: RECUO, ...(tipo === 'agulha' ? { aquem: ESCOLHA.aquem } : {}) });
    c.estado.rot = 0; c.aplicar();
    const sT = info.alvo;
    const envelope = envelopeAoLongo((y) => c.referencial(sT - y).p.slice(), c.internos.raio, { ate: Math.min(c.internos.yFimDeformavel, sT + 2) });
    for (const [nome, y] of [['ponta', 0.25], ['meio', sT * 0.5]]) { const R = c.referencial(sT - y); corteCanal(cid, nome, { o: R.p, U: R.n1, V: R.n2, meia: 1.0 }, envelope); }
    const pl = planoLongitudinal((sx) => c.referencial(sx), sT, 0.6);
    const yC = c.referencial(0.8);
    const abaixo = (x, y, z) => (x - yC.p[0]) * yC.t[0] + (y - yC.p[1]) * yC.t[1] + (z - yC.p[2]) * yC.t[2];
    corteCanal(cid, 'longitudinal', pl, (x, y, z) => Math.max(envelope(x, y, z), 0.15 - abaixo(x, y, z)));
  }
  writeFileSync(path.join(saida, 'canal-36.json'), JSON.stringify(contornos));
  log('| Canal | Corte | Peça dentro do canal | Critério do snapshot |');
  log('|---|---|---|---|');
  for (const k of Object.keys(contornos)) {
    const [cid, nome] = k.split('-');
    const comps = Object.keys(contornos[k]).filter((x) => /^canal\d+$/.test(x));
    // externo: o anel do canal que contém a peça (no longitudinal o plano pode pegar outro trecho de
  // polpa — câmara, o canal vizinho — como anel à parte; o caminho com todos os anéis vale como hole)
  const tentativas = [...comps, 'canal'].map((x) => geometriaChecar('canal-36.json', `${k}.${x}`, `${k}.peca`, { parede: 0, cwd: saida }));
  const g = tentativas.find((x) => x.dentro) || tentativas[tentativas.length - 1];
    log(`| ${cid} | ${nome}${nome === 'longitudinal' ? ' (abaixo da entrada)' : ''} | ${g.dentro ? 'sim' : 'não'}${g.paredeMinPx !== null ? `, folga ${(g.paredeMinPx / PX).toFixed(3)} mm` : ''} ${confere(g.dentro)} | ${g.nada ? 'nada a apontar' : '**achado**'} ${confere(g.nada)} |`);
  }
  log('');
  log(`Cortes para olhar: \`secoes/canal-36-<canal>-ponta.png\`, \`-meio.png\`, \`-longitudinal.png\` (peça em bege, polpa em vermelho, dentina em creme); contornos em \`secoes/canal-36.json\`.`);
  log('');
  // ---------------------------------------------------------------- 5) no canal PREPARADO (25/.08)
  // Decisão do autor (2026-11-28): lima e cone iguais, 25/.08. O canal preparado do gerador de dente
  // (campoCanalPreparado: o natural ∪ o volume da lima 25/.08 com a ponta no CT) é o hospedeiro.
  if (D36.preparoPadrao) {
    const GP = D36.preparoPadrao(); const CFG = GP.parametros;
    const pP = new Float64Array(D36.NCAMPOS);
    const canalP = (x, y, z) => D36.espacoCanalPreparado(x, y, z);
    const CAM_P = { livre: (x, y, z) => { D36.campoAcesso(x, y, z, o36); if (o36[0] > 0) return -Infinity; return canalP(x, y, z); }, canal: canalP };
    const nomeLima = `${CFG.tamanho}/.0${Math.round(CFG.conicidade * 100)}`;
    // o que entra no canal preparado (escolha documentada na ficha de cada objeto)
    const NO_PREPARO = tipo === 'agulha' ? { op: { calibre: PR.calibre, aquem: PR.aquem }, nome: `${PR.calibre} G a ${PR.aquem} mm do CT`, folga: 0.05 }
      : tipo === 'espacador' ? { op: { tamanho: PR.tamanho }, nome: `${PR.tamanho} (.02) a ${PR.aquem} mm do CT`, folga: 0.05 }
        : { op: { tamanho: CFG.tamanho, conicidade: CFG.conicidade, diametroMax: CFG.diametroMax }, nome: `${nomeLima} (Ø máx. ${CFG.diametroMax} mm, o da lima)`, folga: 0 };
    log(`## No canal PREPARADO do dente-36 (lima ${nomeLima} no CT)`);
    log('');
    log(`O canal preparado do gerador de dente (\`preparar('preparo')\`: o canal natural ∪ o volume da lima ${nomeLima} com a ponta no CT = canal − ${CFG.recuo} mm, folga de ${CFG.folga} mm no raio). Peça: **${NO_PREPARO.nome}**. Livre = cavidade/fora do dente ou espaço do canal preparado${NO_PREPARO.folga ? `, com ${NO_PREPARO.folga} mm de folga (não prende)` : ''}.`);
    log('');
    const cP = criar(NO_PREPARO.op);
    if (tipo === 'cone') {
      // mesma forma que a lima: diâmetro do cone (malha) × diâmetro da lima (envelope do preparo) na mesma
      // distância da ponta, ambos com a ponta no CT
      const env = D36.envelopeLima(CFG); const pm = perfilMedido(cP.partes.corpo);
      let dMax = 0; let yMax = 0;
      for (let y = 0.3; y <= 16; y += 0.05) { const d = Math.abs(2 * pm.raio(y) - 2 * env.raio(y)); if (d > dMax) { dMax = d; yMax = y; } }
      const tolN = PR.material === 'papel' ? 0.05 : 0.05;   // ISO 6877 (≤ 025) e ISO 7551 (≤ 060): ±0,05 mm
      log(`- Mesma forma que a lima ${nomeLima}: diferença de diâmetro cone × lima, da ponta (0,3 mm) a 16 mm, ambos com a ponta no CT: máx. ${dMax.toFixed(3)} mm (a ${yMax.toFixed(2)} mm da ponta) ${confere(dMax <= tolN)} — tolerância da norma ±${tolN} mm (${PR.material === 'papel' ? 'ISO 7551' : 'ISO 6877'}). (A lima tem D0 = 0,25 mm a ${env.Lt.toFixed(3)} mm da ponta, no fim da ponta inativa; o cone, na ponta: ${(CFG.conicidade * env.Lt).toFixed(3)} mm a mais no mesmo nível.)`);
      log('');
    }
    const hP = new THREE.Group(); hP.add(cP.grupo);
    log('| Canal | CT / alvo | Profundidade | Fora do espaço livre | Folga mínima no canal | Ponta (1 mm) no canal | Ponta → alvo |');
    log('|---|---|---|---|---|---|---|');
    for (const [cid, cn] of Object.entries(canais)) {
      const info = cP.seguir(cn, { profundidade: 0, recuo: CFG.recuo, acima: 9, ...(tipo === 'agulha' ? { aquem: PR.aquem } : {}) });
      for (const p of [0.5, 1]) {
        cP.estado.profundidade = p; cP.estado.rot = 0; cP.aplicar(); hP.updateMatrixWorld(true);
        const P = coletarVertices(cP.grupo, { filtro: (q) => !(q.y > 9) });
        const regras = [{ nome: 'livre', tipo: 'dentro', camada: 'livre', folga: NO_PREPARO.folga }];
        // ponta (1 mm) no canal, depois que entrou nele (a agulha, aquém do CT, ainda está na cavidade na metade)
        if (cP.seguindo.sPonta > 1.2) regras.push({ nome: 'ponta', tipo: 'ponta', camada: 'canal', pontos: (q) => q.ly >= 0 && q.ly < 1.0 && cP.internos.DEFORMAVEIS.includes(q.malha) });
        if (p === 1) { const pt = cP.ancoras.ponta.getWorldPosition(new THREE.Vector3()).toArray(); regras.push({ nome: 'alvo', tipo: 'medida', unidade: 'mm', entre: tipo === 'agulha' ? [-0.1, 0.1] : [-0.05, 0.05], valor: () => cP.seguindo.trilho.maisProximo(pt).s - info.alvo }); }
        const r = conferirEncaixe({ pontos: P, camadas: CAM_P, regras });
        const livre = r.regras[0]; const ponta = r.regras.find((x) => x.nome === 'ponta') || { aplica: false }; const med = r.regras.find((x) => x.tipo === 'medida');
        log(`| ${cid} | ${info.ct.toFixed(2)} / ${info.alvo.toFixed(2)} mm | ${p} | ${livre.violacoes}/${livre.n} ${confere(livre.ok)} | ${Number.isFinite(livre.folgaMin) ? `${livre.folgaMin.toFixed(3)} mm` : '—'} | ${ponta.aplica ? `${ponta.n - ponta.violacoes}/${ponta.n} ${confere(ponta.ok)}` : '—'} | ${med ? `${med.valor >= 0 ? '+' : ''}${med.valor.toFixed(3)} mm ${confere(med.ok)}` : '—'} |`);
      }
    }
    log('');
    cP.dispose();
  }
  log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
  rel.gravar();
  console.log(`ESCOLHA ${JSON.stringify(ESCOLHA)}`);
  return { falhas: rel.falhas, escolha: ESCOLHA, fim: rel.fim };
}
