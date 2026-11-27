#!/usr/bin/env node
// Prévia PNG de um objeto do acervo (acervo/ver.html) ou de um slide de deck, em qualidade ultra.
//
//   node acervo/ferramentas/previa.mjs objeto <id> [--pose <pose>] [--saida previa.png] [--largura 1600] [--giro 0.6] [--tema claro]
//     qualquer objeto do catálogo (catalogo.js): o ver.html carrega os materiais, as dependências e as
//     malhas pré-geradas dele; sem --pose, a primeira pose do objeto (ou "inteiro", se houver).
//     --extra "k=v&…": parâmetros a mais do ver.html (vista=oclusal, abrir=0.4, canal=MV…).
//     Item externo (acervo/externos/<id>/) ainda fora do catálogo: a entrada vem de
//     externos/<id>/catalogo.entrada.json (injetada só nesta prévia) e a saída padrão é externos/<id>/previa.png.
//   node acervo/ferramentas/previa.mjs deck <pasta-do-deck> --slide 3 [--passos 0] [--saida s3.png] [--largura 2560]
//
// Sem GPU (este ambiente de QA), o Chromium usa SwiftShader: lento e com AO/DOF/bloom no mesmo
// algoritmo, mas sem a nitidez nem o tempo real de uma GPU. A qualidade final só aparece numa GPU.
// Força ?qualidade=ultra (o deck cai para padrão sozinho numa GPU de software).
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launchBrowser } from '../../scripts/lib.mjs';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const [modo, alvo] = args;
if (!['objeto', 'deck'].includes(modo) || !alvo) { console.error('Uso: previa.mjs objeto <id> | deck <pasta> --slide N'); process.exit(1); }
const largura = Number(opt('largura', 1600));
const altura = Math.round((largura * 9) / 16);
const qualidade = opt('qualidade', 'ultra');
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: largura, height: altura } });
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let saida;
const t0 = Date.now();
if (modo === 'objeto') {
  // item externo fora do catálogo: injeta a entrada dele no catálogo que o ver.html lê (só nesta página)
  const entradaExt = path.join(ACERVO, 'externos', alvo, 'catalogo.entrada.json');
  const noCatalogo = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8')).objetos.some((o) => o.id === alvo);
  const externo = !noCatalogo && existsSync(entradaExt);
  if (externo) {
    const entrada = JSON.parse(readFileSync(entradaExt, 'utf8'));
    await page.addInitScript((e) => {
      const A = (window.SlidexAcervo = window.SlidexAcervo || {}); let cat;
      Object.defineProperty(A, 'catalogo', { configurable: true, get: () => cat, set: (v) => { cat = v; if (!v.objetos.some((o) => o.id === e.id)) v.objetos.push(e); } });
    }, entrada);
  }
  saida = path.resolve(opt('saida', path.join(ACERVO, externo ? 'externos' : 'objetos', alvo, 'previa.png')));
  const qs = new URLSearchParams({ obj: alvo, qualidade, limpo: '', parado: '', giro: opt('giro', '0.6') });
  if (opt('pose')) qs.set('pose', opt('pose'));
  if (opt('tema')) qs.set('tema', opt('tema'));
  // parâmetros extras do ver.html (ex.: --extra "vista=oclusal" ou "canal=MV&profundidade=1&tamanho=20&conicidade=0.04")
  if (opt('extra')) new URLSearchParams(opt('extra')).forEach((v, k) => qs.set(k, v));
  await page.goto(`file://${path.join(ACERVO, 'ver.html')}?${qs}`);
  await page.waitForFunction(() => window.acervoVer || window.acervoVerErro, null, { timeout: 300000 });
  if (await page.evaluate(() => window.acervoVerErro)) { console.error(`"${alvo}" não está no catálogo (acervo/catalogo.json → node acervo/ferramentas/indice.mjs)`); await browser.close(); process.exit(1); }
  await page.waitForTimeout(Number(opt('espera', 5000)));
} else {
  saida = path.resolve(opt('saida', `slide${opt('slide', 1)}.png`));
  const n = Number(opt('slide', 1));
  // #n abre direto no slide n (1 = capa); os passos avançam pelo teclado, como o apresentador
  await page.goto(`file://${path.resolve(alvo, 'index.html')}?qualidade=${qualidade}#${n}`);
  await page.waitForFunction(() => window.Slidex && document.querySelector('.sx-world canvas'), null, { timeout: 180000 });
  await page.waitForTimeout(4000);
  for (let k = 0; k < Number(opt('passos', 0)); k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(1500); }
  await page.waitForTimeout(Number(opt('espera', 9000)));
}
await page.screenshot({ path: saida, timeout: 900000 });
console.log(`${saida} (${largura}×${altura}, ${qualidade}, ${((Date.now() - t0) / 1000).toFixed(0)} s)${erros.length ? `\nerros: ${erros.join(' | ')}` : ''}`);
await browser.close();
