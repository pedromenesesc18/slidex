# seringa-carpule · seringa carpule com aspiração, tubete de 1,8 mL e agulha

**Nível:** piloto (medidas conferidas por QA automático sobre a malha; falta a conferência do autor).
**Arquivo:** `seringa-carpule.js` (script clássico; precisa de `../../nucleo/nucleo.js` e `../../materiais/instrumentos.js`).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca (nenhum rótulo no tubete).
**Base:** o kit carpule de uma aula anterior (seringa, tubete e agulhas em peças simples de three.js), refeito do zero no padrão ultra do acervo: medidas de norma, corpo por campo de distância, peças de torno com bisel em todas as arestas, rosca e estrias de verdade, vidro com refração.

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a qualidade real só aparece numa GPU): `previas/montada.png`, `previas/explodida.png`, `previas/carregando.png`, `previas/aspirando.png`, `previas/tubete.png`, `previas/agulhas.png`, `previas/bisel.png`.

## O que mostra

- **Corpo** de aço (campo de distância → malha, como o dente): tubo com **janela de carga** voltada para a frente (+z) e **visor** estreito atrás, parede da frente com cone, **empunhadura de duas asas** com apoio côncavo dos dedos, frisos no colar; todas as bordas arredondadas. **Bico rosqueado** (rosca de passo 0,6 mm) onde a agulha se atarraxa.
- **Haste do êmbolo** com **arpão** (ponta farpada que crava na borracha), colar e **anel de polegar** (toro achatado).
- **Tubete**: vidro com a solução (um sólido transparente: o cilindro cheio funciona como lente), **êmbolo de borracha** com três anéis de vedação (recuado ~1,2 mm na boca), **selo de alumínio** cravado sob o colar com furo central e **diafragma**.
- **Agulha**: cânula de aço com **bisel** na ponta e **ponta traseira** em bisel (fura o diafragma), luz (lúmen) aberta, **canhão** plástico com estrias e rosca interna, na cor do calibre. Duas agulhas no objeto: a montada (`agulha`, `calibre`) e a alternativa (pose `agulhas`).
- **Refluxo**: fios de sangue que nascem na ponta traseira da agulha, dentro do gargalo, e entram na solução enrolando (crescem com `estado.refluxo`).

## Poses

| Pose | O que faz |
|---|---|
| `montada` | tudo no lugar: diafragma furado pela ponta traseira, arpão cravado no êmbolo |
| `explodida` | a haste recua, o tubete sobe para fora da janela, a agulha desrosqueia (gira enquanto sai) |
| `carregando` | haste puxada; o tubete inclinado, entrando pela janela (o fundo já dentro, a frente fora) |
| `aspirando` | o arpão puxa o êmbolo 2,4 mm; depois sobe o refluxo de sangue no tubete |
| `agulhas` | a seringa sai; as duas agulhas lado a lado (longa 27 G cinza, curta 30 G amarela) |

As transições têm ordem: **montando** (de `carregando`/`explodida` para `montada`) o tubete entra pela janela, avança (a agulha fura o diafragma) e só então o arpão crava; **desmontando**, o contrário. `pose()` devolve a duração total.

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Cilindro de vidro: Ø externo / Ø interno | 8,65 ± 0,1 / 6,85 ± 0,1 mm | **ISO 11040-1:2015**, fig. 1 |
| Comprimento do cilindro (1,7/1,8 mL) | 62,4 ± 0,4 mm | **ISO 11040-1:2015** |
| Colar / gargalo / boca | Ø 7,15 ± 0,2 / Ø 5,5 ± 0,25 / Ø 3,15 ± 0,15 mm; colar 2,9 mm; gargalo 5 mm | **ISO 11040-1:2015** |
| Volume da solução | 1,78 mL **calculado** pelo perfil interno (êmbolo → gargalo) | conferência (nominal 1,8 mL) |
| Selo de alumínio, diafragma, êmbolo (7,95 mm, 3 anéis) | — | forma desenhada |
| Cânula 27 G | Ø 0,400–0,420 mm (malha 0,41); Ø interno ≥ 0,184 (malha 0,197) | **ISO 9626:2016** (parede normal) |
| Cânula 30 G | Ø 0,298–0,320 mm (malha 0,309); Ø interno ≥ 0,133 (malha 0,148) | **ISO 9626:2016** (parede normal) |
| Comprimento da agulha | longa 32 mm · curta 20 mm | comprimentos usuais (Malamed, *Handbook of Local Anesthesia*) — **não** é número de norma |
| Cor do canhão | 27 G cinza · 30 G amarelo | **ISO 6009** (código de cores de agulhas hipodérmicas) — **conferir**: fabricantes de agulha odontológica podem usar outra cor |
| Bisel | 15° (comprimento ≈ Ø/tan 15°) | forma desenhada |
| Corpo: Ø 11,2 externo / 9,4 interno, janela (meia-abertura 72°), visor, asas (32 mm), haste Ø 2,9, anel Ø ~22 mm, rosca do bico (passo 0,6) | — | forma desenhada (a ISO 9997 especifica seringas de tubete, mas o texto é pago; nada medido dela) |
| Conjunto montado | ~175 mm (anel → ponta da agulha longa) | resultado da forma |

## Conferências feitas (automáticas)

`node acervo/objetos/seringa-carpule/conferir.mjs` → `secoes/conferencia.md` (mede a **malha**):

- Tubete: Ø externo 8,650, comprimento 62,400, gargalo 5,500, colar 7,150, êmbolo = Ø interno 6,850 — todos dentro da tolerância da ISO 11040-1; volume da solução 1,78 mL (nominal 1,8).
- Encaixes (montada): o vidro não toca o corpo (folga mínima 0,375 mm, pelo campo de distância do corpo); o selo também não (0,15 mm); a corda da janela (8,94 mm) é maior que o tubete (8,65): ele passa; a ponta traseira da agulha atravessa o diafragma e fica 2,2 mm dentro do gargalo, cabendo na boca; o arpão crava 3 mm na borracha (de 7,95).
- Aspiração: o êmbolo recua exatamente com o arpão (−2,4 mm).
- Agulhas 27 G e 30 G: Ø externo e interno dentro da ISO 9626; comprimento exposto 31,92 / 19,92 mm (medido do bico do canhão); bisel 1,52 / 1,14 mm.
- `scripts/geometria.py` (QA de anatomia) não se aplica: não é objeto anatômico.

## O que o autor deve conferir antes de "conferido"

1. Desenho do corpo (janela de carga, visor, empunhadura de asas, anel) — é uma seringa genérica de refluxo com arpão; se o modelo da clínica for outro (anel aberto, empunhadura em anel), é opção a criar.
2. Cores dos canhões (ISO 6009 × a marca que o autor usa) e comprimentos das agulhas.
3. Cor do êmbolo de borracha e do selo (opções `corEmbolo`, `corSelo`).
4. O aspecto do refluxo (fios enrolados de sangue entrando a partir do gargalo).
5. Sequência de carga (tubete entra pela janela inclinado, depois avança e o arpão crava).

## API

```js
const s = SlidexAcervo.objetos['seringa-carpule'].criar(THREE, {
  qualidade: 'ultra' | 'padrao', agulha: 'longa' | 'curta', calibre: 27 | 30, corEmbolo, corSelo,
});
scene.add(s.grupo);
s.pose('aspirando');                         // → segundos (montada, explodida, carregando, aspirando, agulhas)
onFrame((t, now, dt) => s.atualizar(dt));
s.enquadramento('tubete')                    // { alvo, raio } (montada, explodida, carregando, aspirando, tubete, agulhas)
s.ancoras.corpo / janela / empunhadura / bico / arpao / haste / anel / tubete / vidro / solucao / rolha / selo / diafragma / refluxo / canhao / agulha / bisel / pontaTraseira / agulhaAlt
s.partes.corpo / bico / arpao / haste / anel / vidro / rolha / selo / diafragma / canhao / canula / refluxo …
s.grupos.seringa / haste / tubete / rolha / agulha / agulhaAlt   // para coreografias próprias
s.estado  // emb, rolha, tx, ty, tz, tr, ax, ay, agiro, refluxo, agulhas, giro, velGiro
```

Coordenadas: mm, eixo da seringa = +x (agulha para +x), +y para cima, janela de carga para +z (câmera de frente vê o tubete); grupo centralizado no meio do conjunto montado.
Desempenho (CPU): ultra ~1,7 s (corpo por campo, passo 0,12 mm; ~1,1 milhão de triângulos), padrão ~0,8 s (~560 mil). O corpo é o que pesa: dá para pré-gerar com `acervo/ferramentas/pregerar-malha.mjs` quando o integrador ligar a seringa ao cache.

**Luz no deck:** aço polido + vidro: `render.instalar(api, { bloom: { limiar: 4, forca: 0.14 } })` e `luz.niveis({ recorte: 0.55 })`. O vidro (transmissão) não projeta sombra (`castShadow = false`).

## Cena de demonstração

Deck da família: slide 4 "Seringa carpule", 5 passos — montada → explodida (a agulha desrosqueia) → carga (o tubete entra pela janela) → encaixe (diafragma furado, arpão cravado) → aspiração (o arpão puxa o êmbolo e sobe o refluxo); slide 5 "Tubete de 1,8 mL" (rótulos: êmbolo, vidro Ø 8,65, refluxo, selo e diafragma); slide 6 "Duas agulhas" (longa 27 G, curta 30 G).
