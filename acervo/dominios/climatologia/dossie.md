# Dossiê · Climatologia

> Estado: **em uso** — criado pela esteira em 2026-12-06 (nicho de teste; fontes reais, nenhum autor ainda) e usado pelo primeiro objeto levado até o fim, `co2-mauna-loa`. Procedimento: `skills/slidex-esteira/references/dossie.md`.
> **Regra:** fontes e critérios, nunca fato de aula. Causas, projeções e comparações são da aula e do autor.

## 1. O nicho em uma frase

Aulas sobre clima e atmosfera (ensino médio a pós; também divulgação). Quem reprova: o pesquisador ou professor que conhece as séries — percebe na hora um eixo truncado sem aviso, uma série "suavizada" que apaga a sazonalidade, uma projeção desenhada como se fosse medição, um gráfico do IPCC alterado.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `dado` | a série de CO₂ de Mauna Loa; anomalia de temperatura global; extensão do gelo marinho |
| `hipotese` | cenários de emissão e projeções (sempre com a faixa de incerteza e o nome do cenário) |
| `processo` | efeito estufa (balanço de radiação), circulação oceânica (esquemático, com fonte) |
| `lugar` | mapa de anomalias; geleira antes × depois (imagem com licença) |
| `obra` | figuras do IPCC (direito do IPCC: reprodução sem alterar, com crédito; outros usos pedem permissão) |

## 3. Fontes de verdade

| # | Fonte | Tipo | Serve para | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | NOAA GML — Trends in CO₂: https://gml.noaa.gov/ccgg/trends/data.html (arquivos `co2_mm_mlo.txt`, `co2_annmean_mlo.txt`) | base pública | séries de CO₂ (`dado`) | "freely available to the public…" (cabeçalho); citar "Dr. Xin Lan, NOAA/GML (gml.noaa.gov/ccgg/trends/) and Dr. Ralph Keeling, Scripps Institution of Oceanography (scrippsco2.ucsd.edu/)" | 2026-12-06 (arquivo baixado; página lida) |
| 2 | Scripps CO₂ Program: https://scrippsco2.ucsd.edu/ | base pública | registro de 1958–1974 (C. D. Keeling) e outras estações | citar o programa | 2026-12-06 (HTTP 200) |
| 3 | NASA GISS — GISTEMP: https://data.giss.nasa.gov/gistemp/ | base pública | anomalia de temperatura (`dado`) | dados públicos da NASA; citar como a página do GISTEMP indica (ler antes de usar) | 2026-12-06 (HTTP 200) |
| 4 | Copernicus Climate Data Store: https://cds.climate.copernicus.eu/ | base pública | reanálises (ERA5) e indicadores (`dado`, `lugar`) | licença por conjunto (ler na página do conjunto) | 2026-12-06 (HTTP 200) |
| 5 | IPCC — política de direitos: https://www.ipcc.ch/copyright/ ; figuras AR6 WG1: https://www.ipcc.ch/report/ar6/wg1/figures | norma de uso / obra | quando e como uma figura do IPCC pode aparecer (`obra`); cenários (`hipotese`) | figuras sem alteração e com crédito para uso não comercial limitado; outros usos: permissão (copyright@ipcc.ch) | 2026-12-06 (conferido por busca; o site bloqueia robô) |
| 6 | Keeling CD (1960) *Tellus* 12(2):200–203, doi:10.1111/j.2153-3490.1960.tb01300.x | literatura | origem do registro (contexto, não número) | citar | 2026-12-06 (DOI resolve) |

## 4. Licenças aceitáveis e o que recusar

- Dados de agências públicas (NOAA, NASA) com a citação pedida: entram no acervo com o arquivo original, a versão e o sha256.
- Conjuntos do Copernicus: conforme a licença do conjunto.
- Figuras do IPCC: **não** se refazem "parecidas" nem se alteram; ou a figura inteira com legenda e crédito (uso permitido) ou o dado de origem redesenhado por nós (citando o dado, não a figura).
- Logotipos de agências: não entram (nem no deck, salvo onde o autor pôs).
- Projeção apresentada como medição → recusar a encenação; desenhar como `hipotese`.

## 5. Critérios de "pronto" (além dos portões universais)

- Dado com **versão e sha256** no módulo, regenerável (`dados.mjs --baixar`) — `objetos/co2-mauna-loa/conferir.mjs` §1.
- **Malha → dado**: cada ponto lido de volta (≤ 0,01 na unidade do dado) — §3.
- **Conferência independente** com outro arquivo da mesma fonte (média dos meses × média anual publicada) — §4.
- **Lacunas e mudanças de método marcadas** (meses interpolados, troca de estação como Maunakea 2022–2023) — §5.
- Eixo de valor: escala declarada; se não começa em zero, a aula diz (e o objeto não esconde: linhas de referência com valores).
- Sazonalidade não é apagada sem dizer: a tendência é **outra** fita (a coluna dessazonalizada da fonte), não um filtro sobre a série.
- Projeções: faixa de incerteza e nome do cenário visíveis.

## 6. Vocabulário de verbos do nicho

crescer (acumular, subir) · comparar (décadas, cenários) · separar (sinal × tendência, decompor) · transformar (linha → espiral) · oscilar (respirar sazonal) · destacar · aproximar (zoom num período) · ler (medir).

## 7. Armadilhas conhecidas

- O arquivo muda: os últimos meses são recalibrados (aviso no cabeçalho da NOAA) — atualizar antes da aula e registrar a versão.
- Meses interpolados e estação provisória parecem medição se não forem marcados.
- "Suavizar para ficar bonito" troca o dado por uma interpretação.
- Espiral e outras formas novas ajudam a ver o ciclo, mas o público reconhece a linha: pergunte ao autor (`co2-mauna-loa/ficha.md`).

## 8. Objetos do acervo neste nicho

`co2-mauna-loa` (piloto; primitiva `geradores/serie-temporal.js`). `node acervo/ferramentas/esteira.mjs capacidades --dominio climatologia`.

## 9. Histórico

- 2026-12-06: dossiê escrito nas seções do esqueleto de `esteira.mjs dossie` (a ferramenta nasceu na mesma sessão), fontes pesquisadas e conferidas por link; primeiro objeto (`co2-mauna-loa`, piloto) — as checagens do §5 saíram dele.
