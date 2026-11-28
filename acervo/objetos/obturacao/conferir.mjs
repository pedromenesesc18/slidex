#!/usr/bin/env node
// Conferência automática da obturação (o material obturador preenchendo o canal do dente-36).
//
//   node acervo/objetos/obturacao/conferir.mjs [--saida <pasta>]
//
// Mede a MALHA gerada, nos canais MV, ML e D do 36 (canal natural do modelo; ct = canal − 1 mm):
//   1) API comum e poses; medidas com origem;
//   2) a obturação NÃO SAI DO CANAL: todos os vértices visíveis (cimento, guta, frente) dentro da polpa
//      do dente (campo out[3] < 0), com preenchimento 0,25 / 0,5 / 1, sem e com o corte longitudinal
//      do dente (face cortada achatada no plano);
//   3) o nível: a frente fica no nível pedido (s do trilho) e o fundo no ct;
//   4) vazios: pontos da polpa (≥ 0,02 mm dentro da parede) entre o topo e o ct cobertos pela
//      obturação (cobertura ≥ 99 %, maior vazio);
//   5) cortes com scripts/geometria.py checar (externo = polpa, interno = obturação): 0 % fora.
//   2–5 duas vezes: no canal NATURAL e no canal PREPARADO (gerador de dente: o natural ∪ o volume da lima
//      25/.08 no CT; a obturação com campoCanal = o espaço do canal preparado) → preparo-36-*.png/json.
//      O critério do snapshot aponta "encostado na parede" — é o que uma obturação faz (informativo).
// Saída: <saida>/conferencia.md (+ PNG/JSON dos cortes); código 1 se reprovar.
import path from 'node:path';
import { writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarAcervo, relatorio, coletarVertices, pontos, conferirEncaixe, corte, caminhoSVG, geometriaChecar, planoLongitudinal } from '../../ferramentas/encaixe.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
const GERADOR_DENTE = path.join(AQUI, '..', 'dente', 'dente.js');
const { THREE, A } = await carregarAcervo(['materiais/materiais.js', 'materiais/instrumentos.js', ...(existsSync(GERADOR_DENTE) ? [GERADOR_DENTE] : []), 'dente-36', path.join(AQUI, 'obturacao.js')]);
const rel = relatorio(saida);
const { log, confere } = rel;
const D36 = A.objetos['dente-36']; D36.definirLado('36');
const canais = D36.canais();
const o36 = new Float64Array(D36.NCAMPOS);
const polpaNatural = (x, y, z) => { D36.campo(x, y, z, o36); return o36[3]; };

log('# Conferência automática · obturacao');
log('');
log(`Gerado por \`node acervo/objetos/obturacao/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (malha ultra). Mede a MALHA gerada, nos canais do dente-36 (canal natural do modelo; ct = canal − 1 mm).`);
log('');

// ---------------------------------------------------------------- 1) API, poses, medidas
const ob0 = A.objetos.obturacao.criar(THREE, { qualidade: 'ultra' });
log('## API comum, poses e medidas');
log('');
log(`- Campos: ${['grupo', 'partes', 'poses', 'pose', 'atualizar', 'materiais', 'ancoras', 'medidas', 'info', 'dispose', 'enquadramento', 'seguir', 'preencher', 'cortar'].map((k) => `\`${k}\` ${confere(ob0[k] !== undefined)}`).join(' · ')}`);
log(`- Poses: ${Object.keys(ob0.poses).map((p) => { let ok = true; try { ob0.pose(p, { instantaneo: true }); const d = ob0.pose(p); for (let t = 0; t < d + 0.2; t += 0.1) ob0.atualizar(0.1); ok = ob0.poses[p].preenchimento === undefined || Math.abs(ob0.estado.preenchimento - ob0.poses[p].preenchimento) < 1e-6; } catch (e) { ok = false; } return `\`${p}\` ${confere(ok)}`; }).join(' · ')}`);
log(`- Malha ultra no canal MV (sem seguir: nasce solta, no MV): ${Math.round(ob0.info.triangulos).toLocaleString('pt-BR')} triângulos, ${ob0.info.secoes} seções × ${ob0.info.volta} raios, ${ob0.info.ms} ms; padrão: ${(() => { const p = A.objetos.obturacao.criar(THREE, { qualidade: 'padrao' }); p.aplicar(); return `${Math.round(p.info.triangulos).toLocaleString('pt-BR')} triângulos, ${p.info.ms} ms`; })()}.`);
log('');
log('| Medida | Valor | Origem | |');
log('|---|---|---|---|');
Object.entries(ob0.medidas).forEach(([k, v]) => { if (v && typeof v === 'object' && 'origem' in v) log(`| ${k} | ${v.valor} | ${v.origem} | ${confere(!/TODO/.test(v.origem))} |`); });
log('');

for (const PREP of [false, true]) {
const PFX = PREP ? 'preparo-36' : 'canal-36';
const pP = new Float64Array(D36.NCAMPOS);
const polpa = PREP ? (x, y, z) => { D36.campoCanalPreparado(x, y, z, pP); return pP[3]; } : polpaNatural;
// ---------------------------------------------------------------- 2–4) nos canais
const ob = A.objetos.obturacao.criar(THREE, { qualidade: 'ultra', dente: D36, ...(PREP ? { campoCanal: polpa } : {}) });
const hosp = new THREE.Group(); hosp.add(ob.grupo);
const plano = D36.planoLongitudinal();
log(PREP ? `## Canal PREPARADO (lima ${D36.preparoPadrao().parametros.tamanho}/.0${Math.round(D36.preparoPadrao().parametros.conicidade * 100)} no CT): dentro do canal, nível e vazios` : '## Canal natural: dentro do canal, nível e vazios');
if (PREP) { log(''); log('A obturação recebe `campoCanal: dente.canalPreparado.espaco` (o canal natural ∪ o volume da lima no CT; aqui o campo da espécie, `campoCanalPreparado`, com a configuração padrão do gerador). "Polpa" abaixo = esse espaço do canal.'); }
log('');
log('| Canal | ct / topo | Preenchimento | Corte | Vértices fora da polpa | Folga mínima | Frente (s) medida / pedida | Fundo (s) / ct |');
log('|---|---|---|---|---|---|---|---|');
const cobertura = [];
for (const [cid, cn] of Object.entries(canais)) {
  const info = ob.seguir(cn, { recuo: 1 });
  const tr = ob.construcao.tr;
  for (const t of [0.25, 0.5, 1]) for (const comCorte of [false, true]) {
    ob.cortar(comCorte ? plano : null); ob.preencher(t); hosp.updateMatrixWorld(true);
    const P = coletarVertices(ob.grupo, { em: hosp });
    const r = conferirEncaixe({ pontos: P, camadas: { polpa }, regras: [{ nome: 'dentro da polpa', tipo: 'dentro', camada: 'polpa' }] });
    const d = r.regras[0];
    // nível: s mínimo e máximo dos vértices (amostra 1 em 5), pelo trilho
    let sMin = Infinity; let sMax = -Infinity;
    for (let k = 0; k < P.n; k += 5) { const s = tr.maisProximo([P.xyz[3 * k], P.xyz[3 * k + 1], P.xyz[3 * k + 2]]).s; sMin = Math.min(sMin, s); sMax = Math.max(sMax, s); }
    // com o corte, a seção apical inteira do lado tirado some: aí só "não passa do ct / do nível"
    const nivelOk = comCorte ? sMin > ob.nivel - 0.06 : Math.abs(sMin - ob.nivel) < 0.06;
    const fundoOk = comCorte ? sMax < info.ct + 0.06 : Math.abs(sMax - info.ct) < 0.06;
    log(`| ${cid} | ${info.ct.toFixed(2)} / ${info.topo.toFixed(2)} mm | ${t} | ${comCorte ? 'longitudinal' : '—'} | ${d.violacoes}/${d.n} ${confere(d.ok)} | ${d.folgaMin.toFixed(4)} mm | ${sMin.toFixed(2)} / ${ob.nivel.toFixed(2)} ${confere(nivelOk)} | ${sMax.toFixed(2)} / ${info.ct.toFixed(2)} ${confere(fundoOk)} |`);
  }
  // vazios: pontos da polpa nas seções (grade de 0,01 mm no plano da seção), cheio, sem corte
  ob.cortar(null); ob.preencher(1);
  const C = ob.construcao; let n = 0; let cob = 0; let maior = 0;
  for (let s = C.sTopo + 0.05; s < C.ct - 0.3; s += 0.25) {
    const R = tr.em(s);
    for (let u = -1.4; u <= 1.4; u += 0.01) for (let v = -1.4; v <= 1.4; v += 0.01) {
      const p = [0, 1, 2].map((k) => R.p[k] + u * R.n1[k] + v * R.n2[k]);
      if (polpa(p[0], p[1], p[2]) > -0.02) continue;
      if (Math.abs(tr.maisProximo(p).s - s) > 0.05) continue;   // outro trecho do canal / câmara
      n++;
      const rr = Math.hypot(u, v); const ang = Math.atan2(v, u);
      const lim = ob.raioParede(s, ang) - ob.medidas.folga.valor;
      if (rr <= lim) cob++; else maior = Math.max(maior, rr - lim);
    }
  }
  const pct = (100 * cob) / Math.max(1, n);
  cobertura.push(`| ${cid} | ${n.toLocaleString('pt-BR')} | ${pct.toFixed(2)} % ${confere(pct >= 99)} | ${maior.toFixed(3)} mm |`);
}
log('');
log('- **Fora da polpa**: vértice visível (cimento, guta-percha, tampa da frente) com o campo da polpa do dente ≥ 0 — sairia do canal. Tem de ser 0, também com o corte (a face cortada fica 0,006–0,009 mm à frente do plano, dentro do canal que o plano corta).');
log('- **Frente / fundo**: menor e maior s (comprimento de arco no trilho do canal) dos vértices, contra o nível pedido por `preencher(t)` e o ct (tolerância 0,06 mm). Com o corte, a ponta apical que fica toda do lado tirado some (no D, a calota): ali só se confere que nada passa do ct nem acima do nível.');
log('');
log('Vazios (cheio, sem corte): pontos da polpa a ≥ 0,02 mm da parede, numa grade de 0,01 mm em seções a cada 0,25 mm do topo ao ct − 0,3 mm, cobertos pela obturação:');
log('');
log('| Canal | Pontos | Cobertos | Maior vazio |');
log('|---|---|---|---|');
cobertura.forEach((l) => log(l));
log('');

// conteúdo irrigante (o mesmo canal, uma camada de líquido)
{
  const li = A.objetos.obturacao.criar(THREE, { qualidade: 'padrao', conteudo: 'irrigante', dente: D36, ...(PREP ? { campoCanal: polpa } : {}) });
  const h2 = new THREE.Group(); h2.add(li.grupo); li.seguir(canais.MV, { recuo: 1 }); li.preencher(1); h2.updateMatrixWorld(true);
  const r = conferirEncaixe({ pontos: coletarVertices(li.grupo, { em: h2 }), camadas: { polpa }, regras: [{ tipo: 'dentro', camada: 'polpa' }] });
  log(`- \`conteudo: 'irrigante'\` no MV (uma camada de líquido): ${r.regras[0].violacoes}/${r.regras[0].n} vértices fora da polpa ${confere(r.regras[0].ok)}.`);
  log('');
}

// ---------------------------------------------------------------- 5) cortes com geometria.py
log(PREP ? '## Cortes no canal preparado (scripts/geometria.py checar)' : '## Cortes (scripts/geometria.py checar)');
log('');
const PX = 200; const contornos = {};
const COR = { ob: [226, 112, 60], cim: [236, 226, 204], polpa: [184, 52, 64], dentina: [232, 211, 164], fora: [14, 14, 18] };
for (const [cid, cn] of Object.entries(canais)) {
  ob.cortar(null); ob.seguir(cn, { recuo: 1 }); ob.preencher(1);
  const C = ob.construcao; const tr = C.tr; const folga = ob.medidas.folga.valor; const cim = ob.medidas.cimento.valor;
  // distância assinada (aprox.) até a obturação: pela seção mais próxima do trilho
  const dentroOb = (x, y, z, rec = folga) => {
    const m = tr.maisProximo([x, y, z]); const s = m.s;
    if (s < C.sTopo) return C.sTopo - s; if (s > C.ct) return s - C.ct;
    const R = tr.em(s); const w = [x - R.p[0], y - R.p[1], z - R.p[2]];
    const u = w[0] * R.n1[0] + w[1] * R.n1[1] + w[2] * R.n1[2]; const v = w[0] * R.n2[0] + w[1] * R.n2[1] + w[2] * R.n2[2];
    return Math.hypot(u, v) - (ob.raioParede(s, Math.atan2(v, u)) - rec);
  };
  const planos = [];
  for (const [nome, s] of [['meio', (C.sTopo + C.ct) / 2], ['apical', C.ct - 0.5]]) { const R = tr.em(s); planos.push([nome, { o: R.p, U: R.n1, V: R.n2, meia: 1.0 }]); }
  planos.push(['longitudinal', planoLongitudinal((sx) => tr.em(sx), C.ct, 0.8)]);
  for (const [nome, pl] of planos) {
    const k = `${cid}-${nome}`;
    const cc = corte({ ...pl, px: PX, arquivo: path.join(saida, `${PFX}-${k}.png`), amostrar: (x, y, z, s) => {
      const p = polpa(x, y, z); D36.campo(x, y, z, o36); const den = o36[0]; const e = dentroOb(x, y, z);
      s.externo = p; s.interno = e;
      s.cor = e < 0 ? (dentroOb(x, y, z, folga + cim) < 0 ? COR.ob : COR.cim) : p < 0 ? COR.polpa : den < 0 ? COR.dentina : COR.fora;
    } });
    contornos[k] = { canal: cc.svgExterno, obturacao: cc.svgInterno };
    cc.externo.forEach((r, i) => { contornos[k][`canal${i + 1}`] = caminhoSVG([r]); });
  }
}
writeFileSync(path.join(saida, `${PFX}.json`), JSON.stringify(contornos));
log('| Canal | Corte | Obturação dentro do canal | Critério do snapshot (informativo) |');
log('|---|---|---|---|');
for (const k of Object.keys(contornos)) {
  const [cid, nome] = k.split('-');
  const comps = Object.keys(contornos[k]).filter((x) => /^canal\d+$/.test(x));
  // externo: o anel do canal que contém a peça (no longitudinal o plano pode pegar outro trecho de
  // polpa — câmara, o canal vizinho — como anel à parte; o caminho com todos os anéis vale como hole)
  const tentativas = [...comps, 'canal'].map((x) => geometriaChecar(`${PFX}.json`, `${k}.${x}`, `${k}.obturacao`, { parede: 0, cwd: saida }));
  const g = tentativas.find((x) => x.dentro) || tentativas[tentativas.length - 1];
  log(`| ${cid} | ${nome} | ${g.dentro ? 'sim (0 % fora)' : 'não'}${g.paredeMinPx !== null ? `, parede mínima ${(g.paredeMinPx / PX).toFixed(3)} mm` : ''} ${confere(g.dentro)} | ${g.nada ? 'nada a apontar' : 'aponta (encosta na parede: esperado numa obturação)'} |`);
}
log('');
log(`Cortes para olhar: \`secoes/${PFX}-<canal>-meio.png\`, \`-apical.png\`, \`-longitudinal.png\` (guta-percha em laranja, cimento em creme, ${PREP ? 'canal' : 'polpa'} não preenchido em vermelho, dentina em creme-escuro); contornos em \`secoes/${PFX}.json\`.`);
log('');
}
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Todas as conferências passaram.');
rel.fim();
