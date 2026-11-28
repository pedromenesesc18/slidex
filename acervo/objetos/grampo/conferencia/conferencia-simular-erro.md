# grampo, lençol e pinça · conferência sobre o 36 e o 46

Gerado por `acervo/objetos/grampo/conferir.mjs` em 2026-11-28 (qualidade padrao; **--simular-erro**: o grampo do 46 montado como antes da correção, sem ler o lado do dente). Coordenadas do modelo de cada dente (mm, JAC vestibular em y = 0, +z vestibular, x = m·lado: no 36 a distal fica em +x; no 46, em −x).

- Referências reais (`objetos/grampo/referencias.md`, ferramentas/referencias.mjs): ok (5 referências; mudou; lado a lado)

# No 46

Distal pela anatomia do próprio dente (ápice D − ápice M e cúspide DV − MV): **−x**; face distal no colo em x = -4,80 mm.

## Grampo para molar com asas (molar-asas) no 46

Malha: 261.784 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,033, lingual -0,023 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 6495 vértices do arco (|z| < 2 mm), 6495 do lado mesial; o mais perto do dente fica -16,21 mm além da face distal; x médio 9,98 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -40,00° | 0,030 ok | 1,92 | 2,50 | sim ok |
| DV (distovestibular) | 40,00° | 0,020 ok | 1,32 | 2,60 | sim ok |
| ML (mesiolingual) | -140,00° | 0,020 ok | 2,00 | 4,50 | sim ok |
| DL (distolingual) | 140,00° | 0,033 ok | 1,33 | 4,50 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-143,58° a -137,75°; -41,74° a -37,47°; 36,82° a 42,24°; 138,36° a 142,95°) ok — só as pontas tocam
- Pinça porta-grampo segurando o grampo: o anel (cabos) fica em x = -131,59 mm, y = 81,06 mm — para a DISTAL FALHA

### Lençol de borracha (127 mm) com este grampo assentado, no 46

| Pose | Menor distância lençol → dente (mm) | Menor distância lençol → grampo (mm) | Raio da borda do furo (mm) |
|---|---|---|---|
| esticado | 0,141 ok | 0,400 ok | 5,41 |
| no-arco | 0,141 ok | 0,142 ok | 5,41 |
| sobre-grampo | 4,812 ok | 0,360 ok | 11,24 |

## Grampo para molar sem asas (molar-sem-asas) no 46

Malha: 290.248 triângulos · grampo.distal = +1 · abertura de assento por lado (mm): vestibular -0,030, lingual -0,026 (calculada: as garras abrem até encostar)

- **Arco pela distal**: 7372 vértices do arco (|z| < 2 mm), 7372 do lado mesial; o mais perto do dente fica -16,72 mm além da face distal; x médio 10,18 mm FALHA — nomes do lado errado: pontaMV, pontaDV, pontaML, pontaDL, arco (âncora)

| Ponta | Ângulo (modelo) | Menor distância ao dente (mm) | Altura do contato (y) | Maior convexidade na direção (y) | Abaixo dela? |
|---|---|---|---|---|---|
| MV (mesiovestibular) | -42,00° | 0,020 ok | 2,05 | 2,90 | sim ok |
| DV (distovestibular) | 42,00° | 0,027 ok | 1,28 | 2,60 | sim ok |
| ML (mesiolingual) | -138,00° | 0,020 ok | 2,05 | 4,20 | sim ok |
| DL (distolingual) | 138,00° | 0,030 ok | 1,28 | 4,60 | sim ok |

- Nada entra no dente: menor distância entre todos os vértices e o dente = 0,020 mm ok
- Regiões a menos de 0,1 mm do dente: 4 (-141,60° a -134,61°; -44,77° a -39,82°; 38,72° a 45,18°; 135,43° a 140,48°) ok — só as pontas tocam

**3 falha(s).**
