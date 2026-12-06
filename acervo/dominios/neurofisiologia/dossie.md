# Dossiê · Neurofisiologia

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie neurofisiologia`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/neurofisiologia/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de neurofisiologia (medicina, biologia, psicologia, enfermagem). Quem reprova: o fisiologista — vê na hora uma curva de potencial de ação sem hiperpolarização, canais abrindo na ordem errada, um neurônio "de desenho animado" com proporções impossíveis, valores de voltagem sem fonte.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `forma + vivo` | a árvore dendrítica de um neurônio real (reconstrução publicada) |
| `processo` | o potencial de ação: simulação das equações publicadas conferida contra os valores do artigo |
| `mecanismo` | um canal iônico abrindo e fechando (esquemático, com fonte) |
| `dado` | registros eletrofisiológicos de uma base pública |
| `pessoa` | foto de paciente/voluntário (recusa sem consentimento) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | Hodgkin AL, Huxley AF (1952) *J Physiol* 117(4):500–544, doi:10.1113/jphysiol.1952.sp004764 — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1392413/ | literatura (artigo seminal) | equações e parâmetros do potencial de ação (`processo`) | citar; texto em acesso aberto no PMC | 2026-12-06 (PMC 200; DOI bloqueia robô) |
| 2 | https://neuromorpho.org/ (sobre: https://neuromorpho.org/about.jsp) | base pública | reconstruções 3D (SWC) de neurônios (`forma`, `vivo`) | por reconstrução: citar o artigo de origem e o NeuroMorpho (ler a página de cada célula) | 2026-12-06 (HTTP 200) |
| 3 | https://modeldb.science/ | base pública | implementações de referência de modelos (HH e outros) para conferir a simulação (`processo`, `abstracao`) | licença por modelo (ler a página do modelo) | 2026-12-06 (HTTP 200) |
| 4 | https://celltypes.brain-map.org/ | base pública | morfologia e eletrofisiologia de células (`dado`, `forma`) | termos de uso do Allen Institute (citação; ler antes) | 2026-12-06 (HTTP 200) |
| 5 | https://openstax.org/details/books/anatomy-and-physiology-2e | livro-texto aberto | descrição didática dos canais e do potencial (`mecanismo`), figuras | CC BY 4.0 (crédito OpenStax) | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Livro-texto CC BY (OpenStax) e dados com citação → acervo. Reconstruções do NeuroMorpho: licença/citação por célula, registrada no objeto. Modelos do ModelDB: licença do modelo. Imagens de pacientes, exames com dados pessoais → recusa (ou tratamento do fluxo overdrive §1).

## 5. Critérios de "pronto" (além dos portões universais)

- Simulação: a curva gerada × os valores do artigo de origem (repouso, pico, duração, limiar) com tolerância declarada; mesma integração = mesmo resultado (determinística).
- Unidades e convenções de sinal declaradas (o artigo de 1952 usa convenção diferente da atual: conferir e dizer qual).
- Ordem dos eventos (canais) = a da fonte; nada de mecanismo que a fonte não descreve.
- Morfologia: a malha passa pelos pontos do SWC (ler de volta); raio e comprimentos do arquivo; um indivíduo (dizer qual).
- Esquemático declarado como esquemático.

## 6. Vocabulário de verbos do nicho

disparar (oscilar) · seguir/propagar · fluir (íons) · abrir/fechar (canal) · crescer (a curva se desenha) · comparar (normal × bloqueado) · girar · aproximar · rotular.

## 7. Armadilhas conhecidas

- Convenção de sinal: HH 1952 mede o deslocamento em relação ao repouso com sinal invertido em relação ao uso atual — quem copia números sem ler inverte a curva.
- "Canal" iônico não é o canal radicular: a esteira só casa termos de outro domínio com dois termos ou `base`.
- Neurônio genérico desenhado de memória (proporções impossíveis) em vez de uma reconstrução citada.
- Animação "de pulso" que viaja à velocidade que parece boa: velocidade e escala de tempo declaradas (forma desenhada) ou da fonte.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/neurofisiologia/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio neurofisiologia`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie neurofisiologia`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
