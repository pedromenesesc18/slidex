# lima-niti · lima endodôntica de NiTi (rotatória / reciprocante)

**Nível:** piloto (medidas conferidas por QA automático sobre a malha; falta a conferência do autor).
**Arquivo:** `lima-niti.js` (script clássico; precisa de `../../materiais/instrumentos.js`; usa `../../nucleo/nucleo.js` para o bloco de canal simulado, se carregado; `seguir` precisa dele: o trilho do núcleo).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural. Nenhuma marca: a lima é genérica (sem nome, sem anel de fabricante).

![prévia](previa.png)

Prévias (ultra, capturadas no SwiftShader, sem GPU — servem para conferir forma e composição; o acabamento ultra de verdade só aparece numa GPU): `previas/inteira.png`, `previas/ponta.png`, `previas/girando.png`, `previas/curvada.png`, `previas/fraturada.png`, `previas/fragmento.png` (fratura por torção, hélice destorcida), `previas/variantes-S-dourada.png` (seção em S, NiTi dourada, hélice à esquerda), `previas/variante-azul.png` (30/.04 azul), `previas/canal-36-MV.png` e `previas/canal-36-D.png` (15/.04 seguindo os canais MV e D do dente-36, no corte do acesso).

## O que mostra

- **Parte ativa** com hélice: uma **seção transversal** (triangular convexa, em S ou quadrada — `secao`) varrida ao longo do eixo, girando pela hélice; as **arestas de corte** são os cantos da seção (normais duras: o brilho corre pela aresta). Diâmetro do envelope pela norma (D0, conicidade), **passo variável** (menor na ponta, maior perto da haste), hélice à direita ou à esquerda.
- **Ponta inativa**: cone de 75° com nariz arredondado; as arestas somem antes da ponta (a seção vira círculo).
- **Saída da retífica** (run-out) para a **haste** lisa, **cabo** de contra-ângulo (empunhadura plástica com o **anel de cor ISO** do tamanho e anéis de conicidade, haste de trava Ø 2,35 mm com ranhura e chanfro plano) e **cursor de silicone** (com ponta de orientação em gota).
- **Cores de tratamento térmico**: `natural`, `dourado`, `azul` (camada de óxido = iridescência de filme fino sobre o metal, não pigmento).
- **Canal simulado**: bloco de resina transparente com um canal curvo (raio e ângulo por opção) para as poses dentro do canal.

## Poses

| Pose | O que faz |
|---|---|
| `inteira` | lima reta, parada |
| `ponta` | igual a `inteira` (o enquadramento sugerido fecha na ponta) |
| `girando` | motor em rotação contínua (corte: sentido horário visto do cabo para hélice à direita), em câmera lenta (`rpmVisual`, 40 por padrão) |
| `reciprocando` | motor em reciprocação: corte 150°, alívio 30° (opção `reciprocacao: { corte, alivio }`; valores de exemplo, não de aula) |
| `curvada` | dentro do canal simulado: o eixo segue o arco (raio 5 mm, 60° por padrão) na região apical |
| `curvada-girando` | dentro do canal, girando: a seção gira no próprio eixo enquanto o eixo continua curvo |
| `fraturada` | dentro do canal: o fragmento fica retido na curva e o restante sobe pelo canal |
| `fragmento` | fora do canal: as duas partes afastadas, faces de fratura à mostra |

## Seguir um canal qualquer (`seguir`)

`lima.seguir(curva, { profundidade, ct, recuo, acima, retoAte })` deforma a parte ativa ao longo de uma **linha central 3D qualquer** (pontos em mm, da entrada para o forame; ou um canal do dente-36, `dente.canais.MV`), com a **hélice girando em volta do eixo curvo**: cada seção é posta num referencial que não torce ao longo da curva (rotation-minimizing frame) e girada de `estado.rot`. A matemática é a do **trilho do núcleo** (`SlidexAcervo.nucleo.trilho`, a mesma que cone, espaçador e agulha usam; `lima.seguindo.trilho` devolve o trilho em uso). A rotação e a reciprocação continuam iguais (o curso maior da reciprocação no sentido de corte da rotação). Acima da entrada, a lima continua **reta**, com a haste e o cabo, na direção do trecho do canal logo abaixo da entrada (os primeiros `retoAte` = 0,6 mm da curva são o funil da entrada, onde o centro da seção escorrega para a câmara: a lima não o segue).

- `profundidade` 0..1 (`estado.profundidade`, animável com `pose({ profundidade: 1 })`): a ponta vai de `acima` mm sobre a entrada até o **comprimento de trabalho** `ct` (padrão: comprimento da curva − `recuo`, `recuo` = 1 mm).
- Coordenadas: as da curva. Pendure `lima.grupo` no mesmo espaço (para os canais do dente-36: `dente.modelo.add(lima.grupo)`). No modo seguir, o giro de vitrine e o canal simulado ficam desligados. `seguir(null)` volta ao normal.

**Tamanho que cabe no canal do dente-36** (canal não preparado do modelo; conferência sobre o envelope D/2 no comprimento de trabalho, canal − 1 mm):

| Lima (ISO 3630-1) | MV | ML | D | Cabe nos três |
|---|---|---|---|---|
| 15/.02 | 0,082 | 0,082 | 0,097 | sim |
| **15/.04 (escolhida)** | **0,058** | **0,057** | **0,097** | **sim** |
| 20/.02 | 0,056 | 0,056 | 0,070 | sim |
| 20/.04 | −0,006 | 0,031 | 0,069 | não |
| 25/.04 · 25/.06 (padrão do objeto) | −0,028 · −0,144 | −0,011 · −0,128 | 0,041 · −0,024 | não |

Folga mínima em mm (negativa = entra na dentina), com as raízes do 36 ajustadas em 2026-11-28 (canais mais curvos: a 20/.04 deixou de caber). **Escolha: 15/.04**, a maior conicidade que cabe com folga nos três canais e não "encosta" no corte longitudinal (critério do snapshot: a 20/.04 fica a 0,04 mm da parede, abaixo do que o critério aceita como parede); a conicidade .04 acompanha a do canal do modelo. A 25/.06 padrão do objeto **não cabe** no canal do modelo sem preparo.

## Lima 25/.08 e o canal PREPARADO (decisão do autor, 2026-11-28)

> "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." — o autor, 2026-11-28.

A 25/.08 não cabe no canal **natural** do modelo (tabela acima); com ela o canal tem de estar **preparado**. O gerador de dente agora tem o canal preparado (`dente.preparar('preparo-corte')`, poses `acesso-preparado` / `acesso-corte-preparado`, `dente.preparo(t)`; ficha do `dente-36`): o canal natural unido ao **volume desta lima** com a ponta no CT, ao longo do mesmo trilho. Por isso a lima e o preparo usam **a mesma fórmula de envelope** (`internos.raio` = `envelopeLima` do gerador; diferença medida: 0).

- **Opção**: `criar(THREE, { variante: '25/.08' })` = `{ tamanho: 25, conicidade: 0.08, diametroMax: 1.2 }` (`variantes` no módulo). Cor ISO do 25: vermelho (tabela da família, ISO 3630-1).
- **O que o modelo assume**: conicidade **constante** .08 (D = 0,25 + 0,08·y) na parte ativa de 16 mm, como as limas de conicidade única 25/.08 (ex.: a TF 25/.08 do catálogo Kerr, ref. 3 abaixo), **limitada a Ø 1,2 mm** (`diametroMax`, forma desenhada já usada pela lima: o D16 nominal seria 1,53 mm). As reciprocantes 25/.08 do mercado têm conicidade **regressiva/variável**: .08 só nos ~3 mm apicais e menor acima (R25: "regressive taper .08", Ø 1,05 mm a 16 mm; WaveOne Primary: 8 % de D1 a D3 e decrescente de D4 a D16 — refs. 1 e 2). O modelo não copia nenhuma delas (nada de marca); a parte apical é igual (D0 0,25, .08), o terço coronal da 25/.08 do modelo é mais largo que o de uma reciprocante — **para o autor conferir**.
- **Conferido** (`conferir.mjs`, seção "No canal PREPARADO", 36 e 46): a 25/.08 (ultra) em MV, ML e D, profundidades 0,5 / 0,75 / 1 e três giros: **0 vértices** em esmalte ou dentina do dente preparado; ponta (1 mm) no canal; **ponta no CT** (0,000 mm); o CT da lima = o do preparo. Cortes com `geometria.py`: lima dentro do canal preparado (0 % fora) com folga de ~0,01 mm (a folga do preparo, no raio): ela **encosta** na parede do canal que ela mesma preparou — por isso o critério do snapshot ali é informativo (como na obturação).

| # | Referência (25/.08) | O que dá |
|---|---|---|
| 1 | Dentsply Sirona — família Reciproc / Reciproc Blue: <https://www.dentsplysirona.com/en-gb/explore/endodontics/brands/reciproc-family.html> | R25: ponta 0,25 mm, "regressive taper .08"; 21, 25 e 31 mm; cones de papel e de guta "dedicados" |
| 2 | Feitosa et al., *Braz Dent Sci* 27(3):e4270, 2024 (CC BY): <https://doi.org/10.4322/bds.2024.e4270> | ProTaper Gold F2 e Reciproc Blue R25 (#25/.08, conicidade variável) e os cones de guta correspondentes (do fabricante e de três marcas); ISO 6877: ±0,05 mm até o #25 |
| 3 | Kerr Dental, catálogo de endodontia (Twisted File): <https://online.flippingbook.com/view/719427474/18-19/> | TF 25/.08 (conicidade única), 23 e 27 mm |

`pose(nome, { instantaneo, duracao })` devolve a duração; `atualizar(dt)` anima. `estado.velGiro` = giro de vitrine; `estado.rot` = giro da lima no próprio eixo.

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor (padrão 25/.06) | Origem |
|---|---|---|
| D0 (diâmetro na ponta da parte ativa) | tamanho/100 = 0,25 mm | **ISO 3630-1** |
| Conicidade | 0,06 mm/mm (opção .02–.08) | **ISO 3630-1** (designação de conicidade) |
| D16 | D0 + 16 × conicidade = 1,21 → limitado a 1,20 mm (`diametroMax`) | ISO 3630-1 + forma desenhada (limite de diâmetro) |
| Parte ativa | 16 mm | **ISO 3630-1** (instrumentos .02); nas NiTi é forma desenhada |
| Comprimento (ponta → cabo) | 21, 25 ou 31 mm | **ISO 3630-1** (comprimentos usuais) |
| Ângulo da ponta | 75° (nariz Ø 0,3·R0) | **ISO 3630-1** (75° ± 15°) |
| Cor do cabo/anel | 25 = vermelho (06 rosa, 08 cinza, 10 roxo, 15 branco, 20 amarelo, 25 vermelho, 30 azul, 35 verde, 40 preto, repete) | **ISO 3630-1** (código de cores) |
| Haste de trava (contra-ângulo) | Ø 2,35 mm | **ISO 1797** (haste de trava para contra-ângulo, Ø 2,35 mm — conferir a designação de tipo); ranhura e chanfro: forma desenhada |
| Passo da hélice | 1,6 → 4,8 mm por volta (ângulo de hélice ~27° na ponta → ~38° em D16) | forma desenhada |
| Seção transversal | triangular convexa (lados em arco, meio do lado a 0,75·R), em S ou quadrada por opção | forma desenhada (genérica, sem copiar marca) |
| Saída da retífica, haste (Ø 1,2), empunhadura (Ø 3,2), cursor (Ø 3,8 × 0,9) | — | forma desenhada |
| Anéis de conicidade | 1 anel por .02 | convenção desenhada (**não** é norma: cada fabricante usa a sua) |
| Canal simulado | raio 5 mm, 60° | forma desenhada (opção `canal: { raio, angulo }`) |
| Fratura | a 3 mm da ponta; `tipo: 'flexao'` (face plana) ou `'torcao'` (hélice destorcida perto da quebra) | forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula. São esses os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/lima-niti/conferir.mjs` → `secoes/conferencia.md` (mede a **malha gerada**, não os parâmetros; seis casos, NiTi e K):

- **D0, D16 e conicidade** medidos na malha batem com a ISO 3630-1 (±0,01 mm) em 25/.06, 40/.04, 20/.08 (limitada a Ø 1,2), K 25/.02 e K 15/.02.
- **Ângulo da ponta** medido no trecho cônico: 73–76° (norma: 75° ± 15°).
- **Número de arestas** medido numa seção: 3 (triangular), 2 (S), 4 (quadrada).
- **Ângulo de hélice** medido: cresce da ponta para a haste (passo variável).
- **Dentro do canal**: na pose `curvada`, todos os vértices da parte ativa ficam dentro do canal simulado (folga mínima ~0,10 mm): a deformação segue o eixo do canal, sem atravessar a parede — o mesmo critério "nada sai pela parede" do 36.
- Seções transversais para olhar: `secoes/secao-triangular.png`, `secoes/secao-S.png`, `secoes/secao-quadrada.png`.
- `scripts/geometria.py` (QA de anatomia) não se aplica à lima sozinha: não é objeto anatômico.
- **Seguindo os canais do 36** (15/.04, malha ultra): em MV, ML e D, profundidades 0 a 1 e dois giros, **nenhum vértice** da parte ativa, da haste ou do cabo em esmalte ou dentina (a lima passa pela cavidade de acesso e fica no espaço do canal); a ponta (1 mm) dentro da polpa em todo o trajeto; folga mínima no comprimento de trabalho 0,035 mm (MV), 0,057 (ML), 0,096 (D) (raízes de 2026-11-28; no corte longitudinal de um canal curvo o plano pega outro trecho do canal como anel à parte: a conferência usa o anel que contém a lima). Cortes perpendiculares (ponta e meio) e longitudinal (plano do canal) com `geometria.py checar`: lima dentro do canal, **critério do snapshot: nada a apontar** em todos (`secoes/canal-36-*.png`). Camadas, regras e cortes pelo módulo comum `../../ferramentas/encaixe.mjs`.

- **Sentido de giro (2026-11-28, L-2026-11-27-05)**: no fim do `conferir.mjs`, o sinal de Δθ medido na MALHA (cabo e parte ativa, visto do cabo; horário = negativo), quadro a quadro (1/240 s), contra o sentido de corte tirado da HÉLICE medida na parte ativa (à direita → horário; à esquerda → anti-horário). Rotação: todo quadro no sentido de corte. Reciprocação: curso maior no sentido de corte (148° medido, 150° no objeto), menor no contrário (28°/30°), líquido ~120° por ciclo no sentido de corte — livre e no canal MV, para a hélice à direita e à esquerda. `--simular-erro sentido` inverte o sinal: 12 falhas (código 1).

## O que o autor deve conferir antes de "conferido"

1. Perfil da seção (triangular convexa, S) e profundidade dos canais da hélice.
2. Passo/ângulo de hélice (1,6 → 4,8 mm por volta) e o aspecto da ponta inativa.
3. Cabo de contra-ângulo (proporções, anel ISO, anéis de conicidade) e cursor.
4. Cores dourada e azul do tratamento térmico.
5. Canal simulado (raio 5 mm, 60°) e posição da fratura (3 mm da ponta); destorção na fratura por torção.
6. Sentido de corte e ângulos da reciprocação (150°/30° são exemplo; mude por opção).
7. **Seguindo o canal do 36:** no canal NATURAL cabe a 15/.04; a aula e as cenas usam a **25/.08 no canal PREPARADO** (decisão do autor de 2026-11-28); comprimento de trabalho = canal − 1 mm (o recuo é escolha de desenho: o autor define o CT), direção da lima acima da entrada (a do canal logo abaixo da entrada, derivada do modelo).
8. **25/.08 de conicidade constante** limitada a Ø 1,2 mm (as reciprocantes do mercado têm conicidade regressiva acima dos 3 mm apicais): manter a constante ou desenhar uma variável (mudaria a lima, o cone e o preparo juntos)?

## Decisões do autor

- **2026-11-28 — lima e cone iguais, 25/.08**: "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." → `variante: '25/.08'`, o canal preparado do gerador de dente é o volume desta lima no CT, o cone de guta 25/.08 tem a mesma forma (ficha do `cone-guta`), e as cenas de instrumentação e obturação usam os dois.

## API

```js
const lima = SlidexAcervo.objetos['lima-niti'].criar(THREE, {
  qualidade: 'ultra' | 'padrao', tamanho: 25, conicidade: 0.06, comprimento: 25, parteAtiva: 16,
  secao: 'triangular' | 'S' | 'quadrada', passo: [1.6, 4.8], helice: 'direita' | 'esquerda',
  cor: 'natural' | 'dourado' | 'azul', diametroMax: 1.2, motor: 'rotacao' | 'reciprocacao', variante: '25/.08',
  reciprocacao: { corte: 150, alivio: 30 }, rpmVisual: 40, cursor: { posicao: 19, cor } | false,
  canal: { raio: 5, angulo: 60 }, fratura: { posicao: 3, tipo: 'flexao' | 'torcao' },
});
scene.add(lima.grupo);
lima.pose('curvada-girando');               // → segundos
// no canal do 36 (dente-36 carregado; dente na pose 'acesso' ou 'acesso-corte'):
dente.modelo.add(lima.grupo);
lima.seguir(dente.canais.MV, { profundidade: 0, acima: 9, recuo: 1 });   // → { comprimento, ct, recuo, acima }
lima.pose({ profundidade: 1, motor: 1, modo: 'rotacao' }, { duracaoEntrada: 3 });
onFrame((t, now, dt) => lima.atualizar(dt));
lima.enquadramento('ponta')                 // { alvo: [x, y, z], raio } para a câmera do deck
lima.ancoras.ponta / d0 / d16 / parteAtiva / haste / cabo / cursor / fratura / fragmento / canal / curva
lima.partes.parteAtiva / haste / cabo / encaixe / anelIso / aneisConicidade / cursor / bloco / canal / fragmento / restante …
lima.medidas, lima.info  // triângulos (ultra ~670 mil, só ~1/3 visível por vez; padrão ~270 mil), ms
```

Coordenadas: mm, eixo da lima = +y, ponta para baixo; o grupo é centralizado no meio da peça (ponta → topo do cabo). Para deitar na diagonal, gire um grupo pai (`rotation.z`), como no deck de demonstração.

**Luz no deck:** metal polido tem brilho especular muito acima do branco; use `render.instalar(api, { bloom: { limiar: 4, forca: 0.14 } })` e `luz.niveis({ recorte: 0.55 })`, senão o bloom vira névoa em volta da lima. Close da ponta: `camera.near` ≤ 1 mm.

## Cena de demonstração

Deck da família (scratchpad do QA): slide 1 "Lima de NiTi", 5 passos — recorte (silhueta no escuro) → luz (gira) → ponta (close) → rotação (motor) → canal (curvada, girando dentro do bloco); slide 2 "Fratura", 2 passos — retida no canal → fragmento fora. Cena: `assets/cena-instrumentos.js` do deck.
