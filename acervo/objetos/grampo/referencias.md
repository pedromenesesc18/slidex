# Referências reais · grampo

Pesquisadas em 2026-11-28 para conferir o **lado do arco** (L-2026-11-27-01: no 46 o arco saía pela mesial) e a forma em vista oclusal. As imagens e PDFs ficam **fora do repositório** (scratchpad da sessão, `referencias/grampo/`); aqui ficam a fonte, o que cada uma mostra e o que mudou no modelo. Nenhuma marca ou gravação das fotos foi para a peça.

| # | Fonte (URL) | O que mostra | Medidas que dá |
|---|---|---|---|
| 1 | Apostila de isolamento absoluto, curso de formação de dentistas (NIMDTA, Irlanda do Norte, 2025), "FDDN Rubber dam presentation" — <https://nimdta-training.hscni.net/download/163/30-09-2025-certificate-in-foundation-dentist-dental-nursing/3947/2-fddn-rubber-dam-presentation-25.pdf> | técnica "grampo primeiro": *"Place the clamp into the hole with the hoop/bow positioned at the distal of the tooth"* | — (orientação: arco na distal) |
| 2 | Aula de endodontia "Rubber Dam (tooth isolation)", Universidade Mustansiriyah — <https://uomustansiriyah.edu.iq/media/lectures/3/3_2025_10_08!07_56_01_AM.pdf> | preparo com grampo de um arco: *"the selected clamp in the punched hole with the bow of the clamp to the distal"*; variações em que o grampo é **invertido** (*"with the bow pointing mesially"*) no dente mais anterior de um isolamento de vários dentes | — (orientação; a exceção) |
| 3 | "Secrets to successful dental dam placement", DentistryIQ — <https://dentistryiq.com/clinical/restorative-cosmetic-and-whitening/article/16348463/secrets-to-successful-dental-dam-placement> | exceção do último dente com preparo distal: *"rotate the clamp so its bow is on the mesial instead of the distal of the tooth"* e depois volta à posição própria | — (confirma que a posição normal é distal) |
| 4 | Foto clínica de molar isolado, vista oclusal (Wikimedia Commons, CC BY-SA 3.0) — <https://commons.wikimedia.org/wiki/File:Diquedegoma2.jpg> | grampo com asas num molar: o arco passa por **um lado proximal** do dente, por cima do lençol, alto; garras V e L com os furos na aba; asas para os dois lados | proporção arco × coroa (o arco abre ~1,3× a largura VL da coroa); furos na aba, perto das asas |
| 5 | Foto clínica de pré-molar com acesso, vista oclusal (Wikimedia Commons, domínio público) — <https://commons.wikimedia.org/wiki/File:Root_canalioso.jpg> | grampo com asas: arco largo (fita vista de cima) por um lado proximal, garras com furo, asas abertas para fora | a fita do arco é larga na vertical e fina na horizontal (como no modelo) |

## O que a referência mudou no modelo

- **Lado do arco**: as referências 1–3 (técnica de ensino de três escolas) dão o arco **na distal** do dente grampeado; a exceção (arco para mesial) é uma escolha do operador para um preparo distal no último dente ou para o dente mais anterior num isolamento de vários dentes. O grampo do acervo passou a ler o lado do dente (`D.internos.LADO`) e a montar **toda** a geometria (garras, asas, furos, arco, âncoras, pontas de contato, abertura) num referencial anatômico (u = distal +) levado ao modelo por x = −lado·u: no 36 o arco continua em +x (vértice por vértice igual ao de antes); no 46 vai para −x (distal do 46). Antes, no 46, o arco saía pela mesial.
- **Pinça porta-grampo**: com o grampo no 46, a pinça (objeto real, não espelhável) gira 180° em volta do eixo do dente para os cabos continuarem saindo pela mesial (para fora da boca).
- **Forma em vista oclusal** (fotos 4 e 5): conferida a passagem do arco por um lado proximal, alto e afastado da coroa, e os furos na aba das garras; nada mudou na forma.
- A variação "arco para mesial" **não** está no modelo: pergunta ao autor (ficha).

## Comparação lado a lado

- `/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/grampo/lado-a-lado.png` — foto 4 (molar isolado, vista oclusal, **girada 90°** para o arco ficar à direita) × prévias do acervo em vista oclusal, ultra (`node acervo/ferramentas/previa.mjs cena isolamento --passo 1 --direcao 0,1,0.02 --cima 0,0,-1`): no 36 o arco fica à direita (+x, distal); no 46, à esquerda (−x, distal). O lado confere com as referências 1–3.
- O que ainda diverge (forma, não lado; para o autor julgar): na foto o arco é **mais aberto** (passa mais longe da coroa, quase um círculo maior que o dente) e a fita é mais estreita; as asas do modelo são mais largas e os furos ficam mais perto do meio da garra. O grampo da foto é de outra numeração (marca na fita), então não é medida para copiar — fica como pergunta na ficha.

---

# Grampos numerados (decisão do autor, 2026-11-28: "Grampos 200 até 212, além do 26, W8A e 00")

Pesquisadas em 2026-11-28, **antes** dos presets. Imagens e PDFs no scratchpad da sessão (`referencias/grampo-<n>/`, `referencias/pdf/`, `referencias/guias/`), nunca no repositório; aqui, links e o que cada fonte diz. Nenhuma marca, gravação ou código de lote das fotos foi para a peça; o nome exibido é "Grampo nº 205" (o número é designação comercial comum a vários fabricantes).

**Nenhum catálogo encontrado dá medidas em mm** (abertura entre garras, largura, altura do arco): Golgran, Hu-Friedy, KSK, YDM e Ivory só dão o dente indicado, a forma das garras (planas, festonadas, serrilhadas, desniveladas), asas sim/não e arco(s). As dimensões dos presets são **forma desenhada** sobre as fotos (proporções) e o colo da tabela de Wheeler; o que é de catálogo é qualitativo e é isso que `conferir.mjs` confere na malha.

## Fontes

| # | Fonte (URL) | O que mostra | Medidas que dá |
|---|---|---|---|
| G | Golgran (fabricante brasileiro; a numeração 200–212 + 26, W8A, 00 é a do kit brasileiro) — páginas de produto <https://www.golgran.com.br/produto/grampo-de-isolamento-200> (troque o número: 200…212, 26, w8a, 00) e a lista <https://www.golgran.com.br/grupo-de-produtos/grampos> | uma foto de catálogo por número, **todas na mesma vista** (de cima, arco no alto, as duas garras de frente com o furo); indicação de cada número; figuras-guia "Molares", "Molares com pouca retenção" (26 e W8A), "Molares parcialmente erupcionados", "Pré-molares", "Dentes anteriores" e "A anatomia de um grampo" (arco, orifício, asa medial, asa lateral, lâmina de ancoragem) | proporções da foto (largura/altura da silhueta: um arco 0,73–0,95; dois arcos 1,49–1,93) |
| HF | Hu-Friedy, folheto "Satin Steel Rubber Dam Clamps" HF-460, p. 3 — <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | para 00, 26, W8A, 201, 205, 209 e 212: foto de frente, **desenho de perfil** (vista lateral do arco e das garras), descrição das garras e mapa dos dentes indicados | perfil: 00 "arco alto" (triângulo), 212 em gota (arcos altos), 201/205 arco largo e baixo |
| KSK | KSK (Dentech), lista de grampos na loja Endo/Tech — <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> (texto e o quadro "Permanent clamps", com foto de cada número e faixa "winged/wingless") | descrição de 00, 26, W8A e 201–212 e asas por número | — |
| YDM | YDM (Japão), "Rubber Dam Clamp" — <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto e indicação de 26, 201, 202, 206, 207, 210, 211 | — |
| IV | Kulzer Ivory, "Ivory Rubber Dam Clamps" (visão geral) — <https://www.kulzer.com/media/product-downloads/international-en-int2/further-products/ivory/ivory-rubber-dams-clamps-overview-kulzer.pdf> | 00, 26 e 8A/W8A (o W8A é o 8A sem asas: "four-point jaws grasp root at corners"); com/sem asas; partes do grampo (jaw, bow, central wing, anterior wing) | — |
| FORP | FORP-USP, Dentística, "Isolamento do campo operatório" — <https://www.forp.usp.br/restauradora/dentistica/temas/amalgama/amalgama_08/amalgama_08.html> | classificação: 200–205 molares, 206–209 pré-molares, 210–211 anteriores, 212 retração (Ferrier: pode ser adaptado, garra lingual para incisal e vestibular para apical; estabilizado com godiva), 26 molares, W8A posteriores | — |
| OU | Odonto Up, "Isolamento absoluto — resumo de grampos" — <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | indicação e garras por número (200 garras planas; 201 levemente arredondadas; 203 direito, 204 esquerdo; 26 e W8A sem asas; 212 sem asas, retrator) | — |

## Por número

Coluna "Seguida": a referência cuja forma o preset segue (G = Golgran, salvo dito). "Medidas": nenhuma fonte dá mm (ver acima).

### Nº 200
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-200> | foto: arco redondo e alto, garras com furo e fenda, asas laterais, "pé" mesial | — | molares inferiores |
| OU <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | "garras de superfície plana" | — | molares inferiores |
| FORP <https://www.forp.usp.br/restauradora/dentistica/temas/amalgama/amalgama_08/amalgama_08.html> | grupo 200–205 = molares | — | molares |
- Seguida: G. Preset: com asas, garras planas, arco alto (forma desenhada).

### Nº 201
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-201> | foto: arco largo de topo reto, asas, garras levemente inclinadas | — | molares superiores |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "slightly festooned jaws for upper molars"; perfil: arco largo e baixo | — | molares superiores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "upper molars with slightly festooned beaks"; com asas | — | molares superiores |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto | — | molares superiores |
- Seguida: G + HF. Preset: com asas, garras levemente festonadas.

### Nº 202
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-202> | foto: o maior dos 200–205, asas largas | — | molares **superiores** mais volumosos |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "big lower molars with flat beaks"; com asas | — | molares **inferiores** grandes |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto | — | molares inferiores |
| OU <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | "molares inferiores volumosos" | — | molares inferiores |
- **Variação**: superior (G) × inferior (KSK, YDM, OU). Seguida: forma de G (garras e asas largas) e garras planas (KSK); o preset diz só "molares volumosos".

### Nº 203 e nº 204 (par)
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-203> | foto do 203: garras **assimétricas** (uma com o "pé" mesial largo, a outra estreita) | — | molares direitos |
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-204> | foto do 204: o espelho do 203 | — | molares esquerdos |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "lower right (203) / lower left (204) molars and the first bicuspids with flat beaks, paired"; com asas | — | molares inferiores direitos / esquerdos |
| OU <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | 203 inferiores direito; 204 inferiores esquerdo | — | idem |
- Seguida: G. **Qual garra é a larga** (vestibular ou lingual) nenhuma fonte diz: o preset põe a larga na **vestibular** do lado indicado (por analogia com os pares Ivory 10/11 e KSK 24/25, "buccal jaw broader") — **forma desenhada, para o autor conferir**. Fora do lado indicado (203 no 36), o mesmo grampo girado põe a larga na lingual (conferido).

### Nº 205
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-205> | foto: grande, asas, arco largo | — | molares superiores mais volumosos |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "slightly festooned jaws for large upper molars" | — | molares superiores grandes |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "upper molars with very slightly festooned beaks"; com asas | — | molares superiores |
- Seguida: G + HF. Preset: com asas, levemente festonadas, aba maior.

### Nº 26
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-26> | foto: **sem asas**, garras estreitas e curvas; no guia "Molares com pouca retenção" (com o W8A) | — | molares |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "slightly reversed festooned jaws for small lower molars"; foto **com asas** | — | molares inferiores pequenos |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "upper molars in case of exposure of the tooth neck with slightly festooned beaks"; **com asas** | — | molares superiores |
| IV <https://www.kulzer.com/media/product-downloads/international-en-int2/further-products/ivory/ivory-rubber-dams-clamps-overview-kulzer.pdf> | "26: small lower molar" (com asas) | — | molares inferiores pequenos |
| OU <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | "molares, sem asas" | — | molares |
- **Variação**: sem asas (G, OU) × com asas (HF, KSK, IV); superior × inferior. Seguida: **G (sem asas)**, garras levemente festonadas (KSK).

### Nº W8A
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-w8a> | foto: **sem asas**, arco redondo e largo, garras com quatro pontas | — | molares (e pequenos molares) parcialmente erupcionados ou de forma irregular; decíduos |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "slightly festooned jaws for molars" | — | molares |
| IV <https://www.kulzer.com/media/product-downloads/international-en-int2/further-products/ivory/ivory-rubber-dams-clamps-overview-kulzer.pdf> | 8A/W8A: "four-point jaws grasp root at corners; jaws set dam beneath gum line" | — | molares (raiz) |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "similar to 8A but wingless" (8A: deeply festooned) | — | molares |
- **Variação**: festão leve (HF) × profundo (IV, KSK). Seguida: G; festão intermediário (o mais fundo dos 16).

### Nº 206
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-206> | foto: arco largo, asas, garras com "pé" | — | pré-molares superiores e inferiores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "upper and lower bicuspid with festooned beaks; similar to 27 but winged" | — | pré-molares |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto | — | pré-molares |
- Seguida: G + KSK (festonadas).

### Nº 207
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-207> | foto: asas, garras menores | — | pré-molares superiores e inferiores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "upper and lower bicuspids with flat beaks; similar to 22 but winged" | — | pré-molares |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto | — | pré-molares |
- Seguida: G + KSK (planas).

### Nº 208
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-208> | foto: como o 207, aba maior | — | pré-molares superiores e inferiores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "big bicuspid; similar to 207 but the fringe is slightly bigger" | — | pré-molares grandes |
| OU <https://www.odontoup.com.br/isolamento-absoluto-resumo-de-grampos/> | "molares volumosos e decíduos; garras largas e planas" | — | (diverge) |
- **Variação**: OU diz molares; G e KSK, pré-molares. Seguida: G + KSK.

### Nº 209
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-209> | foto: arco largo e firme, garras pequenas | — | pré-molares inferiores pequenos |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "small, flat jaws with stiff bow for lower premolars" | — | pré-molares inferiores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "lower bicuspid with flat beaks; similar to 208 but a little smaller and stronger spring" | — | pré-molares inferiores |
- Seguida: G + HF. Preset: arco mais grosso (forma desenhada do "arco firme").

### Nº 210
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-210> | foto: **dois arcos** ("borboleta"), garra vestibular com recortes e furo | largura/altura da silhueta 1,93 | incisivos, caninos e às vezes pré-molares (bateria labial) |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "anteriors labial and canines and cavities on bicuspid labial"; quadro: "for centrals", com asas | — | anteriores |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto: dois arcos | — | anteriores |
- Seguida: G.

### Nº 211
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-211> | foto: dois arcos, como o 210 | largura/altura 1,81 | anteriores e pré-molares (universal) |
| YDM <http://www.ydm.co.jp/en-new/products/rubber-dam-clamp.html> | foto | — | anteriores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "for labial cavities on anteriors with slightly off set beaks" | — | anteriores |
- Seguida: G; garras levemente desniveladas (0,5 mm, forma desenhada).

### Nº 212
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-212> | foto (de vestibular): dois arcos, garra vestibular reta embaixo (apical), lingual curva em cima | largura/altura 1,49 | caninos e incisivos superiores e inferiores |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "flat jaws for labial caries on anterior teeth"; perfil em **gota** (arcos altos) | — | anteriores |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "gum compression on anteriors with offset beaks"; **sem asas** ("cervical clamp for labial cavities") | — | anteriores |
| FORP <https://www.forp.usp.br/restauradora/dentistica/temas/amalgama/amalgama_08/amalgama_08.html> | 212 (Ferrier) de retração; adaptação: garra lingual para incisal, vestibular para apical; godiva | — | anteriores (cervical) |
- Seguida: G + HF + KSK: dois arcos altos, sem asas, garras planas, a vestibular 1,5 mm mais apical (forma desenhada). O 212 "com ajuste" (212SA, ou o 212 adaptado no alicate) **não** está no preset.

### Nº 00
| Fonte | O que mostra | Medidas | Dente indicado |
|---|---|---|---|
| G <https://www.golgran.com.br/produto/grampo-de-isolamento-00> | foto: pequeno, arco alto e redondo, asas | — | pré-molares pequenos; odontopediatria |
| HF <https://www.hufriedygroup.com/sites/default/files/276_Rubber_Dam_Clamp_Broch_HF-460_MC.pdf> | "flat jaws and high bow for small lower canines and first premolars"; perfil triangular alto | — | caninos inferiores pequenos e primeiros pré-molares |
| KSK <https://endo-tech-com.3dcartstores.com/KSK-Dental-Dam-Clamps--Glossy_p_120.html> | "small bicuspid with flat beaks; available for deciduous anteriors"; com asas | — | pré-molares pequenos |
| IV <https://www.kulzer.com/media/product-downloads/international-en-int2/further-products/ivory/ivory-rubber-dams-clamps-overview-kulzer.pdf> | "small lower anteriors and teeth set irregularly in arch. High bow, narrow jaws" | — | anteriores inferiores pequenos |
- Seguida: G + HF: com asas, garras planas e estreitas, arco alto; colo do primeiro pré-molar inferior.

## Decisão do autor: a forma é a da Golgran (2026-11-28)

Palavras do autor: **"os meus são todos golgran"**. A Golgran passa a ser a referência de **forma** de todos os números (a silhueta vetorizada de cada foto de produto, abaixo); Hu-Friedy, KSK, YDM, Ivory, FORP e Odonto Up ficam como apoio (perfil, festão, dente indicado). Isso resolve as divergências entre fabricantes: o **26 sem asas** (Golgran), o **202** de "molares superiores mais volumosos" (Golgran), o **208** de pré-molares (Golgran) e o **festão do W8A** como na Golgran (no guia "Molares parcialmente erupcionados", com o 14, 14A, W14 e W14A: garras festonadas, o mais fundo dos 16).

## O que a referência mudou no modelo (numerados)

Primeira versão (presets sobre um gerador genérico, mesma manhã): um preset por número (asas, festão, arcos, par 203/204, desnível) **sobre o mesmo desenho** de garra em saia e arco em tubo. A comparação com as fotos (`folha-comparativa-*-v1.jpg`, abaixo) mostrou que a **silhueta não batia**: no real o arco é uma **fita larga** e as garras são **placas recortadas** (borboleta, furo, fenda), cada número com o seu recorte; no modelo, as prévias saíam quase iguais. O gerador foi refeito pela foto (2026-11-28, tarde):

- **Silhueta = a foto Golgran de cada número**, vetorizada (`silhuetas.py`: máscara do fundo branco, eixo de simetria, contorno em polígono — externo, furo da pinça, fenda dos 200–205, o vão entre os arcos). O grampo é **uma chapa** recortada por esse contorno e dobrada; vista de cima, na pose "parado" (repouso), a planta da malha é a da foto (IoU 0,95–0,98, `conferencia.md`).
- **Escala pelo furo da pinça** (Ø 1,9 mm, o mesmo em todos os números: a mesma pinça; forma desenhada declarada). Daí saem, em mm, a largura e a altura de cada grampo, a largura da fita do arco (3,0–4,5 mm), a posição do arco, dos furos e da fenda. O 212 (sem furo) pela fita do arco do 211.
- **Arco em fita**: a fita da foto (largura e forma do topo — reto no 201, 202, 205, 209; redondo no 200, W8A, 00), com a face larga para cima/fora; sobe das placas até o topo (altura: forma desenhada; o 00 e o 200 mais altos, pela foto e pelo perfil Hu-Friedy).
- **Garras em placa**: a placa recortada da foto (asas, "pé" mesial, furo, fenda); a **lâmina de ancoragem** é a borda em **C** da foto, dobrada para baixo até o colo. As **pontas** são os **cantos do C** na foto (antes: ±40° desenhados); a abertura de cada garra até o colo sai do C da foto (o grampo da foto está em repouso, mais fechado que o dente).
- **Par 203/204**: a foto do 204 é o espelho da do 203; no referencial anatômico os dois são o mesmo desenho, com a garra larga (a da foto do 203, área 81,5 × 69,6 mm²) na vestibular do lado indicado.
- **Tipos antigos** viraram apelidos de números (`molar-asas` → 200, `molar-sem-asas` → 26, `pre-molar` → 206).
- **Variação entre números**: cada número tem a própria silhueta (largura 14–20 mm nos de um arco, 30–33 mm nos de dois; abertura em repouso, posição do arco, recorte das placas).

## Comparação lado a lado (numerados)

- Versão atual (2026-11-28, tarde): `/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/grampo-numerados/folha-comparativa-molares.jpg` e `/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/grampo-numerados/folha-comparativa-pre-molares-anteriores.jpg` — por número: foto Golgran | prévia de cima em repouso, **mesma escala** (o centro no eixo do dente) | sobreposição (o contorno da foto em vermelho sobre a prévia) | prévia oblíqua | prévia de lado. `/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/grampo-numerados/cartela.jpg` — os 16 juntos.
- Versão anterior (presets sobre o gerador genérico): `/tmp/claude-0/-home-user-slidex/3b0a5373-a610-573a-b0d3-0d6897bb5b7e/scratchpad/referencias/grampo-numerados/folha-comparativa-molares-v1.jpg`, `folha-comparativa-pre-molares-anteriores-v1.jpg` e `cartela-v1.jpg` (mesma pasta).
- O que ainda diverge (para o autor julgar): a foto é tratada como **vista de cima ortográfica** (a câmera do catálogo é um pouco oblíqua: o arco, que é alto, aparece mais longe das garras do que está); as **alturas** (dobra da lâmina, altura das placas, subida do arco) não aparecem na foto de cima e são forma desenhada; as "asas laterais dobradas" dos 200–205 (as abas vistas de lado na foto) entram planas; nos de dois arcos a vista do catálogo foi lida como incisal, com a garra de baixo na vestibular (forma desenhada).
