# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (65 referências; mudou; lado a lado)

# Forma de cada número (colo genérico da tabela)

Medido na malha de cada grampo, sem dente do acervo (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler). **Silhueta**: a planta da malha na pose "parado" (o grampo solto, a forma da foto) × o contorno vetorizado da foto Golgran (`silhuetas.py`), na mesma grade de 0,1 mm: IoU ≥ 0,93. **Asas** (Golgran: 26, W8A e 212 sem asas): nos de um arco, a placa da garra chega à largura do arco (largura da garra − do arco ≥ −0,8 mm) com asas, ou fica mais estreita que o arco (≤ −1,0 mm) sem asas; nos de dois arcos, pela silhueta. **Garras**: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente festonadas 1,0–1,45; festonadas ≥ 1,45), com as lâminas no colo. **Pontas no colo**: as quatro pontas encostam no colo genérico (menor distância ≤ 0,05 mm). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran, decisão do autor).

| Nº | Dente (catálogo) | Silhueta × foto (IoU) | Asas: esperado · medido (garra − arco, mm) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Pontas no colo genérico (mm) | Encaixe |
|---|---|---|---|---|---|---|---|
| 200 | molares inferiores; garras planas | 0,976 ok | sim · 0,10 ok | planas · 0,88 mm (planas) ok | 1 · 1 (36103/0) ok | 0,024 ok | no 36 e no 46 (abaixo) |
| 201 | molares superiores; garras levemente festonadas | 0,973 ok | sim · -0,20 ok | levemente festonadas · 1,41 mm (levemente festonadas) ok | 1 · 1 (33209/0) ok | 0,035 ok | no 36 e no 46 (abaixo) |
| 202 | molares superiores mais volumosos; garras planas | 0,947 ok | sim · 1,10 ok | planas · 0,94 mm (planas) ok | 1 · 1 (28512/0) ok | 0,040 ok | no 36 e no 46 (abaixo) |
| 203 | molares do lado direito (par do 204); garras planas, assimétricas | 0,976 ok | sim · 1,00 ok | planas · 0,87 mm (planas) ok | 1 · 1 (28301/0) ok | 0,052 FALHA | no 36 e no 46 (abaixo) |
| 204 | molares do lado esquerdo (par do 203); garras planas, assimétricas | 0,976 ok | sim · 1,00 ok | planas · 0,87 mm (planas) ok | 1 · 1 (28136/0) ok | 0,039 ok | no 36 e no 46 (abaixo) |
| 205 | molares superiores mais volumosos; garras levemente festonadas | 0,947 ok | sim · 1,60 ok | levemente festonadas · 1,25 mm (levemente festonadas) ok | 1 · 1 (28139/0) ok | 0,037 ok | no 36 e no 46 (abaixo) |
| 206 | pré-molares superiores e inferiores; garras festonadas | 0,978 ok | sim · -0,70 ok | festonadas · 1,88 mm (festonadas) ok | 1 · 1 (27058/0) ok | 0,038 ok | pendente: o acervo não tem o dente |
| 207 | pré-molares superiores e inferiores; garras planas | 0,975 ok | sim · -0,50 ok | planas · 0,67 mm (planas) ok | 1 · 1 (24735/0) ok | 0,021 ok | pendente: o acervo não tem o dente |
| 208 | pré-molares superiores e inferiores; garras planas | 0,980 ok | sim · -0,40 ok | planas · 0,66 mm (planas) ok | 1 · 1 (24659/0) ok | 0,026 ok | pendente: o acervo não tem o dente |
| 209 | pré-molares inferiores pequenos; garras planas e pequenas; arco firme | 0,977 ok | sim · -0,10 ok | planas · 0,61 mm (planas) ok | 1 · 1 (22962/0) ok | 0,046 ok | pendente: o acervo não tem o dente |
| 210 | bateria labial: incisivos, caninos e às vezes pré-molares; dois arcos | 0,970 ok | sim · pela silhueta (dois arcos) ok | planas · 0,69 mm (planas) ok | 2 · 2 (43033/42976) ok | 0,022 ok | pendente: o acervo não tem o dente |
| 211 | universal para anteriores e pré-molares; dois arcos; garras levemente desniveladas | 0,975 ok | sim · pela silhueta (dois arcos) ok | planas · 0,68 mm (planas) ok | 2 · 2 (41794/41696) ok | 0,041 ok | pendente: o acervo não tem o dente |
| 212 | caninos e incisivos (retração cervical); dois arcos; sem asas; garras planas desniveladas | 0,984 ok | não · pela silhueta (dois arcos) ok | planas · 0,57 mm (planas) ok | 2 · 2 (57035/57604) ok | 0,050 ok | pendente: o acervo não tem o dente |
| 26 | molares; sem asas; garras levemente festonadas | 0,964 ok | não · -1,40 ok | levemente festonadas · 1,37 mm (levemente festonadas) ok | 1 · 1 (33261/0) ok | 0,027 ok | no 36 e no 46 (abaixo) |
| W8A | molares parcialmente erupcionados ou de forma irregular (e decíduos); sem asas; quatro pontas, festonadas | 0,958 ok | não · -1,30 ok | festonadas · 1,98 mm (festonadas) ok | 1 · 1 (39249/0) ok | 0,044 ok | no 36 e no 46 (abaixo) |
| 00 | pré-molares pequenos (e odontopediatria); garras planas e estreitas; arco alto | 0,982 ok | sim · -0,50 ok | planas · 0,60 mm (planas) ok | 1 · 1 (27548/0) ok | 0,027 ok | pendente: o acervo não tem o dente |

- Nº 211, garras desniveladas: a vestibular desce 0,50 mm além da lingual (desnível do preset 0,50 mm) ok
- Nº 212, garras desniveladas: a vestibular desce 1,50 mm além da lingual (desnível do preset 1,50 mm) ok

- Tipos antigos (apelidos): "molar-asas" → nº 200, "molar-sem-asas" → nº 26, "pre-molar" → nº 206 ok

# No 36

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **+x**; face distal no colo em x = 4,80 mm.

## Grampo nº 200 (200) no 36

Malha: 258.692 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,006, lingual -0,012 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5329 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 8,62 mm além da face distal; x médio 15,29 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -35,14° | 0,024 ok | 1,81 | 2,50 | sim ok |
| DV (distovestibular) | 35,86° | 0,020 ok | 1,31 | 2,50 | sim ok |
| ML (mesiolingual) | -142,58° | 0,020 ok | 1,92 | 4,80 | sim ok |
| DL (distolingual) | 141,88° | 0,025 ok | 1,25 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-146,96° a -140,99°; -36,89° a -31,91°; 31,39° a 35,81°; 141,21° a 145,54°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -129,02 mm, y = 78,21 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 36

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,153 ok | 1,080 ok | 5,23 |
| no-arco | 0,153 ok | 0,513 ok | 5,23 |
| sobre-grampo | 2,074 ok | 0,241 ok | 12,25 |

## Grampo nº 201 (201) no 36

Malha: 230.332 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,008 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5617 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,35 mm além da face distal; x médio 10,99 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -35,59° | 0,020 ok | 1,84 | 2,50 | sim ok |
| DV (distovestibular) | 35,59° | 0,021 ok | 1,33 | 2,40 | sim ok |
| ML (mesiolingual) | -142,09° | 0,020 ok | 2,01 | 4,70 | sim ok |
| DL (distolingual) | 142,09° | 0,026 ok | 1,35 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-148,03° a -142,50°; -35,59° a -31,87°; 32,70° a 36,29°; 141,57° a 144,68°) ok — só as pontas tocam

## Grampo nº 202 (202) no 36

Malha: 245.456 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,001, lingual 0,016 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5189 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,93 mm além da face distal; x médio 10,39 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -42,56° | 0,046 ok | 2,04 | 2,60 | sim ok |
| DV (distovestibular) | 42,55° | 0,020 ok | 1,34 | 2,90 | sim ok |
| ML (mesiolingual) | -134,42° | 0,020 ok | 2,08 | 4,90 | sim ok |
| DL (distolingual) | 134,50° | 0,042 ok | 1,34 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-140,40° a -134,87°; -42,16° a -39,29°; 37,28° a 42,66°; 134,49° a 139,69°) ok — só as pontas tocam

## Grampo nº 203 (203) no 36 — indicado para o lado direito (46)

Malha: 235.868 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,036, lingual -0,010 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5738 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,61 mm além da face distal; x médio 12,59 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -30,48° | 0,020 ok | 1,63 | 2,20 | sim ok |
| DV (distovestibular) | 38,18° | 0,046 ok | 1,23 | 2,50 | sim ok |
| ML (mesiolingual) | -139,28° | 0,020 ok | 1,93 | 4,50 | sim ok |
| DL (distolingual) | 140,98° | 0,024 ok | 1,17 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-144,55° a -138,33°; -30,76° a -29,22°; 35,71° a 37,74°; 139,69° a 143,17°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 69,73 mm², lingual 81,11 mm² (planta) → garra larga na **lingual**; fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual ok

## Grampo nº 204 (204) no 36 — indicado para o lado esquerdo (36)

Malha: 235.860 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,012 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5720 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,61 mm além da face distal; x médio 12,58 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -38,11° | 0,020 ok | 1,84 | 2,50 | sim ok |
| DV (distovestibular) | 36,67° | 0,022 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -148,11° | 0,030 ok | 1,66 | 4,30 | sim ok |
| DL (distolingual) | 139,78° | 0,020 ok | 1,26 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-149,97° a -146,71°; -39,01° a -34,19°; 34,14° a 38,26°; 139,67° a 142,66°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 81,12 mm², lingual 69,76 mm² (planta) → garra larga na **vestibular**; lado indicado: tem de ser a vestibular ok

## Grampo nº 205 (205) no 36

Malha: 247.044 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,009, lingual -0,004 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5001 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,30 mm além da face distal; x médio 10,75 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -45,64° | 0,020 ok | 2,02 | 3,20 | sim ok |
| DV (distovestibular) | 46,43° | 0,024 ok | 1,34 | 3,20 | sim ok |
| ML (mesiolingual) | -132,42° | 0,020 ok | 2,09 | 5,00 | sim ok |
| DL (distolingual) | 131,58° | 0,029 ok | 1,25 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-137,14° a -132,47°; -44,97° a -41,60°; 40,25° a 46,62°; 131,18° a 135,86°) ok — só as pontas tocam

## Grampo nº 26 (26) no 36

Malha: 202.000 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,006, lingual 0,018 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5606 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 6,58 mm além da face distal; x médio 13,33 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -38,45° | 0,020 ok | 1,93 | 2,50 | sim ok |
| DV (distovestibular) | 36,01° | 0,027 ok | 1,25 | 2,50 | sim ok |
| ML (mesiolingual) | -139,29° | 0,030 ok | 2,01 | 4,50 | sim ok |
| DL (distolingual) | 142,00° | 0,020 ok | 1,26 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-145,54° a -139,53°; -38,39° a -34,19°; 34,50° a 36,63°; 141,30° a 143,53°) ok — só as pontas tocam

## Grampo nº W8A (W8A) no 36

Malha: 214.752 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,002, lingual 0,027 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5698 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 9,16 mm além da face distal; x médio 16,00 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -29,97° | 0,030 ok | 1,68 | 2,20 | sim ok |
| DV (distovestibular) | 28,64° | 0,020 ok | 1,34 | 2,20 | sim ok |
| ML (mesiolingual) | -148,63° | 0,040 ok | 1,74 | 4,20 | sim ok |
| DL (distolingual) | 150,08° | 0,020 ok | 1,32 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-149,75° a -148,21°; -30,21° a -28,49°; 24,34° a 29,89°; 148,79° a 154,72°) ok — só as pontas tocam

# No 46

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **−x**; face distal no colo em x = -4,80 mm.

## Grampo nº 200 (200) no 46

Malha: 258.572 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,003, lingual -0,013 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5336 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 8,62 mm além da face distal; x médio -15,28 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,091 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 129.187 × 129.243 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 35,14° | 0,027 ok | 1,80 | 2,50 | sim ok |
| DV (distovestibular) | -35,86° | 0,020 ok | 1,32 | 2,50 | sim ok |
| ML (mesiolingual) | 142,58° | 0,020 ok | 1,93 | 4,80 | sim ok |
| DL (distolingual) | -141,88° | 0,028 ok | 1,25 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-146,18° a -141,14°; -35,94° a -31,49°; 31,91° a 36,78°; 141,03° a 147,07°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = 129,02 mm, y = 78,21 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 46

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,153 ok | 1,080 ok | 5,41 |
| no-arco | 0,153 ok | 0,514 ok | 5,41 |
| sobre-grampo | 2,192 ok | 0,239 ok | 10,21 |

## Grampo nº 201 (201) no 46

Malha: 230.460 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,007, lingual -0,009 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5564 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,35 mm além da face distal; x médio -11,00 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,094 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 115.145 × 115.083 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 35,59° | 0,021 ok | 1,84 | 2,50 | sim ok |
| DV (distovestibular) | -35,59° | 0,020 ok | 1,30 | 2,40 | sim ok |
| ML (mesiolingual) | 142,09° | 0,020 ok | 2,02 | 4,70 | sim ok |
| DL (distolingual) | -142,09° | 0,023 ok | 1,24 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-144,46° a -141,91°; -35,79° a -32,74°; 32,16° a 35,35°; 142,53° a 147,70°) ok — só as pontas tocam

## Grampo nº 202 (202) no 46

Malha: 245.448 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,012, lingual 0,004 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5213 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,92 mm além da face distal; x médio -10,39 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,095 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 122.602 × 122.621 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 42,56° | 0,020 ok | 1,97 | 2,60 | sim ok |
| DV (distovestibular) | -42,55° | 0,023 ok | 1,34 | 2,90 | sim ok |
| ML (mesiolingual) | 134,42° | 0,020 ok | 2,02 | 4,90 | sim ok |
| DL (distolingual) | -134,50° | 0,030 ok | 1,33 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-139,73° a -134,54°; -42,79° a -37,27°; 38,78° a 42,67°; 134,64° a 140,70°) ok — só as pontas tocam

## Grampo nº 203 (203) no 46 — indicado para o lado direito (46)

Malha: 235.972 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,003 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5730 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,61 mm além da face distal; x médio -12,57 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo nº 204 (o par) do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,099 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 117.874 × 117.821 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 38,11° | 0,020 ok | 1,84 | 2,50 | sim ok |
| DV (distovestibular) | -36,67° | 0,020 ok | 1,26 | 2,50 | sim ok |
| ML (mesiolingual) | 148,11° | 0,033 ok | 1,75 | 4,30 | sim ok |
| DL (distolingual) | -139,78° | 0,020 ok | 1,22 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-142,77° a -139,35°; -38,33° a -34,11°; 34,47° a 39,35°; 147,94° a 149,80°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 81,11 mm², lingual 69,80 mm² (planta) → garra larga na **vestibular**; lado indicado: tem de ser a vestibular ok

## Grampo nº 204 (204) no 46 — indicado para o lado esquerdo (36)

Malha: 235.808 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular 0,025, lingual -0,009 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5722 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,62 mm além da face distal; x médio -12,59 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo nº 203 (o par) do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,094 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 117.819 × 117.838 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 30,48° | 0,020 ok | 1,76 | 2,20 | sim ok |
| DV (distovestibular) | -38,18° | 0,044 ok | 1,26 | 2,50 | sim ok |
| ML (mesiolingual) | 139,28° | 0,020 ok | 1,93 | 4,50 | sim ok |
| DL (distolingual) | -140,98° | 0,027 ok | 1,17 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-143,12° a -139,96°; -37,59° a -35,47°; 28,42° a 30,97°; 138,08° a 144,30°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 69,83 mm², lingual 81,07 mm² (planta) → garra larga na **lingual**; fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual ok

## Grampo nº 205 (205) no 46

Malha: 247.040 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular 0,005, lingual 0,009 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5029 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,30 mm além da face distal; x médio -10,75 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,092 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 123.429 × 123.426 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 45,64° | 0,020 ok | 2,10 | 3,20 | sim ok |
| DV (distovestibular) | -46,43° | 0,021 ok | 1,26 | 3,20 | sim ok |
| ML (mesiolingual) | 132,42° | 0,020 ok | 2,11 | 5,00 | sim ok |
| DL (distolingual) | -131,58° | 0,039 ok | 1,25 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-135,65° a -131,57°; -46,71° a -39,91°; 41,93° a 45,37°; 132,87° a 136,80°) ok — só as pontas tocam

## Grampo nº 26 (26) no 46

Malha: 202.028 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,005, lingual 0,022 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5638 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 6,58 mm além da face distal; x médio -13,33 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,086 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 100.936 × 100.896 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 38,45° | 0,020 ok | 1,92 | 2,50 | sim ok |
| DV (distovestibular) | -36,01° | 0,029 ok | 1,25 | 2,50 | sim ok |
| ML (mesiolingual) | 139,29° | 0,033 ok | 1,97 | 4,50 | sim ok |
| DL (distolingual) | -142,00° | 0,020 ok | 1,25 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-143,56° a -141,37°; -36,46° a -34,34°; 34,33° a 38,25°; 139,57° a 145,37°) ok — só as pontas tocam

## Grampo nº W8A (W8A) no 46

Malha: 214.676 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular 0,006, lingual 0,021 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5693 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 9,16 mm além da face distal; x médio -16,00 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,097 mm ok (tolerância 1,5 × o passo da malha = 0,128 mm; 107.221 × 107.239 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 29,97° | 0,025 ok | 1,66 | 2,20 | sim ok |
| DV (distovestibular) | -28,64° | 0,020 ok | 1,36 | 2,20 | sim ok |
| ML (mesiolingual) | 148,63° | 0,034 ok | 1,75 | 4,20 | sim ok |
| DL (distolingual) | -150,08° | 0,020 ok | 1,33 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-154,67° a -148,73°; -29,90° a -24,67°; 28,39° a 30,14°; 148,21° a 149,79°) ok — só as pontas tocam

# Pré-molares e anteriores: encaixe pendente (conferência auxiliar na arcada)

O acervo não tem o pré-molar nem o incisivo como objeto com anatomia conferida: **encaixe pendente — o acervo não tem o dente**. Como conferência auxiliar, cada um vai ao colo do dente da classe na **arcada** do acervo (forma externa pela tabela de Wheeler, sem estrutura interna; `grampo/arcada.mjs`), dos dois lados.

| Nº | Dente da arcada | Menor distância ao dente (mm) | Regiões a < 0,1 mm (só as 4 pontas) | Contatos abaixo da maior convexidade | Arco(s) |
|---|---|---|---|---|---|
| 206 | 35 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (+x) ok |
| 206 | 45 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (−x) ok |
| 207 | 35 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (+x) ok |
| 207 | 45 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (−x) ok |
| 208 | 35 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (+x) ok |
| 208 | 45 (segundo pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (−x) ok |
| 209 | 34 (primeiro pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (+x) ok |
| 209 | 44 (primeiro pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (−x) ok |
| 210 | 21 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 210 | 11 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 211 | 21 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 211 | 11 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 212 | 21 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 212 | 11 (incisivo central superior) | 0,020 ok | 4 ok | sim ok | mesial e distal ok |
| 00 | 34 (primeiro pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (+x) ok |
| 00 | 44 (primeiro pré-molar inferior) | 0,020 ok | 4 ok | sim ok | distal (−x) ok |

**1 falha(s).**
