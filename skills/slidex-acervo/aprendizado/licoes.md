# Lições aprendidas — slidex-acervo

Registro vivo do que o uso ensinou a esta skill. Gerado e lido por `scripts/aprender.mjs`; regras do
processo em `skills/slidex-aprender/SKILL.md`. Cada lição tem evidência; lição do autor traz as
palavras dele. Estados: **ativa** (vale e é lida antes do trabalho), **promovida** (já virou regra
numa referência ou checagem — fica aqui só como histórico), **aposentada** (deixou de valer).

### L-2026-11-27-01 · Grampo sobre o 46 com o arco no lado mesial
- tipo: tecnica
- skill: acervo
- quando: 2026-11-27
- tags: lado,espelho
- evidência: grampo.js monta o arco em +x; no 46, +x é a mesial (relatório do gerador de dente; ficha do grampo)
- regra: Objeto que encosta num dente espelhado lê o lado (D.lado) para toda a geometria, inclusive o arco e as âncoras
- checagem: nenhuma (a fazer: grampo/conferir.mjs com o arco do lado distal no 36 e no 46)
- estado: promovida
- vezes: 1
- nota: 2026-11-28: 2026-11-28: grampo.js lê o lado (referencial anatômico u, x = −lado·u; 36 bit a bit igual); checagem acervo/objetos/grampo/conferir.mjs + lado.mjs (arco pela distal no 36 e no 46, distal tirada do dente por encaixe.ladoDoDente; --simular-erro reprova); pinça gira no 46; cena cenas/isolamento confere em cada passo

### L-2026-11-27-02 · 46 como espelho exato do 36
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: espelho
- palavras: serve
- evidência: pergunta 'o espelho exato serve como 46?' respondida pelo autor; registrado em dente-46/ficha.md (commit 08b6832)
- regra: O 46 é o espelho exato do 36; não criar anatomia própria do 46 sem o autor pedir
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → dente-46/ficha.md, Decisões do autor

### L-2026-11-27-03 · Acervo de uso pessoal: licenças restritas permitidas em externos
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: licenca
- palavras: minha ideia é só para uso pessoal, não vou comercializar nem abrir para uso de outras pessoas
- evidência: conversa de 2026-11-27; repositório privado
- regra: Modelos pagos, CC BY-SA, CC BY-NC ou de IA podem entrar, só em acervo/externos/ com LICENCA.md; avisar quando o HTML único for para terceiros
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → acervo/README.md (Contribuir) + criterios.md §5 + externos/README.md

### L-2026-11-27-04 · Externos no padrão ultra do acervo
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: externo,ultra
- palavras: eles devem seguir a mesma linha, ou serem adaptados, a ideia de ultra qualidade
- evidência: conversa de 2026-11-27; criterios.md §2 e caminhos.md §7
- regra: Modelo externo nunca entra cru: limpeza, malha → campo → nucleo.malhar, materiais e luz do acervo, dois níveis, prévia de paridade ao lado do 36
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → criterios.md §2 + caminhos.md (externos)

### L-2026-11-27-05 · Sentido da reciprocação invertido
- tipo: tecnica
- skill: acervo
- quando: 2026-11-27
- tags: sentido
- evidência: commit 7736dc0; teste t-recip.mjs mediu o sinal de Δrot
- regra: Todo sentido (corte, hélice, giro visto do cabo) tem teste que mede o sinal
- checagem: a fazer: incorporar ao lima-niti/conferir.mjs
- estado: promovida
- vezes: 1
- nota: 2026-11-28: 2026-11-28: checagem em acervo/objetos/lima-niti/conferir.mjs, seção Sentido de giro (Δθ medido na malha, visto do cabo, contra a hélice medida; rotação e reciprocação, livre e no canal; --simular-erro sentido reprova com 12 falhas)

### L-2026-11-27-07 · Referências reais do produto antes de criar
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: referencia
- palavras: sempre antes de criar, pesquise referências reais do produto
- evidência: sonda exploradora feita de memória com pontas iguais; a foto do instrumento do autor mostrou cajado + angulada (2026-11-27)
- regra: Pesquisar fotos/catálogos reais (vários fabricantes e ângulos, macro da ponta, foto do autor; anatomia publicada) antes de modelar; referencias.md com ≥ 3 e comparação lado a lado no fim
- checagem: a fazer: conferência que reprova sem referencias.md
- estado: promovida
- vezes: 1
- nota: 2026-11-28: 2026-11-28: checagem acervo/ferramentas/referencias.mjs (<id> | --todos [--estrito]); o conferir.mjs do esqueleto (novo-objeto.mjs) reprova sem referencias.md válido e traz o modelo; criterios.md §0 e caminhos.md §0

### L-2026-11-28-01 · Sonda exploradora nº 5 pela foto do autor
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: referencia
- palavras: 1 e 2, certos
- evidência: confirmação do autor em 2026-11-28; sonda-exploradora/ficha.md, Decisões do autor
- regra: A sonda exploradora do acervo é a nº 5 dupla (cajado #23 + angulada #17) com a ponta angulada voltando para o cabo a 111°, como na foto do instrumento do autor
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → sonda-exploradora/ficha.md, Decisões do autor

### L-2026-11-28-02 · Estado parcial herda valores do passo anterior
- tipo: tecnica
- skill: acervo
- quando: 2026-11-28
- tags: cena,estado
- evidência: cenas/isolamento/conferir.mjs: o lençol 'fora' (pose perfurado) herdava baixar=1 e terminava a coreografia sobre-grampo 4,27 mm longe do estado instantâneo (2026-11-28)
- regra: Passo de cena (ou estado de coreografia) define todas as chaves de cada objeto; conferir que o fim animado = o estado instantâneo
- checagem: acervo/cenas/<id>/conferir.mjs: Fim = estado instantâneo (≤ 0,01 mm) em cada passo
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → criterios.md §4 + checagem nas cenas

### L-2026-11-28-03 · Lima e cone do mesmo tamanho: 25/.08
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: instrumentacao,obturacao
- palavras: A lima e o cone devem ser iguais, entao pegue uma lima 25.08 e um cone 25.08
- evidência: resposta do autor em 2026-11-28 à pergunta sobre 15/.04 e 20/.02 no canal não preparado
- regra: Na sequência instrumentação → obturação, o cone tem o mesmo tamanho e conicidade da última lima (padrão 25/.08); o canal é preparado com a forma dessa lima antes de o cone entrar
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-11-28: Feito em 2026-11-28: canal PREPARADO no gerador de dente (preparar('preparo-corte'), preparo(t)); lima-niti e cone-guta variante '25/.08' com a mesma forma (Δ 0,013 mm); cenas instrumentacao/obturacao e a aula de demonstração usam 25/.08; conferido em dente/conferir.mjs §7, lima-niti e cone-guta (seção 'No canal PREPARADO'), cenas

### L-2026-11-28-04 · Grampos numerados do autor
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: grampo,referencia
- palavras: Grampos 200 até 212, alem do 26 w8a e 00
- evidência: resposta do autor em 2026-11-28 à pergunta sobre o grampo que usa
- regra: A família grampo cobre os números 200 a 212, 26, W8A e 00, cada um pela referência real de catálogo
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-11-28: Cumprida em 2026-11-28: um preset por número (200–212, 26, W8A, 00) em acervo/objetos/grampo/grampo.js pela referência de catálogo (referencias.md: Golgran seguida; Hu-Friedy, KSK, YDM, Ivory, FORP-USP, Odonto Up); checagem em acervo/objetos/grampo/conferir.mjs (forma dos 16 medida na malha contra o catálogo; encaixe dos de molar no 36 e no 46; pré-molar/anterior: encaixe pendente, auxiliar na arcada; --simular-erro-forma reprova)

### L-2026-11-28-05 · Ajustar raízes do 36 pela comparação com dentes reais
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: dente,referencia
- palavras: Sim
- evidência: resposta do autor em 2026-11-28; acervo/externos/COMPARACAO-36.md
- regra: A raiz distal do 36 deixa de ser reta e vertical e a curvatura mesial aumenta, dentro da faixa dos escaneamentos reais e de literatura citada
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-11-28: Feito em 2026-11-28: cm das raízes do 36 (Schneider mesial 19,7 → 23,0°, distal 0 → 13,1°, furca 18,4 → 23,6°; literatura em objetos/dente-36/referencias.md); B2 fora no apical 28,9 → 7,7 % (externos/COMPARACAO-36.md)

### L-2026-11-28-06 · Rerrodar o alinhamento (ICP) depois de mudar a forma
- tipo: tecnica
- skill: acervo
- quando: 2026-11-28
- tags: dente,comparacao,icp
- evidência: 36, 2026-11-28: o distal ajustado pelo alinhamento antigo do B2 caiu de 63 % para 15 % fora, mas o ICP refeito deslocou o real ~0,4 mm e o mesial passou de 1,7 % para 21,7 % fora; o ápice mesial voltou (Schneider 25,2 → 23,0°) e ficou 2,3 % (externos/COMPARACAO-36.md, 'Depois do ajuste')
- regra: Ajuste de forma guiado por um real alinhado por ICP: depois de mudar a forma, rode o comparar de novo (o alinhamento muda junto) e meça os três reais, mirando a média publicada, não o indivíduo
- checagem: externos/comparar-36.mjs (Schneider MD/VL por canal; --especie para o antes)
- estado: promovida
- vezes: 1
- nota: 2026-11-28: → skills/slidex-acervo/references/pensamento.md §6 ('Comparar com um real alinhado') e a medida de Schneider no comparar-36.mjs

### L-2026-11-28-07 · Medida que não muda quando a forma muda é suspeita
- tipo: tecnica
- skill: acervo
- quando: 2026-11-28
- tags: comparacao,medida
- evidência: externos/comparar-36.mjs, divergência M×D: o cosseno era limitado a [−1, 1] ANTES de normalizar e dava ≈ 60° (acos(1/(|a|·|b|))) para o 36 antes e depois do ajuste das raízes; corrigido em 2026-11-28 (3,7° → 11,4°; B2 11,3°)
- regra: Se uma medida dá o mesmo número antes e depois de mudar a forma (ou para objetos diferentes), confira o medidor antes de concluir
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → criterios.md §4 (medidor suspeito)

### L-2026-11-28-08 · Corte VL no eixo da raiz, não vertical
- tipo: tecnica
- skill: acervo
- quando: 2026-11-28
- tags: dente,cortes
- evidência: 36, 2026-11-28: com a raiz distal inclinada 12,8°, o corte vl-distal vertical perdeu a linha 'no eixo' do geometria.py; ferramentas/secoes.mjs passou a usar o eixo do desenho (furca → ápice) e a checagem voltou (desvio 0 %)
- regra: Cortes de conferência de uma raiz (VL) acompanham a inclinação MD dela; um plano vertical numa raiz inclinada corta o canal na diagonal e a checagem 'no eixo' some
- checagem: acervo/ferramentas/conferir-dente.sh (VL pela raiz distal: canal D no eixo)
- estado: promovida
- vezes: 1
- nota: 2026-11-28: → checagem: ferramentas/secoes.mjs corta o VL de cada raiz no eixo MD dela (conferir-dente.sh)

### L-2026-11-28-09 · Grampos do autor são Golgran
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: grampo,referencia
- palavras: os meus são todos golgran
- evidência: resposta do autor em 2026-11-28 sobre divergências entre fabricantes
- regra: Forma de todos os grampos numerados pela referência Golgran
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → grampo/ficha.md e referencias.md, Decisões do autor

### L-2026-11-28-10 · Comparar a silhueta com a referência antes de declarar pronto
- tipo: tecnica
- skill: acervo
- quando: 2026-11-28
- tags: grampo,referencia,silhueta
- evidência: grampo 2026-11-28: 16 presets numerados num gerador genérico (garra em saia, arco em tubo) saíram quase iguais; a folha lado a lado com as fotos Golgran mostrou que nenhuma silhueta batia; refeito pela foto (silhuetas.py), planta × foto com IoU 0,95–0,98
- regra: Comparar a silhueta com a referência ANTES de declarar pronto; um gerador genérico com presets pode não representar a variação real — a forma vem da referência (contorno vetorizado da foto, escala por uma medida comum) e a conferência mede a silhueta
- checagem: acervo/objetos/grampo/conferir.mjs: Silhueta × foto (IoU ≥ 0,93) por número
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → checagem de silhueta (grampo/conferir.mjs) + pensamento.md 'Preset não é forma'

### L-2026-12-06-01 · Homônimo de outro domínio casa como o mesmo objeto
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: esteira,correspondencia
- evidência: 1ª rodada dos 8 testes (2026-12-06): o canal iônico (neurofisiologia) virou 'variação de gerador' do dente-36, 'angulo' (botânica) e 'voltagem' (radical volta) casaram com a lima-niti, 'de' (palavra vazia) com o dente-36
- regra: Na esteira, um termo de OUTRO domínio só torna um item do catálogo candidato com dois termos ou com base explícita; no mesmo domínio basta um
- checagem: acervo/dominios/_testes/rodar.sh (planos versionados; git diff mostra regressão)
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → slidex-esteira/references/plano.md (Homônimos) + regressão _testes

### L-2026-12-06-02 · Licença negada lida como licença
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: esteira,licenca
- evidência: plano de automobilismo (2026-12-06): a pintura de patrocinador com 'marca e pintura de terceiros: sem permissão' saiu como externo; corrigido em esteira.mjs (\bsem\b reprova) e o pedido passou a recusar
- regra: Ao ler licença em texto livre, procure a negação antes da palavra-chave (sem, a confirmar, não verificada): 'sem permissão' contém 'permiss'
- checagem: acervo/dominios/_testes/automobilismo/plano.md: s2-mp44-pintura = recusar
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → slidex-esteira/references/portoes.md §4 + regressão _testes/automobilismo

### L-2026-12-06-03 · Dado do mundo se confere lendo a malha de volta
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: esteira,dado,conferencia
- evidência: co2-mauna-loa/conferir.mjs: +0,5 ppm em jun/1988 reprovou em 3 checagens independentes (célula do arquivo, malha linha/espiral 0,5000 ppm, média anual 0,042 ppm); sem o erro, máx 3,9e-6 ppm
- regra: Objeto de natureza dado: o conferir.mjs lê CADA ponto da malha de volta pelo inverso do mapa e compara com o arquivo original (sha256 e versão), mais uma conferência independente com outro arquivo da mesma fonte; --simular-erro tem de reprovar
- checagem: node acervo/objetos/co2-mauna-loa/conferir.mjs [--simular-erro]
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → slidex-esteira/references/portoes.md §2 (dado do mundo) + co2-mauna-loa/conferir.mjs

### L-2026-12-06-04 · Tubo com um anel por ponto vira polígono na espiral
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: esteira,geracao
- evidência: prévia da espiral do co2-mauna-loa (2026-12-06): 12 meses por volta = dodecágono facetado; com 5 anéis por intervalo pelo mapa ficou liso e a leitura de volta continuou ≤ 4e-6 ppm
- regra: Primitiva que muda de forma (linha → espiral) subdivide cada intervalo passando os pontos do meio pelo MESMO mapa; os anéis dos pontos do dado continuam exatos para a conferência
- checagem: co2-mauna-loa/conferir.mjs §3 lê só os anéis i·passo
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → slidex-esteira/references/geradores.md (Regras)

### L-2026-12-06-05 · Prévia frontal de objeto que não deve girar
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: previa,dado
- evidência: previa linha do co2-mauna-loa saiu em perspectiva (linhas de grade convergindo) até passar --giro 0; o lado a lado com o gráfico da NOAA só bateu depois
- regra: Prévia de gráfico/diagrama/objeto que se lê de frente: previa.mjs --giro 0 --extra "azimute=0&elevacao=0" (o padrão do previa.mjs é giro 0.6 rad)
- checagem: nenhuma
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → slidex-acervo/references/caminhos.md §0 (previa frontal)

### L-2026-12-06-07 · GPU muda o tempo real, não a imagem parada
- tipo: tecnica
- skill: acervo
- quando: 2026-12-06
- tags: gpu,render,previa
- evidência: dente-36 previa.png SwiftShader x RTX 3060 D3D11: diferença média 0,47/255, 0,01% dos pixels > 8 níveis; ver.html ultra 1920x1080: 60 fps na GPU x 0,1 fps no SwiftShader; prévia 7-15 s na GPU (2026-12-06)
- regra: Prévia parada do acervo sai igual no SwiftShader e na GPU (mesmos shaders: GTAO, DOF, bloom, sombras 4096); melhorar o acabamento é trabalho de material/luz/render, não de trocar de máquina. A GPU (SLIDEX_GPU=1) serve para ver o deck ao vivo em ultra e para gerar prévias rápido
- checagem: previa.mjs imprime o renderer; scripts/lib.mjs argsGL
- estado: ativa
- vezes: 1

### L-2026-12-07-01 · Bloom do three passa o pixel inteiro: o aço acende
- tipo: tecnica
- skill: acervo
- quando: 2026-12-07
- tags: bloom,aco,render
- evidência: grampo nº 200 ultra: halo 16,2% da tela e área aparente 15% (real 7,1%); sem bloom 0,12%; limiar 2,5/8/16 → halo 15,9/10,7/8,5%; excesso com teto 1 → área 7,7% (2026-12-06)
- regra: No UnrealBloomPass do three o passa-alta manda o pixel INTEIRO acima do limiar; aço sob HDRI de estúdio fica quase todo acima de 1,3 e a peça inteira brilha. render.js manda só o excesso (v - limiar) com teto (bloom.teto, padrão 1). Subir o limiar não resolve (limiar 16 ainda deixava halo)
- checagem: render.js avisa no console se o remendo do shader não entrar ('teto do bloom não aplicado')
- estado: ativa
- vezes: 1

### L-2026-12-07-02 · Não regenerar previa.png sem o comando original
- tipo: tecnica
- skill: acervo
- quando: 2026-12-07
- tags: previa,regressao
- evidência: Regenerei as 27 previa.png com previa.mjs objeto <id>: 22 com silhueta × HEAD entre 0,03 e 0,84 (lima, seringa, lençol, arcos, instrumental, arcada em outro tamanho); restauradas do HEAD; só dente-36 (0,955) e tomografia (0,988) refeitas (2026-12-06)
- regra: Antes de refazer prévias em lote, compare a silhueta nova × a do HEAD: muitas previa.png são composições próprias (deck, câmera escolhida) sem comando registrado; regenere só as que batem (IoU de silhueta > 0,9) e registre na ficha o comando de toda prévia nova
- checagem: nenhuma
- estado: ativa
- vezes: 1

### L-2026-12-07-03 · IoU de chapa fina pune suavização sub-pixel
- tipo: tecnica
- skill: acervo
- quando: 2026-12-07
- tags: grampo,silhueta,iou
- evidência: grampo: Catmull-Rom inteiro → 205 com IoU 0,925 < 0,93; furos inteiros + fora a meia força → mínimo 0,938 (205), todos verdes (2026-12-06)
- regra: Suavizar o contorno de uma peça fina custa muito IoU mesmo com desvio sub-pixel (~0,04 mm dá -3%); meça o custo por anel antes (furos custam ~0,2%) e use força parcial no contorno de fora; nunca afrouxe o portão para caber
- checagem: acervo/objetos/grampo/conferir.mjs: Silhueta × foto (IoU ≥ 0,93)
- estado: ativa
- vezes: 1
