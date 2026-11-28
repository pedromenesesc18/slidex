# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (65 referências; mudou; lado a lado)

# Forma de cada número (colo genérico da tabela)

Medido na malha de cada grampo, sem dente do acervo (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler). **Silhueta**: a planta da malha na pose "parado" (o grampo solto, a forma da foto) × o contorno vetorizado da foto Golgran (`silhuetas.py`), na mesma grade de 0,1 mm: IoU ≥ 0,93. **Asas** (Golgran: 26, W8A e 212 sem asas): nos de um arco, a placa da garra chega à largura do arco (largura da garra − do arco ≥ −0,8 mm) com asas, ou fica mais estreita que o arco (≤ −1,0 mm) sem asas; nos de dois arcos, pela silhueta. **Garras**: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente festonadas 1,0–1,45; festonadas ≥ 1,45), com as lâminas no colo. **Pontas no colo**: as quatro pontas encostam no colo genérico (menor distância ≤ 0,05 mm). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran, decisão do autor).

| Nº | Dente (catálogo) | Silhueta × foto (IoU) | Asas: esperado · medido (garra − arco, mm) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Pontas no colo genérico (mm) | Encaixe |
|---|---|---|---|---|---|---|---|
| 200 | molares inferiores; garras planas | 0,984 ok | sim · 0,10 ok | planas · 0,86 mm (planas) ok | 1 · 1 (36102/0) ok | 0,024 ok | no 36 e no 46 (abaixo) |
| 205 | molares superiores mais volumosos; garras levemente festonadas | 0,954 ok | sim · 1,60 ok | levemente festonadas · 1,22 mm (levemente festonadas) ok | 1 · 1 (28081/0) ok | 0,042 ok | no 36 e no 46 (abaixo) |
| 26 | molares; sem asas; garras levemente festonadas | 0,970 ok | não · -1,40 ok | levemente festonadas · 1,38 mm (levemente festonadas) ok | 1 · 1 (33265/0) ok | 0,026 ok | no 36 e no 46 (abaixo) |
| W8A | molares parcialmente erupcionados ou de forma irregular (e decíduos); sem asas; quatro pontas, festonadas | 0,968 ok | não · -1,30 ok | festonadas · 1,93 mm (festonadas) ok | 1 · 1 (39277/0) ok | 0,058 FALHA | no 36 e no 46 (abaixo) |
| 207 | pré-molares superiores e inferiores; garras planas | 0,977 ok | sim · -0,50 ok | planas · 0,66 mm (planas) ok | 1 · 1 (24729/0) ok | 0,029 ok | pendente: o acervo não tem o dente |

- Tipos antigos (apelidos): "molar-asas" → nº 200, "molar-sem-asas" → nº 26, "pre-molar" → nº 206 ok

# No 36

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **+x**; face distal no colo em x = 4,80 mm.

## Grampo nº 200 (200) no 36

Malha: 255.784 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,007, lingual -0,001 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5329 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 8,62 mm além da face distal; x médio 15,29 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -35,14° | 0,036 ok | 1,81 | 2,50 | sim ok |
| DV (distovestibular) | 35,86° | 0,020 ok | 1,33 | 2,50 | sim ok |
| ML (mesiolingual) | -142,58° | 0,029 ok | 1,92 | 4,80 | sim ok |
| DL (distolingual) | 141,88° | 0,020 ok | 1,34 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-147,02° a -141,82°; -36,67° a -31,90°; 31,34° a 35,34°; 142,23° a 146,40°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -129,05 mm, y = 78,15 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 36

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,153 ok | 1,081 ok | 5,23 |
| no-arco | 0,153 ok | 0,513 ok | 5,23 |
| sobre-grampo | 2,362 ok | 0,241 ok | 12,18 |

## Grampo nº 205 (205) no 36

Malha: 243.484 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,007, lingual -0,006 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5093 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,30 mm além da face distal; x médio 10,75 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -46,46° | 0,035 ok | 2,11 | 3,20 | sim ok |
| DV (distovestibular) | 47,27° | 0,020 ok | 1,41 | 3,30 | sim ok |
| ML (mesiolingual) | -131,42° | 0,020 ok | 2,14 | 5,00 | sim ok |
| DL (distolingual) | 130,55° | 0,023 ok | 1,34 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-139,18° a -132,07°; -45,93° a -41,02°; 38,31° a 46,77°; 131,11° a 138,63°) ok — só as pontas tocam

## Grampo nº 26 (26) no 36

Malha: 199.548 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,018, lingual 0,011 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5610 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 6,58 mm além da face distal; x médio 13,33 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -39,10° | 0,028 ok | 1,93 | 2,50 | sim ok |
| DV (distovestibular) | 36,58° | 0,020 ok | 1,30 | 2,50 | sim ok |
| ML (mesiolingual) | -138,56° | 0,042 ok | 2,10 | 4,60 | sim ok |
| DL (distolingual) | 141,36° | 0,020 ok | 1,34 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-148,77° a -139,66°; -38,13° a -34,53°; 31,12° a 36,19°; 141,66° a 146,59°) ok — só as pontas tocam

## Grampo nº W8A (W8A) no 36

Malha: 210.180 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,015, lingual 0,049 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5708 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 9,16 mm além da face distal; x médio 16,00 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -30,42° | 0,049 ok | 1,76 | 2,20 | sim ok |
| DV (distovestibular) | 29,05° | 0,020 ok | 1,90 | 2,20 | sim ok |
| ML (mesiolingual) | -148,13° | 0,074 FALHA | 1,84 | 4,30 | sim ok |
| DL (distolingual) | 149,61° | 0,020 ok | 1,96 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-151,03° a -149,26°; -30,03° a -27,76°; 24,01° a 28,70°; 150,15° a 155,26°) ok — só as pontas tocam

**2 falha(s).**
