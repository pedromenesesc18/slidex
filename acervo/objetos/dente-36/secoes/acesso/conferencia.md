# dente-36 · conferência do acesso coronário e das linhas centrais dos canais

Gerado por `node acervo/objetos/dente/conferir.mjs --dente dente-36` em 2026-11-27 (malha padrao). Mede o CAMPO e a MALHA gerada, não os parâmetros.

## 1. Linhas centrais dos canais (`dente.canais`)

Extraídas da polpa do campo (centro das seções perpendiculares, grade de 0,03 mm, passo de 0,1 mm) em 311 ms.

| Canal | Pontos | Comprimento (entrada → forame) | Entrada (x, y, z) | Forame (x, y, z) | Ø entrada / meio / 1 mm do forame (menor–maior) | Desvio do eixo desenhado |
|---|---|---|---|---|---|---|
| MV | 140 | 13,97 mm | -1,70; -0,40; 1,25 | -1,36; -13,88; 0,58 | 1,08 (1,01–1,17) / 0,62 (0,57–0,67) / 0,32 (0,30–0,35) | 0,037 mm OK |
| ML | 141 | 14,12 mm | -1,63; -0,30; -1,13 | -1,37; -13,87; -0,58 | 1,23 (1,18–1,32) / 0,62 (0,58–0,67) / 0,32 (0,30–0,35) | 0,038 mm OK |
| D | 128 | 12,76 mm | 1,67; -0,40; 0,01 | 3,71; -12,91; -0,10 | 1,72 (1,20–2,45) / 0,98 (0,72–1,34) / 0,43 (0,35–0,53) | 0,012 mm OK |

Desvio: distância horizontal entre o centro das seções e o eixo com que o campo desenha o canal, entre 0,5 mm abaixo do assoalho e 0,6 mm antes do ápice (no funil da entrada e no forame a seção não é mais um tubo). Limite: 0,08 mm (duas células da malha ultra).

## 2. Cortes do campo com acesso + `scripts/geometria.py`

| Corte | Polpa (canal) | Fora do dente | Parede mínima | Critério do snapshot |
|---|---|---|---|---|
| longitudinal | polpa1 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| longitudinal | polpa2 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| md-central | polpa1 em dente1 | 0,10 % da área (sai pelo forame) | 0,01 mm | nada a apontar OK |
| vl-mesial | polpa1 em dente1 | 0,00 % da área | 1,69 mm | nada a apontar OK |
| vl-mesial | polpa2 em dente1 | 0,00 % da área | 1,69 mm | nada a apontar OK |
| vl-distal | polpa1 em dente1 | 0,00 % da área | 2,15 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa1 em dente1 | 0,00 % da área | 0,31 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa2 em dente1 | 0,00 % da área | 0,30 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa3 em dente1 | 0,00 % da área | 0,57 mm | nada a apontar OK |
| vl-entradas-mesiais | polpa4 em dente1 | 0,00 % da área | 0,57 mm | nada a apontar OK |
| vl-entrada-distal | polpa1 em dente1 | 0,00 % da área | 0,33 mm | nada a apontar OK |
| trans-2 | polpa1 em dente1 | 0,00 % da área | 1,83 mm | nada a apontar OK |
| trans-2 | polpa2 em dente1 | 0,00 % da área | 1,89 mm | nada a apontar OK |
| trans-2 | polpa3 em dente1 | 0,00 % da área | 1,88 mm | nada a apontar OK |
| trans-5,6 | polpa1 em dente1 | 0,00 % da área | 0,83 mm | nada a apontar OK |
| trans-5,6 | polpa2 em dente2 | 0,00 % da área | 1,00 mm | nada a apontar OK |
| trans-5,6 | polpa3 em dente1 | 0,00 % da área | 0,83 mm | nada a apontar OK |
| trans-8 | polpa1 em dente1 | 0,00 % da área | 0,81 mm | nada a apontar OK |
| trans-8 | polpa2 em dente2 | 0,00 % da área | 0,96 mm | nada a apontar OK |
| trans-8 | polpa3 em dente1 | 0,00 % da área | 0,81 mm | nada a apontar OK |
| trans-10,5 | polpa1 em dente1 | 0,00 % da área | 0,70 mm | nada a apontar OK |
| trans-10,5 | polpa2 em dente2 | 0,00 % da área | 0,88 mm | nada a apontar OK |
| trans-10,5 | polpa3 em dente1 | 0,00 % da área | 0,70 mm | nada a apontar OK |
| trans-12,5 | polpa1 em dente1 | 0,00 % da área | 0,55 mm | nada a apontar OK |
| trans-12,5 | polpa2 em dente2 | 0,00 % da área | 0,06 mm | nada a apontar OK |
| trans-12,5 | polpa3 em dente1 | 0,00 % da área | 0,55 mm | nada a apontar OK |

26 de 26 contornos de polpa com "nada a apontar" no critério do snapshot (o mesmo do svg-geometry) OK.

Eixo do contorno da polpa no corte longitudinal (`geometria.py eixo`) × linha central projetada no plano:

- polpa1 (canal D): eixo de 12,11 mm; distância à linha central projetada: mediana 0,038 mm, máx. 0,061 mm (10–90 % do eixo) OK
- polpa2 (canal MV): eixo de 12,13 mm; distância à linha central projetada: mediana 0,016 mm, máx. 0,050 mm (10–90 % do eixo) OK

(O plano longitudinal passa pelos eixos MV e D com resíduo de ~0,16 mm: a projeção da linha central e o eixo 2D do contorno não coincidem exatamente; o limite é 0,25 mm.)

Malhas: dente inteiro + acesso, qualidade padrao, 4045 ms (acesso: 255.516 triângulos).

## 3. Paredes da cavidade: não perfuram

- Parede lateral (abaixo de y = 4,5 mm, isto é, abaixo das fossas e sulcos da face oclusal) até as faces axiais (raios a até ±10° da horizontal): menor espessura = **2,20 mm** em (-0,82; 4,49; 2,19) OK — mínimo pedido: 1,0 mm
- (Em qualquer direção, a parede mais fina fica perto da borda, sob uma fossa ou sulco da face oclusal: 1,26 mm em (-1,53; 4,50; 2,07) — é a borda cavo-superficial, por onde a cavidade abre; não é perfuração.)
- Na borda (y ≥ 4,5 mm), a menor distância da parede a outra superfície do dente é 0,02 mm em (-1,60; 6,12; 2,44): a margem encontra a face oclusal (informativo).
- Assoalho da câmara até a superfície externa (furca): **2,38 mm** em (-2,14; -0,30; -1,58) OK — mínimo pedido: 2,0 mm
- 11729 vértices nas superfícies novas da cavidade (8729 de parede, 851 de assoalho); 60 de cada grupo, os de menor distância pelo campo, medidos por raios (98 direções).
- Pontas das cúspides fora da cavidade (distância ao contorno na altura da ponta): MV 0,93 mm · DV 0,42 mm · D 1,31 mm · ML 0,67 mm · DL 0,55 mm OK

## 4. Entradas dos canais visíveis de oclusal

- MV: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK
- ML: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK
- D: 13/13 raios verticais (centro da entrada e anel a 30 % do diâmetro) chegam à entrada sem tocar o dente OK

## 5. O resto do dente não muda

- Campo: 183130/183130 pontos aleatórios a mais de 0,6 mm da cavidade e 0,1 mm da polpa com o mesmo sinal nos 6 campos (mesma forma) OK; 22728/22728 pontos a menos de 0,3 mm de uma superfície do dente inteiro (longe da cavidade e dos canais) com o valor idêntico OK. (Dentro da dentina o valor muda perto da cavidade e dos canais: a distância passa a contar a superfície nova; a forma não muda.)
- Malha "esmalte": 30539/30539 vértices do dente inteiro (a mais de 1,2 mm da cavidade e 0,5 mm dos canais) presentes, idênticos, na malha com acesso (100,00 %) OK
- Malha "dentina": 50741/50741 vértices do dente inteiro (a mais de 1,2 mm da cavidade e 0,5 mm dos canais) presentes, idênticos, na malha com acesso (100,00 %) OK
- Malha "polpa": 7246/7246 vértices do dente inteiro (a mais de 1,2 mm da cavidade) presentes, idênticos, na malha com acesso (100,00 %) OK

## 6. Contorno e extensão da cavidade (para o autor conferir)

- y = 0,10 mm (logo acima do assoalho): MD 4,58 mm (mesial 2,26 · distal 2,32 do centro) × VL 3,84 mm (vestibular 2,00 · lingual 1,84)
- y = 1,80 mm (nível do teto da câmara): MD 4,58 mm (mesial 2,26 · distal 2,32 do centro) × VL 3,84 mm (vestibular 2,00 · lingual 1,84)
- y = 5,55 mm (perto da face oclusal): MD 5,24 mm (mesial 2,58 · distal 2,66 do centro) × VL 4,40 mm (vestibular 2,28 · lingual 2,12)
- Parâmetros de desenho: divergência 5° por parede a partir de y = 1,80 mm (teto da câmara), arredondamento 0,30 mm, polpa recuada 0,30 mm na entrada, folga de 0,02 mm entre a polpa e a dentina do canal aberto.
- Entradas (elipses da seção da polpa 1 mm abaixo do assoalho, que entram no contorno): MV centro (m 1,86; b 1,36), Ø 0,96 × 0,81 mm · ML centro (m 1,86; b -1,32), Ø 0,96 × 0,81 mm · D centro (m -1,81; b -0,00), Ø 2,08 × 1,05 mm

- Abertura progressiva (morph, sem regerar malha): com abrir(0,001), 8794/8794 vértices da cavidade (dentina) rentes à face oclusal (±0,05 mm) OK; com abrir(1), a malha final OK; profundidade total da abertura 8,76 mm.

Todas as conferências passaram.
