# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao; **--simular-erro**: o grampo do 46 montado como antes da correção, sem ler o lado do dente). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (65 referências; mudou; lado a lado)

# Forma de cada número (colo genérico da tabela)

Medido na malha de cada grampo, sem dente do acervo (o colo genérico da classe: molar MD 9 × VL 9; pré-molar 5 × 7; pré-molar pequeno 5 × 6,5; anterior 7 × 6 — Wheeler). **Silhueta**: a planta da malha na pose "parado" (o grampo solto, a forma da foto) × o contorno vetorizado da foto Golgran (`silhuetas.py`), na mesma grade de 0,1 mm: IoU ≥ 0,93. **Asas** (Golgran: 26, W8A e 212 sem asas): nos de um arco, a placa da garra chega à largura do arco (largura da garra − do arco ≥ −0,8 mm) com asas, ou fica mais estreita que o arco (≤ −1,0 mm) sem asas; nos de dois arcos, pela silhueta. **Garras**: queda da borda interna entre o meio da garra e as pontas (planas < 1,0 mm; levemente festonadas 1,0–1,45; festonadas ≥ 1,45), com as lâminas no colo. **Pontas no colo**: as quatro pontas encostam no colo genérico (menor distância ≤ 0,06 mm; o campo desse colo é a distância radial, aproximada — no 36 e no 46 o critério é 0,05 mm). O catálogo (coluna "esperado") vem de `referencias.md` (Golgran, decisão do autor).

| Nº | Dente (catálogo) | Silhueta × foto (IoU) | Asas: esperado · medido (garra − arco, mm) | Garras: esperado · medido (queda da borda) | Arcos: esperado · medido (vértices D/M) | Pontas no colo genérico (mm) | Encaixe |
|---|---|---|---|---|---|---|---|
| 200 | molares inferiores; garras planas | 0,980 ok | sim · 0,10 ok | planas · 0,87 mm (planas) ok | 1 · 1 (36243/0) ok | 0,031 ok | no 36 e no 46 (abaixo) |
| 201 | molares superiores; garras levemente festonadas | 0,975 ok | sim · -0,20 ok | levemente festonadas · 1,42 mm (levemente festonadas) ok | 1 · 1 (33170/0) ok | 0,024 ok | no 36 e no 46 (abaixo) |
| 202 | molares superiores mais volumosos; garras planas | 0,963 ok | sim · 1,10 ok | planas · 0,92 mm (planas) ok | 1 · 1 (28842/0) ok | 0,021 ok | no 36 e no 46 (abaixo) |
| 203 | molares do lado direito (par do 204); garras planas, assimétricas | 0,975 ok | sim · 1,00 ok | planas · 0,86 mm (planas) ok | 1 · 1 (28138/0) ok | 0,022 ok | no 36 e no 46 (abaixo) |
| 204 | molares do lado esquerdo (par do 203); garras planas, assimétricas | 0,975 ok | sim · 1,00 ok | planas · 0,86 mm (planas) ok | 1 · 1 (28083/0) ok | 0,023 ok | no 36 e no 46 (abaixo) |
| 205 | molares superiores mais volumosos; garras levemente festonadas | 0,949 ok | sim · 1,60 ok | levemente festonadas · 1,24 mm (levemente festonadas) ok | 1 · 1 (28288/0) ok | 0,028 ok | no 36 e no 46 (abaixo) |
| 206 | pré-molares superiores e inferiores; garras festonadas | 0,979 ok | sim · -0,70 ok | festonadas · 1,86 mm (festonadas) ok | 1 · 1 (26803/0) ok | 0,053 ok | pendente: o acervo não tem o dente |
| 207 | pré-molares superiores e inferiores; garras planas | 0,978 ok | sim · -0,50 ok | planas · 0,65 mm (planas) ok | 1 · 1 (24974/0) ok | 0,021 ok | pendente: o acervo não tem o dente |
| 208 | pré-molares superiores e inferiores; garras planas | 0,979 ok | sim · -0,40 ok | planas · 0,66 mm (planas) ok | 1 · 1 (24796/0) ok | 0,024 ok | pendente: o acervo não tem o dente |
| 209 | pré-molares inferiores pequenos; garras planas e pequenas; arco firme | 0,976 ok | sim · -0,10 ok | planas · 0,60 mm (planas) ok | 1 · 1 (23242/0) ok | 0,023 ok | pendente: o acervo não tem o dente |
| 210 | bateria labial: incisivos, caninos e às vezes pré-molares; dois arcos | 0,978 ok | sim · pela silhueta (dois arcos) ok | planas · 0,67 mm (planas) ok | 2 · 2 (43285/43390) ok | 0,023 ok | pendente: o acervo não tem o dente |
| 211 | universal para anteriores e pré-molares; dois arcos; garras levemente desniveladas | 0,980 ok | sim · pela silhueta (dois arcos) ok | planas · 0,67 mm (planas) ok | 2 · 2 (41679/41698) ok | 0,026 ok | pendente: o acervo não tem o dente |
| 212 | caninos e incisivos (retração cervical); dois arcos; sem asas; garras planas desniveladas | 0,994 ok | não · pela silhueta (dois arcos) ok | planas · 0,54 mm (planas) ok | 2 · 2 (57382/58005) ok | 0,029 ok | pendente: o acervo não tem o dente |
| 26 | molares; sem asas; garras levemente festonadas | 0,964 ok | não · -1,60 ok | levemente festonadas · 1,35 mm (levemente festonadas) ok | 1 · 1 (33818/0) ok | 0,046 ok | no 36 e no 46 (abaixo) |
| W8A | molares parcialmente erupcionados ou de forma irregular (e decíduos); sem asas; quatro pontas, festonadas | 0,963 ok | não · -1,30 ok | festonadas · 1,96 mm (festonadas) ok | 1 · 1 (39528/0) ok | 0,029 ok | no 36 e no 46 (abaixo) |
| 00 | pré-molares pequenos (e odontopediatria); garras planas e estreitas; arco alto | 0,982 ok | sim · -0,50 ok | planas · 0,59 mm (planas) ok | 1 · 1 (27665/0) ok | 0,025 ok | pendente: o acervo não tem o dente |

- Nº 211, garras desniveladas: a vestibular desce 0,49 mm além da lingual (desnível do preset 0,50 mm) ok
- Nº 212, garras desniveladas: a vestibular desce 1,50 mm além da lingual (desnível do preset 1,50 mm) ok

- Tipos antigos (apelidos): "molar-asas" → nº 200, "molar-sem-asas" → nº 26, "pre-molar" → nº 206 ok

# No 36

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **+x**; face distal no colo em x = 4,80 mm.

## Grampo nº 200 (200) no 36

Malha: 256.408 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,013, lingual -0,013 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5231 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 8,62 mm além da face distal; x médio 15,29 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -36,18° | 0,020 ok | 1,85 | 2,50 | sim ok |
| DV (distovestibular) | 33,13° | 0,021 ok | 1,16 | 2,20 | sim ok |
| ML (mesiolingual) | -142,08° | 0,021 ok | 1,90 | 4,70 | sim ok |
| DL (distolingual) | 145,25° | 0,020 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-147,53° a -140,07°; -37,78° a -31,47°; 29,97° a 34,64°; 143,97° a 148,36°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -128,04 mm, y = 79,92 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 36

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,153 ok | 1,062 ok | 5,23 |
| no-arco | 0,153 ok | 0,556 ok | 5,23 |
| sobre-grampo | 2,150 ok | 0,267 ok | 12,68 |

## Grampo nº 201 (201) no 36

Malha: 229.128 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,009, lingual -0,010 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5525 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,35 mm além da face distal; x médio 11,01 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -34,89° | 0,020 ok | 1,85 | 2,50 | sim ok |
| DV (distovestibular) | 34,59° | 0,024 ok | 1,25 | 2,40 | sim ok |
| ML (mesiolingual) | -143,41° | 0,020 ok | 1,93 | 4,80 | sim ok |
| DL (distolingual) | 143,73° | 0,024 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-148,28° a -142,32°; -36,31° a -31,25°; 30,86° a 36,08°; 142,10° a 146,33°) ok — só as pontas tocam

## Grampo nº 202 (202) no 36

Malha: 239.504 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,016, lingual -0,012 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5050 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,92 mm além da face distal; x médio 10,46 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -41,75° | 0,020 ok | 1,93 | 2,60 | sim ok |
| DV (distovestibular) | 39,02° | 0,022 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -136,01° | 0,020 ok | 1,93 | 4,80 | sim ok |
| DL (distolingual) | 138,86° | 0,023 ok | 1,16 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-141,66° a -133,49°; -44,19° a -37,72°; 35,75° a 40,65°; 137,73° a 141,72°) ok — só as pontas tocam

## Grampo nº 203 (203) no 36 — indicado para o lado direito (46)

Malha: 231.564 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,010, lingual -0,008 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5671 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,62 mm além da face distal; x médio 12,59 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -30,74° | 0,020 ok | 1,66 | 2,20 | sim ok |
| DV (distovestibular) | 38,96° | 0,025 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -139,11° | 0,020 ok | 1,89 | 4,50 | sim ok |
| DL (distolingual) | 138,66° | 0,024 ok | 1,16 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-148,14° a -136,60°; -32,26° a -27,57°; 34,93° a 40,57°; 137,07° a 140,81°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 68,35 mm², lingual 79,83 mm² (planta) → garra larga na **lingual**; fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual ok

## Grampo nº 204 (204) no 36 — indicado para o lado esquerdo (36)

Malha: 232.660 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,007 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5686 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 5,61 mm além da face distal; x médio 12,59 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -39,93° | 0,024 ok | 1,92 | 2,50 | sim ok |
| DV (distovestibular) | 38,31° | 0,020 ok | 1,21 | 2,50 | sim ok |
| ML (mesiolingual) | -147,74° | 0,020 ok | 1,67 | 4,30 | sim ok |
| DL (distolingual) | 139,20° | 0,025 ok | 1,16 | 4,40 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-150,57° a -146,15°; -41,19° a -32,65°; 35,89° a 40,05°; 138,20° a 143,01°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 80,47 mm², lingual 68,61 mm² (planta) → garra larga na **vestibular**; lado indicado: tem de ser a vestibular ok

## Grampo nº 205 (205) no 36

Malha: 241.856 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,016, lingual -0,012 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 4950 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 4,30 mm além da face distal; x médio 10,74 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -45,88° | 0,020 ok | 2,01 | 3,20 | sim ok |
| DV (distovestibular) | 42,63° | 0,020 ok | 1,33 | 2,90 | sim ok |
| ML (mesiolingual) | -131,58° | 0,020 ok | 2,36 | 5,00 | sim ok |
| DL (distolingual) | 134,91° | 0,021 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-145,55° a -130,26°; -47,41° a -37,18°; 36,88° a 44,25°; 133,80° a 139,13°) ok — só as pontas tocam

## Grampo nº 26 (26) no 36

Malha: 200.304 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,009, lingual -0,008 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5530 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 6,57 mm além da face distal; x médio 13,32 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -38,14° | 0,022 ok | 1,93 | 2,50 | sim ok |
| DV (distovestibular) | 32,74° | 0,020 ok | 1,25 | 2,20 | sim ok |
| ML (mesiolingual) | -139,86° | 0,020 ok | 2,20 | 4,50 | sim ok |
| DL (distolingual) | 145,60° | 0,026 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-152,33° a -139,09°; -39,34° a -31,47°; 28,59° a 34,30°; 144,36° a 148,45°) ok — só as pontas tocam

## Grampo nº W8A (W8A) no 36

Malha: 204.104 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,005, lingual -0,003 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5800 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 9,16 mm além da face distal; x médio 15,99 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -28,72° | 0,020 ok | 1,85 | 2,20 | sim ok |
| DV (distovestibular) | 29,33° | 0,027 ok | 1,50 | 2,20 | sim ok |
| ML (mesiolingual) | -149,89° | 0,020 ok | 2,32 | 4,20 | sim ok |
| DL (distolingual) | 149,50° | 0,030 ok | 1,25 | 4,30 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-158,55° a -152,22°; -30,88° a -23,65°; 26,71° a 29,37°; 148,81° a 154,40°) ok — só as pontas tocam

# No 46

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **−x**; face distal no colo em x = -4,80 mm.

## Grampo nº 200 (200) no 46

Malha: 255.956 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,013 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5339 vértices do arco (|z| < 2 mm), 5339 do lado mesial; o mais perto do dente fica -21,88 mm além da face distal; x médio 15,29 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 127.886 × 128.093 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -36,02° | 0,021 ok | 1,84 | 2,50 | sim ok |
| DV (distovestibular) | 32,98° | 0,020 ok | 1,15 | 2,10 | sim ok |
| ML (mesiolingual) | -142,10° | 0,022 ok | 1,93 | 4,50 | sim ok |
| DL (distolingual) | 145,27° | 0,020 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-146,69° a -140,74°; -37,78° a -31,99°; 29,36° a 35,84°; 143,24° a 148,26°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -128,09 mm, y = 79,84 mm — para a DISTAL FALHA

### Lençol de borracha (127 mm) com este grampo assentado, no 46

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,153 ok | 0,538 ok | 5,41 |
| no-arco | 0,153 ok | 0,211 ok | 5,41 |
| sobre-grampo | 2,151 ok | 0,265 ok | 12,75 |

## Grampo nº 201 (201) no 46

Malha: 229.256 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,013, lingual -0,008 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5527 vértices do arco (|z| < 2 mm), 5527 do lado mesial; o mais perto do dente fica -17,69 mm além da face distal; x médio 11,01 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 114.534 × 114.457 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -34,69° | 0,020 ok | 1,85 | 2,40 | sim ok |
| DV (distovestibular) | 34,40° | 0,021 ok | 1,34 | 2,50 | sim ok |
| ML (mesiolingual) | -143,45° | 0,020 ok | 1,85 | 4,50 | sim ok |
| DL (distolingual) | 143,77° | 0,025 ok | 1,16 | 4,70 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-147,50° a -142,27°; -36,21° a -31,40°; 29,78° a 36,30°; 142,34° a 146,87°) ok — só as pontas tocam

## Grampo nº 202 (202) no 46

Malha: 239.544 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,015, lingual -0,009 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5048 vértices do arco (|z| < 2 mm), 5048 do lado mesial; o mais perto do dente fica -16,95 mm além da face distal; x médio 10,45 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 119.656 × 119.660 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -41,58° | 0,020 ok | 1,84 | 2,80 | sim ok |
| DV (distovestibular) | 38,86° | 0,020 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -136,06° | 0,020 ok | 1,98 | 4,30 | sim ok |
| DL (distolingual) | 138,91° | 0,025 ok | 1,16 | 4,60 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-139,47° a -133,89°; -43,87° a -38,48°; 35,00° a 41,20°; 137,74° a 142,45°) ok — só as pontas tocam

## Grampo nº 203 (203) no 46 — indicado para o lado direito (46)

Malha: 232.672 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,006, lingual -0,011 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5719 vértices do arco (|z| < 2 mm), 5719 do lado mesial; o mais perto do dente fica -19,49 mm além da face distal; x médio 12,60 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo nº 204 (o par) do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 116.231 × 116.230 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -30,50° | 0,020 ok | 1,64 | 2,20 | sim ok |
| DV (distovestibular) | 38,68° | 0,028 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -136,94° | 0,020 ok | 2,01 | 4,20 | sim ok |
| DL (distolingual) | 138,88° | 0,023 ok | 1,16 | 4,60 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-146,69° a -136,39°; -32,06° a -28,15°; 34,52° a 40,84°; 137,32° a 141,22°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 68,40 mm², lingual 80,52 mm² (planta) → garra larga na **lingual**; lado indicado: tem de ser a vestibular FALHA

## Grampo nº 204 (204) no 46 — indicado para o lado esquerdo (36)

Malha: 232.736 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,013, lingual -0,009 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5686 vértices do arco (|z| < 2 mm), 5686 do lado mesial; o mais perto do dente fica -19,49 mm além da face distal; x médio 12,59 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo nº 203 (o par) do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 116.259 × 115.683 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -40,79° | 0,020 ok | 1,93 | 2,80 | sim ok |
| DV (distovestibular) | 39,08° | 0,022 ok | 1,16 | 2,50 | sim ok |
| ML (mesiolingual) | -147,86° | 0,020 ok | 1,68 | 4,40 | sim ok |
| DL (distolingual) | 139,34° | 0,025 ok | 1,16 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-150,56° a -146,18°; -42,02° a -33,50°; 36,45° a 41,72°; 137,98° a 143,10°) ok — só as pontas tocam
- Garras assimétricas (par 203/204): área da garra vestibular 80,27 mm², lingual 68,58 mm² (planta) → garra larga na **vestibular**; fora do lado indicado (o mesmo grampo, girado para o arco ir à distal): tem de ser a lingual FALHA

## Grampo nº 205 (205) no 46

Malha: 241.472 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,014, lingual -0,014 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 4972 vértices do arco (|z| < 2 mm), 4972 do lado mesial; o mais perto do dente fica -17,20 mm além da face distal; x médio 10,75 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 120.654 × 120.826 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -45,74° | 0,020 ok | 1,97 | 3,20 | sim ok |
| DV (distovestibular) | 42,50° | 0,020 ok | 1,33 | 2,60 | sim ok |
| ML (mesiolingual) | -132,54° | 0,020 ok | 2,01 | 4,50 | sim ok |
| DL (distolingual) | 135,83° | 0,021 ok | 1,25 | 4,80 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-137,28° a -130,99°; -47,34° a -41,40°; 34,78° a 44,34°; 134,14° a 140,43°) ok — só as pontas tocam

## Grampo nº 26 (26) no 46

Malha: 199.332 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,005, lingual -0,010 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5507 vértices do arco (|z| < 2 mm), 5507 do lado mesial; o mais perto do dente fica -20,03 mm além da face distal; x médio 13,32 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 99.561 × 100.035 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -38,98° | 0,020 ok | 1,93 | 2,50 | sim ok |
| DV (distovestibular) | 33,44° | 0,025 ok | 1,25 | 2,50 | sim ok |
| ML (mesiolingual) | -139,09° | 0,020 ok | 2,20 | 4,30 | sim ok |
| DL (distolingual) | 144,96° | 0,027 ok | 1,17 | 4,40 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-152,20° a -139,39°; -40,11° a -32,03°; 29,23° a 34,93°; 143,58° a 148,37°) ok — só as pontas tocam

## Grampo nº W8A (W8A) no 46

Malha: 203.540 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular 0,005, lingual -0,001 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 5668 vértices do arco (|z| < 2 mm), 5668 do lado mesial; o mais perto do dente fica -22,76 mm além da face distal; x médio 15,98 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)
- Espelho do grampo  do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = Infinity mm FALHA (tolerância 1,5 × o passo da malha = 0,128 mm; 101.657 × 101.955 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -28,54° | 0,035 ok | 1,85 | 2,20 | sim ok |
| DV (distovestibular) | 29,17° | 0,020 ok | 1,38 | 2,20 | sim ok |
| ML (mesiolingual) | -150,02° | 0,020 ok | 1,92 | 4,30 | sim ok |
| DL (distolingual) | 149,61° | 0,040 ok | 1,35 | 4,20 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-156,80° a -149,70°; -29,85° a -25,15°; 26,98° a 29,38°; 148,84° a 151,33°) ok — só as pontas tocam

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

**19 falha(s).**
