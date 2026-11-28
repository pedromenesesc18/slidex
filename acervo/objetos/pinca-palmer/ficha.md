# pinca-palmer · pinça porta-grampo (estilo Palmer)

**Nível:** piloto (forma conferida contra a foto do material original e o modelo validado pelo autor numa aula anterior; falta a conferência do autor nesta versão).
**Arquivo:** `pinca-palmer.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU — a nitidez, a AO e o reflexo de verdade só aparecem numa GPU): `previas/fechada.png`, `previas/abrindo.png`, `previas/segurando.png`, `previas/abrindo-grampo.png`, `previas/pontas.png` (detalhe das pontas estriadas).

## O que mostra

- **Bicos** longos que divergem levemente da articulação até as pontas (em repouso as pontas ficam ~17 mm afastadas, como na foto).
- **Pontas dobradas** para baixo (dobra de 65°), inclinadas 24° para fora — a mesma inclinação da aba dos furos do `grampo` do acervo, para entrarem alinhadas —, com **ombro** (batente) e **estrias** transversais na face de fora (a que empurra a parede do furo ao abrir o grampo).
- **Articulação** em sobreposição: um olhal em cada alavanca (A por cima, B por baixo), **parafuso** de cabeça abaulada com fenda e porca.
- **Mola** helicoidal entre os cabos, logo atrás da articulação (encolhe quando os cabos fecham).
- **Trava**: placa curva (arco com centro no parafuso) presa por rebite num cabo, passando pelo outro.
- **Anel**: os dois cabos se abrem num grande anel aberto na ponta.
- Alavanca **sem cruzamento**: apertar os cabos abre os bicos (rotação de cada alavanca em torno do parafuso, até 6°).
- Aço inox **polido** com escovado ao longo da peça (riscos na direção do comprimento e reflexo esticado: anisotropia do MeshPhysicalMaterial, tangentes na malha).

## Como é feito

Varredura (sweep) de uma seção superelíptica (meia-largura, meia-espessura e expoente variando ao longo do comprimento: oval no anel, retângulo arredondado nos bicos) por uma curva Catmull-Rom, com referencial de transporte paralelo (sem torção), tampas arredondadas e normais tiradas da própria grade (sem costura). As estrias são modulação real da seção (geometria), não textura. A alavanca B é o espelho da A.

## Medidas (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Comprimento total | ~170 mm | catálogos de fabricantes de pinça porta-grampo (faixa usual 160–175 mm, ~6½") |
| Bicos (da articulação às pontas) | ~68 mm | forma desenhada sobre a foto (proporção bico : total) |
| Pontas: dobra / inclinação para fora / comprimento / Ø | 65° / 24° / 4,6 mm / 1,3 mm | forma desenhada; a inclinação acompanha a aba dos furos do grampo do acervo |
| Afastamento das pontas (no ponto que entra no furo) fechada / abertura máxima | 17 / ~32 mm | forma desenhada (foto; cabe no grampo de molar do acervo) |
| Anel (diâmetro externo) | ~57 mm | forma desenhada sobre a foto |
| Abertura máxima | 6° por alavanca | forma desenhada (as pontas do anel quase se tocam) |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula.

## Poses

`fechada` · `abrindo` (aperto 1) · `segurando` (com `segurar(grampo)`: as pontas entram nos furos e acompanham o grampo) · `abrindo-grampo` (o grampo abre; os bicos seguem o vão dos furos) · `soltando` (as pontas saem dos furos para cima e a pinça recua pelo cabo).

## Conferências feitas

- **Lado (2026-11-28)**: segurando um grampo, os cabos saem para a mesial do dente (para fora da boca). No 46 (`grampo.distal = −1`) a pinça — objeto real, não espelhável — gira 180° em volta do eixo do dente (a ponta A vai ao furo lingual); no 36 nada mudou (mesma matriz, conferido bit a bit). Conferido em `objetos/grampo/conferir.mjs` (anel em x = −131,6 mm no 36 e +131,6 mm no 46).
- Alinhamento com o grampo do acervo: as pontas param no centro dos furos (a 1,6 mm da extremidade), com o eixo da ponta no eixo do furo; o ângulo de abertura é calculado (bissecção) para o vão entre os furos em qualquer abertura do grampo (prévias `segurando` e `abrindo-grampo`).
- Mola e anel: com o aperto máximo, o vão da mola não fecha e as pontas do anel não se cruzam.

## O que o autor deve conferir

1. Proporção bicos : anel e o tamanho do anel (foi tirado da foto, não de um exemplar medido).
2. Ângulo e comprimento da ponta dobrada; posição das estrias (face de fora) e do ombro.
3. A trava: na foto ela é uma placa que atravessa os dois cabos — conferir a forma e o lado.
4. Afastamento das pontas em repouso (17 mm).

## API

```js
const p = SlidexAcervo.objetos['pinca-palmer'].criar(THREE, { qualidade: 'ultra' | 'padrao', acabamento: 'polido' });
scene.add(p.grupo);
p.pose('fechada' | 'abrindo' | 'segurando' | 'abrindo-grampo' | 'soltando', { instantaneo, duracao });
p.segurar(grampo); p.largar();        // segurando: o grampo manda (posição, abertura); a pinça segue
p.estado.aperto = 0..1; p.estado.soltar = 0..1; p.estado.velGiro = 0.3;
onFrame((t, now, dt) => p.atualizar(dt));
p.ancoras.pontaA, .estrias, .parafuso, .mola, .trava, .anel      // Object3D para api.label()
p.pontas(beta), p.vaoPontas(beta), p.betaPara(vao)                // cinemática
```

Coordenadas (solta): mm; parafuso na origem; +z para os cabos, −z para as pontas; x = direção em que os bicos abrem; +y = face do parafuso (as pontas dobram para −y).
Desempenho (CPU): padrão ~130 mil triângulos, ~0,3 s; ultra ~350 mil, ~0,4 s.
