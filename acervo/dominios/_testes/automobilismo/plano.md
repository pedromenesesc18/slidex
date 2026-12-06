# Plano da esteira · Senna e a McLaren MP4/4 de 1988 (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/automobilismo/pedidos.json` em 2026-12-06. Domínio: **automobilismo**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 2 recusar · 1 objeto novo · 1 objeto novo + primitiva
- Dossiê: automobilismo existe (pesquisado)
- Estimativa: **140–320 min de agente** (~US$ 35–80). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | o retrato de Ayrton Senna | pessoa | aproximar | **recusar** | pessoa (rosto, corpo, voz identificáveis) sem licença/autorização registrada | 0–0 |
| 2 | 2 | o carro com a pintura vermelha e branca do patrocinador de 1988 | forma, marca | girar | **recusar** | marca, logotipo, produto comercial, pintura de patrocinador sem licença/autorização registrada | 0–0 |
| 3 | 3 | a forma do carro, sem marcas, girando e se separando em monocoque, asas e rodas | forma | girar, explodir | **objeto novo** | torno / revolução (perfil girado) (materiais/instrumentos.js (geo.revolucao) — instrumental-mao, seringa-carpule) | 40–100 |
| 4 | 4 | o traçado de Suzuka visto do alto, a câmera seguindo uma volta | lugar | seguir, aproximar | **objeto novo + primitiva** | primitiva que falta: esfera / terreno / globo procedural e geoespacial (relevo → malha, projeções) → acervo/geradores/terreno.js; depois o objeto fino com a fonte | 100–220 |

## Por pedido

### 1. s1-senna — recusar

- **Ver:** o retrato de Ayrton Senna · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** licenca — foto de agência (a escolher) · licença: sem licença
- **Caminho:** pessoa (rosto, corpo, voz identificáveis) sem licença/autorização registrada · **estimativa:** 0–0 min (US$ 0–0)
- **Portões:** nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck
- **Enquanto isso (2D):** nome e frase do autor em tipografia; foto licenciada se o autor tiver
- **Pendências:** autorização de uso de imagem da pessoa (ou foto que o autor tem direito de usar); sem ela: silhueta genérica, texto ou a pergunta fica com o autor

### 2. s2-mp44-pintura — recusar

- **Ver:** o carro com a pintura vermelha e branca do patrocinador de 1988 · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** referencia-visual — fotos do carro em museus (Wikimedia Commons, Category:McLaren_MP4/4) · licença: marca e pintura de terceiros: sem permissão
- **Caminho:** marca, logotipo, produto comercial, pintura de patrocinador sem licença/autorização registrada · **estimativa:** 0–0 min (US$ 0–0)
- **Portões:** nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck
- **Enquanto isso (2D):** foto licenciada (Commons) onde o autor quiser, com crédito
- Nota: o resto do pedido (forma) pode seguir sem a parte restrita: reescreva o pedido sem marca se o autor quiser
- **Pendências:** permissão do titular da marca/pintura; a aula é sobre a marca? Se não, a forma genérica sem marca pode virar "objeto novo"

### 3. s3-mp44-forma — objeto novo

- **Ver:** a forma do carro, sem marcas, girando e se separando em monocoque, asas e rodas · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** referencia-visual — fotos CC BY-SA do MP4/4 (Commons) + regulamento técnico da FIA de 1988 (dimensões máximas)
- **Primitiva:** torno / revolução (perfil girado) — existe: materiais/instrumentos.js (geo.revolucao) — instrumental-mao, seringa-carpule (por natureza + verbos; alternativas: campo, trilho)
- **Caminho:** torno / revolução (perfil girado) (materiais/instrumentos.js (geo.revolucao) — instrumental-mao, seringa-carpule) · **estimativa:** 40–100 min (US$ 10–25)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de automobilismo
- **Enquanto isso (2D):** desenho técnico em SVG (vista lateral e de cima)

### 4. s4-suzuka — objeto novo + primitiva

- **Ver:** o traçado de Suzuka visto do alto, a câmera seguindo uma volta · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** base-publica — OpenStreetMap (way do circuito) e relevo SRTM · licença: ODbL 1.0 (OpenStreetMap; crédito "© OpenStreetMap contributors")
- **Primitiva:** esfera / terreno / globo procedural e geoespacial (relevo → malha, projeções) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: dados-3d, trilho)
- **Caminho:** primitiva que falta: esfera / terreno / globo procedural e geoespacial (relevo → malha, projeções) → acervo/geradores/terreno.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · lugar: coordenadas, escala e distâncias × o dado; norte e orientação; licença (ODbL etc.) · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de automobilismo
- **Enquanto isso (2D):** mapa SVG do traçado com o percurso animado

## O que falta do autor

1. autorização de uso de imagem da pessoa (ou foto que o autor tem direito de usar); sem ela: silhueta genérica, texto ou a pergunta fica com o autor — pedido 1, slide 1
2. permissão do titular da marca/pintura; a aula é sobre a marca? Se não, a forma genérica sem marca pode virar "objeto novo" — pedido 2, slide 2

## Ordem sugerida

1. Pedido 3 (s3-mp44-forma, media): objeto novo, 40–100 min.
2. Pedido 4 (s4-suzuka, media): objeto novo + primitiva, 100–220 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
