# Cena pronta · instrumentação

**O que monta:** um molar inferior (36 ou 46) com o acesso em corte e a lima de NiTi **25/.08** no canal escolhido (MV, ML ou D), seguindo a linha central do canal do próprio dente (trilho do núcleo) até o comprimento de trabalho; **o canal se alarga conforme a ponta da lima avança** (o canal natural vira o preparado: `dente.preparo(t)`, sem regerar malha).
**Nível:** piloto (QA automático verde nos 3 canais, no 36 e no 46; falta o autor). **Arquivo:** `instrumentacao.js` (usa `../cenas.js`).

| Passo | Estado | Coreografia |
|---|---|---|
| 0 `canal` | canal natural; a lima parada, a ponta 9 mm acima da entrada | — |
| 1 `rotacao` | no CT, rotação contínua (sentido de corte); **o canal do passo preparado** (os outros, naturais) | entra girando até o CT (≈ 3,4 s); em cada altura o canal abre até o raio da lima naquele instante e a polpa que ela alcança some |
| 2 `reciprocacao` | no CT, reciprocação (curso maior no sentido de corte); canal preparado | troca de modo (≈ 1,6 s) |

Opções: `dente`, `qualidade`, `canal` ('MV' | 'ML' | 'D'), `tamanho`/`conicidade` (**25/.08**: decisão do autor de 2026-11-28 — "a lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08"; é a lima do preparo do dente: o canal preparado é o volume DESTA lima no CT, `dente.preparar('preparo-corte', cfg)`), `recuo` (CT = canal − 1 mm, o mesmo do preparo), `preparo` (cfg extra do preparo), `acima` (9 mm), `rpmVisual` (20: giro visível, não o do motor). Âncoras: `ponta`, `ct` (no trilho), `entrada`, `canal`, `cabo`. `cena.ct`, `cena.comprimento`, `cena.preparo` (parâmetros do preparo).

A sincronia canal × lima é da cena (um objeto a mais no relógio dela, depois da lima): `dente.preparo(t, canal)` com t = (s da ponta − sTop) / (CT − sTop), só crescendo. Fim animado = estado instantâneo (lima no CT e `preparo<canal>` = 1).

**Objetos:** dente, `lima-niti` (piloto); versões em `conferencia.md`.

## Conferência

`node acervo/cenas/instrumentacao/conferir.mjs` → `conferencia.md` (todas passaram), canais MV, ML e D, no 36 e no 46, em cada passo e em 6 fases do giro (0°–200°), com o espaço do canal **preparado** (`camadasDoDente(D, { preparado: true })`):
- nada da lima 25/.08 em esmalte ou dentina (ela encosta na parede do canal que preparou: folga ~0,01 mm, a do preparo); ponta (1 mm) no canal; **ponta no CT** (0,000 mm, medido no trilho);
- passo `canal`: a ponta 9,000 mm acima da entrada; canal natural (preparo 0 nos três); passos 1 e 2: o canal do passo preparado (1), os outros naturais (0);
- animado: 0 vértices em esmalte/dentina durante a entrada (amostrado a cada 3 quadros); o canal acompanha a ponta (preparo do dente = posição da ponta da lima, diferença 0,000); a ponta e o preparo no fim = os do estado instantâneo (0,000 mm; preparo 1).
- O sentido de giro (rotação e reciprocação) é conferido no objeto: `objetos/lima-niti/conferir.mjs` (seção "Sentido de giro").

Prévias: `previas/<dente>-<n>-<passo>.jpg`.

## O que o autor deve conferir

1. CT = canal − 1 mm é escolha de desenho; a lima 25/.08 é decisão do autor (2026-11-28) e o canal preparado é o volume dela (conicidade .08 constante até Ø 1,2 mm: ficha da `lima-niti`).
2. A velocidade visível (rpmVisual 20) é só para ver o giro.
3. O alargamento acompanha a ponta da lima (uma passada até o CT); a sequência clínica de limas não é modelada (uma lima só, a do autor).

## Decisões do autor

- **2026-11-28 — lima e cone iguais, 25/.08**: "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." → a cena usa a 25/.08 e o canal preparado por ela (antes: 15/.04 no canal natural).
