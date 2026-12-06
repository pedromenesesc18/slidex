# Dossiê · Mineralogia (cristalografia de minerais)

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie mineralogia`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/mineralogia/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de mineralogia e cristalografia (geologia, química, engenharia de materiais, museus). Quem reprova: o mineralogista ou professor de cristalografia — percebe um prisma com o número errado de faces, ângulos entre faces "de olho", uma rede atômica com coordenação errada, uma cor tomada como propriedade diagnóstica.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `forma` | o hábito de um cristal (prisma, terminação), girando |
| `forma + dado` | a rede atômica a partir do arquivo estrutural (CIF) |
| `abstracao` | a constância dos ângulos entre faces (comparar cristais de tamanhos diferentes) |
| `obra` | foto de espécime de museu (licença da foto) |
| `processo` | crescimento de um cristal (com modelo publicado) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | https://www.crystallography.net/cod/ — Gražulis et al. 2012, *Nucleic Acids Res* 40:D420, doi:10.1093/nar/gkr900 (PMC3253730) | base pública | estruturas cristalinas em CIF (`forma`+`dado`) | dados abertos (apresentados pelos mantenedores como domínio público; ler a página antes de usar); citar o artigo e o nº COD | 2026-12-06 (artigo PMC 200; site com conexão recusada daqui: conferir à mão) |
| 2 | http://webmineral.com/data/Quartz.shtml | base de referência | hábito, sistema cristalino, dados de cada mineral (`forma`) | site de referência (direitos do mantenedor): usar dados citando a página, sem copiar imagens | 2026-12-06 (HTTP 200) |
| 3 | https://www.mindat.org/min-3337.html | base de referência + fotos | localidades, hábitos e fotos de espécimes (`forma`, `obra`) | fotos com direitos de cada fotógrafo (licença por foto): nada entra sem a licença daquela foto | 2026-12-06 (o site bloqueia robô: 403; conferir à mão) |
| 4 | https://rruff.info/about/about_general.php — Lafuente et al. 2015, *Highlights in Mineralogical Crystallography* (De Gruyter) | base pública | espectros Raman, DRX e química de amostras (`dado`) | termos do RRUFF: uso educacional; citar o projeto e os contribuidores | 2026-12-06 (conferido por busca; o site bloqueia robô) |
| 5 | https://commons.wikimedia.org/wiki/Commons:Licensing | norma de uso | fotos de espécimes com licença livre (`obra`) | licença POR ARQUIVO (CC BY-SA, CC BY, CC0); crédito ao autor | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Dados estruturais abertos (COD) e dados de referência com citação → objetos do acervo. Fotos de espécimes: só com licença livre do arquivo (Commons), em `externos/` com `LICENCA.md` e crédito; fotos do Mindat/museus sem licença aberta → recusar (o autor mostra as dele). Nunca uma foto como "textura" do modelo.

## 5. Critérios de "pronto" (além dos portões universais)

- Número e tipo de faces do hábito × a base (webmineral/Mindat) e a foto de referência (silhueta).
- Ângulos entre faces medidos na MALHA × o valor calculado da célula unitária (ou o tabelado na base), com a tolerância declarada.
- Rede: distâncias e ângulos de ligação na malha × o arquivo CIF (nº COD registrado); coordenação de cada átomo = a do arquivo.
- Simetria: o grupo espacial do CIF aplicado por código (nada desenhado à mão).
- Cor e brilho são material (forma desenhada declarada), não propriedade afirmada.

## 6. Vocabulário de verbos do nicho

girar · aproximar · montar (a rede) · crescer (a rede/o cristal) · cortar (clivagem, plano cristalográfico) · comparar (dois tamanhos, dois minerais) · ler (medir ângulo) · destacar (uma face, um plano).

## 7. Armadilhas conhecidas

- Um cristal "bonito" com proporções inventadas: o hábito varia por localidade; a referência é um espécime citado, não a média imaginada.
- Confundir ângulo entre faces com ângulo entre normais (complementares): defina e teste com sinal.
- Rede desenhada por memória (coordenação errada) em vez de gerada do CIF.
- Foto de banco/museu usada sem licença do arquivo.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/mineralogia/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio mineralogia`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie mineralogia`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
