# Acervo 3D · itens externos (de terceiros)

Esta pasta guarda **formas de terceiros** — escaneamentos reais (micro-CT, CT) e, quando a cena pedir, objetos de cenário — **cada um com a sua licença**, confirmada na página de origem e registrada com crédito. Fica **separada do núcleo aberto** do acervo (`objetos/`, `nucleo/`, `materiais/`…) para poder sair inteira se um dia o plugin for aberto: o resto do acervo não depende de nada daqui.

Uso combinado com o autor: **pessoal** (repositório privado, aulas dele). Por isso CC0, domínio público, CC BY, CC BY-SA e CC BY-NC são aceitáveis aqui — mas só com a licença lida na página, crédito no `LICENCA.md` do item e **crédito no slide** que mostrar o item. Nada com marca-d'água; nada que identifique paciente.

| Arquivo | O que é |
|---|---|
| [`LEVANTAMENTO.md`](LEVANTAMENTO.md) | o que existe por aí (dentes de micro-CT, anatomia, cenário), licença lida, se baixa, tamanho, triângulos, ranking e o que precisa de token/conta |
| [`COMPARACAO-36.md`](COMPARACAO-36.md) | a polpa de um 36 real contra a do nosso `dente-36`, com números e imagens (`comparacao-36/`) |
| `externo.js` | a **máquina comum** dos itens: campo amostrado → núcleo do acervo (ela vai embutida no módulo de cada item) |
| `comparar-36.mjs` | o script da comparação (alinhamento ICP + medidas por fatias + "a polpa real dentro do nosso dente") |
| `<id>/` | um item: `<id>.js`, malhas pré-geradas, `LICENCA.md`, `ficha.md`, `catalogo.entrada.json`, `importacao.json`, `previa.png`, `previas/`, `secoes/` |

## Itens

| Item | O que é | Licença · crédito | Malha pré-gerada | Nível |
|---|---|---|---|---|
| [`canais-36-b2`](canais-36-b2/ficha.md) | Sistema de canais de um 36 real (micro-CT), 3 canais | CC BY 4.0 · Casper Jonker (University of Pretoria) | padrao, ultra | externo |
| [`canais-36-a1`](canais-36-a1/ficha.md) | Sistema de canais de um 36 real (micro-CT), 2 canais | CC BY 4.0 · Casper Jonker (University of Pretoria) | padrao, ultra | externo |
| [`canais-36-radix`](canais-36-radix/ficha.md) | Sistema de canais de um 36 real com radix entomolaris | CC BY 4.0 · Casper Jonker (University of Pretoria) | padrao, ultra | externo |

As entradas de catálogo estão em `<id>/catalogo.entrada.json` (com `"origem": "externo"`, `"nivel": "externo"`, `"licenca"`, `"credito"`, `"fonte"`), prontas para entrar no `catalogo.json`. Enquanto não entram, `ferramentas/previa.mjs objeto <id>` já acha o item por esse arquivo.

## O nível "externo"

Ao lado de `rascunho`, `piloto` e `conferido`, **`externo`** quer dizer: **forma real escaneada ou de terceiros, não procedural**. Consequências:

- a anatomia é a de **um indivíduo**, não uma média de tabela — serve para mostrar variação real e achar forma implausível nos nossos modelos, não para "a forma do dente";
- não tem as poses do gerador (acesso, abertura, canais como linhas centrais, explodido…) a menos que derivadas do próprio dado; tem `inteiro`, `corte-longitudinal`, `corte-transversal` e `raiox` (dente) ou `acesa` (só polpa);
- **nenhuma estrutura interna é inventada**: se o dado só tem a polpa, o objeto é a polpa; se só tem a superfície externa, o corte mostra um sólido de uma cor só e isso vai na ficha;
- o nível sobe para "conferido" do mesmo jeito: o autor olha e registra na ficha.

## Padrão de qualidade (o mesmo do acervo)

Um item externo **não entra como malha crua**. O caminho padrão do importador é **malha → campo de distância → núcleo**:

1. **Limpeza**: solda de vértices, triângulos degenerados e duplicados fora, componentes soltos pequenos fora (poeira de escaneamento), relatório de bordas abertas e arestas não-manifold.
2. **Campo de distância com sinal** numa grade fina (0,05 mm em dentes): distância exata aos triângulos numa faixa fina + propagação do ponto mais próximo até ± `faixa`; **sinal por paridade de raios nos três eixos com voto** (aguenta buracos pequenos: a linha que atravessa um buraco não vota). Suavização gaussiana opcional (`--suavizar`) para ruído/degrau de voxel. Guardado em 8 bits e compactado (deflate), **dentro do módulo**.
3. **Núcleo do acervo**: interpolação por B-spline cúbica (gradiente contínuo, sem faceta de grade no reflexo) e `nucleo.malhar` (surface nets adaptativo, vértices projetados, normais do gradiente). Ganha de graça: **ultra/padrão** com malhas pré-geradas, cavidade "assada", cache (embutida → IndexedDB), `cortar(plano)` com **tampa pintada pelo campo**, camadas.
4. **Materiais e luz do acervo** (`materiais.js`: esmalte, dentina, polpa, osso…; `luz/estudio.js`; `render.instalar`), nunca a cor/textura "pintada" do arquivo.
5. **Paridade**: prévia ao lado do nosso 36 (ou de um objeto da mesma família) com a mesma luz, câmera e preset, e um corte. Se não parecer do mesmo acervo, não está pronto (`comparacao-36/lado-a-lado.png`, `corte-mesma-luz.png`).
6. **Ficha** no formato das nossas, com medidas tiradas do próprio dado, o que mudou, licença e o que conferir.

Dado pobre demais (malha de poucos milhares de triângulos, sem coroa, com marca-d'água) fica **só no levantamento**, com o motivo.

## Importar

```bash
# dente com camadas reais (micro-CT segmentado): esmalte = dente − dentina, corpo = dentina − polpa
node acervo/ferramentas/importar.mjs dente.stl --id molar-x --tipo dente \
  --partes dente=dente.stl,dentina=dentina.stl,polpa=polpa.stl \
  --licenca "CC BY 4.0" --autor "…" --fonte https://… --nome "…"

# só a polpa (sistema de canais), como os itens desta pasta
node acervo/ferramentas/importar.mjs B2.glb --id canais-36-b2 --partes polpa=0 --suavizar 0.02 \
  --licenca "CC BY 4.0" --autor "Casper Jonker (University of Pretoria)" --fonte https://doi.org/10.25403/UPresearchdata.25922332

# alinhar ao referencial do 36 (opcional): rode o comparar-36 num ensaio e passe a matriz
node acervo/ferramentas/importar.mjs B2.glb --id t-b2 --partes polpa=0 --sem-malhas --saida /tmp/ensaio
node acervo/externos/comparar-36.mjs t-b2 --modulo <caminho relativo a acervo/>/t-b2.js --saida /tmp/ensaio/comp.json
#   → T.R do comp.json, linha a linha, em --rotacao r00,r01,…,r22 na importação de verdade
```

Opções principais: `--partes nome=malha[@material]` (malha = índice, nome ou outro arquivo; material da biblioteca), `--tipo camadas|dente`, `--escala mm|cm|m|auto`, `--alvo-mm L` (comprimento em y), `--orientar pca|nao`, `--cima largura|massa` (que ponta vai para cima: a coroa é a mais larga; a câmara pulpar, a de mais área), `--virar`, `--espelhar-x`, `--girar rx,ry,rz`, `--rotacao` (3×3), `--passo-campo` (0,05), `--faixa` (0,8), `--suavizar` (0), `--min-componente` (0,002 da área), `--ultra`/`--padrao` (passo da malha: 0,05/0,08), `--corte-y`, `--saida` (ensaio fora do acervo), `--sem-malhas`, `--data`.

O importador lê **GLB/glTF** (sem Draco/meshopt: descomprima antes), **OBJ**, **STL** (binário/ASCII) e **PLY** (ASCII/binário) com parsers próprios: nada do arquivo é executado. Arquivos brutos baixados ficam **fora do repositório** (no scratchpad); no repositório só o resultado reduzido (cada item aqui tem ~2 MB de módulo + ~2 MB de malhas pré-geradas + prévias).

Ele grava `externos/<id>/`: `<id>.js` (máquina + config + campo), `<id>.padrao.malha.js` e `<id>.ultra.malha.js`, `LICENCA.md` (fonte, autor, licença, data, o que mudou, fidelidade), `catalogo.entrada.json`, `importacao.json` (limpeza, fidelidade, medidas por fatia, tamanhos) e `secoes/` (cortes PNG + `contornos.json` para `scripts/geometria.py`). Faltam à mão: `ficha.md`, prévias (`node acervo/ferramentas/previa.mjs objeto <id>`, que aceita itens de `externos/` fora do catálogo) e o deck de teste com os portões.

**Ensaio de ida e volta (`--tipo dente`)**: as superfícies do nosso `dente-36` (dente, dentina, polpa) exportadas em STL e importadas de volta com `--tipo dente` voltam com |d| médio de 0,001–0,002 mm (máximo 0,03) e, no deck de teste, o corte com esmalte, dentina, polpa e tampa fica igual ao do 36 original. Tamanho: com três camadas de um molar inteiro na grade de 0,05 mm o módulo passa de 14 MB — para dente inteiro use `--passo-campo 0.08` (~4× menor) e `--ultra 0.08 --padrao 0.12` (os passos do 36).

**Conferência dos cortes**: `secoes/contornos.json` traz, por corte, `externo` (o dente) e `polpa`. Num item `--tipo dente`: `python3 scripts/geometria.py checar acervo/externos/<id>/secoes/contornos.json::longitudinal-xy.externo acervo/externos/<id>/secoes/contornos.json::longitudinal-xy.polpa` (no ensaio de ida e volta do 36: "nada a apontar"; o forame saindo pelo ápice é aceito). Num item só de polpa, use `eixo` (não há externo): veja `secoes/conferencia.md` dos itens.

**Fidelidade**: o relatório mede a distância de cada vértice da malha original até a superfície reconstruída (média, p95, máximo). Nos três itens: média 0,002–0,004 mm; o máximo sobe (até 0,5 mm no B2) onde um ramo é mais fino que a grade — use `--passo-campo 0.03` se o ramo importar (a grade cresce ~4×).

### Cenário: `--direto`

Para objeto de **cena** (frasco, bandeja, caixa, superfície) — nunca anatomia — `--direto` grava a malha limpa como está (normais suaves com vinco acima de `--vinco` graus, 35 por padrão), sem campo, sem corte, sem camadas, com o material da biblioteca pedido em `--partes nome=*@material`. Para cenário, use `--min-componente 0` (parafusos e alças pequenas são parte do objeto) e `--orientar nao` (os eixos do arquivo já são os da cena). Testado com a "Medical Box" da Poly Haven (CC0).

## Usar num deck

Enquanto as entradas não estão no `catalogo.json`, copie à mão para `<deck>/acervo/externos/<id>/` os arquivos `<id>.js` e `<id>.*.malha.js`, e carregue depois do núcleo e dos materiais (malhas antes do módulo):

```html
<script src="acervo/externos/canais-36-b2/canais-36-b2.padrao.malha.js"></script>
<script src="acervo/externos/canais-36-b2/canais-36-b2.ultra.malha.js"></script>
<script src="acervo/externos/canais-36-b2/canais-36-b2.js"></script>
…
const real = SlidexAcervo.objetos['canais-36-b2'].criar(THREE, { qualidade: r.preset.malha });
scene.add(real.grupo); real.pose('corte-longitudinal');
```

Depois de integradas, é o mesmo `node acervo/ferramentas/usar.mjs <deck> canais-36-b2`. **Crédito no slide** (CC BY): autor, título/fonte, licença e "alterado". A polpa real dentro do 36 (mesmo referencial): pendure `real.grupo` em `dente.modelo` com a matriz `T` de `canais-36-b2/comparacao-36.json`.
