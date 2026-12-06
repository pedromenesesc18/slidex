#!/usr/bin/env node
// Slidex · acervo 3D · ferramentas/esteira.mjs — a ESTEIRA: a aula diz o que precisa e o acervo se completa.
//
// O raciocínio de entender o slide é do agente (skills/slidex-esteira/SKILL.md): ele lê o roteiro e
// escreve os PEDIDOS (pedidos.json). Esta ferramenta só faz o cruzamento e o registro:
//
//   node acervo/ferramentas/esteira.mjs plano <pedidos.json> [--saida plano.md] [--json plano.json]
//        cruza cada pedido com acervo/catalogo.json e acervo/cenas/catalogo.json (domínio, natureza,
//        verbos × capacidades com sinônimos e radical, termos × id/nome/mostra) e escreve o plano:
//        classificação (já existe / variação de gerador / espécie nova / objeto novo / externo /
//        cenário / 2D / recusar), caminho, estimativa (min de agente e US$), portões pela natureza,
//        pendências do autor e a alternativa 2D que o deck usa até o objeto passar nos portões.
//   node acervo/ferramentas/esteira.mjs dossie <nicho> [--nome "Nome do nicho"] [--forcar]
//        cria acervo/dominios/<nicho>/dossie.md (esqueleto com as seções de
//        skills/slidex-esteira/references/dossie.md e TODOs de pesquisa). Não sobrescreve sem --forcar.
//   node acervo/ferramentas/esteira.mjs conferir
//        todo item dos catálogos tem dominio, natureza (ids válidos) e capacidades; cada capacidade
//        aponta para a API REAL (pose/passo existe; função, campo ou estado aparece no código do objeto
//        ou das dependências); cada domínio tem dossiê. Sai com 1 se algo falhar.
//   node acervo/ferramentas/esteira.mjs capacidades [--dominio odontologia] [--verbo cortar]
//        lista o que o acervo sabe fazer (verbo → objetos), para o agente escrever pedidos realistas.
//   node acervo/ferramentas/esteira.mjs naturezas | verbos
//        as naturezas universais e os grupos de verbos que a correspondência flexível usa.
//
// Formato de pedidos.json: skills/slidex-esteira/references/pedido.md (resumo no fim deste cabeçalho).
//   { "aula": "…", "dominio": "climatologia", "ficticio": false, "autor": "…",
//     "pedidos": [ { "id": "s3-co2", "slide": 3, "ver": "o que o público precisa VER",
//       "verbos": ["crescer", "comparar"], "natureza": ["dado"], "termos": ["co2", "mauna loa"],
//       "fonte": { "tipo": "base-publica", "ref": "NOAA GML co2_mm_mlo.txt", "licenca": "uso livre com citação" },
//       "prioridade": "alta", "papel": "explica", "meio": "3d", "visual": "serie-temporal",
//       "base": "dente-36", "alternativa2d": "gráfico de linha em SVG, um passo por década" } ] }
// --dominios <pasta> e --catalogo/--cenas <arquivo> servem para testar fora do acervo.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ACERVO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const comValor = new Set(['--saida', '--json', '--nome', '--dominio', '--verbo', '--dominios', '--catalogo', '--cenas']);
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && comValor.has(args[i - 1])));
const [cmd, alvo] = pos;
const DOMINIOS = path.resolve(opt('dominios', path.join(ACERVO, 'dominios')));
const ARQ_CAT = path.resolve(opt('catalogo', path.join(ACERVO, 'catalogo.json')));
const ARQ_CENAS = path.resolve(opt('cenas', path.join(ACERVO, 'cenas', 'catalogo.json')));

// ------------------------------------------------------------------ naturezas universais
// (texto completo, exemplos e alternativa 2D: skills/slidex-esteira/references/naturezas.md)
// regra: normal | licenca (só com licença/autorização; senão recusar) | 2d (sem 3D por padrão)
export const NATUREZAS = {
  forma: { nome: 'forma física de algo real', verdade: 'referência visual (fotos de ângulos diferentes) + medidas de norma, catálogo, literatura ou escaneamento', conferencia: 'silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe', regra: 'normal' },
  vivo: { nome: 'ser vivo, anatomia e variação natural', verdade: 'média e faixa publicadas (populacional), não um indivíduo; atlas, micro-CT, morfometria', conferencia: 'medidas dentro da faixa publicada; comparar com vários indivíduos reais alinhados', regra: 'normal' },
  mecanismo: { nome: 'mecanismo, máquina em movimento', verdade: 'cinemática do objeto real: desenho técnico, patente, manual, vídeo de referência', conferencia: 'juntas e graus de liberdade, nada atravessa nada, sentido de giro e razão de transmissão medidos (teste com sinal)', regra: 'normal' },
  processo: { nome: 'processo físico, químico ou biológico', verdade: 'equações e valores publicados (artigo, livro-texto, base de dados)', conferencia: 'simulação × valores publicados (curva, constante, tempo), conservação (massa, energia, carga), unidades e sinais', regra: 'normal' },
  procedimento: { nome: 'procedimento ou técnica (ações humanas em sequência)', verdade: 'o material do autor ou o protocolo publicado que ele cita', conferencia: 'ordem dos passos = a do original; cada passo é estado completo; encaixe por passo; nada que o original não descreve', regra: 'normal' },
  dado: { nome: 'dado do mundo (medição, série, tabela, mapa temático)', verdade: 'base pública versionada (arquivo, data, sha256, citação)', conferencia: 'malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas', regra: 'normal' },
  lugar: { nome: 'lugar, geografia, edifício ou sítio existente', verdade: 'dado geoespacial (relevo, OpenStreetMap, levantamento) com licença; planta publicada', conferencia: 'coordenadas, escala e distâncias × o dado; norte e orientação; licença (ODbL etc.)', regra: 'normal' },
  abstracao: { nome: 'abstração matemática ou computacional', verdade: 'o cálculo executado de verdade (implementação de referência, vetores de teste, teorema)', conferencia: 'teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência', regra: 'normal' },
  estrutura: { nome: 'estrutura, relação, organização', verdade: 'o texto do autor ou o documento primário (norma, lei, organograma publicado)', conferencia: 'cada nó e aresta tem origem citada; nada a mais; contagens e ordem iguais às da fonte', regra: '2d' },
  historia: { nome: 'história, tempo, reconstrução', verdade: 'fonte primária e historiografia citada; datas com fonte', conferencia: 'cada data e evento com citação; escala de tempo proporcional; reconstrução marcada como reconstrução', regra: 'normal' },
  hipotese: { nome: 'hipótese, projeção, cenário, modelo incerto', verdade: 'o modelo publicado com a sua incerteza (cenários, intervalos)', conferencia: 'faixa de incerteza visível; rótulo "projeção/modelo"; valores × a fonte do cenário', regra: 'normal' },
  sinal: { nome: 'sinal e percepção (som, luz, vibração, onda)', verdade: 'gravação ou medição com licença, ou síntese pela fórmula publicada', conferencia: 'espectro (FFT) e frequências × a fonte; unidades; o que o público percebe não é inventado', regra: 'normal' },
  pessoa: { nome: 'pessoa (rosto, corpo, voz identificáveis)', verdade: 'autorização de uso de imagem (e de voz); licença da foto', conferencia: 'autorização registrada; sem ela, silhueta genérica, texto ou foto que o autor tem direito de usar', regra: 'licenca' },
  marca: { nome: 'marca, logotipo, produto comercial, pintura de patrocinador', verdade: 'o produto real; limite: marca registrada e direito autoral do desenho', conferencia: 'permissão do titular; sem ela, forma genérica sem marca (se a aula não é sobre a marca) ou recusa', regra: 'licenca' },
  obra: { nome: 'obra (arte, foto, música, texto, filme, arquitetura autoral)', verdade: 'a obra; limite: direito autoral (domínio público pela lei, reprodução, direitos morais)', conferencia: 'status de domínio público e licença DA REPRODUÇÃO registrados; nada de "recriar" a obra como se fosse ela', regra: 'licenca' },
  metafora: { nome: 'metáfora ou conceito sem forma', verdade: 'a metáfora é do autor (está no original)', conferencia: 'a frase do original que a metáfora encena; nenhum mecanismo a mais', regra: '2d' },
};

// ------------------------------------------------------------------ verbos: grupos de equivalência (vocabulário ABERTO)
// Um verbo que não está aqui ainda casa por radical (5 letras) com as capacidades; se nada casar, vira
// "capacidade a construir". Acrescente grupos quando um nicho novo trouxer verbos novos (dossiê → vocabulário).
export const VERBOS = [
  ['girar', 'rodar', 'rotacionar', 'virar-no-eixo', 'turntable'],
  ['orbitar', 'circular', 'revolver', 'gravitar'],
  ['cortar', 'secionar', 'seccionar', 'fatiar', 'dissecar', 'corte'],
  ['abrir', 'expor', 'destampar', 'escavar'],
  ['explodir', 'desmontar', 'desmembrar', 'vista-explodida'],
  ['montar', 'compor', 'juntar', 'construir', 'empilhar', 'armar'],
  ['encaixar', 'assentar', 'acoplar', 'ajustar', 'vestir'],
  ['separar', 'decompor', 'dividir', 'desagregar', 'filtrar'],
  ['seguir', 'percorrer', 'acompanhar', 'trilhar', 'navegar', 'entrar'],
  ['crescer', 'acumular', 'aumentar', 'subir', 'desenhar', 'evoluir', 'expandir', 'progredir', 'empilhar-no-tempo'],
  ['comparar', 'contrastar', 'confrontar', 'diferenciar', 'lado-a-lado'],
  ['transformar', 'converter', 'morfar', 'enrolar', 'metamorfosear', 'mudar-de-forma', 'dourar', 'caramelizar', 'cozinhar', 'aquecer'],
  ['destacar', 'acender', 'realcar', 'marcar', 'evidenciar', 'iluminar'],
  ['rotular', 'apontar', 'nomear', 'legendar', 'identificar', 'anotar'],
  ['revelar', 'radiografar', 'transparecer', 'mostrar-dentro', 'desvelar'],
  ['preencher', 'encher', 'obturar', 'completar', 'inundar', 'verter'],
  ['fluir', 'escoar', 'difundir', 'espalhar', 'dispersar', 'circular-fluido', 'correr'],
  ['convergir', 'tender', 'concentrar', 'afunilar', 'aproximar-se-do-limite'],
  ['fraturar', 'quebrar', 'romper', 'partir', 'falhar', 'trincar'],
  ['curvar', 'dobrar', 'flexionar', 'arquear', 'flambar'],
  ['esticar', 'estirar', 'tensionar', 'deformar', 'alongar'],
  ['umedecer', 'molhar', 'absorver', 'secar', 'embeber'],
  ['tocar', 'encostar', 'sondar', 'explorar-com-a-ponta'],
  ['aproximar', 'ampliar', 'detalhar', 'zoom', 'focar'],
  ['ler', 'medir', 'consultar', 'quantificar'],
  ['reciprocar', 'alternar', 'vaivem'],
  ['oscilar', 'vibrar', 'ondular', 'pulsar', 'respirar', 'disparar'],
  ['deslizar', 'varrer', 'escanear', 'mover-o-corte'],
  ['aspirar', 'sugar', 'puxar'],
  ['carregar', 'abastecer', 'municiar'],
  ['alargar', 'preparar-o-canal', 'ampliar-o-canal'],
  ['irrigar', 'lavar', 'enxaguar'],
  ['refletir', 'espelhar'],
  ['segurar', 'pegar', 'agarrar', 'pincar'],
  ['prender', 'fixar', 'amarrar', 'travar'],
  ['soltar', 'liberar'],
  ['apertar', 'pressionar', 'comprimir'],
  ['perfurar', 'furar', 'vazar'],
  ['isolar', 'proteger', 'barrar', 'blindar'],
  ['usar', 'manusear', 'operar'],
  ['guiar', 'conduzir', 'orientar'],
  ['ramificar', 'bifurcar', 'arborizar', 'conectar', 'ligar'],
  ['ordenar', 'classificar', 'sequenciar', 'hierarquizar'],
  ['decidir', 'escolher', 'indicar', 'triar'],
  ['codificar', 'cifrar', 'embaralhar', 'misturar-bits', 'hashear'],
  ['projetar', 'perspectivar', 'fugir-ao-ponto'],
  ['enquadrar'],
];
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const normVerbo = (v) => semAcento(v).replace(/-se$/, '').replace(/\s+/g, '-');
const radical = (v) => normVerbo(v).split('-')[0].replace(/(ar|er|ir|or)$/, '').slice(0, 5);
const grupoDe = (v) => { const n = normVerbo(v); return VERBOS.find((g) => g.includes(n)) || null; };
// casa um verbo pedido com um verbo de capacidade: igual · mesmo grupo · mesmo radical (≥ 4 letras)
export function casaVerbo(pedido, cap) {
  const a = normVerbo(pedido); const b = normVerbo(cap);
  if (a === b) return 'igual';
  const g = grupoDe(a); if (g && g.includes(b)) return 'sinônimo';
  const ra = radical(a); const rb = radical(b);
  if (ra.length >= 4 && ra === rb) return 'radical';
  return null;
}

// ------------------------------------------------------------------ primitivas (geradores) pela NATUREZA VISUAL
// (skills/slidex-esteira/references/geradores.md). existe: caminho no acervo · falta: primitiva a construir.
export const PRIMITIVAS = [
  { id: 'torno', nome: 'torno / revolução (perfil girado)', existe: 'materiais/instrumentos.js (geo.revolucao) — instrumental-mao, seringa-carpule', naturezas: ['forma', 'mecanismo'], verbos: ['girar', 'explodir', 'montar', 'tocar'] },
  { id: 'chapa', nome: 'chapa recortada e dobrada (contorno vetorizado da foto)', existe: 'objetos/grampo/grampo.js', naturezas: ['forma'], verbos: ['abrir', 'encaixar', 'curvar', 'comparar'] },
  { id: 'campo', nome: 'campo de distância orgânico (camadas, cortes com tampa)', existe: 'nucleo/nucleo.js (sdf, malhar) — objetos/dente/dente.js, arcada, obturacao', naturezas: ['forma', 'vivo'], verbos: ['cortar', 'abrir', 'explodir', 'revelar', 'preencher'] },
  { id: 'trilho', nome: 'trilho / curva 3D (peça que segue um caminho)', existe: 'nucleo/nucleo.js (trilho) — lima-niti.seguir, cone-guta', naturezas: ['forma', 'processo', 'procedimento'], verbos: ['seguir', 'curvar', 'girar', 'reciprocar'] },
  { id: 'membrana', nome: 'membrana / simulação física simples (FEM, catenária)', existe: 'objetos/lencol/lencol.js', naturezas: ['forma', 'processo'], verbos: ['esticar', 'prender', 'perfurar', 'encaixar'] },
  { id: 'volume', nome: 'volume de voxels e cortes em planos', existe: 'objetos/tomografia/tomografia.js', naturezas: ['forma', 'dado', 'vivo'], verbos: ['cortar', 'deslizar', 'revelar'] },
  { id: 'conjunto', nome: 'conjunto posicionado por tabela (muitas peças de um gerador)', existe: 'objetos/arcada/arcada.js', naturezas: ['forma', 'vivo', 'estrutura'], verbos: ['destacar', 'separar', 'abrir', 'rotular'] },
  { id: 'importador', nome: 'importador de externo (malha → campo → núcleo)', existe: 'ferramentas/importar.mjs, externos/externo.js', naturezas: ['forma', 'vivo', 'lugar'], verbos: ['cortar', 'girar', 'destacar'] },
  { id: 'cena', nome: 'cena pronta (objetos conferidos em passos)', existe: 'cenas/cenas.js', naturezas: ['procedimento', 'mecanismo', 'processo'], verbos: ['montar', 'seguir', 'preencher', 'isolar'] },
  { id: 'serie-temporal', nome: 'série temporal (fita linha ↔ espiral, tendência, destaque)', existe: 'geradores/serie-temporal.js (piloto: co2-mauna-loa)', naturezas: ['dado', 'hipotese', 'sinal', 'processo'], verbos: ['crescer', 'transformar', 'comparar', 'separar', 'rotular'] },
  { id: 'particulas', nome: 'partículas e fluido (instâncias + integrador)', falta: true, naturezas: ['processo', 'dado'], verbos: ['fluir', 'convergir', 'separar', 'oscilar', 'preencher'] },
  { id: 'grafo', nome: 'grafo / rede / árvore (nós e arestas com layout)', falta: true, naturezas: ['estrutura', 'historia', 'abstracao'], verbos: ['ramificar', 'ordenar', 'decidir', 'destacar', 'seguir'] },
  { id: 'dados-3d', nome: 'visualização de dados 3D (barras, dispersão, mapa coroplético, superfície de dados)', falta: true, naturezas: ['dado', 'lugar'], verbos: ['crescer', 'comparar', 'acumular', 'destacar'] },
  { id: 'superficie', nome: 'superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator)', falta: true, naturezas: ['abstracao', 'processo', 'sinal'], verbos: ['transformar', 'convergir', 'oscilar', 'projetar', 'deslizar'] },
  { id: 'terreno', nome: 'esfera / terreno / globo procedural e geoespacial (relevo → malha, projeções)', falta: true, naturezas: ['lugar', 'dado'], verbos: ['aproximar', 'cortar', 'girar', 'orbitar', 'destacar'] },
  { id: 'crescimento', nome: 'crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção)', falta: true, naturezas: ['vivo', 'processo', 'abstracao'], verbos: ['crescer', 'ramificar', 'transformar', 'comparar'] },
  { id: 'cristal', nome: 'rede periódica / molécula (célula unitária + simetria; PDB, CIF)', falta: true, naturezas: ['forma', 'dado', 'abstracao'], verbos: ['girar', 'cortar', 'montar', 'crescer', 'rotular'] },
  { id: 'articulado', nome: 'mecanismo articulado (cadeia cinemática com juntas)', falta: true, naturezas: ['mecanismo'], verbos: ['girar', 'montar', 'explodir', 'oscilar', 'transformar'] },
  { id: 'linha-do-tempo', nome: 'linha do tempo 3D (eventos ancorados num trilho de tempo)', falta: true, naturezas: ['historia', 'estrutura', 'procedimento'], verbos: ['seguir', 'ordenar', 'comparar', 'rotular'] },
  { id: 'onda', nome: 'sinal / onda (forma de onda, espectro, campo oscilante)', falta: true, naturezas: ['sinal', 'processo', 'abstracao'], verbos: ['oscilar', 'decompor', 'separar', 'comparar'] },
  { id: 'svg', nome: '2D: SVG por estado, tipografia, gráfico (sempre disponível)', existe: 'engine + skills/slidex-design (sem acervo)', naturezas: Object.keys(NATUREZAS), verbos: [] },
];

// estimativas (min de agente), base: objetos novos do acervo custaram 40–100 min de agente cada
// (famílias instrumentos, isolamento e obturação, nov/2026; o grampo, sem silhueta conferida cedo,
// custou várias sessões); um deck overdrive custa ~US$ 10–13 por 40–55 min → ~US$ 0,25/min.
export const CLASSES = {
  'já existe': { min: [5, 15], caminho: 'usar.mjs <deck> <id> e a capacidade pedida (API)' },
  'variação de gerador': { min: [20, 45], caminho: 'preset/variante do gerador (novo-objeto.mjs --base) ou a capacidade que falta acrescentada ao objeto' },
  'espécie nova': { min: [40, 90], caminho: 'só os dados da espécie (tabelas com fonte) no gerador existente' },
  'objeto novo': { min: [40, 100], caminho: 'novo-objeto.mjs + a primitiva da natureza visual; referências antes' },
  'objeto novo + primitiva': { min: [100, 220], caminho: 'primitiva universal nova em acervo/geradores/ + o objeto fino que escolhe a fonte' },
  externo: { min: [40, 80], caminho: 'externos/<id>/ com LICENCA.md; importar.mjs (malha → campo → núcleo)' },
  'cenário': { min: [15, 30], caminho: 'externos/ (loja/IA com licença), sem medida; materiais do acervo' },
  '2D': { min: [10, 30], caminho: 'no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design)' },
  recusar: { min: [0, 0], caminho: 'não construir; a alternativa 2D/texto entra e a pergunta vai ao autor' },
};
const DOSSIE_MIN = [20, 40];
const US_POR_MIN = 0.25;

// ------------------------------------------------------------------ catálogos
function lerCatalogos() {
  const cat = JSON.parse(readFileSync(ARQ_CAT, 'utf8'));
  const cen = existsSync(ARQ_CENAS) ? JSON.parse(readFileSync(ARQ_CENAS, 'utf8')) : { cenas: [] };
  return [
    ...cat.objetos.map((o) => ({ ...o, _tipo: 'objeto', _usar: `node acervo/ferramentas/usar.mjs <deck> ${o.id}` })),
    ...cen.cenas.map((c) => ({ ...c, _tipo: 'cena', categoria: 'cena', _usar: `node acervo/ferramentas/usar.mjs <deck> cena:${c.id}` })),
  ];
}
const PARADAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'as', 'os', 'em', 'no', 'na', 'nos', 'nas', 'com', 'por', 'para', 'um', 'uma', 'ao', 'the', 'of', 'and']);
const tokens = (s) => semAcento(s).split(/[^a-z0-9.]+/).filter((t) => t.length >= 3 && !PARADAS.has(t));
const temDossie = (d) => d && existsSync(path.join(DOMINIOS, d, 'dossie.md'));
// estado declarado no topo do dossiê ("Estado: **pesquisado**"): esqueleto | pesquisado | em uso | conferido
const estadoDossie = (d) => { if (!temDossie(d)) return null; const m = readFileSync(path.join(DOMINIOS, d, 'dossie.md'), 'utf8').match(/Estado:\s*\*\*([^*]+)\*\*/); return m ? m[1].trim() : 'sem estado'; };
const temGerador = (o) => Boolean(o.gerador || (o.depende || []).some((d) => /geradores\/|objetos\/dente\/dente\.js/.test(d)) || (o.recursos || []).some((r) => /preset|gerar\(|gerador|variante/i.test(r)));

// ------------------------------------------------------------------ plano
function cruzar(p, itens, dominioAula) {
  const dominio = p.dominio || dominioAula;
  const nats = (p.natureza || []).map(semAcento);
  const verbos = (p.verbos || []).map(normVerbo);
  const termos = (p.termos || []).flatMap(tokens);
  const candidatos = itens.map((o) => {
    const texto = new Set(tokens([o.id, o.nome, ...(o.mostra || []), o.categoria].join(' ')));
    // flexão (curva/curvas/curvada) casa; radical curto com sufixo longo (volta/voltagem) não
    const termosAchados = [...new Set(termos.filter((t) => texto.has(t) || [...texto].some((x) => Math.min(x.length, t.length) >= 5 && Math.abs(x.length - t.length) <= 2 && (x.startsWith(t) || t.startsWith(x)))))];
    const cobertos = verbos.map((v) => { for (const c of o.capacidades || []) { const m = casaVerbo(v, c.verbo); if (m) return { verbo: v, cap: c.verbo, api: c.api, como: m }; } return null; });
    const natComum = (o.natureza || []).filter((n) => nats.includes(n));
    const score = (o.dominio === dominio ? 3 : 0) + Math.min(6, termosAchados.length * 2) + natComum.length + cobertos.filter(Boolean).length;
    // relevante: no MESMO domínio basta um termo; de OUTRO domínio, dois termos (homônimos: o "canal" iônico
    // não é o canal radicular) ou o pedido apontar o item em `base`
    const relevante = (o.dominio === dominio && termosAchados.length > 0) || termosAchados.length >= 2 || Boolean(p.base && p.base === o.id);
    return { o, termosAchados, cobertos, natComum, score, relevante };
  }).sort((a, b) => b.score - a.score);
  return { dominio, nats, verbos, candidatos };
}

function primitivaPara(p, nats, verbos) {
  if (p.visual) { const x = PRIMITIVAS.find((g) => g.id === p.visual); if (x) return { g: x, por: 'pedido (visual)' }; }
  // cena (combinação de objetos) e importador (forma de terceiros) não são natureza visual: só com `visual`
  const ranking = PRIMITIVAS.filter((g) => !['svg', 'cena', 'importador'].includes(g.id)).map((g) => ({
    g, s: g.naturezas.filter((n) => nats.includes(n)).length * 2 + verbos.filter((v) => g.verbos.some((gv) => casaVerbo(v, gv))).length,
  })).sort((a, b) => b.s - a.s || (a.g.falta ? 1 : 0) - (b.g.falta ? 1 : 0));
  return ranking[0] && ranking[0].s > 0 ? { g: ranking[0].g, por: 'natureza + verbos', alternativas: ranking.slice(1, 3).filter((r) => r.s > 0).map((r) => r.g.id) } : null;
}

function classificar(p, itens, dominioAula) {
  const { dominio, nats, verbos, candidatos } = cruzar(p, itens, dominioAula);
  const pend = []; const notas = [];
  const fonte = p.fonte || {};
  const semFonte = !fonte.tipo || fonte.tipo === 'nenhuma' || !fonte.ref;
  const lic = semAcento(fonte.licenca || '');
  const licencaBoa = /dominio publico|cc0|cc by|mit|autoriza|licenciad|permiss|uso livre|governo/.test(lic) && !/\bsem\b|nao tem|desconhec|a confirmar|nao verificad|incert/.test(lic);
  const invalidas = nats.filter((n) => !NATUREZAS[n]);
  if (invalidas.length) pend.push(`natureza desconhecida: ${invalidas.join(', ')} (ids: ${Object.keys(NATUREZAS).join(', ')})`);
  if (!p.alternativa2d) pend.push('defina a alternativa 2D (o deck usa até o objeto passar nos portões)');
  let classe; let caminho = ''; let candidato = null; let primitiva = null; const faltam = [];

  const restritas = nats.filter((n) => NATUREZAS[n] && NATUREZAS[n].regra === 'licenca');
  if (restritas.length && !licencaBoa) {
    classe = 'recusar';
    caminho = `${restritas.map((n) => NATUREZAS[n].nome).join(' + ')} sem licença/autorização registrada`;
    if (restritas.includes('pessoa')) pend.push('autorização de uso de imagem da pessoa (ou foto que o autor tem direito de usar); sem ela: silhueta genérica, texto ou a pergunta fica com o autor');
    if (restritas.includes('marca')) pend.push('permissão do titular da marca/pintura; a aula é sobre a marca? Se não, a forma genérica sem marca pode virar "objeto novo"');
    if (restritas.includes('obra')) pend.push('status de domínio público da obra E licença da reprodução (foto/escaneamento); sem os dois, recusar');
    const outras = nats.filter((n) => !restritas.includes(n) && NATUREZAS[n]);
    if (outras.length) notas.push(`o resto do pedido (${outras.join(', ')}) pode seguir sem a parte restrita: reescreva o pedido sem ${restritas.join('/')} se o autor quiser`);
  } else if (restritas.length && nats.every((n) => restritas.includes(n) || !NATUREZAS[n])) {
    classe = 'externo'; caminho = `imagem/modelo com licença registrada (${fonte.licenca}) em externos/<id>/LICENCA.md; crédito visível`;
  }
  if (!classe && restritas.length) notas.push(`a parte ${restritas.join('/')} entra como externo licenciado (${fonte.licenca}); o resto do pedido segue abaixo`);
  if (classe) { /* decidido acima */ } else if (p.papel === 'cenario') {
    classe = 'cenário'; caminho = CLASSES['cenário'].caminho;
  } else if (p.meio === '2d' || (nats.length && nats.every((n) => NATUREZAS[n] && NATUREZAS[n].regra === '2d') && p.meio !== '3d')) {
    classe = '2D'; caminho = CLASSES['2D'].caminho + ' (a natureza pede diagrama, não objeto)';
  } else if (fonte.tipo === 'externo') {
    classe = 'externo'; caminho = CLASSES.externo.caminho;
  } else {
    const rel = candidatos.filter((c) => c.relevante);
    const melhor = rel[0];
    if (p.base) {
      const b = itens.find((o) => o.id === p.base);
      if (!b) pend.push(`base "${p.base}" não está no catálogo`);
      else if (temGerador(b) && /dente|especie|espécie/.test(semAcento([b.gerador, ...(b.recursos || [])].join(' ')))) { classe = 'espécie nova'; candidato = candidatos.find((c) => c.o.id === b.id); caminho = `espécie nova no gerador de ${b.id} (${b.gerador || 'gerador'}): só as tabelas da espécie, com fonte`; }
      else { classe = 'variação de gerador'; candidato = candidatos.find((c) => c.o.id === b.id); caminho = `variação de ${b.id}: ${CLASSES['variação de gerador'].caminho}`; }
    }
    if (!classe && melhor) {
      candidato = melhor;
      const falta = verbos.filter((v, i) => !melhor.cobertos[i]);
      if (!falta.length) { classe = 'já existe'; caminho = `${melhor.o._usar}; ${melhor.cobertos.map((c) => `${c.verbo} → ${c.api}`).join('; ')}`; }
      else { classe = 'variação de gerador'; faltam.push(...falta); caminho = `${melhor.o.id} já mostra ${melhor.termosAchados.join(', ')}; falta: ${falta.join(', ')} (${temGerador(melhor.o) ? 'acrescentar ao gerador' : 'acrescentar ao objeto'})`; }
    }
    if (!classe) {
      primitiva = primitivaPara(p, nats, verbos);
      if (primitiva && primitiva.g.falta) { classe = 'objeto novo + primitiva'; caminho = `primitiva que falta: ${primitiva.g.nome} → acervo/geradores/${primitiva.g.id}.js; depois o objeto fino com a fonte`; }
      else if (primitiva) { classe = 'objeto novo'; caminho = `${primitiva.g.nome} (${primitiva.g.existe})`; }
      else { classe = 'objeto novo'; caminho = 'nenhuma primitiva casa: decidir a natureza visual (geradores.md) antes de estimar'; pend.push('natureza visual indefinida'); }
    }
  }
  if (semFonte && classe !== 'recusar' && classe !== '2D') pend.push('sem fonte de verdade: pergunta ao autor ANTES de construir (nada se modela de memória)');
  if (semFonte && classe === '2D') pend.push('o diagrama precisa da fonte (texto do autor ou documento primário)');
  if (fonte.doAutor && !fonte.ref) pend.push('o autor precisa mandar a referência dele (foto, tabela, texto)');
  const novoDossie = !temDossie(dominio) && !['já existe', 'recusar', '2D'].includes(classe);
  if (!temDossie(dominio)) pend.push(`domínio "${dominio}" sem dossiê: node acervo/ferramentas/esteira.mjs dossie ${dominio} (fontes de verdade e critérios ANTES do objeto)`);
  else if (estadoDossie(dominio) === 'esqueleto' && !['recusar', '2D'].includes(classe)) pend.push(`dossiê de "${dominio}" ainda é esqueleto: pesquisar fontes e critérios ANTES do objeto`);
  const [a, b] = CLASSES[classe].min;
  const portoes = classe === 'recusar' ? ['nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck'] : ['referência/fonte antes', ...nats.filter((n) => NATUREZAS[n]).map((n) => `${n}: ${NATUREZAS[n].conferencia}`), 'paridade visual com a referência', 'licença registrada', 'nível piloto até o autor conferir'];
  if (temDossie(dominio) && classe !== 'recusar') portoes.push(`checagens do dossiê de ${dominio}`);
  return { p, dominio, classe, caminho, candidato, primitiva, faltam, pend, notas, min: [a, b], novoDossie, portoes, outros: candidatos.filter((c) => c.relevante && c !== candidato).slice(0, 3) };
}

function plano(arq) {
  const P = JSON.parse(readFileSync(arq, 'utf8'));
  if (!Array.isArray(P.pedidos) || !P.pedidos.length) { console.error(`${arq}: sem "pedidos"`); process.exit(1); }
  const itens = lerCatalogos();
  const R = P.pedidos.map((p) => classificar(p, itens, P.dominio));
  const dominios = [...new Set(R.map((r) => r.dominio))];
  const dossies = dominios.filter((d) => !temDossie(d) && R.some((r) => r.dominio === d && r.novoDossie));
  const tot = R.reduce((s, r) => [s[0] + r.min[0], s[1] + r.min[1]], [0, 0]);
  const totD = [tot[0] + dossies.length * DOSSIE_MIN[0], tot[1] + dossies.length * DOSSIE_MIN[1]];
  const usd = (m) => `US$ ${Math.round(m * US_POR_MIN)}`;
  const cont = {}; R.forEach((r) => { cont[r.classe] = (cont[r.classe] || 0) + 1; });
  const L = [];
  const lin = (s = '') => L.push(s);
  const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  lin(`# Plano da esteira · ${P.aula || path.basename(arq)}`);
  lin('');
  if (P.ficticio) lin('> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.\n');
  lin(`Gerado por \`node acervo/ferramentas/esteira.mjs plano ${path.relative(process.cwd(), arq)}\` em ${new Date().toISOString().slice(0, 10)}. Domínio: **${dominios.join(', ')}**${P.autor ? ` · autor: ${P.autor}` : ''}. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.`);
  lin('');
  lin('## Resumo');
  lin('');
  lin(`- ${R.length} pedidos: ${Object.entries(cont).map(([k, v]) => `${v} ${k}`).join(' · ')}`);
  lin(`- Dossiê: ${dominios.map((d) => `${d} ${temDossie(d) ? `existe (${estadoDossie(d)})` : (dossies.includes(d) ? '**novo** (criar primeiro)' : 'não existe (não é necessário para este plano)')}`).join(' · ')}`);
  lin(`- Estimativa: **${totD[0]}–${totD[1]} min de agente** (~${usd(totD[0])}–${usd(totD[1]).replace('US$ ', '')})${dossies.length ? `, dos quais ${dossies.length * DOSSIE_MIN[0]}–${dossies.length * DOSSIE_MIN[1]} min de dossiê` : ''}. Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.`);
  lin('');
  lin('| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |');
  lin('|---|---|---|---|---|---|---|---|');
  R.forEach((r, i) => lin(`| ${i + 1} | ${esc(r.p.slide ?? '—')} | ${esc(r.p.ver)} | ${esc((r.p.natureza || []).join(', '))} | ${esc((r.p.verbos || []).join(', '))} | **${r.classe}** | ${esc(r.caminho)} | ${r.min[0]}–${r.min[1]} |`));
  lin('');
  lin('## Por pedido');
  R.forEach((r, i) => {
    lin('');
    lin(`### ${i + 1}. ${esc(r.p.id || `pedido ${i + 1}`)} — ${r.classe}`);
    lin('');
    lin(`- **Ver:** ${r.p.ver || '—'} · **prioridade:** ${r.p.prioridade || '—'} · **papel:** ${r.p.papel || 'explica'}`);
    lin(`- **Fonte de verdade:** ${r.p.fonte ? `${r.p.fonte.tipo || '?'} — ${r.p.fonte.ref || '(sem referência)'}${r.p.fonte.licenca ? ` · licença: ${r.p.fonte.licenca}` : ''}` : '**nenhuma**'}`);
    if (r.candidato) {
      const c = r.candidato;
      lin(`- **Melhor do acervo:** \`${c.o.id}\` (${c.o._tipo}, ${c.o.dominio || '?'}; termos: ${c.termosAchados.join(', ') || '—'}; natureza em comum: ${c.natComum.join(', ') || '—'})`);
      lin(`- **Verbos:** ${(r.p.verbos || []).map((v, k) => (c.cobertos[k] ? `${v} ✓ (${c.cobertos[k].como}: \`${c.cobertos[k].api}\`)` : `${v} ✗`)).join(' · ')}`);
    }
    if (r.outros.length) lin(`- **Outros candidatos:** ${r.outros.map((c) => `\`${c.o.id}\``).join(', ')}`);
    if (r.primitiva) lin(`- **Primitiva:** ${r.primitiva.g.nome} — ${r.primitiva.g.falta ? '**falta** (construir em acervo/geradores/)' : `existe: ${r.primitiva.g.existe}`} (por ${r.primitiva.por}${r.primitiva.alternativas && r.primitiva.alternativas.length ? `; alternativas: ${r.primitiva.alternativas.join(', ')}` : ''})`);
    lin(`- **Caminho:** ${r.caminho} · **estimativa:** ${r.min[0]}–${r.min[1]} min (${usd(r.min[0])}–${usd(r.min[1]).replace('US$ ', '')})`);
    lin(`- **Portões:** ${r.portoes.join(' · ')}`);
    lin(`- **Enquanto isso (2D):** ${r.p.alternativa2d || '**falta definir**'}`);
    r.notas.forEach((n) => lin(`- Nota: ${n}`));
    if (r.pend.length) lin(`- **Pendências:** ${r.pend.join(' · ')}`);
  });
  lin('');
  lin('## O que falta do autor');
  lin('');
  const pends = [];
  R.forEach((r, i) => r.pend.forEach((x) => pends.push(`${x} (pedido ${i + 1}${r.p.slide ? `, slide ${r.p.slide}` : ''})`)));
  const unicas = [...new Set(pends.map((x) => x.replace(/ \(pedido.*$/, '')))].map((x) => `${x} — ${pends.filter((y) => y.startsWith(x)).map((y) => y.slice(x.length + 2, -1)).join('; ')}`);
  (unicas.length ? unicas : ['nada']).forEach((x, i) => lin(`${i + 1}. ${x}`));
  lin('');
  lin('## Ordem sugerida');
  lin('');
  const pr = { alta: 0, media: 1, média: 1, baixa: 2 };
  const ord = R.map((r, i) => ({ r, i })).filter((x) => x.r.classe !== 'recusar' && x.r.classe !== '2D').sort((x, y) => (pr[x.r.p.prioridade] ?? 1) - (pr[y.r.p.prioridade] ?? 1) || x.r.min[1] - y.r.min[1]);
  if (dossies.length) lin(`0. Dossiê de ${dossies.join(', ')} (fontes e critérios; ${DOSSIE_MIN[0]}–${DOSSIE_MIN[1]} min cada).`);
  ord.forEach((x, k) => lin(`${k + 1}. Pedido ${x.i + 1} (${x.r.p.id || ''}, ${x.r.p.prioridade || 'média'}): ${x.r.classe}, ${x.r.min[0]}–${x.r.min[1]} min.`));
  lin('');
  lin('Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.');
  const md = `${L.join('\n')}\n`;
  const saida = opt('saida');
  if (saida) { writeFileSync(saida, md); console.log(`plano: ${saida}`); } else console.log(md);
  if (opt('json')) writeFileSync(opt('json'), JSON.stringify(R.map((r) => ({ id: r.p.id, slide: r.p.slide, classe: r.classe, caminho: r.caminho, candidato: r.candidato && r.candidato.o.id, primitiva: r.primitiva && r.primitiva.g.id, faltam: r.faltam, min: r.min, pendencias: r.pend })), null, 2));
  return R;
}

// ------------------------------------------------------------------ dossiê (esqueleto)
function dossie(nicho) {
  if (!nicho || !/^[a-z0-9][a-z0-9-]*$/.test(nicho)) { console.error('Uso: esteira.mjs dossie <nicho> (minúsculas, hífen; ex.: mineralogia, direito-legislativo)'); process.exit(1); }
  const pasta = path.join(DOMINIOS, nicho); const arq = path.join(pasta, 'dossie.md');
  if (existsSync(arq) && !args.includes('--forcar')) { console.error(`${arq} já existe (--forcar sobrescreve; prefira editar: o dossiê melhora com o uso)`); process.exit(1); }
  mkdirSync(pasta, { recursive: true });
  const nome = opt('nome', nicho.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()));
  const hoje = new Date().toISOString().slice(0, 10);
  writeFileSync(arq, `# Dossiê · ${nome}

> Estado: **esqueleto** (criado por \`esteira.mjs dossie ${nicho}\` em ${hoje}). Procedimento: \`skills/slidex-esteira/references/dossie.md\`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, dose, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase
TODO: do que tratam as aulas deste nicho e quem é o público (quem vai reprovar o erro em segundos).

## 2. Naturezas que mais aparecem
TODO: quais das naturezas universais (forma, vivo, mecanismo, processo, procedimento, dado, lugar, abstracao, estrutura, historia, hipotese, sinal, pessoa, marca, obra, metafora) este nicho pede, com um exemplo de pedido de cada.

## 3. Fontes de verdade
Pesquise (WebSearch/WebFetch) e confira cada link; ≥ 3 fontes, de tipos diferentes (norma/base pública, literatura revisada, referência visual).

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | TODO | | | | |
| 2 | TODO | | | | |
| 3 | TODO | | | | |

## 4. Licenças aceitáveis e o que recusar
TODO: o que pode entrar (domínio público, CC0, CC BY, dados governamentais com citação…), o que só entra em \`externos/\` com LICENCA.md, e o que se recusa (pessoa sem autorização, marca, reprodução de obra protegida, dado pessoal).

## 5. Critérios de "pronto" (além dos portões universais)
TODO: as checagens específicas que um especialista deste nicho faria (ex.: ângulos, unidades, sentidos, ordens, faixas publicadas). Cada uma vira, quando possível, uma linha de \`conferir.mjs\`.

## 6. Vocabulário de verbos do nicho
TODO: os verbos que os slides deste nicho pedem e o grupo universal de cada (\`node acervo/ferramentas/esteira.mjs verbos\`); verbo novo → acrescentar ao grupo em esteira.mjs.

## 7. Armadilhas conhecidas
TODO: o que parece certo e não é (o erro que o público pega). Começa vazio e cresce com o uso (lições em \`skills/slidex-aprender\`).

## 8. Objetos e cenas do acervo neste nicho
TODO: \`node acervo/ferramentas/esteira.mjs capacidades --dominio ${nicho}\`.

## 9. Histórico
- ${hoje}: esqueleto criado.
`);
  console.log(`dossiê: ${arq}\nPróximo: pesquisar e preencher as seções 3–7 (skills/slidex-esteira/references/dossie.md).`);
}

// ------------------------------------------------------------------ conferir capacidades × API real
function conferir() {
  const cat = JSON.parse(readFileSync(ARQ_CAT, 'utf8'));
  const cen = existsSync(ARQ_CENAS) ? JSON.parse(readFileSync(ARQ_CENAS, 'utf8')) : { cenas: [], base: 'cenas/cenas.js' };
  const ler = (f) => { const a = path.join(ACERVO, f); return existsSync(a) ? readFileSync(a, 'utf8') : ''; };
  const porId = Object.fromEntries(cat.objetos.map((o) => [o.id, o]));
  const fontesDe = (id, visto = new Set()) => {
    if (visto.has(id)) return ''; visto.add(id);
    if (/\.m?js$/.test(id)) return ler(id);
    const o = porId[id]; if (!o) return '';
    return ler(o.arquivo) + (o.depende || []).map((d) => fontesDe(d, visto)).join('\n');
  };
  let falhas = 0; const linhas = [];
  const falha = (s) => { falhas++; linhas.push(`  FALHA ${s}`); };
  const checar = (item, poses, fonte, rotulo) => {
    if (!item.dominio) falha(`${rotulo}: sem dominio`);
    else if (!temDossie(item.dominio)) falha(`${rotulo}: domínio "${item.dominio}" sem acervo/dominios/${item.dominio}/dossie.md`);
    if (!Array.isArray(item.natureza) || !item.natureza.length) falha(`${rotulo}: sem natureza`);
    else item.natureza.filter((n) => !NATUREZAS[n]).forEach((n) => falha(`${rotulo}: natureza "${n}" não existe`));
    if (!Array.isArray(item.capacidades) || !item.capacidades.length) { falha(`${rotulo}: sem capacidades`); return 0; }
    let n = 0;
    for (const c of item.capacidades) {
      if (!c.verbo || !c.api) { falha(`${rotulo}: capacidade sem verbo/api`); continue; }
      if (!grupoDe(c.verbo)) linhas.push(`  aviso ${rotulo}: verbo "${c.verbo}" fora dos grupos (casa só por radical; acrescente a VERBOS se for recorrente)`);
      const api = c.api.replace(/\([^)]*\)\s*$/g, (m) => m);
      for (const m of api.matchAll(/(?:pose|passo)\(([^)]*)\)/g)) for (const q of m[1].matchAll(/'([^']+)'/g)) { n++; if (!poses.includes(q[1])) falha(`${rotulo}: ${c.verbo} → pose/passo "${q[1]}" não existe (${poses.join(', ')})`); }
      const ids = new Set();
      for (const m of api.matchAll(/\b([a-zA-Z_]\w*)\s*\(/g)) if (!['pose', 'passo'].includes(m[1])) ids.add(m[1]);
      for (const m of api.matchAll(/estado\.(\w+)/g)) ids.add(m[1]);
      for (const seg of api.split(/[;]/)) { const m = seg.trim().match(/^([a-zA-Z_]\w*)\b(?!\s*\()/); if (m && !['pose', 'passo', 'estado'].includes(m[1])) ids.add(m[1]); }
      for (const id of ids) { n++; if (!new RegExp(`\\b${id}\\b`).test(fonte)) falha(`${rotulo}: ${c.verbo} → "${id}" não aparece no código do objeto nem das dependências`); }
    }
    return n;
  };
  let nObj = 0; let nRef = 0;
  for (const o of cat.objetos) { nObj++; nRef += checar(o, o.poses || [], fontesDe(o.id), o.id); }
  for (const c of cen.cenas) {
    nObj++;
    const fonte = [ler(cen.base || 'cenas/cenas.js'), ler(c.arquivo), ...(c.objetos || []).map((x) => fontesDe(x)), ...(c.dentes || []).map((x) => fontesDe(x))].join('\n');
    nRef += checar(c, c.passos || [], fonte, `cena:${c.id}`);
  }
  console.log(`esteira conferir: ${nObj} itens, ${nRef} referências à API conferidas no código${falhas ? `, ${falhas} falha(s)` : ', tudo verde'}.`);
  linhas.forEach((l) => console.log(l));
  process.exit(falhas ? 1 : 0);
}

function capacidades() {
  const dom = opt('dominio'); const vb = opt('verbo');
  const itens = lerCatalogos().filter((o) => !dom || o.dominio === dom);
  const mapa = new Map();
  itens.forEach((o) => (o.capacidades || []).forEach((c) => { if (vb && !casaVerbo(vb, c.verbo)) return; const k = c.verbo; if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(`${o._tipo === 'cena' ? 'cena:' : ''}${o.id} (${c.api})`); }));
  [...mapa.entries()].sort().forEach(([k, v]) => console.log(`${k}\n  ${v.join('\n  ')}`));
  const doms = [...new Set(lerCatalogos().map((o) => o.dominio))];
  console.log(`\ndomínios no acervo: ${doms.join(', ')} · dossiês: ${existsSync(DOMINIOS) ? readdirSync(DOMINIOS).filter((d) => temDossie(d)).join(', ') : '—'}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (cmd === 'plano' && alvo) plano(path.resolve(alvo));
  else if (cmd === 'dossie') dossie(alvo);
  else if (cmd === 'conferir') conferir();
  else if (cmd === 'capacidades') capacidades();
  else if (cmd === 'naturezas') Object.entries(NATUREZAS).forEach(([k, n]) => console.log(`${k.padEnd(13)} ${n.nome}\n${' '.repeat(14)}verdade: ${n.verdade}\n${' '.repeat(14)}conferência: ${n.conferencia}${n.regra !== 'normal' ? `\n${' '.repeat(14)}regra: ${n.regra}` : ''}`));
  else if (cmd === 'verbos') VERBOS.forEach((g) => console.log(`${g[0]}: ${g.slice(1).join(', ')}`));
  else { console.error('Uso: esteira.mjs plano <pedidos.json> [--saida plano.md] [--json r.json] | dossie <nicho> [--nome …] [--forcar] | conferir | capacidades [--dominio d] [--verbo v] | naturezas | verbos'); process.exit(1); }
}
