#!/usr/bin/env node
// Esqueleto de um objeto novo do acervo: módulo com a API comum, ficha, conferência e entrada de
// catálogo, prontos para preencher (TODO). Não mexe no catalogo.json.
//
//   node acervo/ferramentas/novo-objeto.mjs <id> --familia instrumentos|isolamento|arcada|nenhuma
//        [--nome "Cone de guta-percha"] [--categoria instrumento] [--base <objeto-gerador> --preset <nome>] [--dominio <nicho>]
//        [--raiz <pasta>] [--forcar]
//
// Cria <raiz>/objetos/<id>/ (raiz padrão: acervo/; --raiz <pasta> para testar fora do acervo):
//   <id>.js                 script clássico que registra SlidexAcervo.objetos['<id>'] com a API comum
//                           (grupo, partes, poses/pose, atualizar, materiais, ancoras, medidas, info,
//                           dispose, enquadramento; cortar opcional; na família instrumentos, também
//                           seguir(curva) pelo trilho do núcleo, como a lima). Forma provisória (um
//                           cilindro) e TODOs no lugar de cada decisão.
//     --base <gerador> --preset <nome>: em vez disso, um arquivo FINO (como lima-k.js) que chama o
//                           gerador da base: B.gerar(THREE, { ...OPCOES, ...opts }, '<preset>')
//                           (convenção de objeto-gerador; a lima-niti expõe gerar). Sem gerar, cai em
//                           B.criar(THREE, { ...OPCOES, ...opts, preset }).
//   ficha.md                as seções das fichas do acervo: o que mostra, poses, medidas (de TABELA,
//                           com fonte × forma DESENHADA), conferências, o que o autor deve conferir,
//                           API, nível (rascunho até o QA; piloto depois; conferido com o autor).
//   referencias.md          o modelo do §0 (skills/slidex-acervo/references/caminhos.md): tabela de
//                           referências reais (≥ 3 com URL ou "foto do autor"), "O que a referência
//                           mudou no modelo" e "Comparação lado a lado" — vazio de propósito.
//   conferir.mjs            conferência com ferramentas/encaixe.mjs: REFERÊNCIAS REAIS
//                           (ferramentas/referencias.mjs: reprova sem referencias.md válido), API
//                           comum, poses, medidas com origem (reprova enquanto houver TODO), tamanho da malha e, com --canal
//                           MV|ML|D (família instrumentos), o objeto seguindo o canal do dente-36
//                           (nada na dentina, ponta na polpa). Sai com 1 enquanto faltar algo.
//   catalogo.entrada.json   a entrada do catálogo (materiais da família, depende, conferir…). NÃO é
//                           gravada no catalogo.json: cole/mescle à mão ou com
//                           `node acervo/ferramentas/catalogo-mesclar.mjs <id>` (e depois indice.mjs).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const comValor = new Set(['--familia', '--nome', '--categoria', '--base', '--preset', '--raiz', '--dominio']);
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && comValor.has(args[i - 1])));
const id = pos[0];
const uso = 'Uso: node acervo/ferramentas/novo-objeto.mjs <id> --familia instrumentos|isolamento|arcada|nenhuma [--nome "…"] [--categoria …] [--base <gerador> --preset <nome>] [--raiz <pasta>] [--forcar]';
if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) { console.error(`${uso}\n<id>: minúsculas, números e hífens (ex.: cone-guta).`); process.exit(1); }
const catalogo = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
const doCatalogo = (x) => catalogo.objetos.find((o) => o.id === x);
const base = opt('base', null);
const itemBase = base ? doCatalogo(base) : null;
if (base && !itemBase && !existsSync(path.join(ACERVO, 'objetos', base, `${base}.js`))) { console.error(`--base ${base}: não está no catálogo nem em acervo/objetos/${base}/`); process.exit(1); }
const FAMILIAS = { instrumentos: 'materiais/instrumentos.js', isolamento: 'materiais/isolamento.js', arcada: 'materiais/arcada.js', nenhuma: null };
const familia = opt('familia', itemBase ? itemBase.familia || 'nenhuma' : null);
if (!familia || !(familia in FAMILIAS)) { console.error(`${uso}\n--familia: ${Object.keys(FAMILIAS).join(' | ')}`); process.exit(1); }
const materiaisFam = FAMILIAS[familia];
const preset = opt('preset', base);
const nome = opt('nome', `TODO: nome de ${id}`);
const categoria = opt('categoria', { instrumentos: 'instrumento', isolamento: 'instrumento', arcada: 'anatomia', nenhuma: 'objeto' }[familia]);
const raiz = path.resolve(opt('raiz', ACERVO));
const pasta = path.join(raiz, 'objetos', id);
if (doCatalogo(id) && raiz === ACERVO) { console.error(`"${id}" já está no catálogo.`); process.exit(1); }
if (existsSync(pasta) && !args.includes('--forcar')) { console.error(`${pasta} já existe (--forcar sobrescreve os arquivos do esqueleto).`); process.exit(1); }
mkdirSync(path.join(pasta, 'previas'), { recursive: true });
const dentroDoAcervo = raiz === ACERVO;
// o conferir.mjs importa o módulo de encaixe: relativo dentro do acervo, absoluto fora (teste)
const importEncaixe = dentroDoAcervo ? '../../ferramentas/encaixe.mjs' : pathToFileURL(path.join(ACERVO, 'ferramentas', 'encaixe.mjs')).href;
const importReferencias = dentroDoAcervo ? '../../ferramentas/referencias.mjs' : pathToFileURL(path.join(ACERVO, 'ferramentas', 'referencias.mjs')).href;
const subst = (s, extra = {}) => Object.entries({ BT: '`', ID: id, NOME: nome.replace(/'/g, '’'), FAMILIA: familia, BASE: base || '', PRESET: preset || '', MATERIAIS: materiaisFam || '', ...extra })
  .reduce((t, [k, v]) => t.split(`@@${k}@@`).join(v), s);

// ------------------------------------------------------------------ base: o gerador sabe o preset?
let avisoBase = '';
if (base) {
  try {
    const ctx = { console: { log() {}, warn() {}, info() {}, error() {} }, performance: { now: () => 0 } }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
    vm.runInContext(readFileSync(path.join(ACERVO, 'nucleo/nucleo.js'), 'utf8'), ctx);
    const deps = []; const visitar = (x) => { if (/\.m?js$/.test(x)) { deps.push(x); return; } const it = doCatalogo(x); (it && it.depende || []).forEach(visitar); deps.push(it ? it.arquivo : `objetos/${x}/${x}.js`); };
    visitar(base);
    deps.forEach((f) => vm.runInContext(readFileSync(path.join(ACERVO, f), 'utf8'), ctx));
    const B = ctx.SlidexAcervo.objetos[base];
    if (!B) avisoBase = `o arquivo de ${base} não registrou SlidexAcervo.objetos['${base}']`;
    else if (!B.gerar) avisoBase = `${base} não expõe gerar(THREE, opts, preset): o arquivo fino vai chamar ${base}.criar(THREE, { ...opts, preset: '${preset}' })`;
    else if (B.presets && !(preset in B.presets)) avisoBase = `o preset "${preset}" não está em ${base}.presets (${Object.keys(B.presets).join(', ')}): o gerador usaria o padrão dele`;
  } catch (e) { avisoBase = `não consegui carregar ${base} para conferir o preset (${e.message})`; }
}

// ------------------------------------------------------------------ <id>.js
const MATERIAL_FAMILIA = {
  instrumentos: "A.familias && A.familias.instrumentos ? A.familias.instrumentos.materiais.acoInox(THREE, { brilho: 'polido' }) : null",
  isolamento: "M.acoCirurgico ? M.acoCirurgico(THREE, { acabamento: 'acetinado', escovado: 'uv' }) : null",
  arcada: "M.dentina ? M.dentina(THREE) : null",
  nenhuma: 'null',
}[familia];

const SEGUIR = String.raw`
    // ------------------------------------------------ seguir uma linha central (canal) — família instrumentos
    // Como a lima-niti: a peça RETA (eixo +y, ponta em y = 0) segue o trilho do núcleo (referencial
    // sem torção). As partes em DEFORMAVEIS curvam; as outras (cabo, canhão…) vão rígidas na reta
    // acima da entrada. Pendure o grupo no espaço da curva (canais do dente-36: dente.modelo.add(o.grupo)).
    //   seguir(curva, { profundidade 0..1, ct, recuo = 1, acima = 0, retoAte = 0.6 }) · seguir(null) volta
    // TODO: tire este bloco se o objeto não entra em canal; ajuste DEFORMAVEIS.
    const DEFORMAVEIS = ['corpo'];
    const base0 = {};
    DEFORMAVEIS.forEach((k) => { const g = partes[k].geometry; base0[k] = { P: g.attributes.position.array.slice(), N: g.attributes.normal.array.slice() }; g.userData.reta = base0[k].P; });   // forma reta: o encaixe mede a ponta por ela
    let seg = null;
    const mR = new THREE.Matrix4(); const mY = new THREE.Matrix4();
    const ancorasRetas = {};   // posição das âncoras na peça reta (para acompanhar a curva)
    Object.entries(ancoras).forEach(([k, a]) => { ancorasRetas[k] = a.position.toArray(); });
    function aplicarSeguindo() {
      const sTip = seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima);
      DEFORMAVEIS.forEach((k) => {
        const g = partes[k].geometry;
        seg.tr.deformar(base0[k].P, base0[k].N, g.attributes.position.array, g.attributes.normal.array, { sPonta: sTip, rot: estado.rot });
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
        partes[k].frustumCulled = false;
      });
      // partes rígidas: a reta acima da entrada
      Object.keys(partes).filter((k) => !DEFORMAVEIS.includes(k)).forEach((k) => {
        const m = partes[k]; m.matrixAutoUpdate = false;
        m.matrix.multiplyMatrices(mR.set(...seg.tr.matrizReta(sTip)), mY.makeRotationY(estado.rot)); m.matrixWorldNeedsUpdate = true;
      });
      // âncoras acompanham a curva (a ponta fica na ponta: use-a para medir a distância ao CT)
      Object.entries(ancorasRetas).forEach(([k, p]) => { const q = seg.tr.ponto(sTip - p[1], p[0], p[2], estado.rot); ancoras[k].position.set(q[0], q[1], q[2]); });
    }
    function seguir(curva, o = {}) {
      if (!curva) {
        if (seg) {
          seg = null; modelo.position.y = -L / 2;
          DEFORMAVEIS.forEach((k) => { const g = partes[k].geometry; g.attributes.position.array.set(base0[k].P); g.attributes.normal.array.set(base0[k].N); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); partes[k].frustumCulled = true; });
          Object.values(partes).forEach((m) => { m.matrixAutoUpdate = true; });
          Object.entries(ancorasRetas).forEach(([k, p]) => ancoras[k].position.set(p[0], p[1], p[2]));
          aplicar();
        }
        return null;
      }
      if (!N || !N.trilho) throw new Error('[acervo] @@ID@@: seguir() precisa de acervo/nucleo/nucleo.js (trilho) carregado antes');
      const tr = N.trilho(curva, { retoAte: o.retoAte ?? 0.6 });
      const ct = Math.min(tr.comprimento, Math.max(0, o.ct ?? tr.comprimento - (o.recuo ?? 1)));
      seg = { tr, ct, acima: o.acima ?? 0 };
      if (o.profundidade !== undefined) estado.profundidade = o.profundidade;
      aplicar();
      return { comprimento: tr.comprimento, ct, recuo: tr.comprimento - ct, acima: seg.acima };
    }
`;

const MODULO = String.raw`/* Slidex · acervo 3D · @@ID@@ — @@NOME@@.

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs: troque cada TODO e apague este aviso.

   Script clássico (abre do disco, sem rede; o bundle.mjs embute no HTML único). Carregue DEPOIS de
   acervo/nucleo/nucleo.js@@CARREGAR@@ (usar.mjs faz isso a partir da entrada do catálogo).

     const o = SlidexAcervo.objetos['@@ID@@'].criar(THREE, { qualidade: 'ultra' | 'padrao' });
     scene.add(o.grupo);
     o.pose('inteiro');               // TODO: as poses do objeto (POSES abaixo)
     onFrame((t, now, dt) => o.atualizar(dt));

   API comum do acervo (acervo/README.md, "API comum dos objetos"): { grupo, partes, poses, pose(),
   atualizar(dt), materiais, ancoras, medidas, info, dispose(), enquadramento(pose) } (+ cortar(plano)
   opcional@@API_SEGUIR@@).

   Coordenadas: mm, +y para cima, grupo centralizado. Modelo: eixo +y, PONTA em y = 0 (a convenção
   dos instrumentos e do trilho do núcleo). TODO: confirme ou descreva as suas.
   Medidas: MEDIDAS abaixo e ficha.md — cada número com a origem (medida de TABELA com fonte, ou
   FORMA DESENHADA). Nada inventado: o que falta vira pergunta ao autor na ficha. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = '@@ID@@';

  // TODO: as medidas de verdade. { valor, origem }: origem = 'tabela: <fonte>' ou 'forma desenhada'.
  // O conferir.mjs reprova enquanto houver TODO numa origem.
  const MEDIDAS = {
    unidade: 'mm',
    comprimento: { valor: 16, origem: 'TODO: forma provisória do esqueleto' },
    diametro: { valor: 0.25, origem: 'TODO: forma provisória do esqueleto' },
  };

  const easeLocal = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function criar(THREE, opts = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const N = A.nucleo;
    const ease = (N && N.ease) || easeLocal;
    const ultra = opts.qualidade === 'ultra';
    const L = opts.comprimento ?? MEDIDAS.comprimento.valor;
    const R = (opts.diametro ?? MEDIDAS.diametro.valor) / 2;

    const grupo = new THREE.Group(); grupo.name = ID;
    const pivo = new THREE.Group(); grupo.add(pivo);                 // giro de vitrine
    const modelo = new THREE.Group(); modelo.name = ID + '-modelo'; pivo.add(modelo);
    modelo.position.y = -L / 2;                                       // centraliza (ponta em y = −L/2 no grupo)

    // ------------------------------------------------ materiais (um por parte: esmaecer um não apaga os outros)
    // TODO: os da família (@@FAMILIA@@) ou da biblioteca comum (SlidexAcervo.materiais)
    const M = A.materiais || {};
    const materiais = {
      corpo: (@@MATERIAL@@) || new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 0.9, roughness: 0.3 }),
    };

    // ------------------------------------------------ geometria
    // TODO: a forma de verdade. Peça de torno: SlidexAcervo.familias.instrumentos.geo.revolucao;
    // forma orgânica / camadas: campo de distância + N.malhar + N.geometria (dente-36, grampo).
    const partes = {};
    const geo = new THREE.CylinderGeometry(R, R, L, ultra ? 64 : 32, Math.max(8, Math.ceil(L / (ultra ? 0.08 : 0.16))));
    geo.translate(0, L / 2, 0);                                       // ponta em y = 0
    partes.corpo = new THREE.Mesh(geo, materiais.corpo);
    partes.corpo.name = 'corpo'; partes.corpo.castShadow = true; partes.corpo.receiveShadow = true;
    modelo.add(partes.corpo);

    // ------------------------------------------------ âncoras (rótulos: api.label(el, o.ancoras.ponta))
    const ancoras = {};
    const ancora = (nome, p) => { const a = new THREE.Object3D(); a.name = 'ancora-' + nome; a.position.set(p[0], p[1], p[2]); modelo.add(a); ancoras[nome] = a; return a; };
    ancora('ponta', [0, 0, 0]);
    ancora('meio', [R, L / 2, 0]);                                    // TODO: as âncoras que a aula vai rotular

    // ------------------------------------------------ estado, poses e animação
    // TODO: estados prontos do objeto (o que a aula mostra), cada um com os valores do estado
    const estado = { inclinar: 0, giro: 0, velGiro: 0, profundidade: 0, rot: 0 };
    const POSES = {
      inteiro: { inclinar: 0, velGiro: 0.25 },
      deitado: { inclinar: Math.PI / 2, velGiro: 0 },
    };
    let tweens = [];
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error('[acervo] ' + ID + ': pose "' + p + '" não existe (' + Object.keys(POSES).join(', ') + ')');
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      const chaves = Object.keys(st).filter((k) => k !== 'velGiro' && typeof st[k] === 'number');
      if (o.instantaneo) { chaves.forEach((k) => { estado[k] = st[k]; }); if (!estado.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || 1.2;
      chaves.forEach((k) => tweens.push({ k, de: estado[k], para: st[k], t: 0, dur }));
      if (!estado.velGiro) tweens.push({ k: 'giro', de: estado.giro, para: Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, t: 0, dur });
      return dur;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; const q = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * ease(q); return q < 1; });
      if (!tweens.some((w) => w.k === 'giro')) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() {
      @@APLICAR_SEGUIR@@pivo.rotation.set(estado.inclinar, estado.giro, 0, 'YXZ');
    }
@@SEGUIR@@
    // ------------------------------------------------ cortar (opcional)
    // TODO (se o objeto tem interior para mostrar): cortar({ o, n }) → { a, b, tampa } com duas metades
    // de geometria real e a tampa pintada pelo campo (N.dividir + N.campoDoCorte; modelo: dente-36).

    // enquadramento sugerido por pose (centro e raio em mm, coordenadas do grupo) para a câmera do deck
    function enquadramento() { return { alvo: [0, 0, 0], raio: L / 2 + 1 }; }
    function dispose() { grupo.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); Object.values(materiais).forEach((m) => m.dispose()); }

    aplicar();
    let tri = 0;
    grupo.traverse((m) => { if (m.isMesh) tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, enquadramento, dispose,
      medidas: MEDIDAS, info: { triangulos: tri, ms: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0) },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),@@RET_SEGUIR@@
    };
  }

  A.objetos[ID] = { id: ID, nome: '@@NOME@@', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
`;

const FINO = String.raw`/* Slidex · acervo 3D · @@ID@@ — @@NOME@@.

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs (preset de um gerador): troque os TODO.

   Script clássico. Usa o gerador de @@BASE@@: carregue, nesta ordem, acervo/nucleo/nucleo.js@@CARREGAR@@ →
   acervo/objetos/@@BASE@@/@@BASE@@.js (e as dependências dele) → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['@@ID@@'].criar(THREE, { qualidade: 'ultra' });

   Preset "@@PRESET@@" do gerador + OPCOES abaixo (o que muda em relação a ele). Números de tabela e
   forma desenhada: ficha.md. API: a mesma de @@BASE@@ (ver objetos/@@BASE@@/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // TODO: só o que difere do preset (cada número com origem na ficha)
  const OPCOES = {};
  A.objetos['@@ID@@'] = {
    id: '@@ID@@',
    nome: '@@NOME@@',
    base: '@@BASE@@', preset: '@@PRESET@@', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['@@BASE@@'];
      if (!B) throw new Error('[acervo] @@ID@@: carregue acervo/objetos/@@BASE@@/@@BASE@@.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, '@@PRESET@@') : B.criar(THREE, { ...OPCOES, ...opts, preset: '@@PRESET@@' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

const instrumento = familia === 'instrumentos' && !base;
const carregar = materiaisFam ? ` → acervo/${materiaisFam}` : '';
const js = base
  ? subst(FINO, { CARREGAR: carregar })
  : subst(MODULO, {
    CARREGAR: carregar,
    MATERIAL: MATERIAL_FAMILIA,
    API_SEGUIR: instrumento ? ', seguir(curva, { profundidade, ct, recuo, acima, retoAte }) como a lima' : '',
    APLICAR_SEGUIR: instrumento ? 'if (seg) { modelo.position.y = 0; pivo.rotation.set(0, 0, 0); aplicarSeguindo(); return; }\n      ' : '',
    SEGUIR: instrumento ? subst(SEGUIR) : '',
    RET_SEGUIR: instrumento ? '\n      seguir, get seguindo() { return seg ? { trilho: seg.tr, ct: seg.ct, acima: seg.acima, sPonta: seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima) } : null; },' : '',
  });

// ------------------------------------------------------------------ ficha.md
const hoje = new Date().toISOString().slice(0, 10);
const FICHA = `# ${id} · ${nome}

**Nível:** rascunho (esqueleto de ${hoje}; vira **piloto** quando o QA automático passar e **conferido** quando o autor conferir — registre quem e quando aqui).
**Arquivo:** \`${id}.js\` (script clássico; precisa de \`../../nucleo/nucleo.js\`${materiaisFam ? `; usa \`../../${materiaisFam}\` (família ${familia})` : ''}${base ? `; preset "${preset}" do gerador \`../${base}/${base}.js\`, carregado antes` : ''}).
**Licença:** MIT (código do Slidex). TODO: malha de terceiros? Só CC0/CC-BY/MIT, com crédito no catálogo e em THIRD_PARTY_NOTICES.md.

![prévia](previa.png)

Prévias (\`node acervo/ferramentas/previa.mjs objeto ${id} --pose <pose> --saida acervo/objetos/${id}/previas/<pose>.png\`): TODO.

## O que mostra

- TODO: a forma (o que é), em uma linha por parte. **Só objeto e técnica**: nada do que se diz sobre ele numa aula (indicação, protocolo, número clínico).

## Poses

| Pose | O que faz |
|---|---|
| \`inteiro\` | TODO |
| \`deitado\` | TODO |

## Medidas e fontes (\`medidas\` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| TODO (ex.: diâmetro na ponta) | TODO | **medida de TABELA** — fonte (norma, livro, página) |
| TODO (ex.: comprimento do cabo) | TODO | forma desenhada |

"Medida de tabela" = número com fonte. "Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são esses os pontos que o autor deve conferir. O que o original não dá não se inventa: vira pergunta abaixo.

## Conferências feitas (automáticas)

\`node acervo/objetos/${id}/conferir.mjs\` → \`secoes/conferencia.md\` (API comum, poses, medidas com origem, tamanho da malha${familia === 'instrumentos' ? '; com `--canal MV|ML|D`, o objeto seguindo o canal do dente-36 pelo módulo de encaixe' : ''}). TODO: o que a conferência mede e os números que deu.

## O que o autor deve conferir

1. TODO: cada "forma desenhada" da tabela de medidas.
2. TODO: perguntas em aberto (o que o original não traz).

## API

\`\`\`js
const o = SlidexAcervo.objetos['${id}'].criar(THREE, { qualidade: 'ultra' | 'padrao' });
scene.add(o.grupo);
o.pose('inteiro' | 'deitado', { instantaneo, duracao });   // → segundos
onFrame((t, now, dt) => o.atualizar(dt));
o.ancoras.ponta, o.ancoras.meio · o.medidas · o.info · o.enquadramento(pose) · o.dispose()${familia === 'instrumentos' && !base ? `
dente.modelo.add(o.grupo); o.seguir(dente.canais.MV, { profundidade: 1 });   // trilho do núcleo, como a lima` : ''}
\`\`\`
`;

// ------------------------------------------------------------------ conferir.mjs
const carregarLista = [materiaisFam, base].filter(Boolean).map((x) => `'${x}'`);
const CONFERIR = String.raw`#!/usr/bin/env node
// Conferência automática de @@ID@@ (esqueleto de acervo/ferramentas/novo-objeto.mjs: complete os TODO).
//
//   node acervo/objetos/@@ID@@/conferir.mjs [--saida <pasta>] [--qualidade ultra|padrao] [--canal MV|ML|D]
//
// Usa o módulo comum ferramentas/encaixe.mjs (carregarAcervo, relatorio, coletarVertices,
// conferirEncaixe, corte, geometriaChecar…; receitas no cabeçalho dele). Mede a MALHA gerada, não os
// parâmetros. Saída: relatório no terminal e <saida>/conferencia.md; código 1 se algo reprovar
// (o esqueleto reprova de propósito enquanto houver TODO nas medidas ou a forma não for conferida).
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ACERVO, carregarAcervo, relatorio, coletarVertices, conferirEncaixe, tabelaRegras } from '@@ENCAIXE@@';
import { conferirReferencias } from '@@REFERENCIAS@@';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const saida = path.resolve(opt('saida', path.join(AQUI, 'secoes')));
const qualidade = opt('qualidade', 'ultra');
const { THREE, A } = await carregarAcervo([@@CARREGAR@@path.join(AQUI, '@@ID@@.js')]);
const rel = relatorio(saida);
const { log, confere } = rel;

log('# Conferência automática · @@ID@@');
log('');
log('Gerado por @@BT@@node acervo/objetos/@@ID@@/conferir.mjs@@BT@@ em ' + new Date().toISOString().slice(0, 10) + ' (qualidade ' + qualidade + ').');
log('');
const o = A.objetos['@@ID@@'].criar(THREE, { qualidade });

// 0) referências reais (regra do autor: pesquisar antes de criar) — referencias.md no formato do §0
const ref = conferirReferencias('@@ID@@', { raiz: path.resolve(AQUI, '..', '..') });
log('## Referências reais');
log('');
log('- ' + (ref.arquivo || 'referencias.md') + ': ' + confere(ref.ok) + ' ' + ref.resumo + ' (node acervo/ferramentas/referencias.mjs @@ID@@)');
log('');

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
`;
const conferir = subst(CONFERIR, { ENCAIXE: importEncaixe, REFERENCIAS: importReferencias, CARREGAR: carregarLista.length ? `${carregarLista.join(', ')}, ` : '' });

// ------------------------------------------------------------------ referencias.md (modelo do §0)
const REFERENCIAS = `# Referências reais · ${id}

Pesquise ANTES de modelar (regra do autor): fotos do produto de fabricantes diferentes e ângulos diferentes
(macro da parte ativa), catálogo técnico com medidas, a foto do instrumento do autor quando houver; para
anatomia, cortes, radiografias e micro-CT publicados. As imagens ficam no scratchpad (\`referencias/${id}/\`),
nunca no repositório; aqui ficam o link, o que mostra e as medidas. O conferir.mjs reprova até haver
≥ 3 linhas com URL (ou "foto do autor"), a seção do que mudou preenchida e a comparação lado a lado
(\`node acervo/ferramentas/referencias.mjs ${id}\`).

| # | Fonte (URL) | O que mostra | Medidas que dá |
|---|---|---|---|
| 1 | … | vista lateral inteira, fabricante A | … |
| 2 | … | macro da ponta ativa, fabricante B | … |
| 3 | … | foto do instrumento do autor (só no scratchpad) | proporções, escala pelo Ø do cabo |

## O que a referência mudou no modelo

- …

## Comparação lado a lado

- …
`;

// ------------------------------------------------------------------ catalogo.entrada.json
const entrada = {
  id, nome, categoria,
  // esteira (skills/slidex-esteira): o nicho (acervo/dominios/<nicho>/dossie.md), a natureza (naturezas.md)
  // e os verbos que o objeto sabe fazer, cada um com a API REAL que o cumpre (esteira.mjs conferir confere)
  dominio: opt('dominio', 'TODO: nicho (acervo/dominios/<nicho>)'),
  natureza: ['TODO: ids de skills/slidex-esteira/references/naturezas.md (forma, vivo, mecanismo, processo, dado…)'],
  capacidades: [{ verbo: 'girar', api: 'estado.velGiro (giro de vitrine)' }, { verbo: 'TODO', api: "TODO: pose('…') ou função da API real" }],
  nivel: 'rascunho',
  arquivo: `objetos/${id}/${id}.js`,
  ...(materiaisFam ? { materiais: materiaisFam } : {}),
  depende: base ? [base] : [],
  ficha: `objetos/${id}/ficha.md`,
  previa: `objetos/${id}/previa.png`,
  mostra: ['TODO: o que o objeto mostra (uma linha por parte)'],
  poses: base ? ['TODO: as poses do gerador que este preset usa'] : ['inteiro', 'deitado'],
  recursos: ['TODO', 'qualidade ultra/padrão', ...(familia === 'instrumentos' && !base ? ['seguir(curva, { profundidade }): qualquer linha central 3D (trilho do núcleo)'] : [])],
  fonte: 'TODO: geometria procedural com medidas de … (fonte) — ver ficha.md',
  licenca: 'MIT (código do Slidex); sem malha de terceiros',
  credito: 'Slidex',
  conferencias: `objetos/${id}/secoes/conferencia.md`,
  conferir: `node acervo/objetos/${id}/conferir.mjs`,
  addons: ['postprocessing/EffectComposer'],
  ...(familia !== 'nenhuma' ? { familia } : {}),
  importar: `node acervo/ferramentas/usar.mjs <deck> ${id}`,
  opcional: familia === 'instrumentos' && !base ? ['dente-36'] : [],
};

const arquivos = { [`${id}.js`]: js, 'ficha.md': FICHA, 'referencias.md': REFERENCIAS, 'conferir.mjs': conferir, 'catalogo.entrada.json': `${JSON.stringify(entrada, null, 2)}\n` };
Object.entries(arquivos).forEach(([f, c]) => writeFileSync(path.join(pasta, f), c));
console.log(`Esqueleto de "${id}" em ${pasta}:`);
Object.keys(arquivos).forEach((f) => console.log(`  ${f}`));
if (avisoBase) console.log(`\nAtenção (--base): ${avisoBase}.`);
console.log(`\nEntrada do catálogo (NÃO gravada no catalogo.json; está em ${path.join(pasta, 'catalogo.entrada.json')}):\n`);
console.log(JSON.stringify(entrada, null, 2));
console.log(`\nPróximos passos:
  0. referências reais ANTES de modelar: ${path.relative(process.cwd(), path.join(pasta, 'referencias.md'))} (≥ 3 com URL; node acervo/ferramentas/referencias.mjs ${id});
  1. preencha os TODO de ${id}.js e ficha.md (medidas de tabela com fonte × forma desenhada);
  2. node ${path.relative(process.cwd(), path.join(pasta, 'conferir.mjs'))}   (reprova até as medidas e a forma estarem conferidas)
  3. mescle a entrada: node acervo/ferramentas/catalogo-mesclar.mjs ${id}   e depois   node acervo/ferramentas/indice.mjs
  4. prévias: node acervo/ferramentas/previa.mjs objeto ${id}`);
