#!/usr/bin/env node
// Vendoriza módulos de three/examples/jsm (r160) para engine/vendor/addons/, como SCRIPTS CLÁSSICOS
// que não importam nada: cada arquivo registra uma fábrica em window.SLIDEX_ADDONS e recebe o THREE
// do engine (o mesmo módulo que ele importou do Blob de vendor/three.src.js). Assim:
//   - funciona aberto do disco (file://) e sem internet: <script src> clássico, sem import();
//   - o bundle.mjs embute cada arquivo como embute qualquer <script src> local;
//   - não nasce uma SEGUNDA cópia do Three (dois módulos = classes diferentes, avisos, texturas
//     que não "pertencem" ao renderer).
//
//   npm pack three@0.160.0 && tar xzf three-0.160.0.tgz
//   node acervo/ferramentas/vendorizar-addons.mjs package/examples/jsm [saida=engine/vendor/addons]
//
// Uso no deck (depois de <script src="slidex/vendor/addons/registro.js"> e dos arquivos):
//   const { EffectComposer } = SlidexAddons.usar(THREE, 'postprocessing/EffectComposer');
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const jsm = path.resolve(process.argv[2] || 'package/examples/jsm');
const saida = path.resolve(process.argv[3] || path.join(RAIZ, 'engine/vendor/addons'));
if (!existsSync(path.join(jsm, 'postprocessing/EffectComposer.js'))) {
  console.error(`Não achei ${jsm}/postprocessing/EffectComposer.js (rode npm pack three@0.160.0 e extraia).`);
  process.exit(1);
}

// Pontos de entrada; as dependências entre addons entram sozinhas.
const ENTRADAS = [
  'postprocessing/EffectComposer', 'postprocessing/RenderPass', 'postprocessing/ShaderPass',
  'postprocessing/OutputPass', 'postprocessing/GTAOPass', 'postprocessing/SAOPass', 'postprocessing/BokehPass',
  'postprocessing/UnrealBloomPass', 'postprocessing/SMAAPass', 'postprocessing/TAARenderPass',
  'loaders/RGBELoader', 'loaders/GLTFLoader', 'utils/BufferGeometryUtils',
];

const feitos = new Map();          // chave → { deps }
const lista = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const desestrutura = (nomes) => lista(nomes).map((n) => n.replace(/\s+as\s+/, ': ')).join(', ');

function vendoriza(chave) {
  if (feitos.has(chave)) return;
  const arq = path.join(jsm, `${chave}.js`);
  let src = readFileSync(arq, 'utf8');
  const deps = [];
  const exportados = [];
  src = src.replace(/^import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"];?/gm, (m, nomes, de) => {
    if (de === 'three') return `const { ${desestrutura(nomes)} } = THREE;`;
    const alvo = path.posix.normalize(path.posix.join(path.posix.dirname(chave), de)).replace(/\.js$/, '');
    deps.push(alvo);
    return `const { ${desestrutura(nomes)} } = need('${alvo}');`;
  });
  if (/^import\s/m.test(src)) throw new Error(`${chave}: import que não sei reescrever`);
  src = src.replace(/^export\s*\{([^}]*)\};?/gm, (m, nomes) => {
    lista(nomes).forEach((n) => { const [a, b] = n.split(/\s+as\s+/); exportados.push(b ? `${b}: ${a}` : a); });
    return '';
  });
  src = src.replace(/^export\s+(async\s+function|function|class|const|let|var)\s+([A-Za-z0-9_$]+)/gm, (m, tipo, nome) => {
    exportados.push(nome);
    return `${tipo} ${nome}`;
  });
  if (/^export\s/m.test(src)) throw new Error(`${chave}: export que não sei reescrever`);
  const corpo = `/* three.js r160 · examples/jsm/${chave}.js (MIT, Copyright 2010-2023 Three.js Authors).
   Vendorizado para o Slidex por acervo/ferramentas/vendorizar-addons.mjs: os imports viraram
   parâmetros (THREE do engine, need() para outros addons) e o módulo virou script clássico, para
   abrir do disco e sem rede. Nenhuma outra mudança no código. */
(window.SLIDEX_ADDONS = window.SLIDEX_ADDONS || {})['${chave}'] = function (THREE, need) {
'use strict';
${src.trim()}

return { ${exportados.join(', ')} };
};
(window.SLIDEX_ADDONS_DEPS = window.SLIDEX_ADDONS_DEPS || {})['${chave}'] = ${JSON.stringify([...new Set(deps)])};
`;
  feitos.set(chave, { deps: [...new Set(deps)] });
  const out = path.join(saida, `${chave}.js`);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, corpo);
  deps.forEach(vendoriza);
}

ENTRADAS.forEach(vendoriza);

// Ordem de dependência de cada entrada (para listar os <script> de um deck).
const ordem = (chave, vistos = new Set(), acc = []) => {
  if (vistos.has(chave)) return acc;
  vistos.add(chave);
  feitos.get(chave).deps.forEach((d) => ordem(d, vistos, acc));
  acc.push(chave);
  return acc;
};
const mapa = {};
[...feitos.keys()].sort().forEach((k) => { mapa[k] = ordem(k); });
writeFileSync(path.join(saida, 'dependencias.json'), `${JSON.stringify(mapa, null, 2)}\n`);
console.log(`${feitos.size} addons em ${path.relative(process.cwd(), saida) || saida}`);
