#!/usr/bin/env node
// Pré-gera a malha de um objeto do acervo e grava um .js que a EMBUTE (compactada) — o deck abre
// sem os 1–4 s de malha (o objeto acha a malha pela chave e só a descompacta: ~0,1 s).
//
//   node acervo/ferramentas/pregerar-malha.mjs <objeto> [--qualidades padrao,ultra] [--opcoes '{"lado":"36"}']
//        [--saida <pasta>]            (padrão: acervo/objetos/<objeto>/)  [--com-cortes]
//        [--preparar acesso-corte --sufixo acesso]   só o que obj.preparar(nome) gera, num arquivo à parte
//                                     (<objeto>.<sufixo>.<qualidade>.malha.js): o dente-36 com a cavidade de acesso,
//                                     as linhas centrais dos canais, sem repetir a malha do dente inteiro
//        [--antes acesso-corte]       prepara isto ANTES de limpar a memória (fica fora do arquivo): o canal
//                                     preparado sem repetir o acesso → --preparar preparo-corte --antes
//                                     acesso-corte --sufixo preparo (só a dentina preparada do dente-36)
//
// Saída: <pasta>/<objeto>.<qualidade>.malha.js. No deck, uma <script src> desse arquivo em
// qualquer lugar ANTES da cena (antes ou depois do núcleo). A chave é a impressão digital do campo
// (texto da função + parâmetros + 384 amostras): mudou a anatomia, a chave muda e o arquivo velho
// simplesmente deixa de ser usado (o objeto volta a gerar) — rode esta ferramenta de novo.
// Roda em Node, com o Three do engine (sem GPU: só geometria).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAIZ = path.resolve(ACERVO, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const id = args[0];
if (!id || id.startsWith('--')) { console.error('Uso: pregerar-malha.mjs <objeto> [--qualidades padrao,ultra] [--opcoes json] [--saida pasta]'); process.exit(1); }
const qualidades = opt('qualidades', 'padrao,ultra').split(',').filter(Boolean);
const extra = JSON.parse(opt('opcoes', '{}'));
const saida = path.resolve(opt('saida', path.join(ACERVO, 'objetos', id)));
mkdirSync(saida, { recursive: true });

// Three do engine (fonte do módulo guardada como texto) → módulo temporário
globalThis.window = globalThis;
vm.runInThisContext(readFileSync(path.join(RAIZ, 'engine/vendor/three.src.js'), 'utf8'));
const tmp = path.join(os.tmpdir(), `slidex-three-${process.pid}.mjs`);
writeFileSync(tmp, globalThis.SLIDEX_THREE_SRC);
const THREE = await import(pathToFileURL(tmp).href);
const carregar = (rel) => vm.runInThisContext(readFileSync(path.join(ACERVO, rel), 'utf8'), { filename: rel });
carregar('nucleo/nucleo.js');
if (existsSync(path.join(ACERVO, 'materiais/materiais.js'))) carregar('materiais/materiais.js');
// a entrada do objeto em catalogo.json: materiais da família e objetos de que ele depende (antes)
const catalogo = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
const item = (x) => catalogo.objetos.find((o) => o.id === x) || { id: x, arquivo: `objetos/${x}/${x}.js` };
const ordem = []; const visto = new Set();
// (uma dependência pode ser um arquivo .js, como o gerador de dente objetos/dente/dente.js)
const visitar = (x) => { if (visto.has(x)) return; visto.add(x); if (/\.m?js$/.test(x)) { ordem.push({ id: x, arquivo: x }); return; } (item(x).depende || []).forEach(visitar); ordem.push(item(x)); };
visitar(id);
[...new Set(ordem.map((o) => o.materiais).filter(Boolean))].forEach(carregar);
ordem.forEach((o) => carregar(o.arquivo));
const AC = globalThis.SlidexAcervo; const N = AC.nucleo;

const preparar = opt('preparar', '');
const sufixo = opt('sufixo', '');
for (const q of qualidades) {
  N.cache.memoria.clear();
  if (AC.objetos[id].limparMemoria) AC.objetos[id].limparMemoria();
  const t0 = Date.now();
  const obj = AC.objetos[id].criar(THREE, { ...extra, qualidade: q, sincrono: true });
  if (obj.pronto) await obj.pronto;
  const antes = opt('antes', '');
  if (antes) antes.split(',').forEach((x) => obj.preparar(x));
  if (preparar) { N.cache.memoria.clear(); preparar.split(',').forEach((x) => obj.preparar(x)); }
  const ms = Date.now() - t0;
  const linhas = []; let total = 0; let cru = 0;
  for (const [chave, valor] of N.cache.memoria) {
    // tampas de corte (campoDoCorte): pesam muito e economizam pouco (~0,1 s); ficam para o
    // IndexedDB do navegador, a não ser com --com-cortes
    if (valor.meta && valor.meta.tipo === 'corte' && !args.includes('--com-cortes')) continue;
    const pac = valor.malhas ? N.cache.pacoteDeMalhas(valor) : N.cache.empacotar(valor.meta, valor.arrays.map((d, i) => ({ dados: d, enc: (valor.encs || [])[i] || 0 })));
    const z = zlib.deflateRawSync(pac, { level: 9 });
    const b64 = Buffer.from(N.cache.envelopar(z, true, pac.length)).toString('base64');
    total += b64.length; cru += pac.length;
    linhas.push(`E['${chave}'] = '${b64}';`);
  }
  const arquivo = path.join(saida, `${id}.${sufixo ? `${sufixo}.` : ''}${q}.malha.js`);
  writeFileSync(arquivo, `/* Slidex · acervo 3D · ${id} — malha${linhas.length > 1 ? 's' : ''} pré-gerada${linhas.length > 1 ? 's' : ''} (qualidade ${q}${Object.keys(extra).length ? `, ${JSON.stringify(extra)}` : ''}${preparar ? `; só o que preparar('${preparar}') gera` : ''}).
   Gerado por acervo/ferramentas/pregerar-malha.mjs em ${new Date().toISOString().slice(0, 10)} (núcleo ${N.cache.FORMATO}). Não edite: rode a ferramenta de novo.
   O objeto acha a malha pela chave (impressão digital do campo): se a anatomia mudar, a chave muda
   e este arquivo deixa de ser usado sozinho (o objeto volta a gerar). Carregue antes da cena. */
(function (r) {
  const A = (r.SlidexAcervo = r.SlidexAcervo || {}); const E = (A.malhasEmbutidas = A.malhasEmbutidas || {});
${linhas.join('\n')}
})(typeof window !== 'undefined' ? window : globalThis);
`);
  console.log(`${path.relative(process.cwd(), arquivo)}: ${linhas.length} entrada(s), ${(cru / 1e6).toFixed(2)} MB → ${(total / 1e6).toFixed(2)} MB (base64), objeto criado em ${ms} ms`);
  if (obj.dispose) obj.dispose();
}
// sai já: o núcleo deixa gravações adiadas (IndexedDB, que não há no Node) de malhas que a limpeza de
// N.cache.memoria acima já tirou — rodando depois, elas derrubariam o processo com código ≠ 0
process.exit(0);
