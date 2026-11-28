# lencol · lençol de borracha (dique de látex)

**Nível:** piloto (sem penetração no dente e no grampo conferida por QA automático; falta a conferência do autor).
**Arquivo:** `lencol.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` e `opts.dente`, o furo estica até o colo daquele dente).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU — a qualidade real só aparece numa GPU): `previas/plano.png`, `previas/perfurado.png`, `previas/esticado.png` (no 36, sem grampo), `previas/sobre-grampo.png`, `previas/no-colo-com-grampo.png`, `previas/no-arco.png` (arco de Young de metal, preso nos 9 pinos). Refeitas em 2026-11-27 com a membrana nova.

## Como é feito

Malha **polar** em volta do furo até a borda quadrada do lençol (os quatro cantos são vértices da malha): anéis **redondos** perto do furo, que só viram o quadrado perto da borda, mais densos junto do furo, onde o látex mais estica. Deformada na CPU a cada mudança de estado:

- **Furo:** do perfurador (Ø 2 mm); fechado (lençol inteiro), os anéis de dentro convergem para o centro.
- **Esticar:** a borda do furo vai até um **contorno-alvo** — o colo do 36 (raio tirado do campo do dente, logo acima da JAC) ou, "sobre o grampo", o **casco convexo** das garras e asas do grampo (o látex esticado não entra nas reentrâncias; passa por baixo do arco do grampo).
- **Plano do lençol (x, z):** área conservada perto do furo (ρ'² = ρ² + C² − r², sempre monótono: nada dobra para dentro) e a borda levada até a posição de fora por uma correção que cresce até a borda.
- **Altura: membrana sob tração.** A altura do látex esticado é a de uma membrana: harmônica, com um peso pequeno (Δy = peso ÷ tração), resolvida na **própria malha deformada** com a borda do furo e a borda de fora como condição (elementos finitos com pesos de cotangente, consistentes mesmo onde os anéis viram quadrado). A tensão se distribui: nenhuma linha reta do furo até os cantos, só superfícies suaves. Solver: grade 4× mais grossa por gradiente conjugado (partindo da solução do quadro anterior) e alisamento Gauss–Seidel na grade fina; cerca de 15–35 ms por mudança na qualidade padrão, ~1 iteração por quadro durante uma transição.
- **Borda solta** (`esticado`, `sobre-grampo`): cai um pouco, mais nos cantos, em ondas largas ao longo do perímetro.
- **No arco** (`prender(fn, { pinos })`): a borda fica presa **só nos pinos**. Entre dois pinos ela é livre: cede para dentro (tração) e para baixo em **catenária**; o que passa da linha entre os pinos (os cantos do lençol, a borda da abertura do U) cai por cima do arco. Sem `pinos`, a borda inteira vai para a linha do quadro (o comportamento antigo).
- **Látex** (`materiais/isolamento.js`): fosco e **aveludado** (sheen na cor clara), face de cima fosca e de baixo mais brilhante; onde estica (alongamento em volta do furo), mais claro e mais translúcido (atributo `estiramento`); microtextura procedural sem UV: casca de laranja (~0,7 mm) + grão fino, que somem quando ficam menores que o pixel, e manchas largas de espessura irregular na cor e na rugosidade; translucidez de contraluz. Bordas (furo e contorno) com a espessura de verdade.

## Medidas (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Tamanho | 127 × 127 mm (opção 152 × 152) | tamanhos comerciais 5×5 pol e 6×6 pol |
| Espessura | 0,20 mm (médio) | faixa usual de catálogos (fino ~0,15 · médio ~0,20 · grosso ~0,25 · extragrosso ~0,30) — conferir |
| Furo | Ø 2,0 mm | forma desenhada (furo de perfurador para molar; conferir com o perfurador do autor) |
| Cores | azul, verde, lilás (cinza, bege) | forma desenhada |

## Poses

`plano` (inteiro, ondulando de leve) · `perfurado` · `esticado` (no colo do 36; com o grampo assentado, a borda passa por baixo das garras) · `sobre-grampo` (por fora das asas) · `no-arco` (esticado + borda nos pinos). As coreografias: vestir o dente abre o furo além da coroa, desce e solta; das asas para o colo, a borda desce por fora e então fecha no colo.

## Conferências feitas (automáticas)

`node acervo/objetos/grampo/conferir.mjs` (seção do lençol em `../grampo/conferencia/conferencia.md`), com o grampo para molar com asas assentado no 36:

| Pose | Lençol → dente | Lençol → grampo |
|---|---|---|
| esticado (no colo) | 0,14 mm | 0,92 mm |
| no-arco (presa nos 9 pinos do arco de Young) | 0,14 mm | 0,58 mm |
| sobre-grampo | 4,8 mm | 0,32 mm |

Nenhum vértice entra no dente nem no grampo.

- **No 46 (2026-11-28)**: o lençol não depende do lado — o contorno do colo é medido no campo do dente nas coordenadas do modelo (x = m·lado) e o do grampo vem dos vértices do grampo, já do lado certo. Conferido em `objetos/grampo/conferir.mjs` (esticado, no arco e sobre o grampo, no 36 e no 46: nada dentro do dente nem do grampo) e na cena pronta `cenas/isolamento` (cada passo, animado e instantâneo).

## O que o autor deve conferir

1. Espessura e tamanho padrão (médio, 127 mm) e o diâmetro do furo.
2. A forma do lençol esticado no colo (inversão para o sulco) e sobre as asas.
3. A cor padrão (azul) e o contraste da face fosca.
4. Onde o furo fica no lençol (aqui no centro; `furoEm: [x, z]` muda).

## API

```js
const l = SlidexAcervo.objetos.lencol.criar(THREE, { qualidade, tamanho: 127, espessura: 0.2, furo: 2, furoEm: [0, 0], cor: 'azul' | 'verde' | 'lilas', dente: SlidexAcervo.objetos['dente-36'] });
dente.modelo.add(l.grupo);                  // o furo no eixo do dente
l.usarGrampo(grampo);                       // contorno "sobre o grampo"
l.prender((xb, zb) => [x, y, z] | null,     // borda (repouso, a partir do centro do lençol) → linha dos pinos
          { pinos: arco.pinosDaBorda });     // onde a borda prende (mesmas coordenadas); entre eles, catenária
l.pose('plano' | 'perfurado' | 'esticado' | 'sobre-grampo' | 'no-arco', { instantaneo, duracao });
onFrame((t, now, dt) => l.atualizar(dt));
l.estado: furo, estirar, alvo (0 grampo · 1 dente), baixar, arco, abrir, descida, invertido, flutuar, queda
l.desempenho()   // { ms, iteracoes } da última deformação
```

Desempenho (CPU): padrão 38 mil vértices (~76 mil triângulos), ultra 104 mil vértices (~208 mil triângulos). A deformação só roda quando o estado muda: numa troca de pose, 15–35 ms (padrão); durante uma transição, ~12–20 ms por quadro (a solução do quadro anterior já está quase certa).
