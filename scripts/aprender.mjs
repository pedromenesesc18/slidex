#!/usr/bin/env node
// Aprendizado contínuo das skills do Slidex: lições registradas com evidência, lidas no começo do
// trabalho, consolidadas de tempos em tempos (viram regra nas referências ou, melhor, checagem).
// Playbook: skills/slidex-aprender/SKILL.md.
//
//   node scripts/aprender.mjs ler [--skill acervo]          lições ativas (o agente lê antes de começar)
//   node scripts/aprender.mjs status                         por skill: ativas, recorrentes, a consolidar
//   node scripts/aprender.mjs registrar --skill acervo --tipo tecnica|autor --titulo "…"
//        --regra "…" --evidencia "…" [--checagem "…"] [--tags a,b] [--palavras "…" (tipo autor)]
//   node scripts/aprender.mjs reforcar <id> --evidencia "…"  a mesma lição apareceu de novo (vezes + 1)
//   node scripts/aprender.mjs mudar <id> --estado promovida|aposentada --nota "…"
//   node scripts/aprender.mjs verificar                      formato, evidência, palavras do autor
//   node scripts/aprender.mjs onde                           onde as lições estão guardadas
//   node scripts/aprender.mjs lembrete                       (gancho Stop do plugin; lê JSON da entrada)
//
// Onde ficam as lições (para não se perderem quando o plugin instalado é atualizado):
//   1. $SLIDEX_APRENDIZADO, se definida;
//   2. a pasta do plugin, se for um checkout git (desenvolvimento): skills/<skill>/aprendizado/licoes.md;
//   3. senão, ~/.slidex/aprendizado/<skill>/licoes.md.
// O lembrete guarda o estado da sessão em ~/.slidex/aprendizado/.sessoes/ (nunca no repositório).
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync, openSync, readSync, closeSync, readdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = ['create', 'design', 'refine', 'acervo'];
const CASA = path.join(os.homedir(), '.slidex', 'aprendizado');
const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d; };

function base() {
  if (process.env.SLIDEX_APRENDIZADO) return { tipo: 'env', dir: (s) => path.join(process.env.SLIDEX_APRENDIZADO, s) };
  if (existsSync(path.join(RAIZ, '.git'))) return { tipo: 'plugin', dir: (s) => path.join(RAIZ, 'skills', `slidex-${s}`, 'aprendizado') };
  return { tipo: 'casa', dir: (s) => path.join(CASA, s) };
}
const arquivo = (s) => path.join(base().dir(s), 'licoes.md');
const CABECALHO = (s) => `# Lições aprendidas — slidex-${s}

Registro vivo do que o uso ensinou a esta skill. Gerado e lido por \`scripts/aprender.mjs\`; regras do
processo em \`skills/slidex-aprender/SKILL.md\`. Cada lição tem evidência; lição do autor traz as
palavras dele. Estados: **ativa** (vale e é lida antes do trabalho), **promovida** (já virou regra
numa referência ou checagem — fica aqui só como histórico), **aposentada** (deixou de valer).
`;

// ------------------------------------------------------------------ leitura e escrita
function ler(s) {
  const f = arquivo(s);
  if (!existsSync(f)) return [];
  const txt = readFileSync(f, 'utf8');
  return txt.split(/\n(?=### L-)/).filter((b) => b.startsWith('### L-')).map((b) => {
    const [cab, ...linhas] = b.trim().split('\n');
    const m = cab.match(/^### (L-[\d-]+)\s*·\s*(.*)$/) || [];
    const campos = {};
    for (const l of linhas) { const k = l.match(/^- ([a-zçãéêíóú]+): (.*)$/i); if (k) campos[k[1].toLowerCase()] = k[2].trim(); }
    return { id: m[1], titulo: m[2], ...campos, bloco: b.trim() };
  });
}
function bloco(L) {
  const campos = ['tipo', 'skill', 'quando', 'tags', 'palavras', 'evidência', 'regra', 'checagem', 'estado', 'vezes', 'nota'];
  return [`### ${L.id} · ${L.titulo}`, ...campos.filter((k) => L[k] !== undefined && L[k] !== '').map((k) => `- ${k}: ${L[k]}`)].join('\n');
}
function gravar(s, lista) {
  const f = arquivo(s);
  mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(f, `${CABECALHO(s)}\n${lista.map(bloco).join('\n\n')}\n`);
}
const hoje = () => new Date().toISOString().slice(0, 10);
const todas = () => SKILLS.flatMap((s) => ler(s).map((L) => ({ ...L, skill: L.skill || s, _s: s })));
const achar = (id) => { for (const s of SKILLS) { const l = ler(s); const i = l.findIndex((L) => L.id === id); if (i >= 0) return { s, l, i }; } return null; };
const ev = (L) => L['evidência'] || L.evidencia;

// ------------------------------------------------------------------ comandos
if (cmd === 'onde') {
  const b = base();
  console.log(`modo: ${b.tipo}`); SKILLS.forEach((s) => console.log(`  ${s}: ${arquivo(s)}${existsSync(arquivo(s)) ? '' : ' (ainda vazio)'}`));
} else if (cmd === 'ler') {
  const qual = opt('skill', null);
  const lista = (qual ? [qual] : SKILLS).flatMap((s) => ler(s).filter((L) => (L.estado || 'ativa').startsWith('ativa')).map((L) => ({ ...L, _s: s })));
  if (!lista.length) { console.log('Nenhuma lição ativa.'); process.exit(0); }
  for (const L of lista) console.log(`[${L._s}] ${L.id} (${L.tipo}${L.vezes && L.vezes !== '1' ? `, ${L.vezes}×` : ''}) ${L.titulo}\n    regra: ${L.regra}${L.checagem && !/^nenhuma$/.test(L.checagem) ? `\n    checagem: ${L.checagem}` : ''}`);
} else if (cmd === 'status') {
  for (const s of SKILLS) {
    const l = ler(s); if (!l.length) { console.log(`${s}: —`); continue; }
    const at = l.filter((L) => (L.estado || 'ativa').startsWith('ativa'));
    const rec = at.filter((L) => +(L.vezes || 1) >= 2);
    const semCheck = at.filter((L) => L.tipo === 'tecnica' && (!L.checagem || /^nenhuma|a fazer/.test(L.checagem)));
    const tags = {}; at.forEach((L) => (L.tags || '').split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => (tags[t] = (tags[t] || 0) + 1)));
    const tagRep = Object.entries(tags).filter(([, n]) => n >= 3).map(([t, n]) => `${t}×${n}`);
    const consolidar = at.length > 12 || rec.length > 0 || tagRep.length > 0;
    console.log(`${s}: ${at.length} ativas · ${rec.length} recorrentes · ${semCheck.length} técnicas sem checagem${tagRep.length ? ` · tags repetidas: ${tagRep.join(', ')}` : ''}${consolidar ? '  → CONSOLIDAR (skills/slidex-aprender, "Consolidar")' : ''}`);
  }
} else if (cmd === 'registrar') {
  const s = opt('skill'); const tipo = opt('tipo');
  const L = { titulo: opt('titulo'), tipo, skill: s, quando: hoje(), tags: opt('tags', ''), palavras: opt('palavras', ''), 'evidência': opt('evidencia'), regra: opt('regra'), checagem: opt('checagem', 'nenhuma'), estado: 'ativa', vezes: '1' };
  const falta = [];
  if (!SKILLS.includes(s)) falta.push(`--skill (${SKILLS.join('|')})`);
  if (!['tecnica', 'autor'].includes(tipo)) falta.push('--tipo tecnica|autor');
  for (const k of ['titulo', 'regra']) if (!L[k]) falta.push(`--${k}`);
  if (!L['evidência']) falta.push('--evidencia (commit, arquivo, número, quadro…)');
  if (tipo === 'autor' && !L.palavras) falta.push('--palavras (o que o autor disse, literal)');
  if (falta.length) { console.error(`Falta: ${falta.join(', ')}`); process.exit(1); }
  const l = ler(s);
  const n = todas().filter((x) => x.id && x.id.startsWith(`L-${hoje()}`)).length + 1;   // ids únicos entre as skills
  L.id = `L-${hoje()}-${String(n).padStart(2, '0')}`;
  const parecida = l.find((x) => (x.estado || 'ativa').startsWith('ativa') && x.titulo && x.titulo.toLowerCase() === L.titulo.toLowerCase());
  if (parecida) { console.error(`Já existe ${parecida.id} com o mesmo título: use "reforcar ${parecida.id} --evidencia …".`); process.exit(1); }
  gravar(s, [...l, L]); console.log(`${L.id} registrada em ${arquivo(s)}`);
} else if (cmd === 'reforcar' || cmd === 'mudar') {
  const id = args[1]; const r = achar(id);
  if (!r) { console.error(`Lição ${id} não encontrada.`); process.exit(1); }
  const L = r.l[r.i];
  if (cmd === 'reforcar') {
    const e = opt('evidencia'); if (!e) { console.error('Falta --evidencia'); process.exit(1); }
    L.vezes = String(+(L.vezes || 1) + 1); L['evidência'] = `${ev(L)}; ${hoje()}: ${e}`;
  } else {
    const est = opt('estado'); if (!['ativa', 'promovida', 'aposentada'].includes(est)) { console.error('--estado ativa|promovida|aposentada'); process.exit(1); }
    L.estado = est; if (opt('nota')) L.nota = `${hoje()}: ${opt('nota')}`;
  }
  delete L.bloco; r.l.forEach((x) => delete x.bloco);
  gravar(r.s, r.l); console.log(`${id}: ${cmd === 'reforcar' ? `vezes = ${L.vezes}` : `estado = ${L.estado}`}`);
} else if (cmd === 'verificar') {
  let erros = 0;
  for (const L of todas()) {
    const p = [];
    if (!L.id) p.push('sem id');
    if (!['tecnica', 'autor'].includes(L.tipo)) p.push('tipo inválido');
    if (!L.regra) p.push('sem regra');
    if (!ev(L)) p.push('sem evidência');
    if (L.tipo === 'autor' && !L.palavras) p.push('lição do autor sem as palavras dele');
    if (!['ativa', 'promovida', 'aposentada'].includes((L.estado || '').split(' ')[0])) p.push('estado inválido');
    if (p.length) { erros++; console.log(`✗ [${L._s}] ${L.id || '?'} ${L.titulo || ''}: ${p.join('; ')}`); }
  }
  console.log(erros ? `${erros} lição(ões) com problema.` : `ok (${todas().length} lições).`); process.exit(erros ? 1 : 0);
} else if (cmd === 'lembrete') {
  // Gancho Stop: uma vez por sessão, se a sessão mexeu em algo do Slidex, pede ao agente que registre
  // as lições antes de encerrar. Nunca falha alto: qualquer erro → sai em silêncio.
  try {
    const entrada = JSON.parse(readFileSync(0, 'utf8') || '{}');
    if (entrada.stop_hook_active) process.exit(0);
    const sid = String(entrada.session_id || '').replace(/[^\w-]/g, '');
    const tp = entrada.transcript_path;
    if (!sid || !tp || !existsSync(tp)) process.exit(0);
    const dirS = path.join(CASA, '.sessoes'); mkdirSync(dirS, { recursive: true });
    const fEst = path.join(dirS, `${sid}.json`);
    const est = existsSync(fEst) ? JSON.parse(readFileSync(fEst, 'utf8')) : { offset: 0, relevantes: 0, lembradoEm: -1 };
    const tam = statSync(tp).size;
    if (tam > est.offset) {
      const fd = openSync(tp, 'r'); const buf = Buffer.alloc(tam - est.offset); readSync(fd, buf, 0, buf.length, est.offset); closeSync(fd);
      const RELEVANTE = /(acervo\/|skills\/slidex-|engine\/|scripts\/|themes\/|templates\/|DIRECAO\.md|\/assets\/|\.sx-|index\.html)/;
      for (const linha of buf.toString('utf8').split('\n')) {
        if (!linha.includes('"tool_use"')) continue;
        try {
          const j = JSON.parse(linha);
          for (const c of (j.message && j.message.content) || []) {
            if (c.type !== 'tool_use') continue;
            const alvo = (c.input && (c.input.file_path || c.input.command)) || '';
            if (/^(Edit|Write|NotebookEdit|MultiEdit)$/.test(c.name) && RELEVANTE.test(alvo)) est.relevantes++;
            else if (c.name === 'Bash' && /(frames|snapshot|clickthrough|conferir|novo-objeto|export-pdf|bundle)\.m?js/.test(alvo)) est.relevantes++;
          }
        } catch (e) { /* linha parcial */ }
      }
      est.offset = tam;
    }
    // limpa estados com mais de 30 dias
    try { const lim = Date.now() - 30 * 864e5; for (const f of readdirSync(dirS)) { const p = path.join(dirS, f); if (statSync(p).mtimeMs < lim) unlinkSync(p); } } catch (e) { /* nada */ }
    const novos = est.relevantes - Math.max(0, est.lembradoEm);
    const deveLembrar = est.relevantes >= 6 && (est.lembradoEm < 0 || novos >= 40);
    if (deveLembrar) est.lembradoEm = est.relevantes;
    writeFileSync(fEst, JSON.stringify(est));
    if (!deveLembrar) process.exit(0);
    const sc = path.join(RAIZ, 'scripts', 'aprender.mjs');
    const reason = `[Slidex · aprendizado] Esta sessão mexeu em decks/acervo/skills do Slidex. Antes de encerrar, faça a revisão de aprendizado de ${path.join(RAIZ, 'skills', 'slidex-aprender', 'SKILL.md')} (seção "Registrar"): `
      + `1) liste o que esta sessão ensinou — defeito que o QA ou o autor achou, correção do autor, armadilha, atalho que funcionou; `
      + `2) para cada um, rode "node ${sc} ler" e, se já existir, "reforcar <id>", senão "registrar" (técnica: com evidência; do autor: só com as palavras dele; nunca conteúdo clínico ou fato de aula); `
      + `3) se der para virar checagem (conferir, lint, encaixe), diga onde. Se a sessão não ensinou nada novo, diga "sem lição nova" em uma linha e encerre. Não pergunte ao autor sobre lições técnicas; gosto do autor só com as palavras dele.`;
    process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  } catch (e) { /* silêncio */ }
  process.exit(0);
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(0, 22).map((l) => l.slice(3)).join('\n'));
  process.exit(cmd ? 1 : 0);
}
