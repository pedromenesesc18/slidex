# co2-mauna-loa — CO₂ do ar em Mauna Loa, médias mensais

**Domínio:** climatologia · **natureza:** dado do mundo · **nível:** piloto (QA automático verde; falta um autor do nicho conferir) · primeiro objeto feito pela esteira (`skills/slidex-esteira/`), 2026-12-06.

## O que mostra

As 824 médias mensais de CO₂ medidas no Observatório de Mauna Loa (Havaí) de março/1958 a outubro/2026 (versão da NOAA de 19/11/2026), cada mês um anel de uma fita 3D, em duas formas: a **linha** (o gráfico clássico, tempo × ppm) e a **espiral** (o tempo enrola uma volta por ano: a oscilação sazonal vira a ondulação de cada volta e a subida vira o raio que cresce). A coluna dessazonalizada da NOAA aparece como uma segunda fita.

O objeto mostra o dado; o que se diz dele (causas, comparação com outras épocas, projeções) é da aula e do autor.

## Poses e API

| Pose | O que faz |
|---|---|
| `linha` | gráfico clássico, de frente, com linhas de referência 320–420 ppm |
| `crescendo` | a série se desenha de 1958 até o último mês (4 s), marcador na frente |
| `tendencia` | a fita dessazonalizada (laranja) aparece sobre a série |
| `espiral` | morph linha → espiral (2,4 s), inclinada e girando devagar |
| `espiral-crescendo` | a espiral se desenha volta a volta (5 s) |

`desenhar(t)` (fração do **tempo**, não do índice), `enrolar(t)`, `mostrarTendencia(t)`, `destacar([[t0, t1], …])`, `ancoraEm(t)`, `valorEm(ponto, forma)`, `ancoras` (`inicio`, `fim`, `ano-1960` … `ano-2020` na curva, `eixo-1960` … `eixo-2020` no eixo do tempo, `grade-320` … `grade-420`), `enquadramento(pose)`, `escala`, `fonte` (meta do dado). Estado completo por pose; `atualizar(dt)` determinístico.

Gerador: `acervo/geradores/serie-temporal.js` (primitiva universal "série temporal"); dado: `co2-mauna-loa.dados.js`, gerado por `dados.mjs` a partir de `dados/co2_mm_mlo.txt`.

## Medidas

| O quê | Origem |
|---|---|
| Valores (ppm), datas, origem de cada mês | **tabela**: NOAA GML `co2_mm_mlo.txt`, versão "Thu Nov 19 14:14:34 2026", sha256 `e6d6c73c…` |
| Escala do gráfico (linha 120 × 50 mm; espiral raio 10–40 mm × 70 mm; uma volta por ano) | **forma desenhada** (proporção do gráfico oficial; não é dado) |
| Linhas de referência 320…420 ppm | **forma desenhada** (o valor de cada linha é exato no mapa) |
| Cores: azul escuro → claro pelo tempo; cinza = Maunakea/interpolado; laranja = tendência | **forma desenhada** (par azul/laranja validado para daltonismo no palco escuro) |

## Conferência (natureza "dado")

`node acervo/objetos/co2-mauna-loa/conferir.mjs` → `secoes/conferencia.md`. Resultado de 2026-12-06: arquivo × `.dados.js` (sha256, versão, 824 × 8 células, 0 diferenças); **malha → dado** (centro de cada anel lido de volta pelo inverso do mapa: máx 4 × 10⁻⁶ ppm e 10⁻⁶ ano, na linha e na espiral, série e tendência; grade 2 × 10⁻⁶ ppm); **independente**: média dos 12 meses × média anual publicada em outro arquivo da NOAA, 67 anos, máx 0,006 ppm (arredondamento da fonte); 10/10 meses de Maunakea/interpolados em cinza; desenho pela fração do tempo; fim animado = instantâneo em todas as poses. `--simular-erro` (+0,5 ppm em jun/1988) reprova.

## Paridade visual

Lado a lado com o gráfico oficial da NOAA (referência 3), mesma orientação: ver `referencias.md`. Diferenças de propósito: sem texto na malha (eixos e anos são rótulos HTML nas âncoras); a tendência é a coluna dessazonalizada (a NOAA desenha a mesma em preto); cor pelo tempo, não pelo valor.

## Para o autor (do nicho) conferir

- ~~A espiral (uma volta por ano)~~ — **aprovada pelo autor em 2026-12-06** ("espiral sim").
- Marcar Maunakea e meses interpolados em cinza é suficiente, ou a aula prefere não marcar (`opts.marcar = false`)?
- Atualizar o dado antes da aula (`dados.mjs --baixar`): os últimos meses mudam com a recalibração.

## Licença e crédito

Código: MIT (Slidex). Dados: "These data are made freely available to the public and the scientific community…" (cabeçalho da NOAA); citar "Dr. Xin Lan, NOAA/GML (gml.noaa.gov/ccgg/trends/) and Dr. Ralph Keeling, Scripps Institution of Oceanography (scrippsco2.ucsd.edu/)". O gráfico oficial e os logotipos da NOAA/Scripps **não** entram no repositório nem no deck (só no scratchpad, para a comparação).

## Decisões do autor

- 2026-12-06: a espiral de uma volta por ano fica ("espiral sim").
