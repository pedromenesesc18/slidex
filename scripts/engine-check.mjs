// O motor do deck é o mesmo do plugin? O new-deck copia engine/ para <deck>/slidex/; quando o
// plugin muda depois (uma correção no meio da aula), o deck continua com a cópia antiga sem
// aviso, e o bundle embute essa cópia. Compara a versão (const VERSION, uma data) e o conteúdo
// (slidex.js e slidex.css) do deck com os do plugin.
//
//   import { deckEngineNote } from './engine-check.mjs';
//   const note = deckEngineNote(file); if (note) console.log(`aviso · ${note}`);
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { PLUGIN_ROOT } from './lib.mjs';

const ENGINE = path.join(PLUGIN_ROOT, 'engine');
const hash = (f) => createHash('sha1').update(readFileSync(f)).digest('hex');
export const versionIn = (src) => { const m = /const VERSION = '([^']+)'/.exec(src); return m ? m[1] : null; };
export const pluginVersion = () => versionIn(readFileSync(path.join(ENGINE, 'slidex.js'), 'utf8'));

// null = igual ao plugin (ou o deck usa o próprio engine/ do plugin); senão uma frase de aviso.
export function deckEngineNote(file) {
  const html = readFileSync(file, 'utf8');
  const pv = pluginVersion();
  const desc = (v) => (v ? `versão ${v}` : 'sem versão (anterior a 2026.11.18)');
  const order = (v) => (!v || (pv && v < pv) ? 'mais ANTIGO que o' : v > pv ? 'mais novo que o' : 'diferente do');
  const js = /<script\b[^>]*\ssrc=["']([^"']*slidex\.js)["']/i.exec(html);
  if (!js) {
    // Arquivo único (bundle): o motor está embutido; só a versão é comparável.
    if (!/Slidex engine|window\.Slidex\s*=/.test(html)) return null;
    const v = versionIn(html);
    if (v === pv) return null;
    return `o motor embutido neste HTML (${desc(v)}) é ${order(v)} do plugin (${pv}): gere o bundle de novo a partir do deck com o motor atualizado`;
  }
  const dir = path.dirname(file);
  const jsFile = path.resolve(dir, decodeURI(js[1]));
  if (!existsSync(jsFile)) return null;
  if (path.dirname(jsFile) === ENGINE) return null;                   // exemplos do próprio plugin
  const cssFile = path.join(path.dirname(jsFile), 'slidex.css');
  const v = versionIn(readFileSync(jsFile, 'utf8'));
  const same = hash(jsFile) === hash(path.join(ENGINE, 'slidex.js'))
    && (!existsSync(cssFile) || hash(cssFile) === hash(path.join(ENGINE, 'slidex.css')));
  if (same) return null;
  const r0 = path.relative(process.cwd(), path.dirname(jsFile)) || '.';
  const rel = r0.startsWith('..') || process.cwd() === path.parse(process.cwd()).root ? path.dirname(jsFile) : r0;
  const what = v === pv ? `tem a mesma versão (${v}) mas conteúdo diferente` : `(${desc(v)}) é ${order(v)}`;
  return `o motor do deck em ${rel}/ ${what} do plugin (${pv}). O que foi corrigido no plugin não vale neste deck: atualize com  cp -r ${ENGINE}/. ${rel}/  e rode o QA de novo`;
}
