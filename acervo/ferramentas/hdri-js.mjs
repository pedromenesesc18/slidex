#!/usr/bin/env node
// Guarda um HDRI (.hdr Radiance) como script clássico em base64, para o deck abrir do disco e sem
// rede (file:// não deixa fetch(); um <script src> deixa, e o bundle.mjs o embute no HTML único).
//
//   node acervo/ferramentas/hdri-js.mjs <arquivo.hdr> <id> [--autor "Nome"] [--fonte URL] [--saida acervo/luz/hdri]
//
// Só HDRI de licença aberta (Poly Haven = CC0). Exemplo:
//   curl -o s.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/studio_small_03_2k.hdr
//   node acervo/ferramentas/hdri-js.mjs s.hdr studio_small_03 --autor "Greg Zaal"
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const [arq, id] = args;
if (!arq || !id) { console.error('Uso: node acervo/ferramentas/hdri-js.mjs <arquivo.hdr> <id> [--autor "Nome"]'); process.exit(1); }
const buf = readFileSync(arq);
if (!buf.subarray(0, 10).toString().startsWith('#?')) { console.error(`${arq} não parece um .hdr Radiance`); process.exit(1); }
const saida = path.resolve(opt('saida', path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'luz', 'hdri')));
mkdirSync(saida, { recursive: true });
const fonte = opt('fonte', `https://polyhaven.com/a/${id}`);
const md5 = createHash('md5').update(buf).digest('hex');
const js = `/* HDRI "${id}" (Radiance .hdr) — ${fonte}
   Licença: ${opt('licenca', 'CC0 1.0 (domínio público)')}. Autor: ${opt('autor', '?')}. Sem modificação: o arquivo .hdr original
   (${buf.length} bytes, md5 ${md5}) guardado em base64 para abrir do disco (file://) e sem rede.
   Uso: SlidexAcervo.luz.estudio(api, { hdri: '${id}' }). Gerado por acervo/ferramentas/hdri-js.mjs. */
(window.SLIDEX_HDRI = window.SLIDEX_HDRI || {})['${id}'] = '${buf.toString('base64')}';
`;
writeFileSync(path.join(saida, `${id}.hdr.js`), js);
console.log(`${path.join(saida, `${id}.hdr.js`)} (${(js.length / 1e6).toFixed(1)} MB)`);
