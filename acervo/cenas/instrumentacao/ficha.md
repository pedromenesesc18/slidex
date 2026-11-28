# Cena pronta · instrumentação

**O que monta:** um molar inferior (36 ou 46) com o acesso em corte e a lima de NiTi no canal escolhido (MV, ML ou D), seguindo a linha central do canal do próprio dente (trilho do núcleo) até o comprimento de trabalho.
**Nível:** piloto (QA automático verde nos 3 canais, no 36 e no 46; falta o autor). **Arquivo:** `instrumentacao.js` (usa `../cenas.js`).

| Passo | Estado | Coreografia |
|---|---|---|
| 0 `canal` | a lima parada, a ponta 9 mm acima da entrada | — |
| 1 `rotacao` | no CT, rotação contínua (sentido de corte) | entra girando até o CT (≈ 3,4 s) |
| 2 `reciprocacao` | no CT, reciprocação (curso maior no sentido de corte) | troca de modo (≈ 1,6 s) |

Opções: `dente`, `qualidade`, `canal` ('MV' | 'ML' | 'D'), `tamanho`/`conicidade` (15/.04: a lima que cabe no canal **não preparado** do modelo — ficha da lima), `recuo` (CT = canal − 1 mm), `acima` (9 mm), `rpmVisual` (20: giro visível, não o do motor). Âncoras: `ponta`, `ct` (no trilho), `entrada`, `canal`, `cabo`. `cena.ct`, `cena.comprimento`.

**Objetos:** dente, `lima-niti` (piloto); versões em `conferencia.md`.

## Conferência

`node acervo/cenas/instrumentacao/conferir.mjs` → `conferencia.md` (todas passaram), canais MV, ML e D, no 36 e no 46, em cada passo e em 6 fases do giro (0°–200°):
- nada da lima em esmalte ou dentina (folga mínima 0,035–0,11 mm); ponta (1 mm) na polpa; **ponta no CT** (0,000 mm, medido no trilho);
- passo `canal`: a ponta 9,000 mm acima da entrada;
- animado: 0 vértices em esmalte/dentina durante a entrada (amostrado a cada 3 quadros) e a ponta no fim = a do estado instantâneo (0,000 mm).
- O sentido de giro (rotação e reciprocação) é conferido no objeto: `objetos/lima-niti/conferir.mjs` (seção "Sentido de giro").

Prévias: `previas/<dente>-<n>-<passo>.jpg`.

## O que o autor deve conferir

1. CT = canal − 1 mm e a lima 15/.04 são escolhas de desenho (o canal do modelo é o natural, não preparado).
2. A velocidade visível (rpmVisual 20) é só para ver o giro.
