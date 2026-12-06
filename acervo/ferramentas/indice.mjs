#!/usr/bin/env node
// Refaz acervo/index.html (catálogo navegável) e acervo/catalogo.js a partir de acervo/catalogo.json.
// O JSON vai embutido: as páginas abrem do disco (file:// não deixa fetch()). O catalogo.js é o que o
// visualizador (ver.html) lê para carregar qualquer objeto com os materiais e as dependências dele.
//   node acervo/ferramentas/indice.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cat = JSON.parse(readFileSync(path.join(ACERVO, 'catalogo.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let materiais = [];
try {
  const src = readFileSync(path.join(ACERVO, 'materiais/materiais.js'), 'utf8');
  const bloco = src.slice(src.indexOf('const catalogo = {'), src.indexOf('};', src.indexOf('const catalogo = {')));
  materiais = [...bloco.matchAll(/^\s+(\w+): \{ rotulo: '([^']+)', base: '([^']+)'/gm)].map((m) => ({ id: m[1], rotulo: m[2], base: m[3] }));
} catch { /* sem materiais */ }

const cartao = (o) => {
  const pasta = o.arquivo ? path.dirname(o.arquivo) : `objetos/${o.id}`;   // objetos/<id> ou externos/<id>
  const previas = (o.poses || []).filter((p) => existsSync(path.join(ACERVO, pasta, 'previas', `${p}.png`)));
  return `
  <article class="obj">
    <a class="previa" href="ver.html?obj=${esc(o.id)}"><img src="${esc(o.previa)}" alt="Prévia: ${esc(o.nome)}"></a>
    <div class="corpo">
      <p class="nivel nivel-${esc(o.nivel)}">${esc(o.nivel)}</p>
      <h2>${esc(o.nome)}</h2>
      <p class="esteira">${esc(o.dominio || '—')} · ${(o.natureza || []).map(esc).join(', ') || '—'}</p>
      <h3>O que mostra</h3>
      <ul>${(o.mostra || [o.fonte || '']).map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      ${(o.capacidades || []).length ? `<h3>Sabe fazer (verbo → API)</h3>
      <ul class="cap">${o.capacidades.map((c) => `<li><b>${esc(c.verbo)}</b> <code>${esc(c.api)}</code></li>`).join('')}</ul>` : ''}
      <h3>Poses</h3>
      <div class="poses">${previas.map((p) => `<a href="ver.html?obj=${esc(o.id)}&amp;pose=${esc(p)}"><img src="${esc(pasta)}/previas/${esc(p)}.png" alt="${esc(p)}"><span>${esc(p)}</span></a>`).join('')}${(o.previasExtras || []).filter((x) => existsSync(path.join(ACERVO, pasta, 'previas', `${x.arquivo}.png`))).map((x) => `<a href="ver.html?obj=${esc(o.id)}&amp;${esc(x.ver)}"><img src="${esc(pasta)}/previas/${esc(x.arquivo)}.png" alt="${esc(x.titulo)}"><span>${esc(x.titulo)}</span></a>`).join('')}</div>
      <h3>Licença e crédito</h3>
      <p>${esc(o.licenca)} · ${esc(o.credito)}. Fonte: ${esc(o.fonte)}.</p>
      <h3>Conferências</h3>
      <p><a href="${esc(o.conferencias)}">${esc(o.conferencias)}</a> · <a href="${esc(o.ficha)}">ficha</a></p>
      <h3>Vai junto</h3>
      <p>${[o.materiais ? `materiais da família: <code>${esc(o.materiais)}</code>` : 'só a biblioteca comum de materiais', (o.depende || []).length ? `depende de: ${o.depende.map((d) => `<code>${esc(d)}</code>`).join(', ')}` : '', (o.opcional || []).length ? `usa, se estiver no deck: ${o.opcional.map((d) => `<code>${esc(d)}</code>`).join(', ')}` : '', o.malhasPreGeradas ? `malhas pré-geradas: ${Object.keys(o.malhasPreGeradas).map(esc).join(', ')}` : ''].filter(Boolean).join(' · ')}</p>
      <h3>Importar</h3>
      <pre>${esc(o.importar)}</pre>
    </div>
  </article>`;
};

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Acervo 3D · Slidex</title>
<style>
  :root { --fundo: #0b0b0d; --cartao: #141417; --texto: #f2f2f5; --suave: #a3a3ab; --linha: rgba(255,255,255,.1); --acento: #ff8a4c; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--fundo); color: var(--texto); font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; }
  header, main, footer { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
  header { padding-top: 56px; padding-bottom: 24px; }
  h1 { font-size: 44px; line-height: 1.05; letter-spacing: -.02em; margin: 0 0 12px; }
  header p { color: var(--suave); max-width: 760px; margin: 0; }
  .obj { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 32px; background: var(--cartao); border: 1px solid var(--linha); border-radius: 20px; padding: 24px; margin: 24px 0; }
  .previa img { width: 100%; border-radius: 14px; display: block; }
  h2 { font-size: 28px; margin: 4px 0 12px; letter-spacing: -.01em; }
  h3 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: var(--suave); margin: 20px 0 6px; }
  ul { margin: 0; padding-left: 18px; }
  .esteira { color: var(--suave); font-size: 14px; margin: 6px 0 0; }
  .cap { list-style: none; padding: 0; font-size: 14px; } .cap code { color: var(--suave); }
  .nivel { display: inline-block; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; border: 1px solid var(--acento); color: var(--acento); border-radius: 999px; padding: 2px 10px; margin: 0; }
  .poses { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
  .poses a { color: var(--suave); text-decoration: none; font-size: 13px; }
  .poses img { width: 100%; border-radius: 8px; display: block; }
  pre { background: #000; border: 1px solid var(--linha); border-radius: 10px; padding: 10px 12px; overflow-x: auto; font-size: 13px; }
  a { color: #8cb8ff; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td, th { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--linha); vertical-align: top; }
  th { color: var(--suave); font-weight: 600; }
  section { margin: 40px 0; }
  footer { color: var(--suave); padding-bottom: 56px; font-size: 14px; }
  @media (max-width: 820px) { .obj { grid-template-columns: 1fr; } h1 { font-size: 34px; } }
</style>
</head>
<body>
<header>
  <h1>${esc(cat.acervo)}</h1>
  <p>${esc(cat.descricao)} Veja ao vivo em <a href="ver.html">ver.html</a> (<code>ver.html?obj=&lt;id&gt;</code>; teclas 1–9 trocam a pose, G liga o giro, Q alterna ultra ↔ padrão). Como usar e contribuir: <a href="README.md">README.md</a>.</p>
</header>
<main>
${cat.objetos.map(cartao).join('\n')}
<section>
  <h2>Materiais</h2>
  <table><tr><th>Material</th><th>Base</th></tr>
  ${materiais.map((m) => `<tr><td>${esc(m.rotulo)} <code>${esc(m.id)}</code></td><td>${esc(m.base)}</td></tr>`).join('\n  ')}
  </table>
</section>
<section>
  <h2>Luz (HDRI de estúdio)</h2>
  <table><tr><th>HDRI</th><th>Uso</th><th>Licença e crédito</th></tr>
  ${cat.luz.hdri.map((h) => `<tr><td><code>${esc(h.id)}</code> (${esc(h.resolucao)})</td><td>${esc(h.uso)}</td><td>${esc(h.licenca)} · ${esc(h.autor)} · <a href="${esc(h.fonte)}">Poly Haven</a></td></tr>`).join('\n  ')}
  </table>
</section>
${(cat.proximos || []).length ? `<section>
  <h2>Próximos objetos</h2>
  <ul>${cat.proximos.map((p) => `<li>${esc(p.nome)} <span style="color:var(--suave)">· ${esc(p.materiais.join(', '))}</span></li>`).join('')}</ul>
</section>` : ''}
</main>
<footer>Níveis: ${Object.entries(cat.niveis).map(([k, v]) => `<b>${esc(k)}</b> ${esc(v)}`).join(' · ')}. Gerado por <code>acervo/ferramentas/indice.mjs</code> a partir de <code>catalogo.json</code>.</footer>
</body>
</html>
`;
writeFileSync(path.join(ACERVO, 'index.html'), html);
writeFileSync(path.join(ACERVO, 'catalogo.js'), `/* Slidex · acervo 3D · catálogo (gerado por ferramentas/indice.mjs a partir de catalogo.json; não edite). */
(function (r) { const A = (r.SlidexAcervo = r.SlidexAcervo || {}); A.catalogo = ${JSON.stringify(cat)}; })(typeof window !== 'undefined' ? window : globalThis);
`);
console.log(path.join(ACERVO, 'index.html'));
console.log(path.join(ACERVO, 'catalogo.js'));
