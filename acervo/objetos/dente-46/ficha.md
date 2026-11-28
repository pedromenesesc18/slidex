# dente-46 · primeiro molar inferior direito, com canais

**Nível:** piloto (anatomia conferida por QA automático — a mesma do 36; falta a conferência do autor).
**Arquivo:** `dente-46.js` (script clássico; precisa de `../../nucleo/nucleo.js`, `../dente/dente.js` — o gerador de dente — e `../dente-36/dente-36.js` — a espécie 36, de onde vêm os dados; usa `../../materiais/materiais.js` se carregado). `node acervo/ferramentas/usar.mjs <deck> dente-46` copia tudo isso na ordem (sem as malhas do 36, que o 46 não usa).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias por pose (ultra, SwiftShader, sem GPU: servem para forma): `previas/inteiro.png`, `previas/corte-longitudinal.png`, `previas/corte-transversal.png`, `previas/explodido.png`, `previas/raiox.png`, `previas/acesso.png`, `previas/acesso-oclusal.png`, `previas/acesso-corte.png`, `previas/abertura.png`.

## O que é

**A forma é o espelho do 36 no plano sagital.** Não há anatomia nova aqui: o 46 é a espécie 36 (as mesmas tabelas de `objetos/dente-36/dente-36.js`) com `lado = +1` em vez de −1. O gerador (`objetos/dente/dente.js`) calcula tudo em coordenadas anatômicas (m = mesial, b = vestibular) e só no fim põe x = lado·m, então:

- **campo46(x, y, z) = campo36(−x, y, z)**, exatamente (0 diferenças em 1,2 milhão de valores amostrados; até a irregularidade fina do esmalte é ancorada na coordenada anatômica). Com a cavidade de acesso, diferença ≤ 9·10⁻¹⁶ mm (arredondamento da soma nos momentos da seção da entrada).
- As **malhas não são o 36 refletido**: nascem do campo espelhado (surface nets), então os triângulos e as normais já saem orientados para fora (conferido: 100 % dos triângulos amostrados com a normal para onde o campo cresce). Não há índice invertido nem normal trocada.
- **Rótulos M/D/V/L, cúspides, canais e âncoras** têm os mesmos nomes (são anatômicos: MV continua mesiovestibular); só o sinal de x muda. `dente.canais.MV` do 46 = `dente.canais.MV` do 36 com x trocado de sinal (desvio 0).
- **Cortes:** o plano longitudinal é ajustado pelos eixos dos canais MV e D, como no 36 (normal (−0,254; −0,020; 0,967) no 46 × (0,254; −0,020; 0,967) no 36); a metade vestibular sai para o lado certo. O transversal é o mesmo plano.
- **Vista:** olhando a face vestibular (câmera em +z), a mesial do 46 fica à **direita** (no 36, à esquerda), como na boca. No `ver.html`, o 46 usa as mesmas câmeras do 36, espelhadas (azimute e giro com o sinal trocado); a vista oclusal (`&vista=oclusal`) olha de cima com a vestibular para baixo.

Coordenadas do modelo: mm, y oclusal, z vestibular, **x = mesial (+)** (no 36, x = distal).

## Medidas de origem

As do 36 (tabela de Wheeler, Nelson & Ash, para o primeiro molar inferior; ver `../dente-36/ficha.md`), que valem para os dois lados: coroa 7,5 mm, raiz mesial 14 mm, MD 11,0 / 9,0 (colo), VL 10,5 / 9,0, curvatura da JAC 1,0 mm na mesial e 0 na distal. O resto é **forma desenhada** do 36, com as mesmas ressalvas (raiz distal ~13 mm, tronco ~3/4 mm, espessuras de esmalte, câmara, cornos, canais Vertucci IV na mesial, acesso). `medidas.forma` diz "espelho do 36 no plano sagital".

**Decisão do autor (2026-11-27):** o 46 ser o espelho exato do 36 **serve** para a aula. Dentes homólogos dos dois lados não são idênticos na boca; o modelo trata os dois como a mesma forma média.

## Decisões do autor

- **2026-11-27** — o espelho exato do 36 serve (acima).
- **2026-11-28 — raízes** ("Sim" ao ajuste da raiz distal, reta e vertical demais, e da curvatura mesial, tímida): feito na espécie 36 e, por ser o espelho, vale igual aqui — Schneider mesial 23,0°, distal 13,1°, as duas curvas para distal, ângulo da furca 23,6° (ficha e `referencias.md` do 36).
- **2026-11-28 — lima e cone 25/.08** ("a lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08"): o 46 tem o mesmo canal PREPARADO do 36 (o volume da lima 25/.08 no CT; `preparar('preparo-corte')`, poses `acesso-preparado`/`acesso-corte-preparado`, `preparo(t, canal)`), conferido no §7 do `conferir.mjs` (paredes, perfuração, trajetória, cortes, morph).

## Conferências feitas (automáticas)

- `bash acervo/ferramentas/conferir-dente.sh dente-46` → `secoes/conferencia.md`: os mesmos 12 cortes do 36 com `scripts/geometria.py` (eixo, checar). Resultados idênticos aos do 36, espelhados: os eixos dos contornos refletidos em torno do meio da imagem, as mesmas paredes mínimas em px, as mesmas 3 linhas ✗ do 36 (parede < 0,8 mm nos 3 mm apicais e no forame do D, que o critério do snapshot aceita; ver a ficha do 36).
- `node acervo/objetos/dente-46/conferir.mjs` (= `node acervo/objetos/dente/conferir.mjs --dente dente-46`) → `secoes/acesso/conferencia.md`, **todas as conferências passaram**:
  - linhas centrais MV / ML / D: 14,07 / 14,22 / 13,06 mm (desde o ajuste das raízes de 2026-11-28), a ≤ 0,04 mm do eixo desenhado (as mesmas do 36);
  - §7, canal preparado (25/.08): paredes remanescentes, perfuração, trajetória, cortes e morph — os mesmos números do 36 (ficha do 36, "Canal PREPARADO"), nenhuma parede abaixo do critério;
  - 26 contornos de polpa nos cortes com acesso: "nada a apontar" no critério do snapshot;
  - paredes: lateral ≥ 2,26 mm até as faces axiais (36: 2,20), assoalho 2,35 mm até a furca (36: 2,38) — a malha do 46 não é vértice a vértice a do 36 (a grade não é simétrica em x), daí os centésimos;
  - entradas MV, ML e D visíveis de oclusal (13/13 raios cada); o resto do dente não muda com o acesso; abertura progressiva ok.
- Lima no canal MV do 46: `node acervo/objetos/lima-niti/conferir.mjs --dente dente-46` → `../lima-niti/secoes/conferencia-dente-46.md` (vértices fora do espaço livre, folga, ponta na polpa, cortes com `geometria.py`).

## Malhas pré-geradas

`nucleo/cache/dente-46.padrao.malha.js`, `.ultra.malha.js`, `dente-46.acesso.padrao.malha.js`, `.acesso.ultra.malha.js` e `dente-46.preparo.padrao.malha.js`, `.preparo.ultra.malha.js` (`node acervo/ferramentas/pregerar-malha.mjs dente-46 --saida acervo/nucleo/cache [--preparar acesso-corte --sufixo acesso | --antes acesso-corte --preparar preparo-corte --sufixo preparo]`). A chave é a impressão digital do campo do 46 (outra que a do 36).

## O que o autor deve conferir antes de "conferido"

1. Tudo o que está na lista do 36 (cúspides, raízes, câmara, canais, esmalte, JAC, acesso, linhas centrais) — é a mesma forma.
2. ~~Que o espelho exato serve para a aula~~ — conferido pelo autor em 2026-11-27: serve.
3. As prévias: mesial à direita na vista vestibular; na oclusal, cúspides ML e DL do lado lingual (em cima, com a vestibular para baixo).

## API

A mesma do dente-36 (veja a ficha dele): `poses`, `pose`, `abrir(t)`, `canais` (MV, ML, D), `esfera(pose)`, `ancoras`, `cortar(plano)`, `medidas`, `info`, `preparar(nome)`.

```js
const d46 = SlidexAcervo.objetos['dente-46'].criar(THREE, { qualidade: 'ultra' | 'padrao' });
scene.add(d46.grupo);
d46.pose('acesso-corte');
const lima = SlidexAcervo.objetos['lima-niti'].criar(THREE, { tamanho: 15, conicidade: 0.04, cursor: false });   // canal natural
// canal preparado: d46.preparar('preparo-corte'); d46.pose('acesso-corte-preparado'); lima com { variante: '25/.08' }
d46.modelo.add(lima.grupo);                                  // coordenadas do modelo do 46
lima.seguir(d46.canais.MV, { profundidade: 0, acima: 9 });
lima.pose({ profundidade: 1, motor: 1 });
// o mesmo por meio do gerador: SlidexAcervo.dente.criarDente(THREE, '46', { qualidade })
```

Grampo e lençol: `{ dente: SlidexAcervo.objetos['dente-46'] }` ajusta ao colo do 46. **Limitação:** o grampo é construído com o arco "pela distal" em +x (convenção do 36); no 46 ele sai do lado mesial. Para o 46, por enquanto, use o grampo sobre o 36 ou confira a vista.
