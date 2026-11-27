# lencol · lençol de borracha (dique de látex)

**Nível:** piloto (sem penetração no dente e no grampo conferida por QA automático; falta a conferência do autor).
**Arquivo:** `lencol.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` e `opts.dente`, o furo estica até o colo daquele dente).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU — a qualidade real só aparece numa GPU): `previas/plano.png`, `previas/perfurado.png`, `previas/esticado.png` (no 36, sem grampo), `previas/sobre-grampo.png`, `previas/no-colo-com-grampo.png`, `previas/no-arco.png`.

## Como é feito

Malha **polar** em volta do furo (anéis mais densos junto do furo, onde o látex mais estica) até a borda quadrada do lençol (os quatro cantos são vértices da malha), deformada na CPU a cada mudança de estado — como no mundo da aula de isolamento, agora como objeto do acervo:

- **Furo:** do perfurador (Ø 2 mm); fechado (lençol inteiro), os anéis de dentro convergem para o centro.
- **Esticar:** a borda do furo vai até um **contorno-alvo** — o colo do 36 (raio tirado do campo do dente, logo acima da JAC) ou, "sobre o grampo", o **casco convexo** das garras e asas do grampo (o látex esticado não entra nas reentrâncias; passa por baixo do arco do grampo).
- **Membrana:** área conservada perto do furo (ρ'² = ρ² + C² − r², sempre monótono: nada dobra para dentro) e a borda levada até a posição externa (solta, caindo um pouco, ou nos **pinos do arco**); altura harmônica em ln ρ entre a borda do furo e a borda do lençol; a borda do furo dobra para o sulco (inversão).
- **Látex** (`materiais/isolamento.js`): face de cima fosca, de baixo mais brilhante; onde estica (alongamento em volta do furo), mais claro e mais translúcido (atributo `estiramento`); relevo fino ("casca de laranja") que some quando fica menor que o pixel; translucidez de contraluz. Bordas (furo e contorno) com a espessura de verdade.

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
| esticado (no colo) | 0,14 mm | 0,96 mm |
| no-arco | 0,14 mm | 0,41 mm |
| sobre-grampo | 4,8 mm | 0,32 mm |

Nenhum vértice entra no dente nem no grampo.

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
l.prender((xb, zb) => [x, y, z] | null);    // borda (repouso, a partir do centro do lençol) → pinos do arco
l.pose('plano' | 'perfurado' | 'esticado' | 'sobre-grampo' | 'no-arco', { instantaneo, duracao });
onFrame((t, now, dt) => l.atualizar(dt));
l.estado: furo, estirar, alvo (0 grampo · 1 dente), baixar, arco, abrir, descida, invertido, flutuar, queda
```

Desempenho (CPU): padrão 38 mil vértices (~77 mil triângulos), deformação de poucos ms (só quando o estado muda); ultra 84 mil vértices (~170 mil triângulos).
