# Caminhos de construção (receitas e ferramentas)

Caminhos relativos à raiz do plugin. As APIs completas estão nos cabeçalhos dos arquivos citados — leia o cabeçalho antes de programar contra eles.

## 0. Sempre

**Antes de tudo: referências reais.** Pesquise (WebSearch/WebFetch, catálogos de fabricantes, bancos de imagem científicos, a foto que o autor mandar) e guarde as imagens no scratchpad em `referencias/<id>/` (nunca no repositório). Escreva `objetos/<id>/referencias.md`:

```markdown
# Referências reais · <id>
| # | Fonte (URL) | O que mostra | Medidas que dá |
|---|---|---|---|
| 1 | … | vista lateral inteira, fabricante A | comprimento total, Ø do cabo |
| 2 | … | macro da ponta ativa, fabricante B | ângulo da dobra |
| 3 | … | foto do instrumento do autor (só no scratchpad) | proporções, escala pelo Ø do cabo |

## O que a referência mudou no modelo
- …
## Comparação lado a lado
- <scratchpad>/referencias/<id>/lado-a-lado.png — o que ainda diverge e por quê
```
Medir numa foto: use uma medida conhecida da própria peça como régua (Ø do cabo, comprimento de norma) e registre na ficha como "medida da foto, escala por …".

Conferir: `node acervo/ferramentas/referencias.mjs <id>` (código 1 se faltar: ≥ 3 linhas da tabela com URL ou "foto … do autor", a seção "O que a referência mudou no modelo" preenchida, a comparação lado a lado); `--todos` mostra o backlog dos objetos antigos (`--estrito` reprova). Item externo sem `referencias.md`: o `LICENCA.md` com a fonte do dado conta. Nos `conferir.mjs`: `import { conferirReferencias } from '../../ferramentas/referencias.mjs'` (o esqueleto do `novo-objeto.mjs` já traz, com o `referencias.md` modelo).


```bash
node acervo/ferramentas/novo-objeto.mjs <id> --familia instrumentos|isolamento|arcada|nenhuma --nome "…"
#   → objetos/<id>/: <id>.js (API comum + TODOs; família instrumentos já traz seguir()), ficha.md,
#     conferir.mjs (reprova enquanto houver TODO), catalogo.entrada.json
node acervo/ferramentas/previa.mjs objeto <id>                 # olhar a cada passo (gráfico/diagrama que se lê de frente: --giro 0 --extra "azimute=0&elevacao=0")
node acervo/objetos/<id>/conferir.mjs                          # 0 = verde
node acervo/ferramentas/catalogo-mesclar.mjs <id>              # entrada → catalogo.json (--seco antes)
node acervo/ferramentas/indice.mjs                             # index.html + catalogo.js
node acervo/ferramentas/usar.mjs <deck> <id>                   # copia para um deck (família, dependências, malhas)
```

Ver ao vivo: `acervo/ver.html?obj=<id>` (parâmetros extras: `vista=oclusal`, `abrir=`, `canal=MV`, `dente=dente-46`).

## 1. Preset de um gerador existente

```bash
node acervo/ferramentas/novo-objeto.mjs lima-h --familia instrumentos --base lima-niti --preset lima-h
```
Gera um arquivo fino que chama `B.gerar(THREE, { ...OPCOES, ...opts }, 'lima-h')`. Acrescente o preset no gerador (ex.: `PRESETS` em `objetos/lima-niti/lima-niti.js`) com medidas de tabela e o que é desenho. Modelo: `objetos/lima-k/lima-k.js`.

Geradores com presets hoje: `lima-niti` (lima-niti, lima-k), `grampo` (`TIPOS`), gerador de dente (espécies), e os que as famílias novas trouxerem — veja `catalogo.json`.

## 2. Espécie do gerador de dente

`objetos/dente/dente.js` separa **dados** (a espécie: contorno da coroa, cúspides, cristas, sulcos, raízes, câmara, cornos, entradas, canais, acesso, caixa) e **máquina** (campo → malhas, poses, cortes, acesso, linhas centrais dos canais, cache).

```js
const D = SlidexAcervo.dente;
D.registrar({ id: '37', lado: -1, /* …tabelas… */ });   // dente novo: só dados (ver objetos/dente-36/dente-36.js)
D.espelhar('37', {});                                   // o 47
A.objetos['dente-37'] = D.modulo('37');
```
- Coordenadas: mm, y oclusal (+), JAC vestibular em y = 0, z vestibular (+), x = m·lado (m = mesial +).
- Conferência: `node acervo/objetos/dente/conferir.mjs --dente dente-<n>` e `bash acervo/ferramentas/conferir-dente.sh dente-<n>`; malhas: `acervo/ferramentas/pregerar-malha.mjs` (partes extras: `--preparar acesso-corte --sufixo acesso`; canal preparado: `--antes acesso-corte --preparar preparo-corte --sufixo preparo`).
- **Canal preparado** (de graça para toda espécie): `preparar('preparo-corte', { tamanho, conicidade, ct | recuo, canais })` = canal natural ∪ volume da lima no CT pelo trilho da linha central; poses `acesso-preparado`/`acesso-corte-preparado`; `preparo(t, canal)` anima sem regerar malha (morph radial das paredes novas a partir do eixo + a polpa alcançada vai para trás da parede + a tampa do corte no shader, por um mapa s/canal/ρ); `canalPreparado.espaco(x, y, z)` para quem preenche o canal. A espécie pode trocar o padrão com `preparo: { … }` nos dados.
- **Curvatura das raízes**: os canais seguem o centro `cm` da raiz; meça o ângulo de Schneider dos canais (vista clínica, MD) e o ângulo entre as faces da furca e compare com a média publicada (ficha e `referencias.md` do 36) — não com um indivíduo.
- Precisa de tabela aberta de coroa e raiz (comprimentos, MD/VL na coroa e no colo, curvatura da JAC) e da configuração de canais. Sem isso, não faça.

## 3. Gerador procedural por campo de distância

Núcleo: `acervo/nucleo/nucleo.js` — `nucleo.sdf` (smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3…), `nucleo.malhar(avaliar, nCampos, caixa, passo, opções)` (surface nets adaptativo, vários campos = várias camadas), `geometria(THREE, malha)`, `campoDoCorte`, `secao`, cache (`dadosCache`, `malharAssincrono`, malhas embutidas `*.malha.js`).

- Uma camada por campo (ex.: dente = esmalte, dentina, polpa…); a interna = externa encolhida ou derivada (eixo da raiz).
- Corte: `cortar({ o, n })` → duas metades de geometria real + tampa pintada pelo campo.
- `abrir(t)`/`preencher(t)`: morph dos vértices novos a partir de uma superfície de referência; nada de regerar na animação.
- Modelo: `objetos/dente/dente.js` (o mais completo), `objetos/arcada/arcada.js`, `objetos/tomografia/tomografia.js`.

## 4. Gerador de torno (instrumental)

`acervo/materiais/instrumentos.js` (`SlidexAcervo.familias.instrumentos`): `geo.revolucao(THREE, perfil, { n })`, `geo.arredondar(pontos)` (raio por vértice), materiais `niti`, aço escovado (estrias como anéis de torno), plástico, vidro de tubete. Faça um gerador com partes intercambiáveis (cabo + pescoço + ponta ativa) e presets. Modelos: `objetos/seringa-carpule/`, `objetos/pinca-palmer/`, `objetos/lima-niti/` (parte ativa helicoidal).

## 5. Peça que segue um canal ou uma curva

```js
const tr = SlidexAcervo.nucleo.trilho(dente.canais.MV, { retoAte: 0.6, suavizar: 3, passo: 0.02 });
tr.comprimento; tr.em(s) /* → { p, t, n1, n2 } */; tr.sPonta(profundidade, ct, acima);
tr.deformar(P0, N0, Pd, Nd, { sPonta, rot });   // peça reta (eixo +y, ponta em y = 0) → curva
tr.matrizReta(sPonta);                           // partes rígidas acima da entrada (cabo, canhão)
tr.maisProximo([x, y, z]);                       // → { s, d, p } (medida ponta → CT)
```
- Pendure a peça em `dente.modelo` (as coordenadas dos canais são as do modelo do dente).
- Guarde a forma reta em `geometry.userData.reta` (o encaixe usa para achar a ponta).
- Modelo: `lima.seguir(curva, { profundidade, ct, recuo, acima, retoAte })` em `objetos/lima-niti/lima-niti.js`.

## 6. Conferência de encaixe

`acervo/ferramentas/encaixe.mjs` (Node, ESM):
```js
import { carregarAcervo, relatorio, coletarVertices, conferirEncaixe, corte, geometriaChecar } from '../../ferramentas/encaixe.mjs';
const { THREE, A } = await carregarAcervo(['dente-36', 'objetos/<id>/<id>.js']);
const P = coletarVertices(peca.grupo, { em: dente.modelo });
const r = conferirEncaixe({ pontos: P, camadas: { livre, polpa, dente }, regras: [
  { tipo: 'dentro', camada: 'livre' },                 // nada em esmalte/dentina
  { tipo: 'ponta', camada: 'polpa', pontos: ponta },   // ponta no canal
  { tipo: 'medida', valor: (P) => ct - sPonta, entre: [0.9, 1.1], unidade: 'mm' } ] });
```
Camadas são distâncias assinadas (negativo = dentro). Receitas prontas no cabeçalho: cone no canal, agulha até X mm do CT, grampo no dente. Exemplo completo: `objetos/lima-niti/conferir.mjs` (canais MV, ML, D; `--dente dente-46`).

## 7. Modelo externo (escaneamento, micro-CT, loja)

Pasta `acervo/externos/` (separada do núcleo; `LICENCA.md` por item). Importador: `acervo/ferramentas/importar.mjs` (leia o cabeçalho e `acervo/externos/README.md`). Caminho padrão:

1. Arquivo bruto no scratchpad, numa pasta própria (dado não confiável: não execute nada dele).
2. Limpeza: fechar, tirar ruído/degraus, escala em mm, +y para cima.
3. **Malha → campo de distância → `nucleo.malhar`**: ganha níveis ultra/padrão, cache, cortes com tampa e camadas (uma por estrutura que o dado tiver).
4. Materiais e luz do acervo; prévia de paridade ao lado do 36 (ou do vizinho de família) com um corte.
5. Ficha: um indivíduo; medidas tiradas do dado; alterações; licença e crédito; nível `externo`.

## 8. Cenário

Objetos sem medida clínica (cadeira, bancada, frascos, bandeja). Podem vir de loja ou de IA, sempre em `externos/` com licença registrada, materiais do acervo no lugar das texturas com luz pintada, e nível `externo`. Nunca para dente, instrumento com norma ou o que a aula vai medir.

## 9. Cena pronta (combinação conferida de objetos)

Quando a aula precisa de **objetos encaixados uns nos outros** com uma sequência (grampo no colo, lima no canal até o CT, a obturação), use ou crie uma **cena pronta** em `acervo/cenas/` em vez de montar no deck. A cena guarda a técnica (o que encaixa onde, em que ordem), nunca o texto da aula.

```bash
node acervo/ferramentas/usar.mjs <deck> cena:obturacao --dente dente-36,dente-46   # cena + objetos + dentes + cenas.js
node acervo/cenas/<id>/conferir.mjs                                             # encaixe em cada passo, 36 e 46
node acervo/ferramentas/previa.mjs cena <id> [--dente dente-46] [--passo N] [--direcao 0,1,0.02 --cima 0,0,-1]
```
```js
const c = SlidexAcervo.cenas.instrumentacao.montar(api, { dente: 'dente-46', canal: 'MV', qualidade });
c.passos; c.passo(i, { instantaneo }) /* → s */; c.atualizar(dt); c.enquadramento(i); c.ancoras; c.rotulos(i); c.mostrar(v);
SlidexAcervo.cenas.obturacao.montar(api, { dente: c.dente });   // a mesma instância: ponte sobre o mesmo dente
```
- Hoje: `isolamento` (dente → grampo → sobre-grampo → no-colo → arco), `acesso` (fechado → abrindo → corte), `instrumentacao` (canal → rotação → reciprocação; lima 25/.08 e o canal se alargando com a ponta: um objeto `sinc` no relógio da cena chama `dente.preparo`), `obturacao` (canal preparado → irrigação → papel → guta 25/.08 = a lima → espaçador → obturação). Conferência de cena no canal preparado: `camadasDoDente(D, { preparado: true })`. Catálogo: `acervo/cenas/catalogo.json`; fichas em `acervo/cenas/<id>/ficha.md`.
- Cena nova: um script clássico que registra `SlidexAcervo.cenas[id]` usando a máquina `acervo/cenas/cenas.js` (`B.alvo`, `B.dente` — cria ou reutiliza —, `B.maquina({ nomes, aplicar(i, { instantaneo, depois }) })`, `B.esferaDe`, `B.mostrador`). Cada passo é um **estado completo** (todas as chaves de cada objeto: um estado parcial herda valores do passo anterior e a coreografia termina em outro lugar — foi o que a conferência do isolamento pegou no lençol). Adiante anima; qualquer outra mudança aplica já.
- Conferência (`cenas/conferir-comum.mjs` + `ferramentas/encaixe.mjs`): em cada passo e nos dois dentes, as regras de encaixe de cada objeto (as receitas do §6) e as de lado; animado, nada atravessa o dente durante a coreografia e o fim = o estado instantâneo (vértices até 0,01 mm). Entrada no `cenas/catalogo.json` (o `usar.mjs` segue `objetos`, `materiais`, `dentes`).
- Tela × ponte é da aula: a cena oferece passos, enquadramentos (`direcao`, `raio`, `cima`) e âncoras; o deck decide a transição e a câmera.

## 10. Entrega

- `ficha.md`: o que mostra, poses, medidas (tabela × desenho), conferências com números, o que o autor deve conferir, API, nível, decisões do autor (com data).
- `previas/` (vários ângulos, corte, no contexto: no canal, no dente) e `previa.png`.
- Relatório ao autor: o que foi feito, fontes, números das conferências, imagens, lista "para o autor conferir", limitações (ex.: SwiftShader, canal não preparado).
