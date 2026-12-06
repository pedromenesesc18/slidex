# Plano da esteira · O ar que respiramos mudou (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/climatologia/pedidos.json` em 2026-12-06. Domínio: **climatologia**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 2 já existe · 1 objeto novo · 1 recusar
- Dossiê: climatologia existe (em uso)
- Estimativa: **50–130 min de agente** (~US$ 13–33). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | a série de CO₂ de Mauna Loa se desenhando de 1958 até hoje | dado | crescer, comparar | **já existe** | node acervo/ferramentas/usar.mjs <deck> co2-mauna-loa; crescer → desenhar(t); pose('crescendo'), pose('espiral-crescendo'); comparar → destacar([[t0, t1], …]) | 5–15 |
| 2 | 2 | a oscilação de cada ano virando voltas de uma espiral, com a tendência separada | dado | transformar, separar | **já existe** | node acervo/ferramentas/usar.mjs <deck> co2-mauna-loa; transformar → enrolar(t); pose('linha') ↔ pose('espiral') (uma volta por ano); separar → mostrarTendencia(t); pose('tendencia') (coluna dessazonalizada da NOAA) | 5–15 |
| 3 | 3 | a anomalia de temperatura global, ano a ano, crescendo | dado | crescer, comparar | **objeto novo** | série temporal (fita linha ↔ espiral, tendência, destaque) (geradores/serie-temporal.js (piloto: co2-mauna-loa)) | 40–100 |
| 4 | 4 | a figura dos cenários de emissão do AR6 | obra, hipotese | comparar | **recusar** | obra (arte, foto, música, texto, filme, arquitetura autoral) sem licença/autorização registrada | 0–0 |

## Por pedido

### 1. s1-co2 — já existe

- **Ver:** a série de CO₂ de Mauna Loa se desenhando de 1958 até hoje · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** base-publica — NOAA GML co2_mm_mlo.txt · licença: uso livre com citação (cabeçalho da NOAA)
- **Melhor do acervo:** `co2-mauna-loa` (objeto, climatologia; termos: co2, mauna, loa; natureza em comum: dado)
- **Verbos:** crescer ✓ (igual: `desenhar(t); pose('crescendo'), pose('espiral-crescendo')`) · comparar ✓ (igual: `destacar([[t0, t1], …])`)
- **Caminho:** node acervo/ferramentas/usar.mjs <deck> co2-mauna-loa; crescer → desenhar(t); pose('crescendo'), pose('espiral-crescendo'); comparar → destacar([[t0, t1], …]) · **estimativa:** 5–15 min (US$ 1–4)
- **Portões:** referência/fonte antes · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de climatologia
- **Enquanto isso (2D):** gráfico de linha SVG que se desenha por década

### 2. s2-respira — já existe

- **Ver:** a oscilação de cada ano virando voltas de uma espiral, com a tendência separada · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** base-publica — NOAA GML co2_mm_mlo.txt (colunas média e dessazonalizada) · licença: uso livre com citação (cabeçalho da NOAA)
- **Melhor do acervo:** `co2-mauna-loa` (objeto, climatologia; termos: co2, sazonal; natureza em comum: dado)
- **Verbos:** transformar ✓ (igual: `enrolar(t); pose('linha') ↔ pose('espiral') (uma volta por ano)`) · separar ✓ (igual: `mostrarTendencia(t); pose('tendencia') (coluna dessazonalizada da NOAA)`)
- **Caminho:** node acervo/ferramentas/usar.mjs <deck> co2-mauna-loa; transformar → enrolar(t); pose('linha') ↔ pose('espiral') (uma volta por ano); separar → mostrarTendencia(t); pose('tendencia') (coluna dessazonalizada da NOAA) · **estimativa:** 5–15 min (US$ 1–4)
- **Portões:** referência/fonte antes · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de climatologia
- **Enquanto isso (2D):** dois gráficos SVG: série e tendência

### 3. s3-temperatura — objeto novo

- **Ver:** a anomalia de temperatura global, ano a ano, crescendo · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** base-publica — NASA GISS GISTEMP v4, tabela global anual (GLB.Ts+dSST) · licença: dados públicos da NASA; citar GISTEMP Team
- **Primitiva:** série temporal (fita linha ↔ espiral, tendência, destaque) — existe: geradores/serie-temporal.js (piloto: co2-mauna-loa) (por natureza + verbos; alternativas: dados-3d, cristal)
- **Caminho:** série temporal (fita linha ↔ espiral, tendência, destaque) (geradores/serie-temporal.js (piloto: co2-mauna-loa)) · **estimativa:** 40–100 min (US$ 10–25)
- **Portões:** referência/fonte antes · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de climatologia
- **Enquanto isso (2D):** barras SVG por ano (azul/vermelho)

### 4. s4-cenarios — recusar

- **Ver:** a figura dos cenários de emissão do AR6 · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** licenca — IPCC AR6 WG1, figura SPM (a escolher) · licença: a confirmar: política do IPCC (sem alteração, uso não comercial limitado; outros usos pedem pedido formal)
- **Caminho:** obra (arte, foto, música, texto, filme, arquitetura autoral) sem licença/autorização registrada · **estimativa:** 0–0 min (US$ 0–0)
- **Portões:** nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck
- **Enquanto isso (2D):** os dados dos cenários redesenhados por nós como faixas (hipótese), citando o conjunto de dados
- Nota: o resto do pedido (hipotese) pode seguir sem a parte restrita: reescreva o pedido sem obra se o autor quiser
- **Pendências:** status de domínio público da obra E licença da reprodução (foto/escaneamento); sem os dois, recusar

## O que falta do autor

1. status de domínio público da obra E licença da reprodução (foto/escaneamento); sem os dois, recusar — pedido 4, slide 4

## Ordem sugerida

1. Pedido 1 (s1-co2, alta): já existe, 5–15 min.
2. Pedido 3 (s3-temperatura, alta): objeto novo, 40–100 min.
3. Pedido 2 (s2-respira, media): já existe, 5–15 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
