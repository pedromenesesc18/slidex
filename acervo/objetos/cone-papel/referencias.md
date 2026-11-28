# cone-papel · referências do produto

Pesquisadas antes de fechar a forma. **Nenhuma foto no repositório**: cópias para olhar em `referencias/cone-papel/` no scratchpad da sessão.

| # | Referência | Fonte | O que mostra | Medidas que dá |
|---|---|---|---|---|
| 1 | ISO 7551:2023 — amostra pública (cláusulas 1–4.8, Tabela 1) | <https://cdn.standards.iteh.ai/samples/80109/0ef36a7991064ea58265982dc793273a/ISO-7551-2023.pdf> | definição (cone ou cilindro de material absorvente, ponta arredondada/cônica/romba, colo cônico ou cilíndrico); cor opcional no cone, "pode ficar só no colo" | Tabela 1 (D, d3, d16 e cor de 008 a 140); comprimento ≥ 28 mm; tolerância ±0,05 (008–060) / ±0,07 (070–140); absorção ≥ 10 mm no ensaio |
| 2 | JMU Dental — Absorbent Paper Points | <https://www.jmudental.com/products/jmu-absorbent-paper-points> | foto de seis cones: papel **branco**, enrolado (emenda helicoidal visível), **topo reto** com ~1,5–2 mm tingido na cor ISO, ponta fina | — |
| 3 | R&S — ISO colour-coded paper points | <https://www.rs-dental-products.com/en/rsproduit/iso-coloured-paper-points/> | caixa com cones por tamanho, "partially coloured points" (só o topo colorido) | comprimento 28 mm; conformes à ISO 7551 |
| 4 | Alfred Becht — Paper Points | <https://www.alfredbecht.de/en/products/pro-medix/endodontics/paper-points.html> | descrição: cônico, superfície lisa sem fiapos, marcação pela ISO 7551 | comprimento total 28 mm |
| 5 | DiaDent — Reference Guide (2020) | <https://cdn.shopify.com/s/files/1/0136/0828/8320/files/GPPP_Reference_Guide.pdf> | cones de papel brancos com topo colorido, "hand rolled", pontas arredondadas | 28 mm ± 1 |
| 6 | Kerr — Autofit Greater Taper Absorbent Paper Points (.04, .06, .08, .10, .12; .08 vermelho, ref. 972-0113, em distribuidor) | <https://medident.com.au/product/kerr-endodontics-autofit-greater-taper-paper-points-spill-proof-pack-08-taper-red-100/> | cones de papel de conicidade .08 ("greater taper") para canais preparados com limas de conicidade maior | conicidade .08; tamanho #25 não confirmado na página |
| 7 | Dentsply Sirona — família Reciproc (R25: ponta 0,25, conicidade .08 regressiva; "dedicated absorbent paper points") | <https://www.dentsplysirona.com/en-gb/explore/endodontics/brands/reciproc-family.html> | cones de papel dedicados à lima 25/.08 do sistema | ponta 0,25; .08 |

## O que a referência mudou no modelo

- **Papel 25/.08 no canal preparado (2026-11-28)**: as refs. 6 e 7 mostram cones de papel .08 e "dedicados" às limas 25/.08; a cena `obturacao` usa o papel com a forma da lima (`variante: '25/.08'`), conferido no canal preparado (`conferir.mjs`).

- **Cor do papel**: de creme para **branco** (#f0eee8): as fotos mostram papel branco.
- **Faixa de cor**: de 3,5 para **2,0 mm**, só no topo (fotos JMU/R&S; a ISO 7551 permite a cor só no colo).
- **Topo reto** (corte do rolo) em vez de arredondado (`topo: 'reto'`).
- **Emenda helicoidal** do enrolamento: passo 2,6 → **3,5 mm** e mais contraste no albedo (fotos JMU). Continua sem textura pintada: é variação de albedo no shader sobre a peça reta.
- Ponta cônica fina (ogiva) mantida.

## Comparação lado a lado

`/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/cone-papel/lado-a-lado.png` (foto JMU × nossa prévia do topo e inteiro).
