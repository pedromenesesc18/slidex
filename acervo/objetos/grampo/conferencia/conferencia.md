# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (5 referências; mudou; lado a lado)

# No 36

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **+x**; face distal no colo em x = 4,80 mm.

## Grampo para molar com asas (molar-asas) no 36

Malha: 261.364 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,031, lingual -0,024 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6505 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,60 mm além da face distal; x médio 9,91 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -40,00° | 0,026 ok | 1,92 | 2,60 | sim ok |
| DV (distovestibular) | 40,00° | 0,020 ok | 1,32 | 2,50 | sim ok |
| ML (mesiolingual) | -140,00° | 0,020 ok | 1,99 | 4,50 | sim ok |
| DL (distolingual) | 140,00° | 0,037 ok | 1,24 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-142,70° a -137,74°; -41,98° a -38,26°; 36,60° a 42,23°; 138,00° a 142,24°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -131,61 mm, y = 81,04 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 36

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,141 ok | 0,920 ok | 5,22 |
| no-arco | 0,141 ok | 0,583 ok | 5,22 |
| sobre-grampo | 4,774 ok | 0,318 ok | 11,13 |

## Grampo para molar sem asas (molar-sem-asas) no 36

Malha: 289.756 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,026, lingual -0,027 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 7342 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,54 mm além da face distal; x médio 10,13 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -42,00° | 0,020 ok | 2,02 | 2,60 | sim ok |
| DV (distovestibular) | 42,00° | 0,028 ok | 1,36 | 2,90 | sim ok |
| ML (mesiolingual) | -138,00° | 0,020 ok | 2,05 | 4,60 | sim ok |
| DL (distolingual) | 138,00° | 0,024 ok | 1,30 | 4,20 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-140,77° a -134,57°; -44,47° a -40,00°; 39,04° a 44,62°; 135,43° a 140,58°) ok — só as pontas tocam

# No 46

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **−x**; face distal no colo em x = -4,80 mm.

## Grampo para molar com asas (molar-asas) no 46

Malha: 261.336 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,031, lingual -0,024 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6514 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,60 mm além da face distal; x médio -9,91 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,069 mm ok (130.662 × 130.678 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 40,00° | 0,027 ok | 2,01 | 2,60 | sim ok |
| DV (distovestibular) | -40,00° | 0,020 ok | 1,33 | 2,50 | sim ok |
| ML (mesiolingual) | 140,00° | 0,020 ok | 1,99 | 4,50 | sim ok |
| DL (distolingual) | -140,00° | 0,041 ok | 1,33 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-142,09° a -138,41°; -42,27° a -36,63°; 38,22° a 41,95°; 137,78° a 142,73°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = 131,61 mm, y = 81,04 mm — para a mesial ok

### Lençol de borracha (127 mm) com este grampo assentado, no 46

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,141 ok | 0,919 ok | 5,41 |
| no-arco | 0,141 ok | 0,584 ok | 5,41 |
| sobre-grampo | 4,787 ok | 0,377 ok | 10,66 |

## Grampo para molar sem asas (molar-sem-asas) no 46

Malha: 289.840 triângulos · grampo.distal = −1 · abertura de assento por lado (mm): vestibular -0,035, lingual -0,031 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 7367 vértices do arco (|z| < 2 mm), 0 do lado mesial; o mais perto do dente fica 3,54 mm além da face distal; x médio -10,13 mm ok — pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo
- Espelho do grampo do 36 (x → −x): maior distância entre um vértice e o vértice refletido mais perto do outro lado = 0,064 mm ok (144.916 × 144.869 vértices: a malha é refeita no campo espelhado — a grade muda, a forma não)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | 42,00° | 0,020 ok | 1,96 | 2,60 | sim ok |
| DV (distovestibular) | -42,00° | 0,021 ok | 1,29 | 2,90 | sim ok |
| ML (mesiolingual) | 138,00° | 0,020 ok | 2,05 | 4,60 | sim ok |
| DL (distolingual) | -138,00° | 0,023 ok | 1,28 | 4,20 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-140,46° a -135,18°; -44,92° a -38,70°; 39,88° a 44,50°; 134,64° a 141,00°) ok — só as pontas tocam

**Tudo dentro do critério.**
