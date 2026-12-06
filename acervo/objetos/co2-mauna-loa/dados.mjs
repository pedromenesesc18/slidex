#!/usr/bin/env node
// Gera co2-mauna-loa.dados.js a partir do arquivo ORIGINAL da NOAA GML (dados/co2_mm_mlo.txt), com
// a versão (linha "File Creation" do cabeçalho), o sha256 e a data da extração. O objeto lê só o
// .dados.js (script clássico: abre do disco, o bundle embute); a conferência relê o .txt original.
//
//   node acervo/objetos/co2-mauna-loa/dados.mjs            # regenera do .txt que está em dados/
//   node acervo/objetos/co2-mauna-loa/dados.mjs --baixar   # baixa a versão atual da NOAA antes (rede)
//
// Natureza "dado do mundo" (skills/slidex-esteira/references/naturezas.md): o dado tem versão. Ao
// baixar de novo, os últimos meses podem mudar (recalibração; aviso no cabeçalho da NOAA): rode o
// conferir.mjs e refaça as prévias. Nada é arredondado, completado ou suavizado aqui.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FONTES = {
  mensal: { url: 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt', arquivo: path.join(AQUI, 'dados', 'co2_mm_mlo.txt') },
  anual: { url: 'https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt', arquivo: path.join(AQUI, 'dados', 'co2_annmean_mlo.txt') },
};

if (process.argv.includes('--baixar')) {
  for (const f of Object.values(FONTES)) {
    const r = await fetch(f.url);
    if (!r.ok) { console.error(`${f.url}: HTTP ${r.status}`); process.exit(1); }
    writeFileSync(f.arquivo, await r.text());
    console.log(`baixado: ${f.url}`);
  }
}

// lê o arquivo mensal da NOAA: ano, mês, data decimal, média mensal, dessazonalizada, nº de dias,
// desvio dos dias, incerteza. Desvio negativo = mês interpolado (NOAA) ou sem informação (SIO, até 1974-04).
export function lerMensal(txt) {
  const meses = [];
  for (const l of txt.split('\n')) {
    if (!l.trim() || l.startsWith('#')) continue;
    const p = l.trim().split(/\s+/).map(Number);
    if (p.length < 8 || p.some((x) => !Number.isFinite(x))) throw new Error(`linha inesperada: ${l}`);
    meses.push(p.slice(0, 8));
  }
  return meses;
}
export function lerAnual(txt) {
  const anos = [];
  for (const l of txt.split('\n')) {
    if (!l.trim() || l.startsWith('#')) continue;
    const p = l.trim().split(/\s+/).map(Number);
    if (p.length >= 2 && p.every(Number.isFinite)) anos.push(p.slice(0, 3));
  }
  return anos;
}
export const sha256 = (txt) => createHash('sha256').update(txt).digest('hex');
// origem de cada mês, como o cabeçalho da NOAA descreve
export function origemDoMes([ano, mes, , , , , dp]) {
  const ym = ano * 100 + mes;
  if (ym <= 197404) return 'sio';                                   // Scripps (C. D. Keeling): sem nº de dias/desvio
  if (ym >= 202212 && ym <= 202307) return dp < 0 ? 'maunakea-interpolado' : 'maunakea';   // erupção: Maunakea (dez/2022–jul/2023)
  return dp < 0 ? 'interpolado' : 'medido';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const txt = readFileSync(FONTES.mensal.arquivo, 'utf8');
  const criado = (txt.match(/File Creation:\s*(.+)/) || [])[1]?.trim() || 'desconhecido';
  const meses = lerMensal(txt);
  const origens = meses.map(origemDoMes);
  const meta = {
    id: 'co2-mauna-loa',
    titulo: 'CO₂ atmosférico, médias mensais, Observatório de Mauna Loa (Havaí)',
    unidade: 'ppm (fração molar em ar seco, µmol/mol)',
    fonte: 'NOAA Global Monitoring Laboratory (GML); março/1958–abril/1974: Scripps Institution of Oceanography (C. D. Keeling)',
    url: FONTES.mensal.url,
    pagina: 'https://gml.noaa.gov/ccgg/trends/data.html',
    citacao: 'Dr. Xin Lan, NOAA/GML (gml.noaa.gov/ccgg/trends/) and Dr. Ralph Keeling, Scripps Institution of Oceanography (scrippsco2.ucsd.edu/) — texto pedido em gml.noaa.gov/ccgg/trends/data.html, "How to reference"',
    licenca: 'Uso livre com citação ("These data are made freely available to the public and the scientific community…", cabeçalho do arquivo); obra do governo dos EUA',
    versao: criado,
    sha256: sha256(txt),
    extraidoEm: new Date().toISOString().slice(0, 10),
    colunas: ['ano', 'mes', 'dataDecimal', 'media', 'dessazonalizada', 'nDias', 'desvioDias', 'incerteza'],
    avisos: [
      'Meses faltantes foram interpolados pela NOAA (desvio e incerteza negativos); até 1974-04 (SIO) os negativos só indicam falta de informação.',
      'Dez/2022–jul/2023: medições em Maunakea (~34 km ao norte), pela erupção do Mauna Loa (cabeçalho da NOAA).',
      'Os últimos meses podem mudar em versões futuras (recalibração; cabeçalho da NOAA).',
    ],
    contagem: Object.fromEntries([...new Set(origens)].map((o) => [o, origens.filter((x) => x === o).length])),
  };
  const js = `/* Slidex · acervo 3D · co2-mauna-loa.dados.js — GERADO por dados.mjs a partir de dados/co2_mm_mlo.txt
   (NOAA GML, versão "${criado}", sha256 ${meta.sha256.slice(0, 16)}…). Não edite à mão: rode
   node acervo/objetos/co2-mauna-loa/dados.mjs [--baixar]. */
(function (r) {
  const A = (r.SlidexAcervo = r.SlidexAcervo || {}); A.dados = A.dados || {};
  A.dados['co2-mauna-loa'] = {
    meta: ${JSON.stringify(meta)},
    origens: ${JSON.stringify(origens)},
    meses: ${JSON.stringify(meses)},
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;
  writeFileSync(path.join(AQUI, 'co2-mauna-loa.dados.js'), js);
  console.log(`co2-mauna-loa.dados.js: ${meses.length} meses (${meses[0][0]}-${meses[0][1]} → ${meses.at(-1)[0]}-${meses.at(-1)[1]}), versão ${criado}, ${JSON.stringify(meta.contagem)}`);
}
