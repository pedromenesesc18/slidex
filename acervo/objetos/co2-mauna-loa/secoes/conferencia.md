# Conferência automática · co2-mauna-loa

Gerado por `node acervo/objetos/co2-mauna-loa/conferir.mjs` em 2026-12-06 (qualidade ultra). Natureza: dado do mundo — a verdade é o arquivo da NOAA.

## 1. Fonte

- Arquivo original: `dados/co2_mm_mlo.txt` (https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt), versão "Thu Nov 19 14:14:34 2026"
- sha256 do arquivo = o registrado no .dados.js: OK (e6d6c73cd73eab0c…)
- versão do arquivo = a registrada: OK
- citação e licença registradas: OK

## 2. Dado do objeto = arquivo original

- meses: 824 no objeto × 824 no arquivo: OK
- células diferentes (8 colunas, sem arredondar): 0 OK
- origem de cada mês (SIO / medido / interpolado / Maunakea) recalculada do arquivo: 0 diferentes OK
- sequência sem mês faltando nem repetido (1958-3 → 2026-10): OK

## 3. Malha → dado (cada anel lido de volta em ppm)

| Parte | Forma | Anéis | máx |Δv| (ppm) | máx |Δt| (ano) | |
|---|---|---|---|---|---|
| serie | linha | 824 | 1.5e-6 | 9.2e-7 | OK |
| tendencia | linha | 824 | 1.5e-6 | 7.4e-7 | OK |
| serie | espiral | 824 | 3.5e-6 | 9.4e-7 | OK |
| tendencia | espiral | 824 | 2.7e-6 | 7.3e-7 | OK |
| grade (320, 340, 360, 380, 400, 420 ppm) | linha | — | 2.2e-6 | — | OK |

## 4. Conferência independente: médias anuais (co2_annmean_mlo.txt)

- 67 anos completos; média dos 12 meses do objeto × média anual publicada: máx |Δ| = 0.006 ppm (2024: 424.604 × 424.61) OK

## 5. Honestidade

- meses de Maunakea ou interpolados pela NOAA marcados em cinza: 10/10 OK
- desenho = fração do TEMPO: desenhar(0,5) mostra 412 meses (até 1992.50; esperado 412) OK

## 6. Comportamento

- sem relógio dentro do objeto (Date.now / performance.now só em info.ms): OK
- pose linha (1.6 s): fim animado = instantâneo (máx 0.0e+0 mm; desenho igual) OK
- pose crescendo (4 s): fim animado = instantâneo (máx 0.0e+0 mm; desenho igual) OK
- pose tendencia (1.6 s): fim animado = instantâneo (máx 0.0e+0 mm; desenho igual) OK
- pose espiral (2.4 s): fim animado = instantâneo (máx 0.0e+0 mm; desenho igual) OK
- pose espiral-crescendo (5 s): fim animado = instantâneo (máx 0.0e+0 mm; desenho igual) OK
- âncora ano-1960 acompanha a espiral: lida 316.430 ppm × janeiro/1960 316.43 OK
- destacar([[1959, 1960]]): 1959 mais claro que 2000 (destacado 1.90 × esmaecido 0.41) OK
- enquadramento(espiral) contém a malha: raio 62.8 mm ≥ esfera 63.9 mm OK
- malha: 231400 triângulos, 824 pontos do dado, 4116 anéis (5 por intervalo) × 14
- tendência pintada de laranja (não preta): OK

## 7. Referências

- objetos/co2-mauna-loa/referencias.md: OK (5 referências; mudou; lado a lado)

Tudo verde.
