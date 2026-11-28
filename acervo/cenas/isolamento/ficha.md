# Cena pronta · isolamento

**O que monta:** um molar inferior (36 ou 46) com o isolamento absoluto: o grampo para molar com asas (ou sem asas) ajustado ao colo do próprio dente, o lençol de borracha (127 mm) e o arco de Young; a pinça porta-grampo leva o grampo (opcional). Tudo pendurado em `dente.modelo` (coordenadas do dente).
**Nível:** piloto (QA automático verde no 36 e no 46; falta o autor). **Arquivo:** `isolamento.js` (usa `../cenas.js`).

| Passo | Estado | Coreografia (do passo anterior) |
|---|---|---|
| 0 `dente` | só o dente | — |
| 1 `grampo` | grampo assentado (4 pontas no colo) | a pinça leva o grampo aberto até o colo, ele fecha, a pinça solta e sai (≈ 5,1 s) |
| 2 `sobre-grampo` | lençol esticado por fora do grampo | o lençol perfurado desce e "veste" o grampo (≈ 3,6 s) |
| 3 `no-colo` | o furo abraça o colo, por baixo das garras | ≈ 2,0 s |
| 4 `arco` | arco em posição, lençol preso nos pinos | o arco desce, o lençol é preso (≈ 2,7 s) |

Opções: `dente` ('dente-36' | 'dente-46' | instância já em cena), `qualidade`, `grampo` ('molar-asas' | 'molar-sem-asas'), `cor` (lençol), `pinca` (false: o grampo desce sozinho), `yArco` (6 mm acima da JAC). Âncoras: `MV`, `DV`, `ML` (cúspides), `arcoDoGrampo`, `garra`, `asa`, `pontaMV`, `furoGrampo`, `lencol`, `furo`, `arco`, `pino`; `rotulos(i)` sugere as do passo. `enquadramento(i)`: de cima e de vestibular; o lençol pede mais raio.

**Objetos:** `dente-36`/`dente-46`, `grampo`, `lencol`, `arco-young`, `pinca-palmer` (todos piloto). As versões conferidas (sha256 de cada arquivo) estão no fim de `conferencia.md`.

## Conferência

`node acervo/cenas/isolamento/conferir.mjs` → `conferencia.md` (todas passaram, 2026-11-28), no 36 e no 46, em cada passo:
- grampo: nada entra no dente (0,020 mm), pontas MV/DV/ML/DL tocam o colo (0,020–0,037 mm), **arco pela distal** (0 vértices do lado mesial; 3,6 mm além da face distal) — `objetos/grampo/lado.mjs`;
- lençol: nada dentro do dente (≥ 0,059 mm) nem do grampo (≥ 0,081 mm); arco: nada dentro do dente; pinça fora de cena no fim de cada passo;
- animado: grampo e lençol não atravessam o dente durante a coreografia (≥ 0,025 mm), a pinça leva o grampo com os cabos para a **mesial**, e o fim de cada coreografia é o mesmo estado do passo instantâneo (0,000 mm). Esta conferência achou um defeito real (corrigido): o lençol "fora" herdava `baixar = 1` de um passo anterior e terminava a coreografia 4,3 mm longe do estado instantâneo.

Prévias por passo (36 e 46): `previas/<dente>-<n>-<passo>.jpg` (`node acervo/ferramentas/previa.mjs cena isolamento`).

## O que o autor deve conferir

1. A ordem dos passos (grampo → lençol por cima do grampo → colo → arco) é a técnica que ele ensina? A cena também serve a "lençol primeiro" se ele quiser (seria outra sequência de passos).
2. O arco de Young centrado no dente (simplificação: na boca ele é centrado no rosto).
3. As ressalvas de forma do grampo (ficha do grampo: arco mais aberto na foto de referência; asas).
