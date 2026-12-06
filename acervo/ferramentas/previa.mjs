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
//   node acervo/ferramentas/previa.mjs cena <id> [--dente dente-36|dente-46|ambos] [--passo N] [--saida <pasta>]
//        [--qualidade padrao|ultra] [--largura 1280] [--opcoes '{"canal":"ML"}'] [--direcao 0,1,0.01 --cima 0,0,-1]
//     CENA PRONTA (acervo/cenas/catalogo.json): monta a cena num deck temporário (new-deck + usar.mjs
//     cena:<id>, como uma aula faria), aplica cada passo (instantâneo: o estado completo) e fotografa
//     com a câmera do enquadramento sugerido pela cena. Saída: <pasta>/<dente>-<n>-<passo>.jpg (JPEG q 85:
//     são muitas) (padrão: acervo/cenas/<id>/previas/) e, sem --passo, previa.jpg (o último passo no 36).
//     Qualidade padrão aqui: padrao (são muitas imagens; --qualidade ultra para a vitrine).
//
// GPU de verdade: SLIDEX_GPU=1 (ou --gpu); o log mostra o renderer (scripts/lib.mjs → argsGL).
// Sem GPU (este ambiente de QA), o Chromium usa SwiftShader: lento e com AO/DOF/bloom no mesmo
// algoritmo, mas sem a nitidez nem o tempo real de uma GPU. A qualidade final só aparece numa GPU.
// Força ?qualidade=ultra (o deck cai para padrão sozinho numa GPU de software).
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, launchBrowser, argsGL, rendererGL } from '../../scripts/lib.mjs';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const [modo, alvo] = args;
if (!['objeto', 'deck', 'cena'].includes(modo) || !alvo) { console.error('Uso: previa.mjs objeto <id> | deck <pasta> --slide N | cena <id> [--dente …]'); process.exit(1); }
const largura = Number(opt('largura', modo === 'cena' ? 1280 : 1600));
const altura = Math.round((largura * 9) / 16);
const qualidade = opt('qualidade', modo === 'cena' ? 'padrao' : 'ultra');
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium, { args: argsGL() });
const page = await browser.newPage({ viewport: { width: largura, height: altura } });
console.log(`renderer: ${await rendererGL(page)}`);
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let saida;
const t0 = Date.now();
if (modo === 'cena') {
  const { mkdtempSync, writeFileSync, rmSync, mkdirSync, copyFileSync } = await import('node:fs');
  const os = await import('node:os');
  const { execFileSync } = await import('node:child_process');
  const RAIZ = path.resolve(ACERVO, '..');
  const cat = JSON.parse(readFileSync(path.join(ACERVO, 'cenas', 'catalogo.json'), 'utf8'));
  const entrada = cat.cenas.find((c) => c.id === alvo);
  if (!entrada) { console.error(`cena "${alvo}" não está em acervo/cenas/catalogo.json (${cat.cenas.map((c) => c.id).join(', ')})`); await browser.close(); process.exit(1); }
  const dentes = opt('dente', 'ambos') === 'ambos' ? entrada.dentes : [opt('dente')];
  const pasta = path.resolve(opt('saida', path.join(ACERVO, 'cenas', alvo, 'previas')));
  mkdirSync(pasta, { recursive: true });
  const tmp = mkdtempSync(path.join(os.tmpdir(), `slidex-previa-cena-${alvo}-`));
  execFileSync(process.execPath, [path.join(RAIZ, 'scripts', 'new-deck.mjs'), tmp, '--theme', 'keynote', '--title', `Prévia ${alvo}`, '--force'], { stdio: 'ignore' });
  const tags = execFileSync(process.execPath, [path.join(ACERVO, 'ferramentas', 'usar.mjs'), tmp, `cena:${alvo}`, '--dente', dentes.join(',')]).toString().split('\n').filter((l) => l.startsWith('<script'));
  const extra = opt('opcoes', '{}');
  // --direcao x,y,z e --cima x,y,z: outra vista (referencial do grupo da cena; ex.: oclusal 0,1,0.001 e cima 0,0,1)
  const vista = JSON.stringify({ direcao: opt('direcao') ? opt('direcao').split(',').map(Number) : null, cima: opt('cima') ? opt('cima').split(',').map(Number) : null });
  // um deck de um slide: a cena montada no dente pedido; window.acervoPrevia.ir(passo) aplica o estado
  writeFileSync(path.join(tmp, 'index.html'), `<!doctype html><html lang="pt-BR" data-theme="keynote"><head><meta charset="utf-8">
<link rel="stylesheet" href="slidex/slidex.css"><link rel="stylesheet" href="slidex/themes/keynote.css">
<style>.sx-slide[data-world]{background:transparent}.sx-counter,.sx-progress{display:none}</style></head><body>
<main class="sx-deck" data-quality="ultra"><div class="sx-world" data-scene="previa" data-loop="nenhum"></div><section class="sx-slide" data-world></section></main>
<script src="slidex/slidex.js"></script>
${tags.join('\n')}
<script>
Slidex.scene('previa', (api) => {
  const { THREE, camera } = api; const AC = window.SlidexAcervo; const FOV = 22;
  camera.fov = FOV; camera.near = 1; camera.far = 4000; camera.updateProjectionMatrix();
  const render = AC.render.instalar(api, { preset: { dof: false }, ao: { raio: 1.2 } });
  const luz = AC.luz.estudio(api, { tema: 'escuro', sombras: render.preset.sombras, raio: 16 });
  const dente = new URLSearchParams(location.search).get('dente');
  const c = AC.cenas[${JSON.stringify(alvo)}].montar(api, { dente, qualidade: render.preset.malha, ...${extra} });
  let i = 0;
  const mirar = () => {
    const e = { ...c.enquadramento(i) }; const V = ${vista}; if (V.direcao) e.direcao = V.direcao; if (V.cima) e.cima = V.cima;
    c.grupo.updateMatrixWorld(true);
    const centro = new THREE.Vector3(...e.centro).applyMatrix4(c.grupo.matrixWorld);
    const dir = new THREE.Vector3(...e.direcao).transformDirection(c.grupo.matrixWorld);
    const dist = e.raio / Math.tan((FOV * Math.PI) / 360) * 0.92;
    camera.position.copy(centro).addScaledVector(dir, dist); camera.up.set(...e.cima); camera.lookAt(centro); camera.updateProjectionMatrix();
    luz.atualizar(centro); render.foco(dist);
  };
  luz.focar(c.grupo, null);
  window.acervoPrevia = { passos: c.passos, ir(k) { i = k; c.passo(k, { instantaneo: true }); mirar(); return c.passos[k]; } };
  api.onFrame(() => { c.atualizar(0); mirar(); });
});
</script></body></html>`);
  const passos = opt('passo') !== undefined ? [Number(opt('passo'))] : entrada.passos.map((_, k) => k);
  const feitas = [];
  for (const d of dentes) {
    await page.goto(`file://${path.join(tmp, 'index.html')}?qualidade=${qualidade}&dente=${d}`);
    await page.waitForFunction(() => window.acervoPrevia, null, { timeout: 600000 });
    for (const k of passos) {
      const nome = await page.evaluate((k) => window.acervoPrevia.ir(k), k);
      await page.waitForTimeout(Number(opt('espera', 2500)));
      const f = path.join(pasta, `${d.replace('dente-', '')}-${k}-${nome}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 85, timeout: 900000 });
      feitas.push(f);
      console.log(f);
    }
  }
  if (opt('passo') === undefined && dentes.includes('dente-36')) copyFileSync(path.join(pasta, `36-${entrada.passos.length - 1}-${entrada.passos[entrada.passos.length - 1]}.jpg`), path.join(pasta, '..', 'previa.jpg'));
  rmSync(tmp, { recursive: true, force: true });
  console.log(`${feitas.length} prévia(s) da cena ${alvo} (${qualidade}, ${largura}×${altura}, ${((Date.now() - t0) / 1000).toFixed(0)} s)${erros.length ? `\nerros: ${erros.join(' | ')}` : ''}`);
  await browser.close();
  process.exit(erros.length ? 1 : 0);
} else if (modo === 'objeto') {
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
