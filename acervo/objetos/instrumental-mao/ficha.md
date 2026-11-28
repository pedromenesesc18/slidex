# instrumental-mao · instrumental clínico de mão (gerador: cabo, haste e ponta ativa)

**Nível:** piloto (QA automático sobre a malha de todos os presets passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `instrumental-mao.js` (script clássico; precisa de `../../nucleo/nucleo.js` e `../../materiais/instrumentos.js`, família instrumentos).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, **sem marca nem logotipo** na peça. O reflexo plano reescreve o método do `Reflector` dos exemplos do three.js (MIT).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — forma e composição; a nitidez real só numa GPU): `previa.png` (a sonda endodôntica, preset padrão), `previas/bandeja.png` (os seis numa bandeja) e `previas/comparacao.png` (sonda endodôntica e espelho ao lado da `seringa-carpule` e da `pinca-palmer`, sob a mesma luz de estúdio: mesmo aço, mesma luz de recorte — parecem do mesmo acervo; o vidro da seringa brilha mais). As duas últimas saem de um deck de teste (`previa.mjs deck`); cada preset tem as dele na própria pasta.

**Referências reais**: cada objeto tem `referencias.md` (fotos de produto, desenhos de catálogo, a foto do autor para a sonda exploradora; o que se mediu em cada uma e o que mudou no modelo). As formas das hastes da sonda endodôntica, do calcador e do escavador vêm de desenhos de catálogo de fabricante (linha central traçada e segmentos ajustados; escala comum 0,262 mm/px); a sonda exploradora, da foto do instrumento do autor; o espelho (haste reta) e a pinça (plano da dobra, serrilha, pino), de fotos de produto.

Um gerador, seis objetos finos (como a `lima-k` é preset da `lima-niti`): [`espelho-clinico`](../espelho-clinico/ficha.md), [`sonda-exploradora`](../sonda-exploradora/ficha.md), [`sonda-endodontica`](../sonda-endodontica/ficha.md), [`calcador`](../calcador/ficha.md), [`escavador`](../escavador/ficha.md), [`pinca-clinica`](../pinca-clinica/ficha.md). Sozinho (`criar`), o gerador devolve a sonda endodôntica.

## Como é feito

- **Cabo** (peça de torno; estilo padrão, ou `estilo: 'reto'` = o da foto do autor: cones retos, faixas lisas, recartilhado central contínuo): perfil `(r, y)` com bisel em todo canto (`geo.arredondar` → `geo.revolucao`): ponteira em trombeta (côncava), colar, anel, **recartilhado em losango** (relevo de 0,18 mm na própria malha, função `mod` da revolução, densificado só nas zonas de pega), anel, trecho liso com sulco central; nos duplos, o espelho disso na outra ponta; no espelho clínico, soquete rosqueado numa ponta e cúpula na outra.
- **Haste e ponta ativa**: linha central por segmentos (`reto`, `curva` de raio dado, `girar` do plano das curvas) com referencial analítico sem torção; **varredura** de seção (círculo, ou retângulo arredondado na pinça) com raio lido da ponta para trás (`raios: [[d, r], …]`), normais pela grade (sem costura) e tampa **aguda** (calota) ou **plana com bisel** (calcador). uv: v = comprimento (o escovado vira anéis, aço torneado).
- **Colher** do escavador: campo de distância (casca de elipsoide cortada ao meio, borda cortante, pescoço por união suave) malhado pelo núcleo (`N.malhar`, com cache).
- **Espelho**: caixa e vidro por revolução, camada refletora frontal num disco; haste com dobra e **rosca M2,5 × 0,45** de verdade (filete triangular na malha).
- **Pinça College**: duas pernas varridas (seção retangular arredondada que estreita para a lâmina), dobra de 40°, serrilha transversal no cabo e dentes nas faces internas das pontas (relevo da seção), pino-guia, pernas girando em volta da solda.
- **Materiais** (família instrumentos, bloco "torno / instrumental clínico" em `materiais/instrumentos.js`): `acoAcetinado` no cabo e na pinça, `acoInox` polido na haste, caixa e rosca, `espelhoFrontal` (modo env), `vidroEspelho` na borda do vidro. Estrias de escovado no shader, sem textura com luz pintada.

### Reflexo do espelho e custo

`reflexo: 'real'` (padrão no ultra): a cena é renderizada do ponto de vista espelhado num alvo de 1024² (512² se pedido no padrão), com plano de recorte oblíquo (o que está atrás do espelho não entra), e projetada no disco. O fundo de vitrine (`userData.fundo`) sai e o céu do reflexo é o HDRI do estúdio: o espelho mostra as janelas de luz e os objetos da cena. **Custo: +1 render da cena inteira por quadro** (com o 36 ultra na cena, ~560 mil triângulos a mais por quadro), só quando a face está de frente para a câmera, nunca nos passes de profundidade/normal do AO e do DOF (`scene.overrideMaterial`), sem sombras novas (`shadowMap.autoUpdate` desligado no reflexo). `reflexo: 'env'` (padrão no padrão): o disco é metal polido que reflete só o HDRI (custo zero; não mostra os objetos). CubeCamera não foi usada: são 6 renders por atualização e o reflexo plano dela sai com paralaxe errada.

## Presets, poses e âncoras

| Preset | Poses | Âncoras |
|---|---|---|
| espelho-clinico | inteiro, ponta (a face de frente), uso, desmontado | ponta (centro da face), espelho, aro, rosca, haste, cabo, serrilha |
| sonda-exploradora | inteiro, ponta, pontaB, uso | ponta (cajado), pontaB (angulada), haste(B), curva(B), subida(B), cotoveloB, cabo, serrilha |
| sonda-endodontica | inteiro, ponta, pontaB, uso | ponta, pontaB, haste(B), subida, cotovelo(B), cabo, serrilha |
| calcador | inteiro, ponta, pontaB, uso | ponta, pontaB, haste(B), cotovelo(B), cabo, serrilha |
| escavador | inteiro, ponta, pontaB, uso | ponta (borda da colher), pontaB, haste(B), cotovelo(B), cabo, serrilha |
| pinca-clinica | inteiro (aberta), fechada, ponta, uso | pontas/ponta, serrilha, pino, cotovelo, solda |

`inteiro`: eixo do cabo na horizontal, ponta A para +x, curvas de frente, giro lento (a pinça em 3/4). `ponta`/`pontaB`: a ponta ativa de perto, o cabo indo para longe da câmera. `uso`: a ponta A para baixo, o cabo para cima e para a direita (o espelho com a face para a câmera).

## Medidas e fontes

| Medida | Valor | Origem |
|---|---|---|
| Ø do cabo | 6,35 mm (opção `caboLargo`: 10 mm) | **patente US 6.257.887** ("round or octagonal cross section of about 1/4 inch"); 10 mm: diâmetro testado em **Dong et al., Applied Ergonomics 38 (2007) 525–531** |
| Comprimento do cabo | 100 mm (duplos), 118 mm (espelho) | forma desenhada (conjuntos conferidos ≤ 178 mm, o limite da ISO 9873 e da ISO 13397-4) |
| Recartilhado | losango, passo 0,9 mm, profundidade 0,18 mm | forma desenhada |
| Ponteiras, anéis, sulcos | — | forma desenhada |
| Espelho, sondas, calcador, escavador, pinça | ver a ficha de cada preset | norma/catálogo × forma desenhada |

Fontes (texto público conferido): ISO 9873:1998 (prévia pública: 4.1, 4.3.1, tabela 1); ISO 724 (M2,5: passo 0,45 mm); ISO 15098-3:2000 (prévia pública: 4.2–4.5, tabelas 1 e 2); ISO 13397-4:1997 (prévia pública: 4.2); catálogo público de instrumental endodôntico de fabricante ("Endodontic Instrumentation", HF-656/1023, 2023, p. 5 e 7); descrição do modelo DG16 em catálogos de distribuidores. As edições vigentes ISO 9873:2019, ISO 15098:2024 e ISO 23940:2021 **não** foram conferidas (texto pago).

## Conferências feitas (automáticas)

`node acervo/objetos/instrumental-mao/conferir.mjs` → `secoes/conferencia.md` (resumo) e `objetos/<preset>/secoes/conferencia.md` (detalhe): API comum, todas as poses (instantâneas e animadas) e enquadramentos, cada medida com origem, e a **malha medida** (Ø do cabo 6,350; espelho d1 21,99, d2 20,00, borda 0,115 mm abaixo da superfície de visão, rosca Ø 2,500 e passo 0,449, conjunto 167,3 mm; DG16 45,0°/70,0° e 16,0 mm retos; calcador Ø 0,502/0,752 na face plana e parte ativa a 51,4°; colher 1,497; pinça l 150,0, h1 8,32, α 40,0°, b1 1,27, b2 1,14, b3 10,11) e o **encaixe da sonda endodôntica no 36** com acesso (ver a ficha dela). `scripts/geometria.py` (QA de anatomia) não se aplica: não é objeto anatômico (usado só no corte do encaixe).

Desempenho (CPU, Node): padrão 141–207 mil triângulos, 45–260 ms; ultra 244–447 mil, 80–460 ms (o recartilhado e a colher são o que pesa).

## O que o autor deve conferir

1. O desenho do cabo (Ø 6,35 redondo recartilhado, ponteiras em trombeta) contra o instrumental que usa (há cabos oitavados, ocos, de silicone).
2. Em cada preset, os itens marcados "forma desenhada" (ver a ficha de cada um).
3. Se as edições vigentes das normas (ISO 9873:2019, ISO 15098:2024, ISO 23940:2021) mudaram algum número usado aqui.

## API

```js
const G = SlidexAcervo.objetos['instrumental-mao'];
const o = G.gerar(THREE, { qualidade: 'ultra' | 'padrao', caboLargo, cabo: { diametro, comprimento }, … }, 'calcador');
// ou: SlidexAcervo.objetos['calcador'].criar(THREE, { qualidade, par: 'fino' })
scene.add(o.grupo);
o.pose('inteiro' | 'ponta' | 'pontaB' | 'uso' | 'desmontado' | 'fechada', { instantaneo, duracao });   // → segundos
onFrame((t, now, dt) => o.atualizar(dt));
o.apontar(ponto, direcao, { cabo: [x, y, z], rolar, recuo, ponta: 'A' | 'B', instantaneo, duracao });  // a ponta encosta no ponto
o.apontar(null)                                  // volta para "inteiro"
o.enquadramento(pose) → { alvo, raio } · o.ancoras.* · o.pontas.A / .B → { p, t } (modelo) · o.medidas · o.info
o.estado.abrir (pinça, 0..1) · o.estado.desmontar (espelho, 0..1) · o.estado.recuo · o.estado.velGiro
o.reflexo → { ativo, renders, alvo, dispose } (espelho com reflexo real) · o.dispose()
G.presets · G.paresCalcador · G.colheres · G.fontes · G.util.{ caminho, varrer, refletor }
```

Coordenadas do modelo: mm; eixo do cabo = +y; a extremidade A sai de y = 0 para −y, a B de y = L para +y; as curvas da ponta A ficam no plano x–y. O grupo gira em volta do centro (inteiro) ou da ponta (ponta, uso, apontar). Com `apontar`, `ponto` e `direcao` estão no referencial do PAI do grupo (no 36: `dente.modelo.add(o.grupo)`, coordenadas dos canais).
