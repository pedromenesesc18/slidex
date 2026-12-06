# Dossiê · Odontologia

> Estado: **em uso** — montado em 2026-12-06 a partir do que o acervo já tinha (fichas, `referencias.md`, conferências, decisões do autor e lições de `skills/slidex-acervo/aprendizado/licoes.md`). Nada foi movido: este dossiê aponta para onde as coisas estão. Procedimento: `skills/slidex-esteira/references/dossie.md`.
> **Regra:** fontes e critérios, nunca fato de aula. Indicação, protocolo, dose e número clínico são da aula e do autor.

## 1. O nicho em uma frase

Aulas de odontologia (graduação e especialização; o acervo nasceu em endodontia e dentística: isolamento absoluto, acesso, instrumentação, obturação). Quem reprova em segundos: o professor que usa os instrumentos todo dia — "canal fora do eixo, coroa achatada, raízes retas iguais, lima girando ao contrário, grampo com o arco do lado errado, instrumento com proporção de brinquedo" (`skills/slidex-acervo/references/pensamento.md` §5).

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido | No acervo |
|---|---|---|
| `forma` + `vivo` | "a câmara e os canais dentro do 36" (cortar, revelar) | `dente-36`, `dente-46`, `arcada`, `canais-36-*` |
| `forma` | "a sonda nº 5 com as duas pontas" (girar, tocar) | instrumental de mão, `grampo`, `seringa-carpule`… |
| `mecanismo` | "a lima girando × reciprocando" (girar, reciprocar) | `lima-niti`, `pinca-palmer`, `seringa-carpule` |
| `procedimento` | "o isolamento passo a passo" (montar, encaixar, prender) | cenas `isolamento`, `acesso`, `instrumentacao`, `obturacao` |
| `processo` | "o lençol esticando entre grampo e arco" (esticar) | `lencol` (FEM), `obturacao` (preencher) |
| `dado` / `pessoa` | radiografia, tomografia, foto clínica de paciente | `tomografia` (sintética, do nosso 36); imagens reais de paciente: **dado pessoal** (fluxo-overdrive §1) |

## 3. Fontes de verdade

| # | Fonte | Tipo | Serve para | Licença / como citar | Onde está no acervo |
|---|---|---|---|---|---|
| 1 | Nelson SJ, Ash MM. *Wheeler's Dental Anatomy, Physiology and Occlusion* — "Table of measurements of the teeth" | literatura (livro-texto) | coroa, raiz, MD/VL, curvatura da JAC (`forma`, `vivo`) | medidas citadas na ficha (não se copia o livro) | `objetos/dente-36/ficha.md`, `objetos/grampo/ficha.md` (colos) |
| 2 | Micro-CT/CBCT publicados (Tang 2025 doi:10.1186/s12903-025-05675-2; Gu 2010 doi:10.1016/j.joen.2010.04.025; Chuppani Dastgerdi 2020 doi:10.5395/rde.2020.45.e7; Qiu 2024 doi:10.1186/s12903-024-04892-5; Schäfer 2002 doi:10.1097/00004770-200203000-00017) | literatura revisada | curvatura (Schneider), furca, direção da curvatura: **a média, não o indivíduo** (`vivo`) | acesso aberto onde indicado; citar | `objetos/dente-36/referencias.md` |
| 3 | Jonker C (University of Pretoria), micro-CT de 36 reais — doi:10.25403/UPresearchdata.25922332 | base pública (escaneamento) | sistemas de canais reais para comparar por ICP (`forma`, `vivo`) | **CC BY 4.0**, crédito visível | `externos/canais-36-a1`, `-b2`, `-radix` (`LICENCA.md`), `externos/COMPARACAO-36.md` |
| 4 | ISO 3630-1/-3 (limas, espaçadores), ISO 6877:2021 (cones), ISO 9626 (agulhas), ISO 11040 (tubetes), ISO 9873 (espelhos), ISO 6009 (cores de calibre) | norma | diâmetros, conicidades, cores, calibres (`forma`) | citar o número da norma; prévia pública do iTeh quando houver | fichas de `lima-niti`, `cone-guta`, `agulha-irrigacao`, `seringa-carpule`, `espelho-clinico` |
| 5 | Catálogos de fabricantes (Golgran — grampos 200–212, 26, W8A, 00; Hu-Friedy; Kulzer/Ivory; YDM; Dentsply Sirona Reciproc; PST, Premier…) | referência visual + medidas de catálogo | silhueta e proporção do instrumento real (`forma`) | fotos só no scratchpad; no repositório, links e medidas | `objetos/<id>/referencias.md` (grampo, sondas, calcador, escavador, pinça, espelho…) |
| 6 | Foto do instrumento do próprio autor | referência visual do autor | o instrumento que ELE usa (decide entre variantes) | do autor; não vai para o repositório | decisão registrada nas fichas (sonda nº 5) |

## 4. Licenças aceitáveis e o que recusar

- Procedural nosso com medidas citadas → `objetos/`. Escaneamentos CC BY (Jonker) → `externos/` com `LICENCA.md` e crédito.
- **Decisão do autor (2026-11-27):** o acervo é de uso pessoal; itens pagos, CC BY-SA, CC BY-NC ou de IA podem entrar, **só** em `externos/<id>/` com `LICENCA.md`; avisar antes de mandar o HTML único para terceiros.
- Recusar: foto de paciente identificável sem tratamento (olhos desfocados por padrão, criança: retirar ou desfocar o rosto), laudo/radiografia com nome, nascimento, prontuário (recortar **no arquivo**), banco de imagem com marca d'água, anúncio de fabricante com alegação técnica como conteúdo (`fluxo-overdrive.md` §1 e §4).
- Modelo de IA para dente, instrumento com norma ou qualquer coisa que vai ser medida → não; só cenário.

## 5. Critérios de "pronto" (além dos portões universais)

Cada um já é checagem automática onde indicado:

- Canal no eixo da raiz e parede mínima nos cortes — `scripts/geometria.py eixo/checar`, `acervo/ferramentas/conferir-dente.sh <id>`.
- Curvatura das raízes e furca na faixa média da literatura (Schneider, ângulo da furca), conferida contra **vários** reais alinhados por ICP — `externos/comparar-36.mjs`.
- Lado mesial/distal e vestibular/lingual por teste com sinal: arco do grampo pela distal no 36 **e** no 46 — `objetos/grampo/lado.mjs` (+ `--simular-erro`).
- Sentido de corte e de giro da lima (reciprocação com o curso maior no sentido de corte) — seção "Sentido de giro" de `objetos/lima-niti/conferir.mjs`.
- O que cabe no canal: tabela cabe/não cabe; canal natural × **preparado** (`preparo`) com parede remanescente medida por canal — `objetos/dente/conferir.mjs` §7.
- Encaixe de tudo o que entra no dente (lima, cone, agulha, espaçador, grampo) por receita — `acervo/ferramentas/encaixe.mjs`; cenas: encaixe em cada passo, 36 e 46, fim animado = instantâneo — `acervo/cenas/*/conferir.mjs`.
- Silhueta × foto de catálogo (IoU ≥ 0,93) quando a forma é chapa — `objetos/grampo/conferir.mjs`.
- Tamanhos e cores ISO de uma tabela só (a da `lima-niti`).

## 6. Vocabulário de verbos do nicho

girar · reciprocar (alternar) · cortar (secionar) · abrir (acesso) · alargar (preparar o canal) · seguir (percorrer o canal) · preencher (obturar) · irrigar · secar/umedecer (cone de papel) · isolar · encaixar (assentar o grampo) · prender (arco, lençol) · esticar · perfurar · segurar/soltar (pinça) · tocar (sondar) · explodir · radiografar (revelar) · fraturar · curvar · comparar (números de grampo, FOV). Todos têm grupo em `esteira.mjs verbos`.

## 7. Armadilhas conhecidas (com a evidência)

- **Preset não é forma**: 16 grampos de um gerador genérico com silhuetas quase iguais; só a folha lado a lado com as fotos mostrou (15 commits para refazer). Compare a silhueta **antes** de declarar pronto (lição L-2026-11-28-10).
- **Memória não é referência**: a sonda exploradora saiu com as duas pontas iguais; a foto do autor mostrou cajado + angulada (L-2026-11-28-01).
- **Sinais e sentidos**: reciprocação invertida até um teste medir o sinal (commit 7736dc0).
- **Espelhar não é inverter índices**: o 46 é o campo espelhado; quem encosta nele precisa saber o lado.
- **Estado parcial herda o passo anterior**: passo de cena = todas as chaves (L-2026-11-28-02).
- **Medida que não muda quando a forma muda** é suspeita: confira o medidor (L-2026-11-28-07).
- **Caixa envolvente engana**: `esfera(pose)` só nas malhas do objeto.
- **SwiftShader não é GPU**: prévias servem para forma e composição.

## 8. Objetos e cenas do acervo neste nicho

`node acervo/ferramentas/esteira.mjs capacidades --dominio odontologia`. Objetos (26): `dente-36`, `dente-46` (gerador `objetos/dente/dente.js`), `arcada`, `tomografia`, `lima-niti`, `lima-k`, `seringa-carpule`, `pinca-palmer`, `grampo`, `lencol`, `arco-young`, `arco-ostby`, `instrumental-mao` (gerador) + `espelho-clinico`, `sonda-exploradora`, `sonda-endodontica`, `calcador`, `escavador`, `pinca-clinica`, `cone-guta` (gerador) + `cone-papel`, `espacador`, `agulha-irrigacao`, `obturacao`, e os externos `canais-36-a1`, `canais-36-b2`, `canais-36-radix`. Cenas (4): `isolamento`, `acesso`, `instrumentacao`, `obturacao`.

## 9. Decisões do autor (não se revertem)

- 2026-11-27 — "O 46 é o espelho exato do 36" (sem anatomia própria sem ele pedir).
- 2026-11-27 — acervo de uso pessoal: licenças restritas permitidas, só em `externos/`.
- 2026-11-27 — externos no padrão ultra (malha → campo → núcleo, materiais e luz do acervo, prévia de paridade ao lado do 36).
- 2026-11-28 — sonda exploradora nº 5 dupla (cajado #23 + angulada #17), ponta angulada a 111°, pela foto do autor.
- 2026-11-28 — lima e cone 25/.08; canal preparado; canhão 30 G amarelo; ordem do isolamento e arco centrado aceitos.
- 2026-11-28 — grampos pela referência Golgran.
(Palavras e evidências em `skills/slidex-acervo/aprendizado/licoes.md` e nas fichas.)

## 10. Histórico

- 2026-11-27/28: 26 objetos e 4 cenas (commits `500325c` … `14c85d0`).
- 2026-12-06: dossiê montado pela esteira a partir do acervo existente; capacidades no catálogo.
