#!/usr/bin/env node
// Conferência automática do GERADOR instrumental-mao: roda a conferência de cada preset (a mesma dos
// conferir.mjs dos objetos finos, em ../<preset>/secoes/) e grava o resumo em secoes/conferencia.md.
//
//   node acervo/objetos/instrumental-mao/conferir.mjs [--qualidade ultra|padrao] [--sem-dente]
//
// Cada preset: API comum, poses, medidas com origem e a MALHA medida contra a norma/catálogo
// (conferencia.mjs). A sonda endodôntica também confere o encaixe no 36 com acesso (encaixe.mjs).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { relatorio } from '../../ferramentas/encaixe.mjs';
import { conferir } from './conferencia.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const qualidade = opt('qualidade', 'ultra');
const PRESETS = ['espelho-clinico', 'sonda-exploradora', 'sonda-endodontica', 'calcador', 'escavador', 'pinca-clinica'];
const res = [];
for (const p of PRESETS) {
  const r = await conferir(p, { saida: path.join(AQUI, '..', p, 'secoes'), qualidade, dente: p === 'sonda-endodontica' && !args.includes('--sem-dente') });
  res.push([p, r.falhas, r.objeto.info]);
}
const rel = relatorio(path.join(AQUI, 'secoes'));
rel.log('# Conferência automática · instrumental-mao (gerador)');
rel.log('');
rel.log(`Gerado por \`node acervo/objetos/instrumental-mao/conferir.mjs\` em ${new Date().toISOString().slice(0, 10)} (qualidade ${qualidade}). Detalhes de cada preset em \`objetos/<preset>/secoes/conferencia.md\`.`);
rel.log('');
rel.log('| Preset | Triângulos | Tempo | Resultado |');
rel.log('|---|---|---|---|');
res.forEach(([p, f, info]) => rel.log(`| [${p}](../../${p}/secoes/conferencia.md) | ${Math.round(info.triangulos)} | ${info.ms} ms | ${rel.confere(!f)}${f ? ` (${f} falha(s))` : ''} |`));
rel.log('');
rel.log(rel.falhas ? `**${rel.falhas} preset(s) com falha.**` : 'Todos os presets passaram.');
rel.fim();
