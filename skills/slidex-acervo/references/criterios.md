# Critérios: quando um objeto do acervo está pronto

Use como lista de verificação antes de declarar `piloto`, e ao revisar um objeto existente.

## 0. Referências reais

- [ ] `objetos/<id>/referencias.md` existe, com ≥ 3 referências reais (fonte/URL, o que cada uma mostra, medidas que dá) pesquisadas **antes** de modelar: fotos de fabricantes diferentes e ângulos diferentes (macro da parte ativa), catálogo técnico, foto do autor quando houver; para anatomia, corte/radiografia/micro-CT publicados.
- [ ] A seção "o que a referência mudou no modelo" diz o que foi ajustado por causa dela.
- [ ] Há uma imagem lado a lado referência × prévia (mesma orientação e escala) e o que divergia foi corrigido ou listado para o autor.
- [ ] Nenhuma foto de terceiro dentro do repositório (só no scratchpad); no repositório ficam links e medidas.
- [ ] `node acervo/ferramentas/referencias.mjs <id>` sai com 0 (o `conferir.mjs` chama `conferirReferencias`).

## 1. Forma e anatomia

- [ ] Cada medida está na ficha como **de tabela** (com fonte citável: norma ISO, livro, artigo, catálogo de fabricante) ou **forma desenhada** (declarada, com "para o autor conferir"). Nenhum número sem origem.
- [ ] Anatomia: eixos de canal dentro da raiz (`geometria.py eixo`), paredes sem perfuração nem afinamento absurdo (`geometria.py checar` nos cortes), proporções coroa/raiz plausíveis, raízes com curvatura e diferenças entre si quando o dente tem.
- [ ] Estrutura interna derivada da externa (camada = superfície encolhida; canal no eixo; cavidade a partir da câmara e entradas).
- [ ] Lados e sentidos conferidos por teste: mesial/distal, vestibular/lingual, sentido da hélice e de corte, sentido de giro visto do cabo. Exemplos: `objetos/grampo/lado.mjs` (arco pela distal no 36 e no 46, distal tirada do dente por `encaixe.ladoDoDente`), seção "Sentido de giro" de `objetos/lima-niti/conferir.mjs`; cada uma com um `--simular-erro` que tem de reprovar.
- [ ] Instrumentos: tamanhos e cores ISO da tabela compartilhada (a da `lima-niti`), não duplicada.
- [ ] Modelo externo: é **um** indivíduo; a ficha diz isso, e o que foi alterado (limpeza, suavização, redução). Sem estrutura interna no dado → sem interior inventado.

## 2. Acabamento ultra (vitrine)

- [ ] Materiais da biblioteca (`materiais.js` + família): esmalte com transmissão/IOR, dentina, polpa, osso, aço escovado, NiTi, látex, plástico, vidro… Nunca textura com luz/sombra pintada.
- [ ] Dois níveis: **ultra** (passo ~0,08 mm em dentes; detalhe nítido onde a câmera chega perto) e **padrão** (máquina comum); malhas pré-geradas quando a geração passa de ~1 s.
- [ ] Malha limpa: fechada, sem ruído, sem degraus de voxel, normais suaves com vinco só em aresta real; nada de faces internas visíveis.
- [ ] Cortes com tampa pintada pelo campo (`cortar(plano)`) quando o objeto é cortável.
- [ ] Testado com `luz/estudio.js` e `render.instalar` (ultra e padrão).
- [ ] **Paridade**: prévia ao lado de um objeto da mesma família, mesma luz, câmera e preset — parece do mesmo acervo.
- [ ] Sem marca, logotipo ou texto na textura (rótulos são HTML via âncoras).

## 3. Comportamento

- [ ] API comum completa: `grupo, partes, poses/pose(nome, {instantaneo, duracao}) → duração, atualizar(dt), materiais (um por parte), ancoras, medidas, info, dispose`; `cortar`, `esfera`, `seguir`, `abrir`/`preencher` quando fizer sentido.
- [ ] Animação determinística em `atualizar(dt)` (nada de `Date.now()`/`performance.now()` dentro do objeto) — os quadros e o PDF usam relógio virtual.
- [ ] `instantaneo` funciona (movimento reduzido e salto de slide).
- [ ] Parâmetros animáveis (`t`) sem regerar malha durante a animação; o que for caro vai para `preparar()` fora da animação.
- [ ] Enquadramento medido só no objeto (`esfera`), não no grupo com filhos.
- [ ] Objetos que se encaixam (lima no canal, grampo no dente, cone no canal) passam pela conferência de encaixe em várias poses/profundidades.

## 4. Conferência

- [ ] `node acervo/objetos/<id>/conferir.mjs` sai com 0 e grava `secoes/conferencia.md` com números (folgas mínimas e onde, paredes, eixos).
- [ ] Cortes PNG gerados e **olhados**.
- [ ] Medida que dá o mesmo número antes e depois de mudar a forma (ou para objetos diferentes) é suspeita: confira o medidor antes de concluir (a divergência M×D do `comparar-36.mjs` dava ~60° para qualquer forma).
- [ ] Cena ou coreografia: cada passo define todas as chaves de cada objeto, e o fim animado é igual ao estado instantâneo (checagem em `acervo/cenas/<id>/conferir.mjs`).
- [ ] Refatoração de algo existente: prova de regressão (vértices/índices iguais, conferir dos dependentes verdes).
- [ ] Deck de teste: `snapshot` 0 erros/0 avisos, `clickthrough` sem rede (normal e reduzido), `bundle` + `clickthrough` do HTML único; quadros com `frames.mjs` olhados.

## 5. Licença e onde o objeto mora

| Origem | Onde | Regras |
|---|---|---|
| Procedural nosso, com medidas citadas | `acervo/objetos/<id>/` (núcleo aberto) | — |
| Terceiros CC0 / domínio público / CC BY / MIT | `acervo/objetos/` ou `acervo/externos/` | crédito no catálogo, na ficha e em `THIRD_PARTY_NOTICES.md` |
| Pago, CC BY-SA, CC BY-NC, gerado por IA | `acervo/externos/<id>/` (uso pessoal do autor) | `LICENCA.md` com fonte, autor, licença exata, data, alterações; fora do núcleo para poder sair se o plugin for aberto |

- [ ] Licença lida **na página de origem** (não suposta) e registrada.
- [ ] Atenção ao HTML único: ele leva a malha dentro e permite extração. Item pago ou NC: apresentar e PDF, sim; mandar o HTML para terceiros depende da licença — avise o autor.
- [ ] Nada com marca d'água; nada que identifique paciente.

## 6. Níveis

| Nível | Significa |
|---|---|
| `rascunho` | forma aproximada; não use em aula |
| `piloto` | completo, QA automático verde; falta o autor |
| `conferido` | o autor conferiu (quem e quando na ficha) |
| `externo` | forma de terceiros (escaneamento real, loja, IA), adaptada ao padrão do acervo; a forma é a do dado |

## 7. Recuse (ou devolva como pergunta)

- Objeto modelado "de memória", sem referência real pesquisada → não está pronto; volte ao passo de referências.
- Medida essencial sem fonte → não faça; diga o que falta.
- Malha externa que não chega ao padrão (dado pobre, ruído que a limpeza não resolve) → fica no levantamento com o motivo.
- "Deixar o canal mais largo para a lima caber" sem o autor pedir → não; mostre o tamanho que cabe e pergunte.
- Modelo de IA para dente, instrumento com norma ou qualquer coisa que vá ser medida → não; só cenário.
- Texto clínico, protocolo, indicação dentro do objeto → não; isso é da aula.
