# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao; **--simular-erro**: o grampo do 46 montado como antes da correção, sem ler o lado do dente). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (65 referências; mudou; lado a lado)

# Forma de cada número (colo genérico da tabela, pose parado)

Medido na malha de cada grampo, sem dente (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler), na pose "parado" (garras 0,7 mm mais fechadas: a pré-carga). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran seguido; variações na ficha).

| Nº | Dente (catálogo) | Asas: esperado · medido (aba além da garra, V/L) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Abertura entre pontas × VL do colo da tabela (mm) | Encaixe |
|---|---|---|---|---|---|---|
| 200 | molares inferiores; garras planas | sim · 16,15°/13,90° ok | planas · 0,83 mm (planas) ok | 1 · 1 (34621/0) ok | 8,76 × 9,00 ok | no 36 e no 46 (abaixo) |
| 203 | molares do lado direito (par do 204); garras planas, assimétricas | sim · 15,25°/17,17° ok | planas · 0,83 mm (planas) ok | 1 · 1 (33798/0) ok | 8,76 × 9,00 ok | no 36 e no 46 (abaixo) |
| W8A | molares parcialmente erupcionados ou de forma irregular; sem asas; quatro pontas | não · 6,98°/5,14° ok | festonadas · 1,86 mm (festonadas) ok | 1 · 1 (33565/0) ok | 8,30 × 9,00 ok | no 36 e no 46 (abaixo) |

# No 46

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **−x**; face distal no colo em x = -4,80 mm.

## Grampo nº 200 (200) no 46

Malha: 275.032 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,028, lingual -0,023 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6473 vértices do arco (|z| < 2 mm), 6473 do lado mesial; o mais perto do dente fica -16,07 mm além da face distal; x médio 9,78 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -40,00° | 0,020 ok | 1,95 | 2,50 | sim ok |
| DV (distovestibular) | 40,00° | 0,022 ok | 1,32 | 2,60 | sim ok |
| ML (mesiolingual) | -140,00° | 0,020 ok | 2,00 | 4,50 | sim ok |
| DL (distolingual) | 140,00° | 0,026 ok | 1,24 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-144,84° a -136,75°; -42,86° a -36,75°; 36,13° a 43,35°; 138,00° a 143,73°) ok — só as pontas tocam

## Grampo nº 203 (203) no 46 — indicado para o lado direito (46)

Malha: 279.186 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,032, lingual -0,025 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6466 vértices do arco (|z| < 2 mm), 6466 do lado mesial; o mais perto do dente fica -15,87 mm além da face distal; x médio 9,58 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -40,00° | 0,020 ok | 1,92 | 2,50 | sim ok |
| DV (distovestibular) | 40,00° | 0,021 ok | 1,32 | 2,60 | sim ok |
| ML (mesiolingual) | -140,00° | 0,020 ok | 2,00 | 4,50 | sim ok |
| DL (distolingual) | 140,00° | 0,031 ok | 1,24 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-144,82° a -135,90°; -42,37° a -36,26°; 35,70° a 42,94°; 137,17° a 143,71°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): aba vestibular até 66,24°, lingual até 77,38° → garra larga na **lingual**; lado indicado: tem de ser a vestibular FALHA

## Grampo nº W8A (W8A) no 46

Malha: 259.736 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,040, lingual -0,040 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6927 vértices do arco (|z| < 2 mm), 6927 do lado mesial; o mais perto do dente fica -17,07 mm além da face distal; x médio 10,77 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -44,00° | 0,020 ok | 2,10 | 3,10 | sim ok |
| DV (distovestibular) | 44,00° | 0,032 ok | 1,41 | 2,60 | sim ok |
| ML (mesiolingual) | -136,00° | 0,020 ok | 2,09 | 4,30 | sim ok |
| DL (distolingual) | 136,00° | 0,027 ok | 1,33 | 4,80 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-138,41° a -133,88°; -45,51° a -42,62°; 41,76° a 45,91°; 134,47° a 138,41°) ok — só as pontas tocam

**4 falha(s).**
