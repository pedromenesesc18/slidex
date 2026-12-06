# Referências reais · co2-mauna-loa

Natureza **dado do mundo**: a referência principal não é uma foto, é o **arquivo de dados** (com versão e sha256) e o gráfico oficial da mesma fonte, para a paridade visual. Pesquisado antes de construir (2026-12-06).

| # | Fonte (URL) | O que mostra | Medidas que dá |
|---|---|---|---|
| 1 | https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt (página: https://gml.noaa.gov/ccgg/trends/data.html) | médias mensais de CO₂ em Mauna Loa, mar/1958 → out/2026, versão "Thu Nov 19 14:14:34 2026" | as 824 médias mensais e as dessazonalizadas (ppm), data decimal, nº de dias, desvio e incerteza; quais meses são interpolados; o período em Maunakea |
| 2 | https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt | médias anuais publicadas separadamente pela NOAA | 67 médias anuais (conferência independente da série mensal) |
| 3 | https://gml.noaa.gov/webdata/ccgg/trends/co2_data_mlo.png | o gráfico oficial "Atmospheric CO₂ at Mauna Loa Observatory" (série mensal em vermelho, tendência em preto), 2026-11-19 | forma da curva para a paridade visual: subida acelerada, oscilação sazonal, eixos 1960–2030 × ~315–430 ppm |
| 4 | https://scrippsco2.ucsd.edu/ | Scripps CO₂ Program (registro de 1958–1974 de C. D. Keeling) | origem dos meses até abr/1974 (cabeçalho do arquivo 1) |
| 5 | https://doi.org/10.1111/j.2153-3490.1960.tb01300.x | Keeling, C. D. (1960) "The concentration and isotopic abundances of carbon dioxide in the atmosphere", Tellus 12(2) | o início do registro (contexto histórico; nenhum número do objeto vem daqui) |

## O que a referência mudou no modelo

- O cabeçalho do arquivo 1 avisa que **dez/2022–jul/2023 foram medidos em Maunakea** (erupção do Mauna Loa) e que meses faltantes foram **interpolados** (desvio negativo; até 1974 o negativo só indica falta de informação): o objeto marca esses 10 meses em cinza e guarda a origem de cada mês (`origens`), em vez de desenhar tudo igual.
- O gráfico oficial (3) mostra a série mensal e a tendência juntas: a pose `tendencia` usa a coluna **dessazonalizada da própria NOAA** (não uma média móvel calculada aqui).
- O arquivo 2 virou a conferência independente (média dos 12 meses × média anual publicada, máx 0,006 ppm).
- A proporção da pose `linha` (120 × 50 mm, ~2,4 : 1) segue a área do gráfico oficial; é forma desenhada, declarada na ficha.
- O aviso de que "os últimos meses podem mudar" virou o `dados.mjs --baixar` + versão e sha256 no `.dados.js`.

## Comparação lado a lado

- /tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/co2-mauna-loa/lado-a-lado.png — gráfico oficial da NOAA (3) × prévia da pose `linha` (mesma orientação: tempo para a direita, ppm para cima). O que ainda diverge e por quê: ver ficha.md, "Paridade visual".
