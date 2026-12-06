#!/usr/bin/env node
// Conferência automática de co2-mauna-loa — natureza DADO DO MUNDO (skills/slidex-esteira/references/portoes.md).
//
//   node acervo/objetos/co2-mauna-loa/conferir.mjs [--saida <pasta>] [--qualidade ultra|padrao] [--simular-erro]
//
// O que se confere (a verdade é o ARQUIVO da NOAA, não o .dados.js nem os parâmetros):
//   1. fonte: o .txt original existe, o sha256 e a versão batem com o .dados.js (nada editado à mão);
//   2. dado ↔ arquivo: cada mês do .dados.js = a linha do .txt (todas as colunas, sem arredondar);
//   3. malha → dado: o centro de CADA anel da fita, lido de volta pelo inverso do mapa, dá o valor do
//      mês no arquivo (|Δ| ≤ 0,01 ppm e ≤ 0,001 ano), na linha E na espiral, para a média e a tendência;
//      a grade (valores de referência) também volta ao seu valor;
//   4. conferência independente: a média dos 12 meses de cada ano completo = a média anual de OUTRO
//      arquivo da NOAA (co2_annmean_mlo.txt), |Δ| ≤ 0,01 ppm (arredondamento da fonte);
//   5. honestidade: meses de Maunakea e interpolados marcados (cor diferente), nenhum mês faltando ou
//      inventado entre o primeiro e o último; desenho em fração do TEMPO;
//   6. comportamento: poses (estado completo: fim animado = instantâneo), desenhar/enrolar/destacar,
//      âncoras acompanhando a série, nenhum relógio dentro do objeto;
//   7. referências (ferramentas/referencias.mjs).
// --simular-erro troca um valor no .dados.js carregado (+0,5 ppm em 1988-06): a conferência TEM de reprovar.
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarAcervo, relatorio } from '../../ferramentas/encaixe.mjs';
import { conferirReferencias } from '../../ferramentas/referencias.mjs';
import { lerMensal, lerAnual, sha256, origemDoMes } from './dados.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
const qualidade = opt('qualidade', 'ultra');
const simular = args.includes('--simular-erro');
const { THREE, A } = await carregarAcervo([path.join(AQUI, 'co2-mauna-loa.dados.js'), path.join(AQUI, '..', '..', 'geradores', 'serie-temporal.js'), path.join(AQUI, 'co2-mauna-loa.js')]);
const rel = relatorio(saida);
const { log, confere } = rel;
const f3 = (x) => (Math.abs(x) < 1e-4 ? x.toExponential(1) : x.toFixed(4));

log('# Conferência automática · co2-mauna-loa');
log('');
log(`Gerado por \`node acervo/objetos/co2-mauna-loa/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}${simular ? ', **--simular-erro**' : ''}). Natureza: dado do mundo — a verdade é o arquivo da NOAA.`);
log('');

// 1) fonte
const txt = readFileSync(path.join(AQUI, 'dados', 'co2_mm_mlo.txt'), 'utf8');
const txtAnual = readFileSync(path.join(AQUI, 'dados', 'co2_annmean_mlo.txt'), 'utf8');
const D = A.dados['co2-mauna-loa'];
if (simular) { const i = D.meses.findIndex((m) => m[0] === 1988 && m[1] === 6); D.meses[i] = [...D.meses[i]]; D.meses[i][3] += 0.5; }
const versao = (txt.match(/File Creation:\s*(.+)/) || [])[1]?.trim();
log('## 1. Fonte');
log('');
log(`- Arquivo original: \`dados/co2_mm_mlo.txt\` (${D.meta.url}), versão "${versao}"`);
log(`- sha256 do arquivo = o registrado no .dados.js: ${confere(sha256(txt) === D.meta.sha256)} (${D.meta.sha256.slice(0, 16)}…)`);
log(`- versão do arquivo = a registrada: ${confere(versao === D.meta.versao)}`);
log(`- citação e licença registradas: ${confere(Boolean(D.meta.citacao && D.meta.licenca))}`);
log('');

// 2) dado ↔ arquivo
const orig = lerMensal(txt);
let difCol = 0; let difOrigem = 0;
orig.forEach((l, i) => { const m = D.meses[i] || []; l.forEach((x, k) => { if (m[k] !== x) difCol++; }); if (D.origens[i] !== origemDoMes(l)) difOrigem++; });
log('## 2. Dado do objeto = arquivo original');
log('');
log(`- meses: ${D.meses.length} no objeto × ${orig.length} no arquivo: ${confere(D.meses.length === orig.length)}`);
log(`- células diferentes (8 colunas, sem arredondar): ${difCol} ${confere(difCol === 0)}`);
log(`- origem de cada mês (SIO / medido / interpolado / Maunakea) recalculada do arquivo: ${difOrigem} diferentes ${confere(difOrigem === 0)}`);
let buraco = 0;
for (let i = 1; i < orig.length; i++) { const a = orig[i - 1][0] * 12 + orig[i - 1][1]; const b = orig[i][0] * 12 + orig[i][1]; if (b - a !== 1) buraco++; }
log(`- sequência sem mês faltando nem repetido (${orig[0][0]}-${orig[0][1]} → ${orig.at(-1)[0]}-${orig.at(-1)[1]}): ${confere(buraco === 0)}`);
log('');

// 3) malha → dado (centro de cada anel, pelo inverso do mapa com a escala exposta)
const o = A.objetos['co2-mauna-loa'].criar(THREE, { qualidade });
const E = o.escala;
const inv = (x, y, z, forma) => (forma === 'espiral'
  ? { t: E.t0 + ((y + E.H2 / 2) / E.H2) * (E.t1 - E.t0), v: E.vmin + ((Math.hypot(x, z) - E.R0) / E.DR) * (E.vmax - E.vmin) }
  : { t: E.t0 + ((x + E.L / 2) / E.L) * (E.t1 - E.t0), v: E.vmin + ((y + E.H / 2) / E.H) * (E.vmax - E.vmin) });
const lerMalha = (mesh, forma) => {
  // só os anéis dos pontos do dado (a cada `passo` anéis; os do meio são interpolação de desenho)
  const g = mesh.geometry; const P = g.attributes.position.array; const nr = g.userData.porAnel; const n = g.userData.pontos; const ps = g.userData.passo;
  const out = [];
  for (let i = 0; i < n; i++) { let x = 0; let y = 0; let z = 0; for (let k = 0; k < nr; k++) { const j = (i * ps * nr + k) * 3; x += P[j]; y += P[j + 1]; z += P[j + 2]; } out.push(inv(x / nr, y / nr, z / nr, forma)); }
  return out;
};
log('## 3. Malha → dado (cada anel lido de volta em ppm)');
log('');
log('| Parte | Forma | Anéis | máx |Δv| (ppm) | máx |Δt| (ano) | |');
log('|---|---|---|---|---|---|');
for (const forma of ['linha', 'espiral']) {
  o.pose(forma, { instantaneo: true });
  for (const [parte, col] of [['serie', 3], ['tendencia', 4]]) {
    const lido = lerMalha(o.partes[parte], forma);
    let dv = 0; let dt = 0;
    lido.forEach((p, i) => { dv = Math.max(dv, Math.abs(p.v - orig[i][col])); dt = Math.max(dt, Math.abs(p.t - orig[i][2])); });
    log(`| ${parte} | ${forma} | ${lido.length} | ${f3(dv)} | ${f3(dt)} | ${confere(lido.length === orig.length && dv <= 0.01 && dt <= 0.001)} |`);
  }
}
// a grade: cada linha de referência volta ao seu valor (na linha)
o.pose('linha', { instantaneo: true });
const gP = o.partes.grade.geometry.attributes.position.array; let dg = 0;
o.partes.grade.geometry.userData.valores.forEach((v, i) => { for (const j of [i * 6, i * 6 + 3]) dg = Math.max(dg, Math.abs(inv(gP[j], gP[j + 1], gP[j + 2], 'linha').v - v)); });
log(`| grade (${o.partes.grade.geometry.userData.valores.join(', ')} ppm) | linha | — | ${f3(dg)} | — | ${confere(dg <= 0.01)} |`);
log('');

// 4) conferência independente: médias anuais (outro arquivo da mesma fonte)
const anual = lerAnual(txtAnual);
let n4 = 0; let d4 = 0; let pior = null;
for (const [ano, media] of anual) {
  const ms = D.meses.filter((m) => m[0] === ano);
  if (ms.length !== 12) continue;
  const m = ms.reduce((s, x) => s + x[3], 0) / 12; n4++;
  const d = Math.abs(m - media); if (d > d4) { d4 = d; pior = `${ano}: ${m.toFixed(3)} × ${media}`; }
}
log('## 4. Conferência independente: médias anuais (co2_annmean_mlo.txt)');
log('');
log(`- ${n4} anos completos; média dos 12 meses do objeto × média anual publicada: máx |Δ| = ${d4.toFixed(3)} ppm (${pior}) ${confere(n4 > 60 && d4 <= 0.01)}`);
log('');

// 5) honestidade visual
o.pose('linha', { instantaneo: true });
const C = o.partes.serie.geometry.attributes.color.array; const nr = o.partes.serie.geometry.userData.porAnel; const ps = o.partes.serie.geometry.userData.passo;
const cinza = new THREE.Color(A.geradores.serieTemporal.COR.marcado);
let marcadosOk = 0; let marcados = 0;
D.origens.forEach((og, i) => { if (/interpolado|maunakea/.test(og)) { marcados++; const j = i * ps * nr * 3; if (Math.abs(C[j] - cinza.r) < 1e-6 && Math.abs(C[j + 2] - cinza.b) < 1e-6) marcadosOk++; } });
log('## 5. Honestidade');
log('');
log(`- meses de Maunakea ou interpolados pela NOAA marcados em cinza: ${marcadosOk}/${marcados} ${confere(marcados > 0 && marcadosOk === marcados)}`);
o.desenhar(0.5, { instantaneo: true });
const vis = o.partes.serie.geometry.drawRange.count / (nr * 6 * ps) + 1; const tMeio = (E.t0 + E.t1) / 2;
const esperado = D.meses.filter((m) => m[2] <= tMeio).length;
log(`- desenho = fração do TEMPO: desenhar(0,5) mostra ${vis} meses (até ${tMeio.toFixed(2)}; esperado ${esperado}) ${confere(vis === esperado)}`);
log('');

// 6) comportamento
log('## 6. Comportamento');
log('');
const fonteObj = readFileSync(path.join(AQUI, 'co2-mauna-loa.js'), 'utf8') + readFileSync(path.join(AQUI, '..', '..', 'geradores', 'serie-temporal.js'), 'utf8');
log(`- sem relógio dentro do objeto (Date.now / performance.now só em info.ms): ${confere(!/Date\.now\(\)|performance\.now\(\)/.test(fonteObj.replace(/\(typeof performance !== 'undefined' \? performance : Date\)\.now\(\)/g, '')))}`);
for (const p of Object.keys(o.poses)) {
  const o2 = A.objetos['co2-mauna-loa'].criar(THREE, { qualidade: 'padrao' });
  o2.pose('linha', { instantaneo: true }); const d = o2.pose(p); for (let t = 0; t < d + 0.2; t += 1 / 30) o2.atualizar(1 / 30);
  const PA = Float32Array.from(o2.partes.serie.geometry.attributes.position.array); const gA = o2.estado.giro; const dA = o2.partes.serie.geometry.drawRange.count;
  const o3 = A.objetos['co2-mauna-loa'].criar(THREE, { qualidade: 'padrao' }); o3.pose(p, { instantaneo: true });
  let dmax = 0; const PB = o3.partes.serie.geometry.attributes.position.array; for (let j = 0; j < PA.length; j++) dmax = Math.max(dmax, Math.abs(PA[j] - PB[j]));
  const okGiro = o2.estado.velGiro ? true : Math.abs(gA - o3.estado.giro) < 1e-6;
  log(`- pose ${p} (${d} s): fim animado = instantâneo (máx ${dmax.toExponential(1)} mm; desenho ${dA === o3.partes.serie.geometry.drawRange.count ? 'igual' : 'DIFERENTE'}) ${confere(dmax < 0.01 && dA === o3.partes.serie.geometry.drawRange.count && okGiro)}`);
}
o.pose('espiral', { instantaneo: true }); o.grupo.updateMatrixWorld(true);
const a60 = o.ancoras['ano-1960']; const p60 = inv(a60.position.x, a60.position.y, a60.position.z, 'espiral');
const m60 = D.meses.find((m) => m[0] === 1960 && m[1] === 1);
log(`- âncora ano-1960 acompanha a espiral: lida ${p60.v.toFixed(3)} ppm × janeiro/1960 ${m60[3]} ${confere(Math.abs(p60.v - m60[3]) < 0.01)}`);
o.destacar([[1959, 1960]], { instantaneo: true });
const iA = D.meses.findIndex((m) => m[0] === 1959 && m[1] === 6); const iB = D.meses.findIndex((m) => m[0] === 2000 && m[1] === 6);
const lum = (i) => { const j = i * ps * nr * 3; const c = o.partes.serie.geometry.attributes.color.array; return c[j] + c[j + 1] + c[j + 2]; };
log(`- destacar([[1959, 1960]]): 1959 mais claro que 2000 (destacado ${lum(iA).toFixed(2)} × esmaecido ${lum(iB).toFixed(2)}) ${confere(lum(iA) > lum(iB))}`);
const enq = o.enquadramento('espiral');
log(`- enquadramento(espiral) contém a malha: raio ${enq.raio.toFixed(1)} mm ≥ esfera ${o.partes.serie.geometry.boundingSphere.radius.toFixed(1)} mm ${confere(enq.raio >= o.partes.serie.geometry.boundingSphere.radius * 0.95)}`);
log(`- malha: ${Math.round(o.info.triangulos)} triângulos, ${o.info.pontos} pontos do dado, ${o.info.aneis} anéis (${o.info.passo} por intervalo) × ${o.info.porAnel}`);
const oc = o.partes.tendencia.geometry.attributes.color.array; const laranja = new THREE.Color(A.geradores.serieTemporal.COR.tendencia);
log(`- tendência pintada de laranja (não preta): ${confere(Math.abs(oc[0] - laranja.r) < 1e-6 && Math.abs(oc[oc.length - 1] - laranja.b) < 1e-6)}`);
log('');

// 7) referências
const ref = conferirReferencias('co2-mauna-loa', { raiz: path.resolve(AQUI, '..', '..') });
log('## 7. Referências');
log('');
log(`- ${ref.arquivo || 'referencias.md'}: ${confere(ref.ok)} ${ref.resumo || ''}`);
log('');
log(rel.falhas ? `**${rel.falhas} falha(s).**` : 'Tudo verde.');
rel.fim();
