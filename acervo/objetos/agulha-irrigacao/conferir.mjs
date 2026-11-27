#!/usr/bin/env node
// Conferência automática de agulha-irrigacao (preset "agulha-irrigacao" do gerador cone-guta).
//
//   node acervo/objetos/agulha-irrigacao/conferir.mjs [--saida <pasta>]
//
// O trabalho está em ../cone-guta/conferir-comum.mjs (comum aos quatro presets): API e poses,
// medidas com origem, a MALHA contra a tabela da norma, a tabela "cabe / não cabe" no canal NÃO
// preparado do dente-36 (MV, ML, D), a escolha, a malha da escolha em várias profundidades (nada em
// esmalte/dentina, ponta na polpa, ponta no alvo) e cortes com scripts/geometria.py.
// Saída: <saida>/conferencia.md (padrão: secoes/); código 1 se algo reprovar.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conferirPreset } from '../cone-guta/conferir-comum.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const i = args.indexOf('--saida');
const saida = path.resolve(i >= 0 ? args[i + 1] : path.join(AQUI, 'secoes'));
const r = await conferirPreset({ id: 'agulha-irrigacao', preset: 'agulha-irrigacao', saida, arquivo: path.join(AQUI, 'agulha-irrigacao.js') });
r.fim();
