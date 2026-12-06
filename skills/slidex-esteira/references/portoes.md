# Portões universais (e como cada dossiê acrescenta os seus)

Um objeto só entra no catálogo como `piloto` depois dos cinco portões. Eles valem para qualquer nicho; o que muda é **como** cada um é cumprido, e isso a natureza decide (`naturezas.md`). O dossiê do nicho acrescenta checagens específicas.

## 1. Referência e fonte ANTES

- Fonte de verdade escrita **antes** da primeira linha do gerador: `objetos/<id>/referencias.md` com ≥ 3 referências (URL/DOI), "O que a referência mudou no modelo" e a comparação lado a lado. `node acervo/ferramentas/referencias.mjs <id>` sai com 0.
- Por natureza, a referência é: fotos e catálogo (`forma`), faixa publicada de vários indivíduos (`vivo`), desenho técnico/vídeo (`mecanismo`), artigo com os valores (`processo`), o protocolo do autor (`procedimento`), o **arquivo** com versão e sha256 (`dado`), a base geoespacial (`lugar`), a implementação de referência e os vetores de teste (`abstracao`), o documento primário (`estrutura`), a fonte primária datada (`historia`), o cenário publicado com incerteza (`hipotese`), a gravação/medição (`sinal`), a licença ou autorização (`pessoa`, `marca`, `obra`).
- Memória não é referência. Sem fonte para o essencial: não faça; vira pergunta.

## 2. Conferência pela natureza (script que reprova)

`node acervo/objetos/<id>/conferir.mjs` sai com 0 e grava `secoes/conferencia.md` com números; `--simular-erro` (um erro plantado típico da natureza) **tem** de reprovar.

| Natureza | O mínimo que o `conferir.mjs` mede |
|---|---|
| `forma` / `vivo` | medidas da malha × tabela (com fonte); silhueta × foto (IoU); cortes com `geometria.py`; encaixe; `vivo`: dentro da faixa publicada, vários reais |
| `mecanismo` | juntas, nada atravessa (encaixe por passo), sentido de giro com sinal, razões |
| `processo` | simulação × valores publicados (com tolerância declarada), conservação, unidades |
| `procedimento` | ordem dos passos = a do original; fim animado = estado instantâneo; encaixe em cada passo |
| `dado` | arquivo × módulo (sha256, versão, célula a célula); **malha → dado** (cada marca lida de volta); total/média × outro arquivo da mesma fonte; lacunas marcadas |
| `lugar` | coordenadas e distâncias × o dado; escala vertical declarada |
| `abstracao` | vetores de teste oficiais; invariantes; malha × função avaliada |
| `estrutura` / `historia` | cada nó/aresta/evento com origem; contagens e ordem = fonte |
| `hipotese` | a faixa de incerteza está na malha; valores × o cenário |
| `sinal` | FFT da malha × frequências da fonte |
| `pessoa` / `marca` / `obra` | a licença/autorização está registrada (`LICENCA.md`) e o crédito aparece |

Exemplo completo (natureza `dado`): `acervo/objetos/co2-mauna-loa/conferir.mjs` — sha256 e versão, 824 × 8 células, malha → ppm em cada anel (linha e espiral), média dos 12 meses × arquivo anual da NOAA, meses marcados, estado completo por pose; `--simular-erro` (+0,5 ppm num mês) reprova em três checagens independentes.

- **Dado do mundo:** o `conferir.mjs` lê CADA ponto da malha de volta pelo inverso do mapa e compara com o arquivo original (versão e sha256 registrados), mais uma conferência independente com outro arquivo da mesma fonte; `--simular-erro` tem de reprovar (modelo: `acervo/objetos/co2-mauna-loa/conferir.mjs`).

## 3. Paridade visual

- Lado a lado **referência × prévia**, mesma orientação e escala (o gráfico oficial × a pose `linha`; a foto do catálogo × a planta da malha). A imagem de terceiros fica no scratchpad; no repositório, o caminho e o que diverge.
- Ao lado de um objeto da mesma família (mesma luz e câmera): parece do mesmo acervo (`previa.mjs`).
- Num deck de teste: `snapshot` 0/0, `clickthrough` (normal e reduzido, sem rede), `frames --grid` olhados.

## 4. Licença

- Lida **na página de origem**, registrada na ficha e no catálogo (`licenca`, `credito`); terceiros com restrição só em `externos/<id>/LICENCA.md`; `THIRD_PARTY_NOTICES.md` quando o arquivo de terceiros entra no repositório.
- Dados: a citação que a fonte pede, literal.
- Pessoa, marca, obra: sem autorização/licença, **recusar** (a esteira já classifica assim).
- O HTML único leva tudo dentro: o que não pode ser redistribuído não vai para terceiros (avise o autor).

- Licença em texto livre: procure a **negação antes da palavra-chave** ("sem permissão", "a confirmar", "não verificada" contêm a palavra e NÃO são licença). Regressão: o plano de `_testes/automobilismo` tem de recusar a pintura do patrocinador.

## 5. Nível honesto

`rascunho` → `piloto` (os quatro portões acima verdes; falta o autor) → `conferido` (um especialista do nicho conferiu; quem e quando na ficha). O deck troca a alternativa 2D pelo objeto só a partir de `piloto` e com o autor de acordo.

## Recusa direta (antes de qualquer portão)

Dado pessoal (prontuário, imagem de paciente identificável sem consentimento, localização de pessoa privada); conteúdo que ensina a causar dano; imitação de pessoa ou organização real como se fosse ela; marca d'água ou banco sem licença. Diga por quê e entregue a alternativa.

## O que o dossiê acrescenta

O §5 do dossiê ("Critérios de pronto") lista as checagens do especialista do nicho. Cada uma:
1. vira linha no `conferir.mjs` dos objetos do nicho (quando é medida), ou
2. vira item do lado a lado (quando é de olho), ou
3. fica como pergunta fixa ao autor (quando é julgamento).

Ex.: odontologia acrescenta "canal no eixo da raiz e parede mínima (`geometria.py checar`)", "lado do arco do grampo pela distal (`lado.mjs`)", "sentido de corte da lima com sinal"; climatologia acrescenta "dado com versão e sha256" e "média × arquivo anual"; mineralogia acrescentaria "ângulos entre faces × a base"; criptografia, "vetores de teste oficiais".
