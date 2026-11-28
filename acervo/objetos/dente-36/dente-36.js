/* Slidex · acervo 3D · dente-36 — primeiro molar inferior esquerdo (FDI 36), com canais.

   Script clássico (abre do disco, sem rede). Carregue, nesta ordem: acervo/nucleo/nucleo.js →
   acervo/objetos/dente/dente.js (o GERADOR de dente) → este arquivo. Usa acervo/materiais/materiais.js
   se estiver carregado (senão, materiais simples). Este arquivo é só a ESPÉCIE 36 (as tabelas) e o
   registro do objeto; a máquina (campo, malhas, poses, cortes, acesso, canais) está no gerador.

     const dente = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: 'ultra' });
     scene.add(dente.grupo);
     dente.pose('corte-longitudinal');         // ou: inteiro, corte-transversal, explodido, raiox, acesso, acesso-corte
     onFrame((t, now, dt) => dente.atualizar(dt));

   API (a mesma de todo objeto do acervo — veja acervo/README.md):
     criar(THREE, opts) → {
       grupo,                       // Object3D raiz (mm; centro do dente na origem; +y oclusal)
       partes: { esmalte, dentina, polpa },        // malhas do dente inteiro
       cortes: { longitudinal, transversal },      // { plano, a, b, tampaA, tampaB } (metades reais)
       ancoras: { MV, DV, D, ML, DL, forameMV, forameML, forameD, furca, jacMesial, … } (Object3D, para rótulos)
       poses: { inteiro, 'corte-longitudinal', 'corte-transversal', explodido, raiox, acesso, 'acesso-corte',
                'acesso-preparado', 'acesso-corte-preparado' },   // + canal PREPARADO (lima 25/.08 no CT)
       materiais: { esmalte, dentina, polpa, tampa, fantasma… },
       pose(nome | estado, { instantaneo, duracao }) → segundos até assentar,
       atualizar(dt), estado (valores atuais), alvo, abrir(t), canais: { MV, ML, D }, esfera(pose),
       cortar(plano) → corte novo (metades + tampa) num plano qualquer { o, n } em mm,
       medidas, campo(x, y, z, out), preparar(nome[, cfg]), dispose(),
       preparo(t, canal?), preparo.ate(canal, s)   // canal natural (0) → preparado (1), sem regerar malha
       canalPreparado: { parametros, canais, envelope, campo, espaco(x, y, z) }   // o volume da lima no CT
     }

   Coordenadas do modelo (antes de centralizar): mm, y = oclusal (+), JAC vestibular em y = 0,
   z = vestibular (+), x = DISTAL (+). Para um 36 (lado esquerdo) a mesial fica em −x: olhando a
   face vestibular (câmera em +z), a mesial fica à esquerda, como na boca. O 46 é o espelho
   (objetos/dente-46; aqui, criar(THREE, { lado: '46' }) também o faz).

   ANATOMIA (o que é medida de tabela e o que é forma desenhada está em ficha.md):
   coroa 7,5 mm (cérvico-oclusal), raiz mesial 14 mm, MD 11,0 (coroa) / 9,0 (colo), VL 10,5 / 9,0,
   curvatura da JAC 1,0 mm na mesial e 0 na distal (Wheeler). Cinco cúspides (MV, DV, D, ML, DL),
   linguais mais altas; sulcos central, mesiovestibular, distovestibular e lingual; cristas
   marginais; tronco radicular (furca ~3 mm vestibular, ~4 mm lingual); raiz mesial larga
   (VL) com depressões mesial e distal, curva para mesial no terço cervical e para distal no apical;
   raiz distal inclinada para distal e curva para distal no terço apical (curvaturas na faixa média da
   literatura: referencias.md e ficha). Câmara pulpar no nível da JAC (assoalho), cornos
   sob as cúspides; canais MV, ML (Vertucci IV, forames separados) e D (achatado VL), cada um no
   MESMO eixo da raiz que o contém (centro da raiz + deslocamento proporcional à largura dela). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const G = A.dente;
  if (!G || !G.registrar) throw new Error('[acervo] dente-36: carregue acervo/objetos/dente/dente.js antes (o gerador de dente).');

  // Espécie 36. Tudo em mm; m = mesial (+), b = vestibular (+), y = altura acima da JAC vestibular.
  G.registrar({
    id: '36', fdi: 36,
    nome: 'Primeiro molar inferior esquerdo (36) com canais',
    lado: -1,   // x = lado·m: no 36 a mesial fica em −x (x = distal)
    espelho: { id: '46', nome: 'Primeiro molar inferior direito (46) com canais' },

    // ------------------------------------------------------------ medidas de origem
    medidas: {
      unidade: 'mm',
      fonte: 'Wheeler’s Dental Anatomy, Physiology and Occlusion (Nelson & Ash), tabela de medidas do primeiro molar inferior',
      coroa: { cervicoOclusal: 7.5, mesiodistal: 11.0, mesiodistalColo: 9.0, vestibulolingual: 10.5, vestibulolingualColo: 9.0 },
      raiz: { comprimentoMesial: 14.0, comprimentoDistal: 13.0, troncoVestibular: 3.0, troncoLingual: 4.0 },
      jac: { curvaturaMesial: 1.0, curvaturaDistal: 0.0 },
      esmalte: { cuspide: 2.35, fossa: 1.5, axial: 1.3 },
      camara: { assoalho: 'no nível da JAC', teto: 1.8, cornoMV: 3.05, cornoML: 3.15 },
      canais: { configuracaoMesial: 'Vertucci IV (2-2)', distal: '1 canal achatado VL', foramePequeno: 0.26 },
    },

    // ------------------------------------------------------------ contorno da coroa e do tronco
    // Meias-larguras por altura [y, valor]: mesial (am), distal (ad), vestibular (bv), lingual (bl).
    // MD 9,0 no colo → 11,0 nas áreas de contato (y ≈ 5); VL 9,0 → 10,5; bossa vestibular no terço
    // cervical, lingual no terço médio; a face vestibular converge para lingual no terço oclusal
    // (coroa inclinada para lingual sobre a raiz, típico dos posteriores inferiores).
    contorno: {
      am: [[-4.6, 4.2], [-3.5, 4.25], [-2, 4.35], [0, 4.5], [1, 4.75], [2.5, 5.15], [4.5, 5.45], [5.4, 5.5], [6.5, 5.22], [8, 4.6], [9.2, 4.1]],
      ad: [[-4.6, 4.15], [-3.5, 4.2], [-2, 4.3], [0, 4.45], [1, 4.7], [2.5, 5.1], [4.4, 5.42], [5.3, 5.33], [6.5, 4.95], [8, 4.35], [9.2, 3.9]],
      bv: [[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1, 4.98], [1.8, 5.25], [3, 5.15], [4.5, 4.8], [6, 4.22], [7.5, 3.45], [9.2, 2.7]],
      bl: [[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1.5, 4.85], [3, 5.22], [4.2, 5.33], [5.5, 5.18], [6.8, 4.62], [8, 3.95], [9.2, 3.4]],
    },
    // o contorno estreita um pouco para lingual e para distal (fator, distância)
    lateral: {
      estreitaLingual: [0.06, 5], estreitaDistal: [0.05, 5.5],
      // depressão de furca no tronco (vestibular e lingual)
      furca: { abaixoDe: -0.5, prof: 0.42, s2: 0.8, y: [-0.6, -3.2], b: [2.0, 3.6] },
    },
    // sulcos e fossetas das faces livres: mesiovestibular (termina na fosseta vestibular), distovestibular, lingual
    facesLivres: {
      desde: 3.2, faixa: [2.0, 3.6],
      termos: [
        { face: 'V', tipo: 'sulco', m: 1.3, prof: 0.3, s2: 0.2, y: [3.6, 5.2] },
        { face: 'V', tipo: 'fosseta', m: 1.3, y: 3.95, prof: 0.16, s2: 0.1 },
        { face: 'V', tipo: 'sulco', m: -2.35, prof: 0.2, s2: 0.16, y: [5.0, 6.2] },
        { face: 'L', tipo: 'sulco', m: 0.45, prof: 0.22, s2: 0.2, y: [5.3, 6.6] },
      ],
    },

    // ------------------------------------------------------------ face oclusal
    // Cúspides: ponta (m, b), altura H, arredondamento r, direção "para fora".
    cuspides: [
      { id: 'MV', m: 3.35, b: 2.45, H: 7.35, r: 0.45, fora: [0.25, 1] },
      { id: 'DV', m: -0.35, b: 2.85, H: 7.15, r: 0.45, fora: [0, 1] },
      { id: 'D', m: -3.75, b: 1.65, H: 6.75, r: 0.4, fora: [-0.75, 0.66] },
      { id: 'ML', m: 2.95, b: -2.55, H: 7.85, r: 0.5, fora: [0.15, -1] },
      { id: 'DL', m: -1.85, b: -2.6, H: 7.65, r: 0.5, fora: [-0.12, -1] },
    ],
    vertentes: { dentro: 0.62, fora: 1.05, lado: 0.9 },   // interna (crista triangular), externa, para M/D da crista
    // Cristas marginais (segmento, altura) e sulcos de desenvolvimento (polilinhas, m × b).
    cristas: [
      { a: [4.55, 1.85], b: [4.4, -2.1], H: 6.3, dentro: -1 },
      { a: [-4.5, 1.0], b: [-4.15, -2.0], H: 6.05, dentro: 1 },
    ],
    sulcos: [
      [[4.05, 0.05], [2.2, -0.05], [0.5, 0.15], [-1.4, 0.0], [-2.9, -0.15], [-3.65, -0.3]], // central
      [[1.45, 0.12], [1.35, 2.2], [1.25, 4.8]],   // mesiovestibular
      [[-2.2, 0.0], [-2.3, 1.8], [-2.55, 4.2]],   // distovestibular
      [[0.5, 0.12], [0.45, -2.3], [0.4, -5.0]],   // lingual
    ],
    // sulcos suplementares (rasos): nas vertentes, das fossas para as cristas — tiram o ar de "peças
    // encaixadas" que só os sulcos principais dão
    suplementares: [
      [[3.95, 0.0], [4.15, 1.2]], [[3.95, 0.0], [4.0, -1.3]], [[-3.15, -0.15], [-3.6, 0.8]], [[-3.15, -0.15], [-3.4, -1.2]],
      [[2.2, -0.05], [2.0, -1.2]], [[-1.4, 0.0], [-1.1, 1.3]], [[-1.4, 0.0], [-0.9, -1.25]], [[2.2, -0.05], [2.6, 1.0]],
    ],
    fossetas: [[0.45, 0.08, 0.22], [3.95, 0.0, 0.16], [-3.15, -0.15, 0.16]], // central, mesial, distal (m, b, profundidade)
    // concordâncias e fissuras (forma desenhada): esmalte com sulco vivo, JAD suave
    oclusal: {
      kEsmalte: 0.42, kSuave: 0.75,
      crista: { dentro: 0.95, fora: 1.35, r: 0.3, r2: 0.09 },
      sulco: { prof: 0.32, sigma: 0.18, alcance: 0.7 },
      suplementar: { prof: 0.13, sigma: 0.11, alcance: 0.4 },
      fosseta: { base: 0.3, s2: 0.05, alcance2: 0.5 },
    },

    // ------------------------------------------------------------ espessuras
    esmalte: { axial: 1.3, axialAte: [0, 2.8], cuspide: 1.05, cuspideEntre: [4.6, 7.3], minimo: 0.18 },   // 0 na JAC → 1,3 axial → 2,35 nas cúspides
    cemento: { colo: 0.03, apice: 0.17, entre: [-2, -13], transicao: -0.3 },                               // ~0,03 → 0,2 no ápice
    furca: { y: -3.4, inclinacaoB: 0.1 },   // fundo do tronco (furca): y = −3,4 + 0,1·b

    // ------------------------------------------------------------ raízes
    // Centro (cm, cb) e meias-larguras (MD = a, VL = bb) por altura [y, valor]; ápice arredondado
    // (s0a, s0b: últimos mm em que o perfil encolhe com √s). A mesial é larga no sentido VL e tem
    // depressões nas faces mesial e distal (corte em "rim"); a distal é mais oval.
    // CURVATURA (decisão do autor de 2026-11-28, "Sim" à comparação com dentes reais): os centros `cm`
    // foram redesenhados para que os canais (que seguem o centro da raiz) fiquem na faixa média da
    // literatura (referencias.md): ângulo de Schneider na vista clínica (MD) ~23–25° na mesial (micro-CT:
    // 25,2 ± 6,0°, Tang et al. 2025; 24,3/22,4°, Gu et al. 2010) e ~13–14° na distal (13,7°, raiz DV,
    // Gu et al. 2010), as duas curvas para distal (90–97 % dos canais, Chuppani Dastgerdi et al.
    // 2020); a distal inclinada para distal (~13° do eixo do dente), ângulo entre as faces da furca de
    // ~24° nos 5 mm abaixo dela (29,5 ± 9,2°, 11–47°, Qiu et al. 2024). A FORMA da curva é desenhada
    // (cm por altura): não é a de um indivíduo. Agora: mesial 23,0°, distal 13,1°, furca 23,6°; antes: mesial 19,7°, distal ~0° (reta e vertical).
    raizTopo: 0.6,
    raizes: {
      M: {
        ladoMD: 1, apice: -14.0, s0a: 2.0, s0b: 0.9,
        cm: [[0.6, 2.5], [-3.5, 2.75], [-6, 3.1], [-8, 3.2], [-10, 3.0], [-11.5, 2.65], [-13, 2.05], [-14.2, 1.55]],
        cb: [[0.6, 0], [-14.2, 0]],
        a: [[0.6, 1.95], [-3.5, 1.72], [-6, 1.68], [-9, 1.55], [-11.5, 1.25], [-13, 0.95], [-14.2, 0.85]],
        bb: [[0.6, 4.35], [-3.5, 4.2], [-6, 3.95], [-9, 3.45], [-11.5, 2.7], [-13, 1.9], [-14.2, 1.55]],
        sulco: { prof: 0.75, de: [-2.6, -5.0], ate: [-11, -13.6] },
        sulcoLados: 2,
      },
      D: {
        ladoMD: -1, apice: -13.0, s0a: 1.8, s0b: 1.2,
        cm: [[0.6, -2.5], [-3.5, -2.68], [-6, -2.98], [-8.5, -3.45], [-10.5, -3.98], [-12, -4.48], [-13.2, -4.92]],
        cb: [[0.6, 0], [-13.2, -0.1]],
        a: [[0.6, 1.95], [-3.5, 1.72], [-6, 1.63], [-9, 1.45], [-11, 1.15], [-13.2, 0.78]],
        bb: [[0.6, 4.0], [-3.5, 3.85], [-6, 3.5], [-9, 2.9], [-11, 2.2], [-13.2, 1.3]],
        sulco: { prof: 0.28, de: [-3.0, -5.5], ate: [-9, -12] },
        sulcoLados: 1,   // só na face mesial (voltada para a furca)
      },
    },

    // ------------------------------------------------------------ polpa
    // Câmara: o contorno da coroa em y = 0,5 encolhido (paredes de dentina ~2,5–2,8 mm), assoalho no
    // nível da JAC, teto a 1,8 mm com cornos sob as cúspides (a 58 % do caminho do centro à ponta).
    camara: {
      yContorno: 0.5, recuo: { am: 2.45, ad: 2.5, bv: 2.75, bl: 2.8 }, teto: 1.8, cornoFracao: 0.58,
      caixa: { m: 2.2, b: 1.95, yMin: -0.5, yMax: 3.3, margem: 1.1 },
      assoalho: { y: -0.35, bossa: 0.15, m2: 5, b2: 3.6 },
    },
    cornos: [{ id: 'MV', H: 3.05 }, { id: 'DV', H: 2.75 }, { id: 'D', H: 2.4 }, { id: 'ML', H: 3.15 }, { id: 'DL', H: 2.85 }],
    // Canais: raiz, lado VL (+1 V, −1 L, 0 centro), meias-larguras no forame → na entrada, entrada (m, b) no assoalho.
    canais: {
      MV: { raiz: 'M', lado: 1, ra: [0.13, 0.42], rb: [0.14, 0.5], entrada: [1.75, 1.3] },
      ML: { raiz: 'M', lado: -1, ra: [0.13, 0.42], rb: [0.14, 0.5], entrada: [1.75, -1.25] },
      D: { raiz: 'D', lado: 0, ra: [0.14, 0.55], rb: [0.16, 1.1], entrada: [-1.7, 0.0], desvio: -0.35 },
    },
    // MV/ML a 40 % da meia-largura VL da raiz (no mínimo 0,62); no terço cervical o canal se inclina
    // para a entrada (funil entre y −3,6 e −0,2: o "triângulo de dentina")
    canalForma: { afastamentoMin: 0.62, afastamentoFracao: 0.4, desvioTrecho: 1.6, funil: [-3.6, -0.2], afinamento: 0.85, topo: 0.35 },

    // ------------------------------------------------------------ acesso coronário (escolha de desenho: ficha.md)
    acesso: {
      divergencia: 5, arredondamento: 0.3, recessoPolpa: 0.3, folgaCanal: 0.02,   // apartirDe: o teto da câmara
      caixa: { m: 4.2, b: 4.0, yMin: -1.0, margem: 0.8 },
      grade: { h: 0.1, m0: -3.6, b0: -3.4, larguraM: 7.2, larguraB: 6.8, tetoDe: 4.0, tetoAte: -1.4 },
      morph: { yMin: -0.9, yMax: 9 },
    },

    // ------------------------------------------------------------ caixa, cortes, âncoras, limites
    caixa: { min: [-6.4, -15.0, -6.2], max: [6.4, 8.6, 6.2] },
    centroY: -3.2,              // meio do dente (de −15 a 7,85): a origem do grupo fica aqui
    planoTransversalY: -5.6,    // ~2 mm apical à furca: raiz M com MV e ML, raiz D com D
    corteLongitudinal: { canais: ['MV', 'D'], abaixoDe: -1.2 },
    ancoras: {
      furcaB: 4.2, jacMesial: { y: 1.0, fator: 0.98 }, jacVestibular: [0.5, 0], camara: [0, 1.0, 0], corno: 'MV', cavidade: [0, 5.2, 0],
      // no plano do corte longitudinal: [canal, y], câmara (x, y, z), esmalte e dentina (m, y, b), forame, cavidade
      corte: { canais: [['MV', -7.5], ['D', -7.0]], camara: [0, 0.9, 0], esmalte: [4.3, 6.0, 0], dentina: [3.4, 2.6, 0], forame: 'MV', cavidade: [0, 4.6, 0] },
    },
    limites: { oclusalDesde: 2.6, oclusalAbaixo: 6.2, lateralLonge: 1.6, raizesAte: 3.0, camaraDesde: -4, canaisAte: 1.6 },
  });

  A.objetos['dente-36'] = G.modulo('36');
})(typeof window !== 'undefined' ? window : globalThis);
