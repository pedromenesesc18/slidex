# Geometria anatômica com `scripts/geometria.py` (exemplos com saída real)

Para desenhos com algo dentro de algo (canal na raiz, polpa no dente, vaso no órgão) e ferramentas retas que entram numa forma (broca, lima, agulha). A regra é a de `receitas.md` ("o que está dentro nasce do contorno"); o script é o instrumento. Ajuda completa: `python3 scripts/geometria.py --help`.

**Conteúdo do exemplo — não copie:** os contornos e as medidas abaixo são entrada e saída do script num exemplo, não anatomia de referência. O seu contorno vem do seu original (ou da referência que o autor indicar), e as medidas que entram no slide são as do material.

Fluxo: contorno (do original ou desenhado) → `eixo` → `interno` → `broca` para cada pose que o texto pede → `checar` em tudo que foi desenhado à mão → **olhe o PNG** → cole o `d` no mesmo `<svg>` (as coordenadas são as do caminho de entrada).

## 1. Molar com duas raízes: eixos, canais e câmara

Contorno (corte de dente da 2ª calibração):
```bash
D='M230 120 C 230 60 280 40 320 70 C 345 88 360 92 380 92 C 400 92 415 88 440 70 C 480 40 530 60 530 120 L 524 330 C 520 420 500 520 470 590 C 458 612 438 612 434 588 L 410 420 C 404 392 356 392 350 420 L 326 588 C 322 612 302 612 290 590 C 260 520 240 420 236 330 Z'
python3 scripts/geometria.py eixo "$D" --png _qa/eixo.png
```
```
parte 0: comprimento 39 px · largura mediana 84 px · alongamento 0.5 · … [ponta livre] até (463, 90) [junção]      ← cúspide
parte 1: comprimento 39 px · largura mediana 84 px · alongamento 0.5 · …                                         ← cúspide
parte 2: comprimento 305 px · largura mediana 293 px · alongamento 1.0 · de (380, 92) [junção] até (380, 397) [divisão]   ← coroa e tronco
parte 3: comprimento 208 px · largura mediana 77 px · alongamento 2.7 (alongada) · de (463, 399) [divisão] até (449, 606) [ponta livre]
parte 4: comprimento 208 px · largura mediana 77 px · alongamento 2.7 (alongada) · de (297, 399) [divisão] até (311, 606) [ponta livre]
```
Onde a forma se divide (a furca), nasce uma parte por ramo; o eixo vai até o ápice. Polpa inteira (câmara no tronco + um canal por raiz, que entra 70 px na câmara):
```bash
python3 scripts/geometria.py interno "$D" --partes 2,3,4 --fracao 0.3:0.1 --fracao-parte 2=0.5 \
  --trecho-parte 2=0.45:0.85 --entrar 70 --parede 6 --unir --suavizar 10 --png _qa/polpa.png
```
```
parte 3: … faixa: fração 0.3→0.1 · parede mín. medida: 8.9 px de um lado, 7.8 px do outro · fora do contorno: 0.00%
  ⚠ a parede mínima de 6 px deixa de caber em (451, 600): a faixa termina a 8 px da ponta da parte. …
unido (1 peça(s)), suavizado 10 px: parede mín. 6.8 px · fora 0.00%
  d: M447.9 398.6 L445.7 399.3 …
```
A fração `a:b` afina o canal do começo ao fim do eixo; `--parede` é medida de verdade (distância até o contorno, dos dois lados). O aviso "termina a 8 px do ápice" é uma decisão de desenho: canal até o forame → `--parede` menor, ou pergunta ao autor.

## 2. Incisivo: "broca paralela ao longo eixo" cabe?

Contorno do slide 18 da aula de abertura coronária (`.dente[7]` na lista de `geometria.py listar index.html`). A ponta da broca na câmara, entrando pelo centro da face palatina:
```bash
python3 scripts/geometria.py broca "index.html::.dente[7]" --ponta 299,513 --entrada 320.3,600 --angulo eixo --raio 4 --png _qa/broca.png
```
```
longo eixo (parte 0, 669 px): -88.2°
  atrás da ponta a broca desgasta 162 px e sai pela superfície em (294, 675), a 80 px da entrada pedida
✗ a -88.2° (eixo +0.0°): a haste sai longe da entrada pedida
  sentido horário (+): nenhum ângulo até 90° cabe
  menor desvio que cabe, sentido anti-horário (−): 11.5° → -99.7° = eixo -11.5°
  → o ângulo pedido não cabe no desenho. Isso é PERGUNTA AO AUTOR …
```
Com a broca que já desgastou um diâmetro a 45° (modo entrada, passando a cavidade feita em `--abertura`), o mínimo sobe para 21° (na calibração dessa aula, um gerador próprio tinha medido 19°). Os dois modos:
- `--entrada x,y` sozinho: a ferramenta entra por esse ponto da superfície; tudo o que a haste cruza de contorno atrás dela é "atravessar". `--alvo <contorno>` diz quanto a ponta precisa avançar para chegar lá (ou que a reta passa ao lado).
- `--ponta x,y` (dentro) + `--entrada x,y`: a ponta fica fixa (na câmara) e a haste gira em volta dela; o desgaste atrás da ponta tem de sair pela entrada pedida (`--folga`, padrão raio + 6 px) sem voltar a entrar no contorno.

Ângulos no sentido do SVG (0° = direita, 90° = baixo, positivo = horário, igual a `rotate()`); `eixo`, `eixo+45`, `eixo-8` são relativos ao longo eixo. A saída traz `transform="translate(…) rotate(…)"` para uma ferramenta desenhada com a ponta na origem apontando para +x.

## 3. Desenho feito à mão: checar

```bash
python3 scripts/geometria.py checar geo.json::molar.dente geo.json::molar.canalM --parede 5    # canal do deck
#  parede mínima: 11.3 px em (252, 686) · ✓ dentro, com a parede pedida
python3 scripts/geometria.py checar geo.json::molar.dente "<o mesmo canal deslocado 14 px>" --parede 5
#  fora do externo: 0.31% da área · 2.8% do contorno · parede mínima: 0.1 px em (260, 670)
#  ✗ 37 ponto(s) com parede < 5 px, na região x 241–264, y 621–691
#  ✗ sai do externo na região x 260–267, y 670–689              (perfura perto do ápice; sai com código 3)
```
O `svg-geometry` do snapshot já deixou passar um canal assim (o trecho de fora perto da ponta parecia "instrumento entrando"). O mesmo controle da aula de radiologia (canal do paralelismo deslocado 16 px), que o snapshot não acusou:
```
python3 scripts/geometria.py checar "index.html::.dente[1]" "<canal deslocado 16 px>" --parede 2
#  fora do externo: 10.39% da área · 21.3% do contorno · ✗ sai do externo na região x 536–560, y 156–242
```
O `checar` usa **o mesmo critério do snapshot** (`svg-geometry`): saída pela ponta (forame, entrada pela coroa) e dente que emerge do osso são aceitos sem `--exceto`; saída pela parede lateral é perfuração, mesmo perto do ápice; pino ou canal **fora do eixo** (≥ 15% da largura local) reprova. `--suporte` para osso/base, `--estrito` exige tudo dentro, `--longe-de` mede raiz × canal, `--json -` escreve o JSON na saída padrão; `--exceto x,y,raio` ainda marca uma saída de propósito fora da ponta. No SVG: `data-geo="suporte"` (osso/base), `data-geo="abertura"`, `data-geo="cena"` (desenho dirigido por script). Tudo que é anatomia desenhada à mão passa por `checar`.

**Sem shapely**, tudo funciona menos `--unir`/`--suavizar` (as faixas saem separadas, com aviso) e a área exata do `checar` (estimada por amostragem). `pip install shapely` resolve.
