#!/usr/bin/env node
// Conferência automática da seringa carpule: mede a MALHA gerada e compara com as normas.
//
//   node acervo/objetos/seringa-carpule/conferir.mjs [--saida acervo/objetos/seringa-carpule/secoes]
//
// Tubete (ISO 11040-1): Ø externo, comprimento, gargalo, colar; volume da solução (1,8 mL).
// Agulha (ISO 9626): Ø externo e interno da cânula, comprimento exposto, bisel.
// Encaixes (montada): o tubete não encosta no corpo (folga pelo campo de distância do corpo), cabe
// pela janela de carga, a ponta traseira da agulha passa o diafragma e fica no gargalo, o arpão
// crava no êmbolo; na aspiração o êmbolo recua junto com o arpão.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ACERVO = path.resolve(AQUI, '..', '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
mkdirSync(saida, { recursive: true });

const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'), ctx);
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, ctx.window.SLIDEX_THREE_SRC);
const THREE = await import(tmp);
globalThis.performance = globalThis.performance || { now: () => Date.now() };
['nucleo/nucleo.js', 'materiais/instrumentos.js', 'objetos/seringa-carpule/seringa-carpule.js'].forEach((f) => vm.runInThisContext(readFileSync(path.join(ACERVO, f), 'utf8')));
const A = globalThis.SlidexAcervo;
const S = A.objetos['seringa-carpule'];

const linhas = [];
const log = (s = '') => { console.log(s); linhas.push(s); };
let falhas = 0;
const ok = (c) => { if (!c) falhas++; return c ? 'OK' : '**FALHA**'; };
const f3 = (v) => v.toFixed(3);

// vértices de uma parte em coordenadas do MODELO (antes de centralizar)
function pontos(o, nome) {
  const m = o.partes[nome]; m.updateWorldMatrix(true, false);
  const inv = new THREE.Matrix4().copy(o.modelo.matrixWorld).invert();
  const M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
  const P = m.geometry.attributes.position; const v = new THREE.Vector3(); const out = [];
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); out.push([v.x, v.y, v.z]); }
  return out;
}
const raioX = (p) => Math.hypot(p[1], p[2]);

log('# Conferência automática · seringa-carpule');
log('');
log(`Gerado por \`node acervo/objetos/seringa-carpule/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)}. Mede a MALHA gerada (qualidade ultra, pose montada), não os parâmetros.`);
log('');
for (const [agulha, calibre] of [['longa', 27], ['curta', 30]]) {
  const o = S.criar(THREE, { qualidade: 'ultra', agulha, calibre });
  o.pose('montada', { instantaneo: true }); o.grupo.updateMatrixWorld(true);
  const T = o.medidas.tubete;
  if (agulha === 'longa') {
    const vid = pontos(o, 'vidro');
    const x0 = Math.min(...vid.map((p) => p[0])); const x1 = Math.max(...vid.map((p) => p[0]));
    const odMax = 2 * Math.max(...vid.map(raioX));
    const naFaixa = (a, b) => 2 * Math.max(0, ...vid.filter((p) => p[0] > x0 + a && p[0] < x0 + b).map(raioX));
    const gargalo = 2 * Math.min(...vid.filter((p) => p[0] > x0 + T.comprimento - T.gargaloComp + 0.3 && p[0] < x0 + T.comprimento - T.alturaColar - 0.5).map(raioX));
    const colar = naFaixa(T.comprimento - T.alturaColar + 0.4, T.comprimento - 0.4);
    log('## Tubete (ISO 11040-1:2015, figura 1)');
    log('');
    log('| Medida | Malha | Norma | |');
    log('|---|---|---|---|');
    log(`| Ø externo (corpo) | ${f3(odMax)} | 8,65 ± 0,1 | ${ok(Math.abs(odMax - 8.65) <= 0.1)} |`);
    log(`| Comprimento do cilindro de vidro | ${f3(x1 - x0)} | 62,4 ± 0,4 | ${ok(Math.abs(x1 - x0 - 62.4) <= 0.4)} |`);
    log(`| Ø do gargalo | ${f3(gargalo)} | 5,5 ± 0,25 | ${ok(Math.abs(gargalo - 5.5) <= 0.25)} |`);
    log(`| Ø do colar | ${f3(colar)} | 7,15 ± 0,2 | ${ok(Math.abs(colar - 7.15) <= 0.2)} |`);
    const rol = pontos(o, 'rolha'); const rolR = 2 * Math.max(...rol.map(raioX));
    log(`| Ø do êmbolo de borracha (= Ø interno do vidro) | ${f3(rolR)} | 6,85 ± 0,1 (Ø interno) | ${ok(Math.abs(rolR - 6.85) <= 0.1)} |`);
    log(`| Volume da solução (êmbolo → fim do gargalo, Ø interno 6,85, boca 3,15) | ${T.volumeSolucaoCalculado_mL.toFixed(2)} mL | 1,8 mL (nominal) | ${ok(Math.abs(T.volumeSolucaoCalculado_mL - 1.8) <= 0.05)} |`);
    log('');
    // encaixes
    const corpoD = (p) => { const out = new Float64Array(1); S.campoCorpo(p[0], p[1], p[2], out); return out[0]; };
    const folga = Math.min(...vid.filter((_, i) => i % 3 === 0).map(corpoD));
    const sel = pontos(o, 'selo'); const folgaSelo = Math.min(...sel.filter((_, i) => i % 2 === 0).map(corpoD));
    const can = pontos(o, 'canula');
    const xTras = Math.min(...can.map((p) => p[0]));
    const xDia = Math.max(...pontos(o, 'diafragma').map((p) => p[0]));
    const rTras = Math.max(...can.filter((p) => p[0] < xTras + 2).map(raioX));
    const harp = pontos(o, 'arpao'); const xHarp = Math.max(...harp.map((p) => p[0]));
    const xRolha0 = Math.min(...rol.map((p) => p[0])); const xRolha1 = Math.max(...rol.map((p) => p[0]));
    const janelaCorda = 2 * 4.7 * Math.sin(o.medidas.seringa.janela.meiaAbertura);
    log('## Encaixes (pose montada)');
    log('');
    log('| Conferência | Valor | |');
    log('|---|---|---|');
    log(`| Folga mínima vidro × corpo (campo de distância do corpo nos vértices do vidro) | ${f3(folga)} mm | ${ok(folga > 0)} |`);
    log(`| Folga mínima selo × corpo | ${f3(folgaSelo)} mm | ${ok(folgaSelo > 0)} |`);
    log(`| Corda da janela de carga × Ø do tubete | ${f3(janelaCorda)} > 8,65 | ${ok(janelaCorda > 8.65)} |`);
    log(`| Ponta traseira da agulha além do diafragma (dentro do gargalo) | ${f3(xDia - xTras)} mm | ${ok(xDia - xTras > 0.5 && xDia - xTras < 5)} |`);
    log(`| Ponta traseira cabe na boca (Ø 3,15) | Ø ${f3(2 * rTras)} | ${ok(2 * rTras < 3.15)} |`);
    log(`| Arpão cravado no êmbolo (ponta dentro da borracha) | ${f3(xHarp - xRolha0)} mm de ${f3(xRolha1 - xRolha0)} | ${ok(xHarp > xRolha0 + 1 && xHarp < xRolha1 - 2)} |`);
    // aspiração: o êmbolo recua junto
    o.pose('aspirando', { instantaneo: true }); o.grupo.updateMatrixWorld(true);
    const rolA = pontos(o, 'rolha'); const harpA = pontos(o, 'arpao');
    const dR = Math.min(...rolA.map((p) => p[0])) - xRolha0; const dH = Math.max(...harpA.map((p) => p[0])) - xHarp;
    log(`| Aspiração: êmbolo recua com o arpão | êmbolo ${f3(dR)} mm, arpão ${f3(dH)} mm | ${ok(dR < -1 && Math.abs(dR - dH) < 1e-3)} |`);
    log('');
  }
  // agulha
  o.pose('montada', { instantaneo: true }); o.grupo.updateMatrixWorld(true);
  const can = pontos(o, 'canula'); const ch = pontos(o, 'canhao');
  const xFrente = Math.max(...ch.map((p) => p[0]));
  const meio = can.filter((p) => p[0] > xFrente + 3 && p[0] < xFrente + 6);
  const rs = meio.map(raioX); const od = 2 * Math.max(...rs); const id = 2 * Math.min(...rs);
  const xPonta = Math.max(...can.map((p) => p[0]));
  const ag = S.medidas.agulhas[calibre];
  const comp = xPonta - xFrente;
  const xBisel = Math.max(...can.filter((p) => p[0] > xPonta - 4 && p[1] > o.medidas.agulha.diametroExterno / 2 - 0.005).map((p) => p[0]));   // calcanhar: o ponto mais à frente da geratriz de cima
  log(`## Agulha ${agulha}, ${calibre} G (ISO 9626:2016)`);
  log('');
  log('| Medida | Malha | Referência | |');
  log('|---|---|---|---|');
  log(`| Ø externo da cânula | ${f3(od)} | ${ag.ext[0].toFixed(3)}–${ag.ext[1].toFixed(3)} (ISO 9626) | ${ok(od >= ag.ext[0] - 1e-3 && od <= ag.ext[1] + 1e-3)} |`);
  log(`| Ø interno da cânula | ${f3(id)} | ≥ ${ag.intMin.toFixed(3)} (parede normal, ISO 9626) | ${ok(id >= ag.intMin - 1e-3)} |`);
  log(`| Comprimento exposto (canhão → ponta) | ${comp.toFixed(2)} | ${o.medidas.agulha.comprimento} (usual, Malamed; a malha mede do bico do canhão) | ${ok(Math.abs(comp - o.medidas.agulha.comprimento) < 0.1)} |`);
  log(`| Comprimento do bisel (calcanhar → ponta) | ${(xPonta - xBisel).toFixed(2)} | ~ Ø/tan 15° = ${(od / Math.tan(Math.PI / 12)).toFixed(2)} (forma desenhada) | ${ok(Math.abs(xPonta - xBisel - od / Math.tan(Math.PI / 12)) < 0.15)} |`);
  log(`| Cor do canhão (ISO 6009) | ${o.medidas.agulha.corCanhao} | 27 G cinza · 30 G amarelo (conferir com a norma) | |`);
  log('');
  o.dispose();
}
log(falhas ? `**${falhas} falha(s).**` : 'Todas as conferências passaram.');
writeFileSync(path.join(saida, 'conferencia.md'), `${linhas.join('\n')}\n`);
process.exit(falhas ? 1 : 0);
