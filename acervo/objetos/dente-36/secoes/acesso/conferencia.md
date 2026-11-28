# dente-36 · conferência do acesso coronário e das linhas centrais dos canais

Gerado por `node acervo/objetos/dente/conferir.mjs --dente dente-36` em 2026-11-28 (malha padrao). Mede o CAMPO e a MALHA gerada, não os parâmetros.

## 1. Linhas centrais dos canais (`dente.canais`)

Extraídas da polpa do campo (centro das seções perpendiculares, grade de 0,03 mm, passo de 0,1 mm) em 347 ms.

| Canal | Pontos | Comprimento (entrada → forame) | Entrada (x, y, z) | Forame (x, y, z) | Ø entrada / meio / 1 mm do forame (menor–maior) | Desvio do eixo desenhado |
|---|---|---|---|---|---|---|
| MV | 141 | 14,07 mm | -1,70; -0,40; 1,25 | -1,64; -13,88; 0,58 | 1,08 (1,01–1,17) / 0,62 (0,57–0,67) / 0,32 (0,29–0,35) | 0,037 mm OK |
| ML | 142 | 14,22 mm | -1,63; -0,30; -1,13 | -1,65; -13,87; -0,58 | 1,23 (1,18–1,32) / 0,62 (0,57–0,67) / 0,32 (0,29–0,35) | 0,038 mm OK |
| D | 131 | 13,06 mm | 1,67; -0,40; 0,01 | 5,06; -12,89; -0,10 | 1,72 (1,20–2,45) / 0,97 (0,71–1,33) / 0,40 (0,31–0,52) | 0,012 mm OK |

Desvio: distância horizontal entre o centro das seções e o eixo com que o campo desenha o canal, entre 0,5 mm abaixo do assoalho e 0,6 mm antes do ápice (no funil da entrada e no forame a seção não é mais um tubo). Limite: 0,08 mm (duas células da malha ultra).

## 2. Cortes do campo com acesso + `scripts/geometria.py`

| Corte | Polpa (canal) | Fora do dente | Parede mínima | Critério do snapshot |
|---|---|---|---|---|
| longitudinal | polpa1 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| longitudinal | polpa2 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| md-central | polpa1 em dente1 | 0,10 % da área (sai pelo forame) | 0,00 mm | nada a apontar OK |
| vl-mesial | polpa1 em dente1 | 0,00 % da área | 1,25 mm | nada a apontar OK |
| vl-mesial | polpa2 em dente1 | 0,00 % da área | 1,25 mm | nada a apontar OK |
| vl-distal | polpa1 em dente1 | 0,00 % da área | 0,32 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa1 em dente1 | 0,00 % da área | 0,31 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa2 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa3 em dente2 | 0,00 % da área | 0,04 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa4 em dente2 | 0,00 % da área | 0,04 mm | nada a apontar OK |
| vl-entrada-distal | polpa1 em dente1 | 0,00 % da área | 0,33 mm | nada a apontar OK |
| trans-2 | polpa1 em dente1 | 0,00 % da área | 1,83 mm | nada a apontar OK |
| trans-2 | polpa2 em dente1 | 0,00 % da área | 1,89 mm | nada a apontar OK |
| trans-2 | polpa3 em dente1 | 0,00 % da área | 1,87 mm | nada a apontar OK |
| trans-5,6 | polpa1 em dente1 | 0,00 % da área | 0,84 mm | nada a apontar OK |
| trans-5,6 | polpa2 em dente2 | 0,00 % da área | 1,01 mm | nada a apontar OK |
| trans-5,6 | polpa3 em dente1 | 0,00 % da área | 0,84 mm | nada a apontar OK |
| trans-8 | polpa1 em dente1 | 0,00 % da área | 0,81 mm | nada a apontar OK |
| trans-8 | polpa2 em dente2 | 0,00 % da área | 0,97 mm | nada a apontar OK |
| trans-8 | polpa3 em dente1 | 0,00 % da área | 0,81 mm | nada a apontar OK |
| trans-10,5 | polpa1 em dente1 | 0,00 % da área | 0,70 mm | nada a apontar OK |
| trans-10,5 | polpa2 em dente2 | 0,00 % da área | 0,92 mm | nada a apontar OK |
| trans-10,5 | polpa3 em dente1 | 0,00 % da área | 0,70 mm | nada a apontar OK |
| trans-12,5 | polpa1 em dente1 | 0,00 % da área | 0,55 mm | nada a apontar OK |
| trans-12,5 | polpa2 em dente2 | 0,00 % da área | 0,09 mm | nada a apontar OK |
| trans-12,5 | polpa3 em dente1 | 0,00 % da área | 0,55 mm | nada a apontar OK |

26 de 26 contornos de polpa com "nada a apontar" no critério do snapshot (o mesmo do svg-geometry) OK.

Eixo do contorno da polpa no corte longitudinal (`geometria.py eixo`) × linha central projetada no plano:

- polpa1 (canal D): eixo de 11,86 mm; distância à linha central projetada: mediana 0,046 mm, máx. 0,062 mm (10–90 % do eixo) OK
- polpa2 (canal MV): eixo de 11,90 mm; distância à linha central projetada: mediana 0,031 mm, máx. 0,053 mm (10–90 % do eixo) OK

(O plano longitudinal passa pelos eixos MV e D com resíduo de ~0,16 mm: a projeção da linha central e o eixo 2D do contorno não coincidem exatamente; o limite é 0,25 mm.)

Malhas: dente inteiro + acesso, qualidade padrao, 4940 ms (acesso: 257.728 triângulos).

## 3. Paredes da cavidade: não perfuram

- Parede lateral (abaixo de y = 4,5 mm, isto é, abaixo das fossas e sulcos da face oclusal) até as faces axiais (raios a até ±10° da horizontal): menor espessura = **2,20 mm** em (-0,82; 4,49; 2,19) OK — mínimo pedido: 1,0 mm
- (Em qualquer direção, a parede mais fina fica perto da borda, sob uma fossa ou sulco da face oclusal: 1,26 mm em (2,46; 4,50; 0,71) — é a borda cavo-superficial, por onde a cavidade abre; não é perfuração.)
- Na borda (y ≥ 4,5 mm), a menor distância da parede a outra superfície do dente é 0,02 mm em (-1,60; 6,12; 2,44): a margem encontra a face oclusal (informativo).
- Assoalho da câmara até a superfície externa (furca): **2,38 mm** em (-2,14; -0,30; -1,58) OK — mínimo pedido: 2,0 mm
- 11753 vértices nas superfícies novas da cavidade (8748 de parede, 853 de assoalho); 60 de cada grupo, os de menor distância pelo campo, medidos por raios (98 direções).
- Pontas das cúspides fora da cavidade (distância ao contorno na altura da ponta): MV 0,93 mm · DV 0,42 mm · D 1,31 mm · ML 0,67 mm · DL 0,55 mm OK

## 4. Entradas dos canais visíveis de oclusal

- MV: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK
- ML: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK
- D: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK

## 5. O resto do dente não muda

- Campo: 183344/183344 pontos aleatórios a mais de 0,6 mm da cavidade e 0,1 mm da polpa com o mesmo sinal nos 6 campos (mesma forma) OK; 23143/23143 pontos a menos de 0,3 mm de uma superfície do dente inteiro (longe da cavidade e dos canais) com o valor idêntico OK. (Dentro da dentina o valor muda perto da cavidade e dos canais: a distância passa a contar a superfície nova; a forma não muda.)
- Malha "esmalte": 30513/30513 vértices do dente inteiro (a mais de 1,2 mm da cavidade e 0,5 mm dos canais) presentes, idênticos, na malha com acesso (100,00 %) OK
- Malha "dentina": 51421/51421 vértices do dente inteiro (a mais de 1,2 mm da cavidade e 0,5 mm dos canais) presentes, idênticos, na malha com acesso (100,00 %) OK
- Malha "polpa": 7381/7381 vértices do dente inteiro (a mais de 1,2 mm da cavidade e 0,15 mm do forame) presentes, idênticos, na malha com acesso (100,00 %) OK

## 6. Contorno e extensão da cavidade (para o autor conferir)

- y = 0,10 mm (logo acima do assoalho): MD 4,60 mm (mesial 2,26 · distal 2,34 do centro) × VL 3,84 mm (vestibular 2,00 · lingual 1,84)
- y = 1,80 mm (nível do teto da câmara): MD 4,60 mm (mesial 2,26 · distal 2,34 do centro) × VL 3,84 mm (vestibular 2,00 · lingual 1,84)
- y = 5,55 mm (perto da face oclusal): MD 5,24 mm (mesial 2,58 · distal 2,66 do centro) × VL 4,40 mm (vestibular 2,28 · lingual 2,12)
- Parâmetros de desenho: divergência 5° por parede a partir de y = 1,80 mm (teto da câmara), arredondamento 0,30 mm, polpa recuada 0,30 mm na entrada, folga de 0,02 mm entre a polpa e a dentina do canal aberto.
- Entradas (elipses da seção da polpa 1 mm abaixo do assoalho, que entram no contorno): MV centro (m 1,87; b 1,36), Ø 0,96 × 0,81 mm · ML centro (m 1,87; b -1,32), Ø 0,96 × 0,81 mm · D centro (m -1,82; b -0,00), Ø 2,08 × 1,05 mm

- Abertura progressiva (morph, sem regerar malha): com abrir(0,001), 8809/8809 vértices da cavidade (dentina) rentes à face oclusal (±0,05 mm) OK; com abrir(1), a malha final OK; profundidade total da abertura 8,79 mm.

## 7. Canal PREPARADO (volume da lima no CT)

Configuração padrão do gerador (`preparar('preparo')`): lima 25/.08 (D0 0,25 mm, +0,08 mm/mm, Ø máx. 1,20 mm, parte ativa 16 mm, ponta 75°), ponta da lima no CT = canal − 1,0 mm, folga 0,01 mm no raio, até 1,0 mm acima da entrada. CT: MV 13,06 mm · ML 13,20 mm · D 12,04 mm.

Espessura de dentina remanescente, MEDIDA (não suposta): seções perpendiculares ao trilho do canal a cada 0,25 mm (da entrada + 0,5 mm ao CT), 72 raios do eixo para fora em cada uma; parede = trecho de dentina atravessado (até a superfície externa ou outro canal). Natural = o canal do modelo (dente com acesso); preparado = com o volume da lima.

| Canal | Parede mínima: natural → preparada (onde) | Fora dos 3 mm apicais: natural → preparada (onde) | Para a furca, 1–7 mm da entrada: natural → preparada | Maior desgaste | Perfuração | Critério (≥ 0,5 mm fora dos 3 mm apicais) |
|---|---|---|---|---|---|---|
| MV | 0,36 → **0,36 mm** (0,1 mm do CT, mesial) | 0,68 → **0,68 mm** (3,1 mm do CT, mesial) | 0,69 → **0,68 mm** (8,6 mm do CT, distal) | 1,73 mm (12,1 mm do CT, lingual: 3,52 → 1,79) | 0/3672 raios OK | OK |
| ML | 0,39 → **0,39 mm** (0,2 mm do CT, mesial) | 0,68 → **0,68 mm** (3,2 mm do CT, mesial) | 0,71 → **0,68 mm** (8,7 mm do CT, distal) | 1,77 mm (12,2 mm do CT, vestibular: 3,52 → 1,74) | 0/3672 raios OK | OK |
| D | 0,53 → **0,53 mm** (0,0 mm do CT, mesial) | 0,86 → **0,86 mm** (3,0 mm do CT, mesial) | 0,94 → **0,94 mm** (5,0 mm do CT, mesial) | 0,08 mm (11,5 mm do CT, mesial: 3,46 → 3,37) | 0/3384 raios OK | OK |

- Nos 3 mm apicais a parede do MODELO já é fina (a raiz afina até o ápice; conferir-dente.sh aceita); o preparo não a afina mais onde a parede natural é a mínima (compare as duas colunas).
- Parede abaixo do critério: nenhuma — a 25/.08 não deixa parede abaixo de 0,5 mm fora dos 3 mm apicais em nenhum canal.

Trajetória (sem desvio): em seções perpendiculares ao trilho a cada 0,5 mm (grade de 0,02 mm, janela de ±1,6 mm):

| Canal | Centro do volume da lima × linha central (máx.) | Deslocamento do centro do canal, natural → preparado (máx., onde) |
|---|---|---|
| MV | 0,001 mm OK | 0,002 mm (10,1 mm do CT) |
| ML | 0,001 mm OK | 0,003 mm (10,2 mm do CT) |
| D | 0,000 mm OK | 0,001 mm (9,0 mm do CT) |

(O centro do canal se move quando o canal natural não é concêntrico à lima — no D, achatado, a lima alarga o meio e o achatamento continua; não é desvio do trajeto: o preparo segue a linha central.)

Cortes do espaço do canal preparado (`secoes.mjs --variante preparo` → `secoes/preparo/`) com `scripts/geometria.py checar`: 28 de 28 contornos com "nada a apontar" no critério do snapshot OK.

Malha do canal preparado (dentina, padrao): 150.072 triângulos, 2827 ms (com o corte); 22.936 vértices no morph.
- preparo(t), sem regerar malha: com t ≈ 0, 5407/5407 vértices das paredes novas sobre a parede natural do canal (|corpo| < 0,03 mm) OK; com t = 1, a malha preparada exata OK; 4960/5026 vértices da polpa que a lima alcança atrás da parede (dentro da dentina) OK.

Todas as conferências passaram.
