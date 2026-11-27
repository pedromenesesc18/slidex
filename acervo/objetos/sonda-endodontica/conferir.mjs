#!/usr/bin/env node
// Conferência automática de sonda-endodontica (preset "sonda-endodontica" do gerador instrumental-mao).
//
//   node acervo/objetos/sonda-endodontica/conferir.mjs [--saida <pasta>] [--qualidade ultra|padrao] [--canal MV|ML|D] [--sem-dente]
//
// O trabalho está em ../instrumental-mao/conferencia.mjs (comum a todos os presets): API comum, poses,
// medidas com origem e a MALHA medida contra a norma/catálogo; aqui também o encaixe no 36 com
// acesso (ferramentas/encaixe.mjs): a ponta na entrada de MV, ML e D sem tocar esmalte/dentina. Saída: terminal e
// <saida>/conferencia.md; código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conferir } from '../instrumental-mao/conferencia.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const r = await conferir('sonda-endodontica', { saida: path.resolve(opt('saida', path.join(AQUI, 'secoes'))), qualidade: opt('qualidade', 'ultra'), dente: !args.includes('--sem-dente'), so: opt('canal', null), });
process.exit(r.falhas ? 1 : 0);
