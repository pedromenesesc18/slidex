# cone-guta · referências do produto

Pesquisadas antes de fechar a forma (regra do autor). **Nenhuma foto entra no repositório** (marca/direitos): as cópias para olhar ficam no scratchpad da sessão (`referencias/cone-guta/`).

| # | Referência | Fonte | O que mostra | Medidas que dá |
|---|---|---|---|---|
| 1 | ISO 6877:2021 — amostra pública (sumário, cláusulas 1–4.3, Tabela 1) | <https://cdn.standards.iteh.ai/samples/72350/8eb9c2d5d0254e8782413540790932e2/ISO-6877-2021.pdf> | definição de ponta padronizada (.02 nos 16 mm), de conicidade maior (valor do fabricante), de acessório (.02–.09, ponta do fabricante); "forma da ponta a critério do fabricante" | Tabela 1 (D, d3, d16 de 008 a 140); comprimento ≥ 28 mm; tolerância em d16 ±0,05 (008–025) / ±0,07 (030–140) |
| 2 | DiaDent — *Gutta Percha & Paper Points Reference Guide* (2020) | <https://cdn.shopify.com/s/files/1/0136/0828/8320/files/GPPP_Reference_Guide.pdf> | caixa com cones por tamanho (corpo salmão/laranja, **faixa de cor no topo**), macro de cones enrolados à mão (laranja saturado, pontas "bullet" arredondadas), desenho do cone com topo colorido, nomes dos acessórios (XF, FF, MF, F, FM, M, ML, L, XL) | comprimento 28 mm ± 1 (do fabricante); medição em D3 e D16 (laser) |
| 3 | Coltene ROEKO Guttapercha Points Color | <https://products.coltene.com/EN/GG/products/endodontics/guttapercha-points/guttapercha-points/roeko-guttapercha-points-colour> | linha de cones com código de cor ISO por pigmento | — (página do produto; ISO 25 = ref. 362025) |
| 4 | Research, Society and Development 11(16):e498111638516 (2022), CC BY 4.0 — cones acessórios M | <http://dx.doi.org/10.33448/rsd-v11i16.38516> | medição de D0, D3, D16 de cones acessórios M de três marcas | ANSI/ADA nº 57, item 3.2.4: cone M com D3 = 0,40 e D16 = 1,10 mm (±0,05) — usado no preset `acessorio: 'M'` (fonte secundária: conferir) |

| 5 | Feitosa et al., *Braz Dent Sci* 27(3):e4270, 2024 (CC BY) — compatibilidade entre limas de conicidade variável e os cones de guta correspondentes | <https://doi.org/10.4322/bds.2024.e4270> | ProTaper Gold F2 (#25/.08), WaveOne Gold Primary (#25/.07) e Reciproc Blue R25 (#25/.08) e cones correspondentes do fabricante e de três marcas (Diadent, MK Life, Tanari), medidos em D1, D6 e D12 | ISO 6877: ±0,05 mm no diâmetro até o #25; os cones "dedicados" acompanham a conicidade da lima, com discrepâncias medidas |
| 6 | Dentsply Sirona — família Reciproc (lima R25 e pontas "dedicadas") | <https://www.dentsplysirona.com/en-gb/explore/endodontics/brands/reciproc-family.html> | R25: ponta 0,25 mm, conicidade .08 regressiva; obturação "com cones de guta dedicados" | ponta 0,25; .08 |

## O que a referência mudou no modelo

- **Cone 25/.08 (2026-11-28, decisão do autor)**: as refs. 5 e 6 mostram que o cone casado com uma lima 25/.08 existe e segue a forma da lima; por isso o 25/.08 do acervo usa a forma da lima do acervo (`variante: '25/.08'`: .08 até o Ø máximo de 1,2 mm da lima), com a diferença conferida dentro de ±0,05 mm.

- **Cor do corpo**: a guta da biblioteca saía clara demais sob a luz de estúdio; agora o cone usa `familias.instrumentos.corGutaReferencia` (#e2683a), o laranja-salmão do macro da DiaDent (forma desenhada: a cor varia por fabricante; opção `corGuta`). A obturação usa a mesma cor.
- **Faixa de cor no topo** (e não na ponta): confirmada pela caixa e pelo desenho da DiaDent; mantida a faixa de ~2 mm no topo arredondado.
- **Ponta arredondada** ("bullet"): confirmada; a ponta é calota elíptica emendada no corpo sem degrau.
- **Comprimento 28 mm**: a norma pede ≥ 28; o fabricante declara 28 ± 1 — mantido 28.
- Acessórios: só o **M** tem medida citável (ANSI/ADA 57 via artigo); os outros (XF…XL) existem no catálogo mas sem medida aberta — não modelados.

## Comparação lado a lado

`/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/cone-guta/lado-a-lado.png` (caixa e macro DiaDent × nossa prévia do topo, ultra).
