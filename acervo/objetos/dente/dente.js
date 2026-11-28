/* Slidex · acervo 3D · dente — GERADOR de dente com canais (campo de distância → malhas, poses,
   cortes, acesso coronário, linhas centrais dos canais).

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js antes; usa
   acervo/materiais/materiais.js se estiver carregado (senão, materiais simples).

   Separa DADOS e MÁQUINA: cada dente é uma ESPÉCIE = um objeto de dados (as tabelas: contorno da
   coroa, cúspides, cristas, sulcos, raízes, câmara, cornos, canais, acesso, caixa…), registrado
   aqui por um módulo fino (objetos/dente-36/dente-36.js, objetos/dente-46/dente-46.js). A máquina
   (este arquivo) é a mesma para todos e é a do dente-36 original, com os números trocados por
   leituras da espécie: o 36 sai idêntico (mesmos vértices e índices; ver ficha do 36).

     const D = SlidexAcervo.dente;
     D.registrar(especie)                 // { id: '36', lado: -1, …tabelas } (ver dente-36.js)
     D.espelhar('36', { … })              // a espécie espelhada no plano sagital (o 46 do 36)
     D.especie('36')                      // a "máquina montada" (campo, pontos, canais…; uma por página)
     D.criarDente(THREE, '46', opts)      // = D.especie('46').criar(THREE, opts): a API comum do acervo
     D.modulo('36')                       // o objeto de A.objetos['dente-36'] (com definirLado legado)

   CANAL PREPARADO (desde 2026-11-28): preparar('preparo-corte', { tamanho: 25, conicidade: 0.08, ct |
   recuo, canais: 'todos' | 'MV' | [...] }) gera a dentina do dente com o acesso e os canais PREPARADOS
   (o canal natural ∪ o volume da lima com a ponta no CT, ao longo do trilho da linha central);
   poses 'acesso-preparado' e 'acesso-corte-preparado'; preparo(t, canal) anima de natural (0) a
   preparado (1) sem regerar malha (a ponta de uma lima "virtual" desce até o CT e o canal abre até o
   raio dela naquele instante; a polpa que ela alcança some atrás da parede; a tampa do corte faz o
   mesmo no shader). Espécie: campoPreparo, campoCanalPreparado (espaço do canal, cortado pela cavidade:
   para os cortes), espacoCanalPreparado(x, y, z) (o mesmo sem cortar: para quem anda no canal), geometriaPreparo,
   preparoPadrao, envelopeLima. Conferência: objetos/dente/conferir.mjs §7 (paredes, perfuração,
   trajetória, cortes, morph).

   Coordenadas do modelo (antes de centralizar): mm, y = oclusal (+), JAC vestibular em y = 0,
   z = vestibular (+), x = m·lado, com m = MESIAL (+): no 36 (lado −1) a mesial fica em −x; no 46
   (lado +1), em +x. Olhando a face vestibular (câmera em +z), a mesial do 36 fica à esquerda e a do
   46 à direita, como na boca. O espelho é EXATO: campo46(x, y, z) = campo36(−x, y, z) (até o ruído
   do esmalte é ancorado na coordenada anatômica), e como a malha nasce do campo, triângulos e
   normais já saem com a orientação certa (nada de inverter a ordem dos índices). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] dente: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, mix, smoothstep, smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3 } = N.sdf;
  if (A.dente && A.dente.versao) return;   // já carregado (dois módulos de dente no mesmo deck)
  const GD = (A.dente = A.dente || {});
  GD.versao = 1;
  GD.especies = GD.especies || {};
  const MONTADAS = {};

  // =====================================================================================
  // ---------------------------------------------------------------- a máquina de uma espécie
  // =====================================================================================
  function montar(E) {
    const ID = `dente-${E.id}`;
    const LADO = E.lado;   // x = LADO·m (m = mesial +): −1 no 36 (mesial em −x), +1 no 46
    const MEDIDAS = E.medidas;
    const LIM = E.limites;   // limites de cálculo (onde cada termo do campo pode existir: só otimização)

    // ---------------------------------------------------------------- contorno da coroa e do tronco
    // Meias-larguras por altura y (mm acima da JAC vestibular): mesial (am), distal (ad), vestibular (bv), lingual (bl).
    const am = perfil(E.contorno.am);
    const ad = perfil(E.contorno.ad);
    const bv = perfil(E.contorno.bv);
    const bl = perfil(E.contorno.bl);

    // Cúspides: ponta (m = mesial +, b = vestibular +), altura, arredondamento, direção "para fora".
    const CUSPIDES = E.cuspides.map((c) => { const l = Math.hypot(...c.fora); return { ...c, fx: c.fora[0] / l, fz: c.fora[1] / l }; });
    const S_DENTRO = E.vertentes.dentro;   // inclinação da vertente interna (crista triangular)
    const S_FORA = E.vertentes.fora;       // vertente externa
    const S_LADO = E.vertentes.lado;       // para mesial/distal da crista
    const CRISTAS = E.cristas;
    const SULCOS = E.sulcos;
    const SUPLEMENTARES = E.suplementares;
    const FOSSETAS = E.fossetas;
    const OCL_P = E.oclusal;

    // Altura da face oclusal em (m, b): a união suave (smooth max) das cúspides e cristas, cones com
    // vertentes de inclinações diferentes. Os sulcos de desenvolvimento NASCEM onde as vertentes de
    // cúspides vizinhas se encontram. Devolve duas versões (OCL[0], OCL[1]):
    //   [0] esmalte: concordância pequena (sulco vivo) − fissuras e fossetas;
    //   [1] suave:  concordância larga, sem fissuras (a forma da junção amelodentinária, JAD).
    const VAL = new Float64Array(CUSPIDES.length + CRISTAS.length);
    const OCL = new Float64Array(2);
    const K_ESMALTE = OCL_P.kEsmalte; const K_SUAVE = OCL_P.kSuave;
    const CR = OCL_P.crista; const SU = OCL_P.sulco; const SP = OCL_P.suplementar; const FO = OCL_P.fosseta;
    function oclusal(m, b, out = OCL) {
      let n = 0;
      for (let i = 0; i < CUSPIDES.length; i++) {
        const c = CUSPIDES[i];
        const dm = m - c.m; const db = b - c.b;
        const dp = dm * c.fx + db * c.fz;       // para fora (+) / para dentro (−)
        const dq = -dm * c.fz + db * c.fx;      // ao longo da fileira
        const sp = dp > 0 ? dp * S_FORA : dp * S_DENTRO;
        const sq = dq * S_LADO;
        VAL[n++] = c.H - (Math.sqrt(sp * sp + sq * sq + c.r * c.r) - c.r);
      }
      for (let i = 0; i < CRISTAS.length; i++) {
        const c = CRISTAS[i];
        const d = segmento(m, b, c.a[0], c.a[1], c.b[0], c.b[1]);
        const lado = (m - (c.a[0] + c.b[0]) / 2) * c.dentro;   // > 0: para dentro da coroa
        const s = lado > 0 ? CR.dentro : CR.fora;
        VAL[n++] = c.H - (Math.sqrt(d * s * d * s + CR.r2) - CR.r);
      }
      let h = VAL[0]; let hs = VAL[0];
      for (let i = 1; i < n; i++) { h = -smin(-h, -VAL[i], K_ESMALTE); hs = -smin(-hs, -VAL[i], K_SUAVE); }
      let f = 0;
      for (let i = 0; i < SULCOS.length; i++) {
        const d = polilinha(m, b, SULCOS[i]);
        if (d < SU.alcance) f = Math.max(f, SU.prof * Math.exp(-(d * d) / (SU.sigma * SU.sigma)));
      }
      for (let i = 0; i < SUPLEMENTARES.length; i++) {
        const d = polilinha(m, b, SUPLEMENTARES[i]);
        if (d < SP.alcance) f = Math.max(f, SP.prof * Math.exp(-(d * d) / (SP.sigma * SP.sigma)));
      }
      for (let i = 0; i < FOSSETAS.length; i++) {
        const [pm, pb, prof] = FOSSETAS[i];
        const d2 = (m - pm) * (m - pm) + (b - pb) * (b - pb);
        if (d2 < FO.alcance2) f = Math.max(f, (FO.base + prof) * Math.exp(-d2 / FO.s2));
      }
      out[0] = h - f; out[1] = hs;
      return out;
    }

    // ---------------------------------------------------------------- raízes
    // Centro (m, b) e meias-larguras (MD = a, VL = bb) por altura; ápice com arredondamento (o
    // perfil encolhe com √s nos últimos s0 mm: ponta romba, não agulha); depressões (sulco) nas
    // faces proximais (sulcoLados 2: mesial e distal; 1: só a face voltada para a furca).
    // ladoMD: +1 raiz mesial, −1 distal (de que lado de m = 0 os canais dela podem existir).
    const RAIZ = {};
    Object.entries(E.raizes).forEach(([id, r]) => {
      const s = r.sulco;
      RAIZ[id] = {
        ...r, id,
        cm: perfil(r.cm), cb: perfil(r.cb), a: perfil(r.a), bb: perfil(r.bb),
        sulco: (y) => s.prof * smoothstep(s.de[0], s.de[1], y) * (1 - smoothstep(s.ate[0], s.ate[1], y)),
      };
    });
    const RAIZES = Object.values(RAIZ);
    const RAIZ_TOPO = E.raizTopo;
    function raizCampo(R, m, y, b) {
      const s = y - R.apice;
      const ta = s <= 0 ? 0 : Math.sqrt(Math.min(1, s / R.s0a));
      const tb = s <= 0 ? 0 : Math.sqrt(Math.min(1, s / R.s0b));
      const yc = Math.max(y, R.apice);
      const a = R.a(yc) * ta + 0.02;
      const bb = R.bb(yc) * tb + 0.02;
      const incl = R.cm.d(yc);
      const u = (m - R.cm(yc)) / Math.sqrt(1 + incl * incl);
      const v = b - R.cb(yc);
      let d = elipse(u, v, a, bb);
      const g = R.sulco(y);
      if (g > 0) {
        const lado = R.sulcoLados === 2 ? 1 : smoothstep(-0.2 * a, 0.5 * a, u * Math.sign(-R.cm(0)));
        d += g * lado * Math.exp(-(v * v) / (0.36 * bb * bb)) * smoothstep(0.2 * a, 0.8 * a, Math.abs(u));
      }
      return Math.max(d, -s, y - RAIZ_TOPO);
    }

    // ---------------------------------------------------------------- polpa (nasce do contorno externo)
    // Câmara: o contorno cervical da coroa encolhido, assoalho no nível da JAC, teto com cornos sob
    // as cúspides (na direção de cada ponta, a uma fração do caminho do centro). Canais: o centro da
    // raiz que os contém + deslocamento VL proporcional à largura da raiz, largura afinando até o
    // forame; no terço cervical o canal se inclina para a entrada no assoalho.
    const CM = E.camara;
    const yC = CM.yContorno;
    const CAMARA = { am: am(yC) - CM.recuo.am, ad: ad(yC) - CM.recuo.ad, bv: bv(yC) - CM.recuo.bv, bl: bl(yC) - CM.recuo.bl, teto: CM.teto };
    const CX = CM.caixa;
    const AS = CM.assoalho;
    const CORNOS = E.cornos.map((c) => { const k = CUSPIDES.find((x) => x.id === c.id); return { ...c, m: k.m * CM.cornoFracao, b: k.b * CM.cornoFracao }; });
    const ENTRADAS = {}; const CANAIS = {};
    Object.entries(E.canais).forEach(([id, c]) => { ENTRADAS[id] = c.entrada; CANAIS[id] = { ...c, id }; });
    const CF = E.canalForma;
    // canais agrupados por raiz (a polpa só procura um canal do lado de m = 0 em que a raiz dele está)
    const POR_RAIZ = RAIZES.map((R) => ({ R, canais: Object.values(CANAIS).filter((c) => c.raiz === R.id) })).filter((g) => g.canais.length);
    // Centro do canal (m, b) e meias-larguras na altura y.
    function canalEixo(c, y, out) {
      const R = RAIZ[c.raiz];
      const yc = Math.max(y, R.apice - 1);
      let m = R.cm(Math.max(yc, R.apice));
      let b = R.cb(Math.max(yc, R.apice));
      if (c.lado) b += c.lado * Math.max(CF.afastamentoMin, CF.afastamentoFracao * R.bb(Math.max(yc, R.apice)));
      if (c.desvio) m += c.desvio * smoothstep(R.apice + CF.desvioTrecho, R.apice, y) * Math.sign(R.cm(0)) * -1;
      const w = smoothstep(CF.funil[0], CF.funil[1], y);   // perto do assoalho: vai para a entrada
      out[0] = mix(m, c.entrada[0], w);
      out[1] = mix(b, c.entrada[1], w);
      const tt = clamp((y - R.apice) / (0 - R.apice), 0, 1) ** CF.afinamento;
      out[2] = mix(c.ra[0], c.ra[1], tt);
      out[3] = mix(c.rb[0], c.rb[1], tt);
      return out;
    }
    const EIXO = new Float64Array(4);
    function canalCampo(c, m, y, b) {
      canalEixo(c, y, EIXO);
      return Math.max(elipse(m - EIXO[0], b - EIXO[1], EIXO[2], EIXO[3]), y - CF.topo);
    }
    const assoalhoY = (m, b) => AS.y + AS.bossa * clamp(1 - (m * m) / AS.m2 - (b * b) / AS.b2, 0, 1);
    function camaraCampo(m, y, b) {
      // longe da câmara: a distância à caixa dela basta (positiva, sem superfície por perto)
      const fora = Math.max(Math.abs(m) - CX.m, Math.abs(b) - CX.b, CX.yMin - y, y - CX.yMax);
      if (fora > CX.margem) return fora;
      const a = m >= 0 ? CAMARA.am : CAMARA.ad;
      const bw = b >= 0 ? CAMARA.bv : CAMARA.bl;
      const lat = superelipse3(m, b, a, bw);
      let teto = CAMARA.teto;
      for (let i = 0; i < CORNOS.length; i++) {
        const c = CORNOS[i];
        const d = Math.hypot(m - c.m, b - c.b);
        teto = -smin(-teto, -(c.H - (Math.sqrt(d * 0.95 * d * 0.95 + 0.36) - 0.6)), 0.6);
      }
      const assoalho = assoalhoY(m, b);
      return smax(smax(lat, (y - teto) * 0.8, 0.6), assoalho - y, 0.6);
    }

    // ---------------------------------------------------------------- campo completo
    // out[0] dente (superfície externa) · out[1] casca de esmalte · out[2] dentina (borda interna do
    // esmalte e do cemento, para a tampa do corte) · out[3] polpa · out[4] e = altura acima da JAC ·
    // out[5] corpo (dentina + cemento: a malha "dentina", que na raiz É a superfície externa).
    const NCAMPOS = 6;
    const JC = MEDIDAS.jac;
    const jac = (m, b) => { const r = Math.hypot(m, b) || 1; return JC.curvaturaMesial * smoothstep(0.15, 0.95, m / r) + JC.curvaturaDistal * smoothstep(0.15, 0.95, -m / r); };
    // Contorno lateral (superelipse por altura) + depressão de furca; LAT[0] com os sulcos das faces
    // livres (esmalte), LAT[1] sem eles (JAD).
    const LAT = new Float64Array(2);
    const LP = E.lateral; const FD = LP.furca; const FL = E.facesLivres; const TERMOS = FL.termos;
    function lateral(m, y, b) {
      const a = (m >= 0 ? am(y) : ad(y)) * (1 - LP.estreitaLingual[0] * clamp(-b / LP.estreitaLingual[1], 0, 1));
      const bw = (b >= 0 ? bv(y) : bl(y)) * (1 - LP.estreitaDistal[0] * clamp(-m / LP.estreitaDistal[1], 0, 1));
      let d = superelipse3(m, b, a, bw);
      // depressão de furca no tronco (vestibular e lingual)
      if (y < FD.abaixoDe) d += FD.prof * Math.exp(-(m * m) / FD.s2) * smoothstep(FD.y[0], FD.y[1], y) * smoothstep(FD.b[0], FD.b[1], Math.abs(b));
      LAT[1] = d;
      if (y > FL.desde) {
        // sulcos e fossetas nas faces livres (vestibular V, lingual L)
        const vest = smoothstep(FL.faixa[0], FL.faixa[1], b); const ling = smoothstep(FL.faixa[0], FL.faixa[1], -b);
        for (let i = 0; i < TERMOS.length; i++) {
          const t = TERMOS[i]; const w = t.face === 'V' ? vest : ling;
          if (!(w > 0)) continue;
          if (t.tipo === 'fosseta') d += t.prof * Math.exp(-((m - t.m) ** 2 + (y - t.y) ** 2) / t.s2) * w;
          else d += t.prof * Math.exp(-((m - t.m) ** 2) / t.s2) * smoothstep(t.y[0], t.y[1], y) * w;
        }
      }
      LAT[0] = d;
      return LAT;
    }
    // Termo oclusal com a altura normalizada pelo gradiente (≈ distância de verdade), nas duas versões.
    const OC = new Float64Array(2); const OCm = new Float64Array(2); const OCb = new Float64Array(2);
    function oclusalCampo(m, y, b) {
      if (y < LIM.oclusalDesde) { OC[0] = OC[1] = y - LIM.oclusalAbaixo; return OC; }
      const e = 0.04;
      oclusal(m, b, OC); oclusal(m + e, b, OCm); oclusal(m, b + e, OCb);
      for (let i = 0; i < 2; i++) {
        const gm = (OCm[i] - OC[i]) / e; const gb = (OCb[i] - OC[i]) / e;
        OC[i] = (y - OC[i]) / Math.sqrt(1 + gm * gm + gb * gb);
      }
      return OC;
    }
    // espessuras: esmalte (0 na JAC → axial → maior nas cúspides), cemento (fino no colo → maior no ápice)
    const ES = E.esmalte; const CE = E.cemento; const FU = E.furca;
    const espEsmalte = (e, y) => ES.axial * smoothstep(ES.axialAte[0], ES.axialAte[1], e) + ES.cuspide * smoothstep(ES.cuspideEntre[0], ES.cuspideEntre[1], y);
    function campo(x, y, z, out, so) {
      const m = LADO * x; const b = z;
      // corpo: contorno lateral ∩ face oclusal ∩ fundo do tronco (furca), ∪ raízes
      const furca = FU.y + FU.inclinacaoB * b;
      lateral(m, y, b);
      if (LAT[1] > LIM.lateralLonge) { OC[0] = OC[1] = -9; } else oclusalCampo(m, y, b);   // fora, ao lado: o lateral manda
      let dente = smax(LAT[0], OC[0], 0.5);
      let suave = smax(LAT[1], OC[1], 0.6);
      let raizes = 99;
      if (y <= LIM.raizesAte && RAIZES.length) { raizes = raizCampo(RAIZES[0], m, y, b); for (let i = 1; i < RAIZES.length; i++) raizes = Math.min(raizes, raizCampo(RAIZES[i], m, y, b)); }
      dente = smin(smax(dente, furca - y, 0.8), raizes, 0.85);
      suave = smin(smax(suave, furca - y, 0.8), raizes, 0.85);
      const e = y - jac(m, b);
      // microdetalhe do esmalte (irregularidade fina, ~10 µm): reflexo vivo, não de plástico. Ancorado
      // na coordenada anatômica (−m = distal): o espelho (46) tem o mesmo esmalte, espelhado.
      if (e > 0 && dente > -0.3 && dente < 0.3) dente += 0.012 * ruido3(-m * 3.1, y * 3.1, z * 3.1) * smoothstep(0, 1, e);
      const te = espEsmalte(e, y);
      const tc = (CE.colo + CE.apice * smoothstep(CE.entre[0], CE.entre[1], y)) * smoothstep(0, CE.transicao, e);
      out[0] = dente;
      out[1] = Math.max(dente, -(suave + Math.max(te, ES.minimo) + 0.03), -e);   // margem cervical com espessura mínima (malha limpa)
      out[2] = suave + (e > 0 ? te : tc);
      out[4] = e;
      out[5] = suave + (e > 0 ? te : 0);
      // polpa: só existe dentro do dente (sai na superfície só no forame)
      if (dente > 0.6 || (so !== undefined && so !== 3)) { out[3] = dente; return out; }
      let p = y < LIM.camaraDesde ? 9 : camaraCampo(m, y, b);
      if (y < LIM.canaisAte) {
        // por raiz: o menor dos canais dela, ou 9 se m está do outro lado (a raiz mesial, ladoMD +1,
        // só tem canal em m > −0,5; a distal, em m < 0,5); depois o menor entre as raízes
        let cc = 9;
        for (let g = 0; g < POR_RAIZ.length; g++) {
          const G = POR_RAIZ[g];
          let v = 9;
          if (G.R.ladoMD * m > -0.5) { v = canalCampo(G.canais[0], m, y, b); for (let k = 1; k < G.canais.length; k++) v = Math.min(v, canalCampo(G.canais[k], m, y, b)); }
          cc = g ? Math.min(cc, v) : v;
        }
        p = smin(p, cc, 0.5);
      }
      out[3] = Math.max(p, dente - 0.03);
      return out;
    }
    // Caixa que contém o dente (mm, coordenadas do modelo).
    const CAIXA = E.caixa;

    // Pontos de referência (coordenadas do modelo, mm), para rótulos e QA.
    const AN = E.ancoras;
    function pontos() {
      const P = {};
      const xyz = (m, y, b) => [LADO * m, y, b];
      CUSPIDES.forEach((c) => { P[c.id] = xyz(c.m, c.H, c.b); });
      const o = new Float64Array(4);
      Object.entries(CANAIS).forEach(([id, c]) => {
        const R = RAIZ[c.raiz];
        canalEixo(c, R.apice + 0.15, o);
        P[`forame${id}`] = xyz(o[0], R.apice + 0.15, o[1]);
        P[`entrada${id}`] = xyz(c.entrada[0], -0.1, c.entrada[1]);
      });
      RAIZES.forEach((R) => { P[`apice${R.id}`] = xyz(R.cm(R.apice), R.apice, 0); });
      P.furca = xyz(0, FU.y + FU.inclinacaoB * AN.furcaB, AN.furcaB);
      P.jacMesial = xyz(am(AN.jacMesial.y) * AN.jacMesial.fator, AN.jacMesial.y, 0);
      P.jacVestibular = xyz(AN.jacVestibular[0], AN.jacVestibular[1], bv(AN.jacVestibular[1]));
      P.camara = xyz(...AN.camara);
      const cn = CORNOS.find((c) => c.id === AN.corno) || CORNOS[0];
      P[`corno${cn.id}`] = xyz(cn.m, cn.H, cn.b);
      return P;
    }
    // Eixo de cada canal (para QA e para ajustar o plano do corte longitudinal).
    function eixoCanal(id, passo = 0.25) {
      const c = CANAIS[id]; const R = RAIZ[c.raiz];
      const o = new Float64Array(4); const pts = [];
      for (let y = -0.3; y >= R.apice + 0.1; y -= passo) { canalEixo(c, y, o); pts.push([LADO * o[0], y, o[1], o[2], o[3]]); }
      return pts;
    }
    // Plano do corte longitudinal: mesiodistal, ajustado (mínimos quadrados) para passar pelo eixo
    // dos canais escolhidos pela espécie (no 36: MV e D; um plano MD exato no centro passaria ENTRE
    // MV e ML e não mostraria canal nenhum na raiz mesial). z = A + B·x + C·y.
    const CL = E.corteLongitudinal;
    function planoLongitudinal() {
      const pts = [].concat(...CL.canais.map((id) => eixoCanal(id, 0.2).filter((p) => p[1] < CL.abaixoDe)));
      let S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let T = [0, 0, 0];
      pts.forEach(([x, y, z]) => { const r = [1, x, y]; for (let i = 0; i < 3; i++) { T[i] += r[i] * z; for (let j = 0; j < 3; j++) S[i][j] += r[i] * r[j]; } });
      // resolve 3×3 (Cramer)
      const det = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
      const D0 = det(S);
      const col = (k) => S.map((row, i) => row.map((v, j) => (j === k ? T[i] : v)));
      const [a, bx, cy] = [det(col(0)) / D0, det(col(1)) / D0, det(col(2)) / D0];
      // plano: z − bx·x − cy·y − a = 0 → normal (−bx, −cy, 1)
      const o = [0, -3, a + cy * -3];
      const pl = N.plano(o, [-bx, -cy, 1], [0, 1, 0]);
      pl.residuo = Math.sqrt(pts.reduce((s, [x, y, z]) => s + (z - (a + bx * x + cy * y)) ** 2, 0) / pts.length);
      return pl;
    }
    const PLANO_TRANSVERSAL_Y = E.planoTransversalY;

    // =====================================================================================
    // ---------------------------------------------------------------- linhas centrais dos canais
    // =====================================================================================
    // Tiradas da POLPA do próprio campo (não do desenho dos canais): centro das seções. Começa 1 mm
    // abaixo do assoalho, numa seção horizontal em volta da entrada do modelo (só para saber qual
    // região é qual canal); sobe com seções horizontais até a área saltar (o canal se abre na câmara:
    // é a ENTRADA) e desce com seções PERPENDICULARES ao trajeto (prevê o próximo ponto pela direção
    // das últimas seções e corrige pelo centro da seção) até o centro sair do dente (o FORAME). Cada
    // seção dá a área (diâmetro equivalente) e os momentos de inércia (diâmetros menor e maior).
    const SECAO = { grade: 0.03, passo: 0.1 };
    function secaoPolpa(P, T, raioMax, avaliar) {
      const h = SECAO.grade;
      const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const U = norm(cross(Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], T)); const V = cross(T, U);
      const N2 = Math.ceil(raioMax / h); const W = 2 * N2 + 1;
      const vis = new Uint8Array(W * W); const fila = [];
      const o = new Float64Array(NCAMPOS);
      const val = (i, j) => { const u = (i - N2) * h; const v = (j - N2) * h; avaliar(P[0] + U[0] * u + V[0] * v, P[1] + U[1] * u + V[1] * v, P[2] + U[2] * u + V[2] * v, o); return o; };
      let semente = null;
      for (let r = 0; r <= 10 && !semente; r++) for (let di = -r; di <= r && !semente; di++) for (let dj = -r; dj <= r && !semente; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) === r && val(N2 + di, N2 + dj)[3] < 0) semente = [N2 + di, N2 + dj];
      }
      if (!semente) return null;
      vis[semente[1] * W + semente[0]] = 1; fila.push(semente);
      let A0 = 0; let su = 0; let sv = 0; let suu = 0; let svv = 0; let suv = 0; let fora = 0; let borda = false;
      while (fila.length) {
        const [i, j] = fila.pop();
        const r = val(i, j); const d = r[3]; const dt = r[0];
        const w = clamp(0.5 - d / h, 0, 1);   // fração da célula dentro (borda suave: área sem degraus)
        if (w > 0) {
          const u = (i - N2) * h; const v = (j - N2) * h;
          A0 += w; su += w * u; sv += w * v; suu += w * u * u; svv += w * v * v; suv += w * u * v;
          if (dt > 0) fora += w;
        }
        if (d < 0.5 * h) for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
          if (a < 0 || b < 0 || a >= W || b >= W) { borda = true; continue; }
          if (!vis[b * W + a]) { vis[b * W + a] = 1; fila.push([a, b]); }
        }
      }
      if (A0 <= 0) return null;
      const cu = su / A0; const cv = sv / A0;
      const Iuu = suu / A0 - cu * cu; const Ivv = svv / A0 - cv * cv; const Iuv = suv / A0 - cu * cv;
      const tr = Iuu + Ivv; const disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - (Iuu * Ivv - Iuv * Iuv)));
      const l1 = tr / 2 + disc; const l2 = Math.max(0, tr / 2 - disc);
      const ang = 0.5 * Math.atan2(2 * Iuv, Iuu - Ivv);   // eixo maior, no plano (U, V)
      const e1 = [0, 1, 2].map((k) => U[k] * Math.cos(ang) + V[k] * Math.sin(ang));
      const area = A0 * h * h;
      return {
        centro: [0, 1, 2].map((k) => P[k] + U[k] * cu + V[k] * cv), area, borda, foraDoDente: fora / A0,
        diametro: 2 * Math.sqrt(area / Math.PI), dMax: 4 * Math.sqrt(l1), dMin: 4 * Math.sqrt(l2), eixoMaior: e1,
      };
    }
    function extrairCanaisBruto(avaliar = campo) {
      const res = {};
      const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
      const passo = SECAO.passo;
      for (const [id, c] of Object.entries(CANAIS)) {
        const s0 = secaoPolpa([LADO * c.entrada[0], -1.0, c.entrada[1]], [0, -1, 0], 1.6, avaliar);
        // sobe: seções horizontais até a área saltar (a câmara)
        const sobe = []; let ref = s0.area; let P = s0.centro;
        for (let y = -1.0 + passo; y < 1.5; y += passo) {
          const s = secaoPolpa([P[0], y, P[2]], [0, -1, 0], 1.6, avaliar);
          if (!s || s.borda || s.area > 2.2 * ref) break;
          sobe.push(s); ref = Math.min(ref, s.area); P = s.centro;
        }
        sobe.reverse();
        // desce: seções perpendiculares ao trajeto, até o centro sair do dente
        const desce = []; const trilha = [s0.centro]; let T = [0, -1, 0]; P = s0.centro;
        for (let k = 0; k < 400; k++) {
          const s = secaoPolpa([P[0] + T[0] * passo, P[1] + T[1] * passo, P[2] + T[2] * passo], T, 1.2, avaliar);
          if (!s) break;
          desce.push(s);
          if (s.foraDoDente > 0.5) break;
          trilha.push(s.centro);
          if (trilha.length > 2) { const a = trilha[Math.max(0, trilha.length - 4)]; const z = trilha[trilha.length - 1]; T = norm([z[0] - a[0], z[1] - a[1], z[2] - a[2]]); }
          P = s.centro;
        }
        const todas = [...sobe, s0, ...desce];
        res[id] = { secoes: todas, entradaSecao: s0 };
      }
      return res;
    }
    // Resultado empacotado (e guardado no cache do núcleo: a extração custa ~0,3 s; com o cache, nada).
    const CANAIS_MEMO = {};
    const COORD = `modelo (antes de centralizar): x ${LADO < 0 ? 'distal' : 'mesial'} (${E.id}), y oclusal, z vestibular`;
    function linhasCentrais() {
      const k = String(LADO);
      if (CANAIS_MEMO[k]) return CANAIS_MEMO[k];
      const gerar = function* () {
        const r = extrairCanaisBruto();
        const ids = Object.keys(r); const arrays = []; const meta = { tipo: 'canais', ids, n: [], entradas: {} };
        ids.forEach((id) => {
          const S = r[id].secoes; meta.n.push(S.length);
          const P = new Float32Array(S.length * 3); const D3 = new Float32Array(S.length * 3);
          S.forEach((s, i) => { P.set(s.centro, 3 * i); D3[3 * i] = s.diametro; D3[3 * i + 1] = s.dMin; D3[3 * i + 2] = s.dMax; });
          arrays.push({ dados: P, enc: 0 }, { dados: D3, enc: 0 });
          const e = r[id].entradaSecao;
          meta.entradas[id] = { centro: e.centro, dMin: e.dMin, dMax: e.dMax, eixoMaior: e.eixoMaior };
        });
        return { meta, arrays };
      };
      let pac;
      if (N.dadosCache) {
        pac = N.dadosCache({ campo, nCampos: NCAMPOS, caixa: CAIXA, extra: { canais: Object.keys(CANAIS), lado: LADO, secao: SECAO, versao: 1 } }, gerar, { sincrono: true });
      } else { const g = gerar(); let r; while (!(r = g.next()).done); pac = { meta: r.value.meta, arrays: r.value.arrays.map((a) => a.dados) }; }
      const out = {};
      pac.meta.ids.forEach((id, kk) => {
        const P = pac.arrays[2 * kk]; const D3 = pac.arrays[2 * kk + 1]; const n = pac.meta.n[kk];
        const pts = []; const diametros = []; const diametrosMin = []; const diametrosMax = []; const s = [0];
        for (let i = 0; i < n; i++) {
          pts.push([P[3 * i], P[3 * i + 1], P[3 * i + 2]]);
          diametros.push(D3[3 * i]); diametrosMin.push(D3[3 * i + 1]); diametrosMax.push(D3[3 * i + 2]);
          if (i) s.push(s[i - 1] + Math.hypot(P[3 * i] - P[3 * i - 3], P[3 * i + 1] - P[3 * i - 2], P[3 * i + 2] - P[3 * i - 1]));
        }
        out[id] = {
          id, pontos: pts, diametros, diametrosMin, diametrosMax, s, comprimento: s[n - 1],
          entrada: pts[0], forame: pts[n - 1], secaoEntrada: pac.meta.entradas[id],
          unidade: 'mm', coordenadas: COORD,
        };
      });
      CANAIS_MEMO[k] = out;
      return out;
    }

    // =====================================================================================
    // ---------------------------------------------------------------- cavidade de acesso coronário
    // =====================================================================================
    // DERIVADO DO MODELO: o contorno no nível do assoalho é a projeção da câmara pulpar (a mesma
    // superelipse da câmara, com as meias-larguras CAMARA) unida às seções das ENTRADAS dos canais
    // (elipses tiradas da polpa a 1 mm abaixo do assoalho, pelas linhas centrais acima); acima das
    // entradas o canal sobe na vertical (a tangente da linha central na entrada), então o prisma
    // vertical sobre esse contorno dá acesso em linha reta às entradas. O fundo é o próprio assoalho
    // da câmara (o teto e a polpa da câmara saem; a polpa dos canais fica, recuada da entrada).
    // ESCOLHA DE DESENHO (da espécie): divergência das paredes para oclusal (por parede, a partir do
    // nível do teto), arredondamento das bordas, recesso da polpa na entrada. Ver a ficha.
    const AE = E.acesso;
    const ACESSO = { divergencia: AE.divergencia, apartirDe: AE.apartirDe === undefined ? CAMARA.teto : AE.apartirDe, arredondamento: AE.arredondamento, recessoPolpa: AE.recessoPolpa, folgaCanal: AE.folgaCanal };
    const TAN_DIV = Math.tan((ACESSO.divergencia * Math.PI) / 180);
    const AC_CX = AE.caixa;
    let ORIF = null;
    function orificios() {
      if (ORIF) return ORIF;
      const C = linhasCentrais();
      ORIF = Object.values(C).map((c) => {
        const e = c.secaoEntrada; const m = LADO * e.centro[0]; const b = e.centro[2];
        const em = LADO * e.eixoMaior[0]; const eb = e.eixoMaior[2]; const l = Math.hypot(em, eb) || 1;
        return { id: c.id, m, b, c: em / l, s: eb / l, a: e.dMax / 2, bb: e.dMin / 2 };
      });
      return ORIF;
    }
    // contorno 2D (m, b) expandido de e mm: câmara ∪ entradas
    function contornoAcesso(m, b, e) {
      const a = (m >= 0 ? CAMARA.am : CAMARA.ad) + e; const bw = (b >= 0 ? CAMARA.bv : CAMARA.bl) + e;
      let d = superelipse3(m, b, a, bw);
      const OR = ORIF || orificios();
      for (let i = 0; i < OR.length; i++) {
        const o = OR[i]; const dm = m - o.m; const db = b - o.b;
        d = smin(d, elipse(dm * o.c + db * o.s, -dm * o.s + db * o.c, o.a + e, o.bb + e), 0.3);
      }
      return d;
    }
    // (m = mesial +: cavidadeAcesso(LADO·x, y, z) nas coordenadas do modelo)
    function cavidadeAcesso(m, y, b) {
      const fora = Math.max(Math.abs(m) - AC_CX.m, Math.abs(b) - AC_CX.b, AC_CX.yMin - y);
      if (fora > AC_CX.margem) return fora;
      const e = Math.max(0, y - ACESSO.apartirDe) * TAN_DIV;
      const prisma = Math.max(contornoAcesso(m, b, e), assoalhoY(m, b) + 0.05 - y);
      return smin(camaraCampo(m, y, b), prisma, 0.2);
    }
    // Campo do dente com o acesso: dente, esmalte e corpo menos a cavidade (subtração suave); o corpo
    // também perde o espaço dos canais (a dentina em volta do canal; folga na polpa); a polpa perde a
    // câmara (fica a dos canais, recuada da entrada). Longe da cavidade e dos canais, os valores são
    // EXATAMENTE os de campo() (o resto do dente não muda).
    function campoAcesso(x, y, z, out) {
      campo(x, y, z, out);
      const cav = cavidadeAcesso(LADO * x, y, z);
      const K = ACESSO.arredondamento;
      const p0 = out[3];
      out[0] = smax(out[0], -cav, K);
      out[1] = smax(out[1], -cav, K);
      out[5] = Math.max(smax(out[5], -cav, K), -(p0 - ACESSO.folgaCanal));
      out[3] = Math.max(p0, ACESSO.recessoPolpa - cav);
      return out;
    }
    // Para a animação de abertura (sem regerar malha): alturas por (m, b) numa grade de 0,1 mm —
    // topo do esmalte (face oclusal), topo da dentina (JAD) e topo da polpa (teto da câmara).
    const GR = AE.grade;
    function alturasAcesso() {
      const h = GR.h; const m0 = GR.m0; const b0 = GR.b0; const nm = Math.round(GR.larguraM / h) + 1; const nb = Math.round(GR.larguraB / h) + 1;
      const S = new Float32Array(nm * nb); const J = new Float32Array(nm * nb); const PT = new Float32Array(nm * nb);
      const o = new Float64Array(NCAMPOS); const oc = new Float64Array(2);
      const te = (y) => espEsmalte(y, y);
      for (let j = 0; j < nb; j++) for (let i = 0; i < nm; i++) {
        const m = m0 + i * h; const b = b0 + j * h; const k = j * nm + i;
        oclusal(m, b, oc);
        S[k] = oc[0];
        // JAD: a superfície do corpo (suave + te = 0) — ponto fixo na altura
        let y = oc[1] - 2;
        for (let it = 0; it < 6; it++) { oclusal(m + 0.04, b, OCm); oclusal(m, b + 0.04, OCb); const gm = (OCm[1] - oc[1]) / 0.04; const gb = (OCb[1] - oc[1]) / 0.04; y = oc[1] - te(y) * Math.sqrt(1 + gm * gm + gb * gb); oclusal(m, b, oc); }
        J[k] = y;
        // teto da polpa: o y mais alto com polpa < 0 (de cima para baixo)
        let topo = -Infinity;
        for (let yy = GR.tetoDe; yy > GR.tetoAte; yy -= 0.1) {
          campo(LADO * m, yy, b, o, 3);
          if (o[3] < 0) { let a = yy; let c = yy + 0.1; for (let q = 0; q < 8; q++) { const mid = (a + c) / 2; campo(LADO * m, mid, b, o, 3); if (o[3] < 0) a = mid; else c = mid; } topo = a; break; }
        }
        PT[k] = topo;
      }
      const amostrar = (A2, m, b) => {
        const u = clamp((m - m0) / h, 0, nm - 1.001); const v = clamp((b - b0) / h, 0, nb - 1.001);
        const i = u | 0; const j = v | 0; const fu = u - i; const fv = v - j;
        const a = A2[j * nm + i]; const bq = A2[j * nm + i + 1]; const c = A2[(j + 1) * nm + i]; const d = A2[(j + 1) * nm + i + 1];
        if (!Number.isFinite(a + bq + c + d)) return Math.max(a, bq, c, d);
        return (a * (1 - fu) + bq * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
      };
      return { oclusal: (m, b) => amostrar(S, m, b), jad: (m, b) => amostrar(J, m, b), tetoPolpa: (m, b) => amostrar(PT, m, b) };
    }

    // =====================================================================================
    // ---------------------------------------------------------------- canal PREPARADO (lima de conicidade)
    // =====================================================================================
    // O canal do modelo é o NATURAL. O preparado é a UNIÃO do canal natural com o volume que a lima
    // ocupa no comprimento de trabalho: o envelope de revolução da lima (o mesmo da lima-niti: ponta
    // inativa de 75° com nariz arredondado, D0 = tamanho/100, + conicidade mm/mm na parte ativa de 16 mm,
    // limitado a diametroMax) ao longo do TRILHO do canal (nucleo.trilho da linha central, o mesmo
    // caminho de lima, cones e agulha), com a ponta da lima no CT (ct = comprimento − recuo) e
    // `folga` mm a mais no raio (as malhas da lima e do cone não tocam a parede). Acima da entrada o
    // trilho é reto (a tangente da entrada): o preparo sobe `acimaEntrada` mm por ela e para (a cavidade
    // de acesso já está aberta ali) — a entrada fica alargada em funil pelo próprio cone da lima.
    // Nada de parede afinada à parte: onde o canal natural é mais largo que a lima (o D achatado), ele
    // continua; onde a lima é mais larga, a dentina sai. Ver ficha (seção "Canal preparado").
    const PREP_PADRAO = { tamanho: 25, conicidade: 0.08, diametroMax: 1.2, parteAtiva: 16, angPonta: 75, recuo: 1, folga: 0.01, acimaEntrada: 1, canais: 'todos', ...(E.preparo || {}) };
    function normalizarPreparo(cfg = {}) {
      const P = { ...PREP_PADRAO, ...cfg };
      const ids = !P.canais || P.canais === 'todos' ? Object.keys(CANAIS) : [].concat(P.canais);
      ids.forEach((id) => { if (!CANAIS[id]) throw new Error(`[acervo] ${ID}: preparo — canal "${id}" não existe (${Object.keys(CANAIS).join(', ')})`); });
      return { tamanho: P.tamanho, conicidade: P.conicidade, diametroMax: P.diametroMax, parteAtiva: P.parteAtiva, angPonta: P.angPonta, recuo: P.recuo, folga: P.folga, acimaEntrada: P.acimaEntrada, ct: P.ct ?? null, canais: Object.keys(CANAIS).filter((id) => ids.includes(id)) };
    }
    // envelope da lima por y (mm da ponta): o MESMO raio(y) da lima-niti (objetos/lima-niti/lima-niti.js)
    function envelopeLima(P) {
      const D0 = P.tamanho / 100; const R0 = D0 / 2;
      const BETA = ((P.angPonta / 2) * Math.PI) / 180; const TB = Math.tan(BETA);
      const RN = 0.3 * R0; const KC = 0.35 * R0;
      const YC = RN / Math.sin(BETA); const APICE = -(YC - RN); const YT = APICE + YC * Math.cos(BETA) ** 2;
      const sminR = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
      const pontaR = (y) => sminR(y < YT ? Math.sqrt(Math.max(0, RN * RN - (y - APICE - YC) ** 2)) : (y - APICE) * TB, R0, KC);
      const Lt = APICE + R0 / TB + KC * 0.6;
      const yD16 = Lt + P.parteAtiva;
      const Dy = (y) => Math.min(P.diametroMax, D0 + P.conicidade * Math.max(0, y - Lt));
      // −1 = fora da lima (antes da ponta ou acima da parte ativa)
      const raio = (y) => (y < 0 || y > yD16 ? -1 : y <= Lt ? Math.min(pontaR(y), R0) : Dy(y) / 2);
      return { D0, Lt, yD16, raio, Dy };
    }
    // a geometria do preparo para uma configuração: por canal, o trilho, o CT e uma corrente de cones
    // arredondados (segmentos de 0,05 mm, raio linear) com uma grade de busca; sdf(p) = distância
    // assinada ao volume da lima no CT (< 0 dentro), e em `info` o canal, o s (mm no trilho) e ρ (mm do eixo)
    const PREP_FAIXA = 1.0;   // além disso do volume, a distância não importa (devolve ≥ PREP_FAIXA)
    const PREP_MEMO = {};
    function geometriaPreparo(cfg) {
      const P = normalizarPreparo(cfg);
      const chave = JSON.stringify(P);
      if (PREP_MEMO[chave]) return PREP_MEMO[chave];
      const C = linhasCentrais();
      const env = envelopeLima(P);
      const canais = {}; const segs = [];   // seg: [ax, ay, az, bx, by, bz, ra, rb, sA, sB, k]
      const fr = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
      P.canais.forEach((id, k) => {
        const tr = N.trilho(C[id], { retoAte: 0.6, suavizar: 3, passo: 0.02 });
        const ctC = clamp(typeof P.ct === 'number' ? P.ct : (P.ct && P.ct[id]) ?? tr.comprimento - P.recuo, 1, tr.comprimento);
        const sTop = -P.acimaEntrada;
        const sBase = Math.max(sTop, ctC - env.yD16);
        canais[id] = { id, k, trilho: tr, ct: ctC, sTop, sBase, comprimento: tr.comprimento };
        const ds = 0.05; const ss = [];
        for (let s = ctC; s > sBase + 1e-6; s -= ds) ss.push(s);
        ss.push(sBase);
        ss.reverse();
        let ant = null;
        ss.forEach((s) => {
          tr.em(s, fr);
          const r = env.raio(ctC - s);
          const atual = [fr.p[0], fr.p[1], fr.p[2], (r < 0 ? 0 : r) + P.folga, s];
          if (ant) segs.push([ant[0], ant[1], ant[2], atual[0], atual[1], atual[2], ant[3], atual[3], ant[4], atual[4], k]);
          ant = atual;
        });
      });
      // grade de busca (células de 0,5 mm): cada segmento entra nas células que a cápsula dele + a faixa toca
      const CEL = 0.5;
      const mn = [Infinity, Infinity, Infinity]; const mx = [-Infinity, -Infinity, -Infinity];
      segs.forEach((g) => { for (let c = 0; c < 3; c++) { const r = Math.max(g[6], g[7]) + PREP_FAIXA; mn[c] = Math.min(mn[c], g[c] - r, g[c + 3] - r); mx[c] = Math.max(mx[c], g[c] + r, g[c + 3] + r); } });
      const nG = [0, 1, 2].map((c) => Math.max(1, Math.ceil((mx[c] - mn[c]) / CEL)));
      const celulas = new Map();
      segs.forEach((g, i) => {
        const r = Math.max(g[6], g[7]) + PREP_FAIXA;
        const a = [0, 1, 2].map((c) => clamp(Math.floor((Math.min(g[c], g[c + 3]) - r - mn[c]) / CEL), 0, nG[c] - 1));
        const b = [0, 1, 2].map((c) => clamp(Math.floor((Math.max(g[c], g[c + 3]) + r - mn[c]) / CEL), 0, nG[c] - 1));
        for (let x = a[0]; x <= b[0]; x++) for (let y = a[1]; y <= b[1]; y++) for (let z = a[2]; z <= b[2]; z++) {
          const key = (x * nG[1] + y) * nG[2] + z; let l = celulas.get(key); if (!l) { l = []; celulas.set(key, l); } l.push(i);
        }
      });
      const S = Float64Array.from(segs.flat()); const NS = 11;
      // distância exata a um cone de pontas arredondadas (Quilez), com a projeção no eixo
      const INFO = { k: -1, s: 0, rho: 0, cx: 0, cy: 0, cz: 0 };
      function sdf(x, y, z, info = INFO) {
        const gx = Math.floor((x - mn[0]) / CEL); const gy = Math.floor((y - mn[1]) / CEL); const gz = Math.floor((z - mn[2]) / CEL);
        info.k = -1;
        if (gx < 0 || gy < 0 || gz < 0 || gx >= nG[0] || gy >= nG[1] || gz >= nG[2]) return PREP_FAIXA;
        const l = celulas.get((gx * nG[1] + gy) * nG[2] + gz);
        if (!l) return PREP_FAIXA;
        let melhor = PREP_FAIXA;
        for (let q = 0; q < l.length; q++) {
          const o = l[q] * NS;
          const ax = S[o]; const ay = S[o + 1]; const az = S[o + 2];
          const bax = S[o + 3] - ax; const bay = S[o + 4] - ay; const baz = S[o + 5] - az;
          const r1 = S[o + 6]; const r2 = S[o + 7];
          const l2 = bax * bax + bay * bay + baz * baz; const rr = r1 - r2; const a2 = l2 - rr * rr; const il2 = 1 / l2;
          const pax = x - ax; const pay = y - ay; const paz = z - az;
          const yy = pax * bax + pay * bay + paz * baz; const zz = yy - l2;
          const xvx = pax * l2 - bax * yy; const xvy = pay * l2 - bay * yy; const xvz = paz * l2 - baz * yy;
          const x2 = xvx * xvx + xvy * xvy + xvz * xvz; const y2 = yy * yy * l2; const z2 = zz * zz * l2;
          const kk = Math.sign(rr) * rr * rr * x2;
          let d;
          if (Math.sign(zz) * a2 * z2 > kk) d = Math.sqrt(x2 + z2) * il2 - r2;
          else if (Math.sign(yy) * a2 * y2 < kk) d = Math.sqrt(x2 + y2) * il2 - r1;
          else d = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
          if (d < melhor) {
            melhor = d;
            const t = clamp(yy * il2, 0, 1);
            info.k = S[o + 10]; info.s = S[o + 8] + (S[o + 9] - S[o + 8]) * t;
            info.cx = ax + bax * t; info.cy = ay + bay * t; info.cz = az + baz * t;
            info.rho = Math.hypot(x - info.cx, y - info.cy, z - info.cz);
          }
        }
        return melhor;
      }
      const G = { parametros: P, chave, env, canais, ids: P.canais, sdf, segmentos: segs.length };
      PREP_MEMO[chave] = G;
      return G;
    }
    // campos do dente com o canal preparado (o acesso aberto + o volume da lima): o volume vira espaço
    // VAZIO (out[0] > 0: a polpa que estava ali saiu com a lima); a polpa que fica é a do canal natural
    // fora do volume (o achatamento do D, por exemplo); a dentina (corpo) perde o volume.
    function campoPreparoDe(G) {
      return function campoPreparo(x, y, z, out) {
        campoAcesso(x, y, z, out);
        const d = G.sdf(x, y, z);
        if (d < PREP_FAIXA) { const n = -d; if (n > out[0]) out[0] = n; if (n > out[5]) out[5] = n; if (n > out[3]) out[3] = n; }
        return out;
      };
    }
    // ESPAÇO DO CANAL preparado (para conferir paredes e para quem preenche o canal): o dente do acesso
    // (sem buraco) e out[3] = canal natural ∪ volume da lima
    function campoCanalPreparadoDe(G) {
      return function campoCanalPreparado(x, y, z, out) {
        campoAcesso(x, y, z, out);
        const d = Math.max(G.sdf(x, y, z), out[0]);   // só a parte DENTRO do dente (acima da entrada é a cavidade)
        if (d < out[3]) out[3] = d;
        return out;
      };
    }
    // o mesmo espaço do canal, SEM cortar pela cavidade (para quem anda no canal ou o preenche: a lima, os
    // cones, a agulha, a obturação). Com o corte pela superfície do dente com acesso (campoCanalPreparado),
    // o assoalho em volta da entrada vira "parede" falsa para quem passa por ela; aqui o canal continua
    // pela polpa natural até a câmara (o "livre" das conferências trata a cavidade antes).
    const OUT_ESP = new Float64Array(NCAMPOS);
    function espacoCanalPreparadoDe(G) {
      return function espacoCanalPreparado(x, y, z) { campo(x, y, z, OUT_ESP); return Math.min(OUT_ESP[3], G.sdf(x, y, z)); };
    }
    let PREP_PAD = null;
    const preparoPadrao = () => PREP_PAD || (PREP_PAD = geometriaPreparo({}));
    const campoPreparo = (x, y, z, out) => { const G = preparoPadrao(); if (!G.campo) G.campo = campoPreparoDe(G); return G.campo(x, y, z, out); };
    const campoCanalPreparado = (x, y, z, out) => { const G = preparoPadrao(); if (!G.campoCanal) G.campoCanal = campoCanalPreparadoDe(G); return G.campoCanal(x, y, z, out); };
    const espacoCanalPreparado = (x, y, z) => { const G = preparoPadrao(); if (!G.espaco) G.espaco = espacoCanalPreparadoDe(G); return G.espaco(x, y, z); };

    // =====================================================================================
    // ---------------------------------------------------------------- objeto 3D (THREE)
    // =====================================================================================
    const QUALIDADES = {
      ultra: { passo: 0.08, projetar: true, tampa: 0.025 },
      padrao: { passo: 0.12, projetar: true, tampa: 0.05 },
      rascunho: { passo: 0.18, projetar: false, tampa: 0.08 },
    };
    const CENTRO_Y = E.centroY;   // meio do dente: a origem do grupo fica aqui
    const IDS_CUSPIDES = new Set(CUSPIDES.map((c) => c.id));

    function criar(THREE, opts = {}) {
      const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
      const passo = opts.passo || q.passo;
      const M = A.materiais;
      const t0 = performance.now();
      const OPC_MALHA = { campos: [1, 5, 3], projetar: q.projetar, espessura: { campo: 0, prof: 1.6, campos: [1, 5] }, cavidade: { campo: 0, campos: [1, 5], raios: [0.22, 0.7] } };
      const res = N.malhar(campo, NCAMPOS, CAIXA, passo, OPC_MALHA);
      const [mEsm, mCorpo, mPolpa] = res.malhas;
      const tMalha = performance.now() - t0;

      // ------------------------------------------------ materiais (biblioteca do acervo, se houver)
      const fazer = (nome, extra) => (M && M[nome] ? M[nome](THREE, extra) : new THREE.MeshStandardMaterial({ color: { esmalte: '#f1efe8', dentina: '#e7d3a6', polpa: '#b8323f' }[nome] || '#ccc', roughness: 0.4 }));
      const dentinaComCemento = (extra = {}) => {
        // corpo = dentina sob o esmalte + cemento na raiz: a cor muda na JAC (atributo por vértice)
        const mat = fazer('dentina', extra);
        mat.userData.cemento = true;
        return mat;
      };
      const materiais = {
        esmalte: fazer('esmalte'),
        dentina: dentinaComCemento(),
        polpa: fazer('polpa'),
      };
      // dentina da malha com acesso: a mesma, mais o atributo `esmaltado` (0..1), que pinta de esmalte
      // o fundo da cavidade enquanto a abertura ainda está no esmalte (animação de abertura)
      materiais.dentinaAcesso = dentinaComCemento();
      if (M && M.encadear) {
        M.encadear(materiais.dentinaAcesso, (shader) => {
          shader.uniforms.uEsmCor = { value: new THREE.Color('#e4e1d8') };
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', '#include <common>\nattribute float esmaltado;\nvarying float vEsmaltado;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEsmaltado = esmaltado;');
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform vec3 uEsmCor; varying float vEsmaltado;')
            .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uEsmCor, clamp(vEsmaltado, 0.0, 1.0));');
        }, 'esmaltado');
      }
      // fantasma (modo raio-x/translúcido): um por parte, para esmaecer cada uma sozinha
      const fantasma = (cor, forca) => (M && M.fantasma ? M.fantasma(THREE, { cor, forca }) : new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.15, depthWrite: false }));
      materiais.fantasmaEsmalte = fantasma('#d6e8ff', 0.42);
      materiais.fantasmaDentina = fantasma('#8fb4f0', 0.5);
      materiais.polpaBrilho = M && M.polpaBrilho ? M.polpaBrilho(THREE) : new THREE.MeshBasicMaterial({ color: '#ff5a4a' });

      // atributo "jac" (altura acima da JAC) no corpo: o material pinta cemento abaixo dela
      const comJac = (malha) => {
        const g = N.geometria(THREE, malha);
        const P = malha.posicoes; const e = new Float32Array(P.length / 3);
        for (let i = 0; i < e.length; i++) { const m = LADO * P[3 * i]; e[i] = P[3 * i + 1] - jac(m, P[3 * i + 2]); }
        g.setAttribute('jac', new THREE.BufferAttribute(e, 1));
        return g;
      };
      const geo = {
        esmalte: N.geometria(THREE, mEsm),
        dentina: comJac(mCorpo),
        polpa: N.geometria(THREE, mPolpa),
      };

      // ------------------------------------------------ hierarquia
      const grupo = new THREE.Group(); grupo.name = ID;
      const pivo = new THREE.Group(); grupo.add(pivo);              // giro (turntable) no eixo do dente
      const modelo = new THREE.Group(); modelo.position.y = -CENTRO_Y; pivo.add(modelo);
      const PECAS = ['esmalte', 'dentina', 'polpa'];
      const malha = (g, mat, nome) => {
        const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true;
        return o;
      };
      // dente inteiro: cada peça num suporte (posição do explodido + giro próprio)
      const suportes = {}; const partes = {}; const fantasmas = {};
      const proprios = new Set();   // malhas do PRÓPRIO dente (esfera() mede só estas, não o que pendurarem no grupo)
      PECAS.forEach((p) => {
        const s = new THREE.Group(); s.name = `suporte-${p}`;
        const eixo = new THREE.Group(); eixo.position.y = CENTRO_Y; s.add(eixo);   // gira no eixo do dente
        const corpo = new THREE.Group(); corpo.position.y = -CENTRO_Y; eixo.add(corpo);
        partes[p] = malha(geo[p], materiais[p], p);
        proprios.add(partes[p]);
        corpo.add(partes[p]);
        if (p !== 'polpa') {
          fantasmas[p] = new THREE.Mesh(geo[p], p === 'esmalte' ? materiais.fantasmaEsmalte : materiais.fantasmaDentina);
          fantasmas[p].visible = false; fantasmas[p].renderOrder = 10; fantasmas[p].userData.semAO = true;
          corpo.add(fantasmas[p]);
        } else {
          fantasmas.polpa = new THREE.Mesh(geo.polpa, materiais.polpaBrilho);
          fantasmas.polpa.visible = false; fantasmas.polpa.renderOrder = 5;
          corpo.add(fantasmas.polpa);
        }
        suportes[p] = { grupo: s, eixo, corpo };
        modelo.add(s);
      });
      // a polpa fica um tiquinho para fora no forame: no dente inteiro ela só aparece ali

      // ------------------------------------------------ âncoras (rótulos)
      const ancoras = {};
      const PT = pontos();
      const pecaDe = (k) => (/^forame|^entrada|camara|corno/.test(k) ? 'polpa' : IDS_CUSPIDES.has(k) ? 'esmalte' : 'dentina');
      Object.entries(PT).forEach(([k, p]) => {
        const o = new THREE.Object3D(); o.name = `ancora-${k}`; o.position.set(...p);
        suportes[pecaDe(k)].corpo.add(o);
        ancoras[k] = o;
      });

      // ------------------------------------------------ cortes (metades de verdade + tampa)
      const cortes = {};
      const tampaMat = (dados, pl, extra) => (M && M.tampa ? M.tampa(THREE, { campo: dados, cemento: true, ...(extra || {}) }) : new THREE.MeshStandardMaterial({ color: '#e7d3a6', side: THREE.DoubleSide }));
      const meiaPrecisao = (arr) => { const h = new Uint16Array(arr.length); for (let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(clamp(arr[i], -60, 60)); return h; };
      // fonte: de que malhas e de que campo sai o corte (o dente inteiro ou o dente com o acesso)
      const FONTE_INTEIRO = { malhas: { esmalte: mEsm, dentina: mCorpo, polpa: mPolpa }, campo, nome: 'inteiro' };
      function cortar(plOrig, nome = 'corte', fonte = FONTE_INTEIRO) {
        const campoF = fonte.campo;
        const pl = plOrig.u ? plOrig : N.plano(plOrig.o, plOrig.n, plOrig.uDica || [0, 1, 0]);
        // retângulo da tampa: a caixa do dente projetada no plano
        let u0 = Infinity; let u1 = -Infinity; let v0 = Infinity; let v1 = -Infinity;
        for (let c = 0; c < 8; c++) {
          const p = [CAIXA[(c & 1) ? 'max' : 'min'][0], CAIXA[(c & 2) ? 'max' : 'min'][1], CAIXA[(c & 4) ? 'max' : 'min'][2]].map((v, i) => v - pl.o[i]);
          const u = p[0] * pl.u[0] + p[1] * pl.u[1] + p[2] * pl.u[2]; const v = p[0] * pl.v[0] + p[1] * pl.v[1] + p[2] * pl.v[2];
          u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
        }
        // aperta o retângulo ao contorno do dente no plano (amostra grossa) → textura mais nítida
        const grosso = N.campoDoCorte(campoF, NCAMPOS, pl, [u0, u1, v0, v1], 0.25, [0, 0, 0, 0]);
        let a0 = Infinity; let a1 = -Infinity; let b0 = Infinity; let b1 = -Infinity;
        for (let j = 0; j < grosso.altura; j++) for (let i = 0; i < grosso.largura; i++) {
          if (grosso.dados[(j * grosso.largura + i) * 4] < 0.3) {
            const u = u0 + ((u1 - u0) * i) / (grosso.largura - 1); const v = v0 + ((v1 - v0) * j) / (grosso.altura - 1);
            a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v);
          }
        }
        if (!Number.isFinite(a0)) return null;
        const ret = [a0 - 0.4, a1 + 0.4, b0 - 0.4, b1 + 0.4];
        const amostra = N.campoDoCorte(campoF, NCAMPOS, pl, ret, q.tampa, [0, 2, 3, 4]);
        // textura dos campos (meia precisão, filtrável): R dente, G dentina, B polpa, A altura/JAC
        const half = new Uint16Array(amostra.dados.length);
        for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(clamp(amostra.dados[i], -60, 60));
        const tex = new THREE.DataTexture(half, amostra.largura, amostra.altura, THREE.RGBAFormat, THREE.HalfFloatType);
        tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
        const dados = { textura: tex, largura: amostra.largura, altura: amostra.altura, tamanho: [ret[1] - ret[0], ret[3] - ret[2]] };
        // canal preparado: um segundo mapa no MESMO retângulo (canal, s no trilho, ρ do eixo) — a tampa
        // tira o volume da lima na hora, conforme ela avança (preparo(t)), sem regerar a textura
        let extraTampa = null;
        if (fonte.mapaPreparo) {
          const am2 = N.campoDoCorte(fonte.mapaPreparo, 4, pl, ret, q.tampa, [0, 1, 2, 3]);
          const tex2 = new THREE.DataTexture(meiaPrecisao(am2.dados), am2.largura, am2.altura, THREE.RGBAFormat, THREE.HalfFloatType);
          tex2.minFilter = THREE.LinearFilter; tex2.magFilter = THREE.LinearFilter; tex2.generateMipmaps = false;
          tex2.wrapS = tex2.wrapT = THREE.ClampToEdgeWrapping; tex2.needsUpdate = true;
          dados.mapaPreparo = tex2;
          extraTampa = { preparo: { mapa: tex2, lima: fonte.limaTampa } };
        }
        const planoGeo = new THREE.PlaneGeometry(ret[1] - ret[0], ret[3] - ret[2]);
        const base = new THREE.Matrix4().makeBasis(new THREE.Vector3(...pl.u), new THREE.Vector3(...pl.v), new THREE.Vector3(...pl.n));
        const centro = new THREE.Vector3(...pl.o).addScaledVector(new THREE.Vector3(...pl.u), (ret[0] + ret[1]) / 2).addScaledVector(new THREE.Vector3(...pl.v), (ret[2] + ret[3]) / 2);
        const tampa = (lado) => {
          const mat = tampaMat(dados, pl, extraTampa);
          const t = new THREE.Mesh(planoGeo, mat); t.name = `tampa-${nome}-${lado}`;
          t.matrixAutoUpdate = false;
          // a tampa de A olha para +n (onde estava B); a de B, para −n (espelhada)
          const mtx = base.clone();
          if (lado === 'b') mtx.multiply(new THREE.Matrix4().makeScale(-1, 1, -1));
          mtx.setPosition(centro.clone().addScaledVector(new THREE.Vector3(...pl.n), lado === 'a' ? 0.002 : -0.002));
          t.matrix.copy(mtx);
          t.receiveShadow = true; t.castShadow = false;
          return t;
        };
        // metades: neg = lado A (fica), pos = lado B (sai). Materiais próprios (esmaecer uma metade só).
        const metade = (lado) => {
          const g = new THREE.Group(); g.name = `${nome}-${lado}`; g.visible = false;
          const corpo = new THREE.Group(); g.add(corpo);
          const pecas = {};
          PECAS.forEach((p) => {
            const src = fonte.malhas[p];
            const div = N.dividir(src, pl);
            const parte = lado === 'a' ? div.neg : div.pos;
            if (!parte.indices.length) return;
            const g2 = p === 'dentina' ? comJac(parte) : N.geometria(THREE, parte);
            const mat = materiais[p].clone();   // material próprio (esmaecer uma metade só)
            mat.onBeforeCompile = materiais[p].onBeforeCompile;
            mat.customProgramCacheKey = materiais[p].customProgramCacheKey;
            mat.userData = { ...materiais[p].userData };
            pecas[p] = malha(g2, mat, `${nome}-${lado}-${p}`);
            proprios.add(pecas[p]);
            corpo.add(pecas[p]);
          });
          const t = tampa(lado);
          proprios.add(t);
          corpo.add(t);
          modelo.add(g);
          return { grupo: g, pecas, tampa: t };
        };
        const corte = { nome, plano: pl, a: metade('a'), b: metade('b'), dados, fonte: fonte.nome };
        cortes[nome] = corte;
        return corte;
      }
      const plL = planoLongitudinal();
      cortar(plL, 'longitudinal');
      cortar(N.plano([0, PLANO_TRANSVERSAL_Y, 0], [0, 1, 0], [0, 0, -1]), 'transversal');
      // âncoras dos cortes (canais no plano do corte longitudinal, canais no transversal)
      const AC = AN.corte;
      const ancoraEm = (corte, nomeA, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nomeA}`; o.position.set(...p); corte.a.grupo.children[0].add(o); ancoras[nomeA] = o; };
      function ancorasLongitudinais(corte, prefixo) {
        const o = new Float64Array(4);
        const nome = (k) => (prefixo ? `${prefixo}${k[0].toUpperCase()}${k.slice(1)}` : k);
        const proj = (p) => { const pl = corte.plano; const d = (p[0] - pl.o[0]) * pl.n[0] + (p[1] - pl.o[1]) * pl.n[1] + (p[2] - pl.o[2]) * pl.n[2]; return p.map((v, i) => v - d * pl.n[i]); };
        AC.canais.forEach(([id, y]) => { canalEixo(CANAIS[id], y, o); ancoraEm(corte, nome(`corteCanal${id}`), proj([LADO * o[0], y, o[1]])); });
        ancoraEm(corte, nome('corteCamara'), proj(AC.camara));
        ancoraEm(corte, nome('corteEsmalte'), proj([LADO * AC.esmalte[0], AC.esmalte[1], AC.esmalte[2]]));
        ancoraEm(corte, nome('corteDentina'), proj([LADO * AC.dentina[0], AC.dentina[1], AC.dentina[2]]));
        ancoraEm(corte, nome(`corteForame${AC.forame}`), proj(PT[`forame${AC.forame}`]));
        if (prefixo) {
          ancoraEm(corte, nome('corteCavidade'), proj(AC.cavidade));
          ancoraEm(corte, nome('corteAssoalho'), proj([0, assoalhoY(0, 0) - 0.02, 0]));
        }
      }
      ancorasLongitudinais(cortes.longitudinal, '');
      {
        const o = new Float64Array(4);
        const yT = PLANO_TRANSVERSAL_Y;
        Object.keys(CANAIS).forEach((id) => { canalEixo(CANAIS[id], yT, o); ancoraEm(cortes.transversal, `transCanal${id}`, [LADO * o[0], yT, o[1]]); });
      }

      // ------------------------------------------------ acesso coronário
      // Malha própria (campoAcesso), gerada na primeira vez que uma pose de acesso é pedida (ou por
      // preparar('acesso')), com o cache do núcleo (chave nova: o campo é outro). A abertura
      // progressiva NÃO regera malha: os vértices das superfícies novas (paredes, assoalho, canais
      // abertos) sobem até "a face oclusal rebaixada de d mm" e descem para o lugar à medida que d
      // cresce (morph na própria malha final); onde o fundo passa do teto da câmara, a câmara abre.
      const ACS = { pronto: false, partes: {}, geo: {}, malhas: null, morph: [], dMax: 1, ultimo: -1, ms: 0, cache: null, corte: false };
      const copiaMalha = (m) => ({ ...m, posicoes: m.posicoes.slice(), normais: m.normais.slice(), cavidade: m.cavidade && m.cavidade.slice() });
      const MO = AE.morph;
      function prepararAcesso() {
        if (ACS.pronto) return ACS;
        const t1 = performance.now();
        orificios();
        const r = N.malhar(campoAcesso, NCAMPOS, CAIXA, passo, { ...OPC_MALHA, acesso: { ...ACESSO, orificios: ORIF } });
        const [aEsm, aCorpo, aPolpa] = r.malhas;
        ACS.malhas = { esmalte: aEsm, dentina: aCorpo, polpa: aPolpa };
        // geometrias com cópia dos arrays: o morph mexe nelas; as malhas (para os cortes) ficam intactas
        const gEsm = N.geometria(THREE, copiaMalha(aEsm));
        const gCorpo = comJac(copiaMalha(aCorpo));
        gCorpo.setAttribute('esmaltado', new THREE.BufferAttribute(new Float32Array(gCorpo.attributes.position.count), 1));
        ACS.geo = { esmalte: gEsm, dentina: gCorpo, polpa: N.geometria(THREE, aPolpa) };
        // vértices que se movem na abertura: os das superfícies NOVAS (dentro do dente inteiro)
        const alt = alturasAcesso();
        const o = new Float64Array(NCAMPOS);
        const e = 0.04;
        let dMax = 0.5;
        [['esmalte', 1], ['dentina', 5]].forEach(([p, f]) => {
          const g = ACS.geo[p]; const P = g.attributes.position.array; const nv = P.length / 3;
          const idx = []; const y0 = []; const S = []; const dA = []; const nor = []; const J = [];
          for (let v = 0; v < nv; v++) {
            const x = P[3 * v]; const y = P[3 * v + 1]; const z = P[3 * v + 2];
            // só o que fica acima das entradas: os canais abertos na dentina (mais fundo) não aparecem
            // até a câmara abrir, então ficam parados no lugar
            if (y < MO.yMin || y > MO.yMax) continue;
            const m = LADO * x;
            if (cavidadeAcesso(m, y, z) > 1.0) continue;   // longe da cavidade (inclui vincos da margem cervical)
            campo(x, y, z, o);
            if (o[f] > -0.01) continue;   // superfície que já existia no dente inteiro: não mexe
            const s = alt.oclusal(m, z); const tp = alt.tetoPolpa(m, z);
            const abre = Number.isFinite(tp) && tp > -5 ? Math.max(s - tp, s - Math.max(y, tp) + 0.02) : s - y;
            idx.push(v); y0.push(y); S.push(s); dA.push(Math.max(0, abre)); J.push(alt.jad(m, z));
            // normal da face oclusal rebaixada (a mesma da face oclusal em m, b)
            const gm = (alt.oclusal(m + e, z) - alt.oclusal(m - e, z)) / (2 * e); const gb = (alt.oclusal(m, z + e) - alt.oclusal(m, z - e)) / (2 * e);
            const gx = LADO * gm; const l = Math.hypot(gx, 1, gb);
            nor.push(-gx / l, 1 / l, -gb / l);
            dMax = Math.max(dMax, abre);
          }
          ACS.morph.push({
            parte: p, g, idx: Uint32Array.from(idx), y0: Float32Array.from(y0), S: Float32Array.from(S), dA: Float32Array.from(dA), J: Float32Array.from(J),
            nor: Float32Array.from(nor), N0: g.attributes.normal.array.slice(), C0: g.attributes.cavidade ? g.attributes.cavidade.array.slice() : null,
          });
        });
        ACS.dMax = dMax + 0.02;
        PECAS.forEach((p) => {
          const mo = malha(ACS.geo[p], p === 'dentina' ? materiais.dentinaAcesso : materiais[p], `acesso-${p}`);
          mo.visible = false;
          suportes[p].corpo.add(mo); ACS.partes[p] = mo; proprios.add(mo);
        });
        ACS.pronto = true; ACS.ms = Math.round(performance.now() - t1); ACS.cache = r.cache;
        ACS.triangulos = r.malhas.reduce((a, m) => a + m.indices.length / 3, 0);
        return ACS;
      }
      // d mm de abertura (0 = face oclusal intacta … dMax = cavidade completa)
      function morphAcesso(t) {
        const d = clamp(t, 0, 1) * ACS.dMax;
        if (Math.abs(d - ACS.ultimo) < 1e-6) return;
        ACS.ultimo = d;
        ACS.morph.forEach((M2) => {
          const P = M2.g.attributes.position.array; const Nn = M2.g.attributes.normal.array;
          const Es = M2.g.attributes.esmaltado ? M2.g.attributes.esmaltado.array : null; const Cv = M2.g.attributes.cavidade ? M2.g.attributes.cavidade.array : null;
          for (let k = 0; k < M2.idx.length; k++) {
            const v = M2.idx[k]; const y = M2.y0[k];
            const piso = M2.S[k] - d;
            const sobe = d < M2.dA[k] && piso > y;
            if (sobe) {
              P[3 * v + 1] = piso;
              Nn[3 * v] = M2.nor[3 * k]; Nn[3 * v + 1] = M2.nor[3 * k + 1]; Nn[3 * v + 2] = M2.nor[3 * k + 2];
              if (Es) Es[v] = smoothstep(M2.J[k] - 0.06, M2.J[k] + 0.06, piso);
              if (Cv) Cv[v] = 0.2;
            } else {
              P[3 * v + 1] = y;
              Nn[3 * v] = M2.N0[3 * v]; Nn[3 * v + 1] = M2.N0[3 * v + 1]; Nn[3 * v + 2] = M2.N0[3 * v + 2];
              if (Es) Es[v] = 0;
              if (Cv) Cv[v] = M2.C0[v];
            }
          }
          M2.g.attributes.position.needsUpdate = true; M2.g.attributes.normal.needsUpdate = true;
          if (Es) M2.g.attributes.esmaltado.needsUpdate = true;
          if (Cv) M2.g.attributes.cavidade.needsUpdate = true;
        });
      }
      function prepararCorteAcesso() {
        prepararAcesso();
        if (ACS.corte) return cortes.acesso;
        const c = cortar(plL, 'acesso', { malhas: ACS.malhas, campo: campoAcesso, nome: 'acesso' });
        ancorasLongitudinais(c, 'acesso');
        ACS.corte = true;
        return c;
      }
      // ------------------------------------------------ canal preparado (malha própria + morph)
      // preparar('preparo', cfg) gera (fora da animação) a dentina do dente com o acesso e os canais
      // preparados (campoPreparo); o esmalte é o do acesso e a polpa é a do acesso. preparo(t, canal)
      // anima SEM regerar malha: t = 0 natural, 1 preparado; a ponta da lima "virtual" vai de
      // `acimaEntrada` mm sobre a entrada (t = 0) até o CT (t = 1) e o canal, em cada altura s, abre até
      // o raio da lima NAQUELE instante (max(natural, raio da lima em sPonta − s)): os vértices das
      // paredes novas saem da parede natural (radialmente, a partir do eixo do trilho) e a polpa que a
      // lima alcança vai para trás da parede (some). A tampa do corte faz o mesmo no shader.
      const PRE = { pronto: false, G: null, cfg: null, malhas: null, geo: {}, partes: {}, morph: [], corte: false, ultimo: '', ms: 0, tampas: [] };
      const PREP_IDS = Object.keys(CANAIS);
      const chavePrep = (id) => `preparo${id}`;
      const valoresPrep = (v) => Object.fromEntries(PREP_IDS.map((id) => [chavePrep(id), v]));
      function morphDados(g, tipo) {
        const G = PRE.G; const P = g.attributes.position.array; const nv = P.length / 3;
        const o = new Float64Array(NCAMPOS); const info = { k: -1, s: 0, rho: 0, cx: 0, cy: 0, cz: 0 };
        const idx = []; const K = []; const Sv = []; const Cc = []; const Dd = []; const R0 = []; const R1 = []; const P1 = [];
        for (let v = 0; v < nv; v++) {
          const x = P[3 * v]; const y = P[3 * v + 1]; const z = P[3 * v + 2];
          const d = G.sdf(x, y, z, info);
          if (info.k < 0 || info.rho < 1e-6) continue;
          if (tipo === 'dentina') {
            if (Math.abs(d) > 0.03) continue;
            campoAcesso(x, y, z, o); if (o[5] > -0.01) continue;   // parede que já existia no acesso
          } else if (d > 0.005) continue;                          // polpa fora do volume da lima: fica
          const rho = info.rho; const dx = (x - info.cx) / rho; const dy = (y - info.cy) / rho; const dz = (z - info.cz) / rho;
          let r0 = rho;
          if (tipo === 'dentina') {
            // parede natural nesse raio: do eixo para fora, onde o corpo (dentina) começa
            const corpo = (r) => { campoAcesso(info.cx + dx * r, info.cy + dy * r, info.cz + dz * r, o); return o[5]; };
            if (corpo(0) < 0) r0 = 0;
            else { let a = 0; let b = 0; while (b < rho && corpo(b) >= 0) { a = b; b += 0.01; } b = Math.min(b, rho); for (let it = 0; it < 10; it++) { const m = (a + b) / 2; if (corpo(m) >= 0) a = m; else b = m; } r0 = a; }
          }
          idx.push(v); K.push(info.k); Sv.push(info.s); Cc.push(info.cx, info.cy, info.cz); Dd.push(dx, dy, dz); R0.push(r0); R1.push(rho); P1.push(x, y, z);
        }
        const M2 = { g, tipo, idx: Uint32Array.from(idx), K: Uint8Array.from(K), S: Float32Array.from(Sv), C: Float32Array.from(Cc), D: Float32Array.from(Dd), R0: Float32Array.from(R0), R1: Float32Array.from(R1), P1: Float32Array.from(P1) };
        PRE.morph.push(M2);
        return M2;
      }
      // ponta da lima virtual (s no trilho) de cada canal preparado, pelo estado
      const pontasPreparo = () => PRE.G.ids.map((id) => { const c = PRE.G.canais[id]; return c.sTop + (c.ct - c.sTop) * clamp(estado[chavePrep(id)] || 0, 0, 1); });
      function morphPreparo() {
        const sP = pontasPreparo();
        const cheio = PRE.G.ids.map((id) => (estado[chavePrep(id)] || 0) >= 1);
        const chave = sP.map((v) => v.toFixed(5)).join(',');
        PRE.tampas.forEach((u) => { for (let k = 0; k < 4; k++) u.uPrepSP.value.setComponent(k, k < sP.length ? sP[k] : -99); });
        if (chave === PRE.ultimo) return;
        PRE.ultimo = chave;
        const env = PRE.G.env; const folga = PRE.G.parametros.folga;
        PRE.morph.forEach((M2) => {
          const P = M2.g.attributes.position.array;
          for (let q = 0; q < M2.idx.length; q++) {
            const v = 3 * M2.idx[q]; const k = M2.K[q];
            const rl = env.raio(sP[k] - M2.S[q]); const rN = rl < 0 ? -1 : rl + folga;
            let r;
            if (M2.tipo === 'dentina') {
              if (cheio[k]) r = M2.R1[q]; else r = Math.min(M2.R1[q], Math.max(M2.R0[q], rN));
              if (r >= M2.R1[q]) { P[v] = M2.P1[3 * q]; P[v + 1] = M2.P1[3 * q + 1]; P[v + 2] = M2.P1[3 * q + 2]; continue; }
            } else {
              if (!(rN + 0.03 > M2.R1[q])) { P[v] = M2.P1[3 * q]; P[v + 1] = M2.P1[3 * q + 1]; P[v + 2] = M2.P1[3 * q + 2]; continue; }
              r = rN + 0.03;   // a lima passou: a polpa vai para trás da parede (some)
            }
            P[v] = M2.C[3 * q] + M2.D[3 * q] * r; P[v + 1] = M2.C[3 * q + 1] + M2.D[3 * q + 1] * r; P[v + 2] = M2.C[3 * q + 2] + M2.D[3 * q + 2] * r;
          }
          M2.g.attributes.position.needsUpdate = true;
          M2.g.boundingBox = null; M2.g.boundingSphere = null;
        });
      }
      function descartarPreparo() {
        PECAS.forEach((p) => { const o = PRE.partes[p]; if (o) { o.parent.remove(o); proprios.delete(o); if (p !== 'esmalte') o.geometry.dispose(); } });
        if (cortes.preparo) { const c = cortes.preparo; ['a', 'b'].forEach((l) => { modelo.remove(c[l].grupo); c[l].grupo.traverse((o) => { proprios.delete(o); if (o.geometry) o.geometry.dispose(); }); }); if (c.dados.mapaPreparo) c.dados.mapaPreparo.dispose(); c.dados.textura.dispose(); delete cortes.preparo; }
        Object.assign(PRE, { pronto: false, G: null, malhas: null, geo: {}, partes: {}, morph: [], corte: false, ultimo: '', tampas: [] });
      }
      function prepararPreparo(cfg) {
        prepararAcesso();
        const G = cfg ? geometriaPreparo(cfg) : PRE.cfg ? geometriaPreparo(PRE.cfg) : preparoPadrao();
        if (PRE.pronto && PRE.G === G) return PRE;
        if (PRE.pronto) descartarPreparo();
        if (cfg) PRE.cfg = cfg;
        const t1 = performance.now();
        PRE.G = G; if (!G.campo) G.campo = campoPreparoDe(G);
        const so5 = (o) => ({ ...o, campos: [5] });
        const r = N.malhar(G.campo, NCAMPOS, CAIXA, passo, { ...OPC_MALHA, campos: [5], espessura: so5(OPC_MALHA.espessura), cavidade: so5(OPC_MALHA.cavidade), acesso: { ...ACESSO, orificios: ORIF }, preparo: G.parametros });
        const aCorpo = r.malhas[0];
        PRE.malhas = { esmalte: ACS.malhas.esmalte, dentina: aCorpo, polpa: ACS.malhas.polpa };
        const gCorpo = comJac(copiaMalha(aCorpo));
        gCorpo.setAttribute('esmaltado', new THREE.BufferAttribute(new Float32Array(gCorpo.attributes.position.count), 1));
        PRE.geo = { esmalte: ACS.geo.esmalte, dentina: gCorpo, polpa: N.geometria(THREE, copiaMalha(ACS.malhas.polpa)) };
        morphDados(PRE.geo.dentina, 'dentina'); morphDados(PRE.geo.polpa, 'polpa');
        PECAS.forEach((p) => {
          const mo = malha(PRE.geo[p], p === 'dentina' ? materiais.dentinaAcesso : materiais[p], `preparo-${p}`);
          mo.visible = false;
          suportes[p].corpo.add(mo); PRE.partes[p] = mo; proprios.add(mo);
        });
        PRE.pronto = true; PRE.ms = Math.round(performance.now() - t1); PRE.cache = r.cache; PRE.ultimo = '';
        PRE.triangulos = aCorpo.indices.length / 3;
        return PRE;
      }
      function prepararCortePreparo(cfg) {
        prepararPreparo(cfg);
        prepararCorteAcesso();
        if (PRE.corte) return cortes.preparo;
        const G = PRE.G; const info = { k: -1, s: 0, rho: 0, cx: 0, cy: 0, cz: 0 };
        // mapa da tampa: s no trilho, canal, ρ e "perto de um canal preparado"
        const mapa = (x, y, z, out) => { G.sdf(x, y, z, info); if (info.k < 0) { out[0] = -99; out[1] = 0; out[2] = 9; out[3] = 0; } else { out[0] = info.s; out[1] = info.k; out[2] = info.rho; out[3] = 1; } return out; };
        const P = G.parametros; const env = G.env;
        const c = cortar(plL, 'preparo', { malhas: PRE.malhas, campo: campoAcesso, nome: 'preparo', mapaPreparo: mapa, limaTampa: { D0: env.D0, conicidade: P.conicidade, diametroMax: P.diametroMax, Lt: env.Lt, yD16: env.yD16, folga: P.folga, tanPonta: Math.tan(((P.angPonta / 2) * Math.PI) / 180) } });
        ancorasLongitudinais(c, 'preparo');
        ['a', 'b'].forEach((l) => {
          if (c[l].pecas.dentina) morphDados(c[l].pecas.dentina.geometry, 'dentina');
          if (c[l].pecas.polpa) morphDados(c[l].pecas.polpa.geometry, 'polpa');
          const u = c[l].tampa.material.userData.tampa; if (u && u.uPrepSP) PRE.tampas.push(u);
        });
        PRE.corte = true; PRE.ultimo = '';
        return c;
      }
      // âncoras do acesso (dente inteiro com a cavidade)
      {
        const add = (nome, p, peca) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); suportes[peca].corpo.add(o); ancoras[nome] = o; };
        add('cavidade', AN.cavidade, 'dentina');
        add('assoalho', [0, assoalhoY(0, 0) - 0.02, 0], 'dentina');
      }

      // ------------------------------------------------ estado, poses e animação
      // estado: explodir 0..1 · corte (nome|null) + abertura 0..1 · raiox 0..1 · acesso 0..1 (abertura
      // da cavidade de acesso: 0 = dente intacto, 1 = cavidade completa) · giro (rad) e velocidade de
      // giro (rad/s, turntable). pose(nome) agenda tweens (duração fixa: o QA sabe quanto dura);
      // atualizar(dt) avança.
      // preparo<canal> (preparoMV, preparoML, preparoD…) 0..1: o canal natural → preparado (preparo(t))
      const P0 = valoresPrep(0); const P1 = valoresPrep(1);
      const estado = { explodir: 0, abertura: 0, raiox: 0, acesso: 0, giro: 0, velGiro: 0, corte: null, ...P0 };
      const alvo = { ...estado };
      const POSES = {
        inteiro: { explodir: 0, abertura: 0, raiox: 0, acesso: 0, corte: null, ...P0 },
        'corte-longitudinal': { explodir: 0, abertura: 1, raiox: 0, acesso: 0, corte: 'longitudinal', ...P0 },
        'corte-transversal': { explodir: 0, abertura: 1, raiox: 0, acesso: 0, corte: 'transversal', ...P0 },
        explodido: { explodir: 1, abertura: 0, raiox: 0, acesso: 0, corte: null, ...P0 },
        raiox: { explodir: 0, abertura: 0, raiox: 1, acesso: 0, corte: null, ...P0 },
        acesso: { explodir: 0, abertura: 0, raiox: 0, acesso: 1, corte: null, ...P0 },
        'acesso-corte': { explodir: 0, abertura: 1, raiox: 0, acesso: 1, corte: 'acesso', ...P0 },
        'acesso-preparado': { explodir: 0, abertura: 0, raiox: 0, acesso: 1, corte: null, ...P1 },
        'acesso-corte-preparado': { explodir: 0, abertura: 1, raiox: 0, acesso: 1, corte: 'acesso', ...P1 },
      };
      const EXPLODIDO = { esmalte: [-15.5, 2.5, 0], dentina: [0, 0, 0], polpa: [15.5, 0, 0] };
      let tweens = [];
      const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
      // { preparo: t } ou { preparo: { MV: t, … } } → preparoMV… (no objeto, os canais que faltam = 0)
      function normalizarEstado(st) {
        if (st.preparo === undefined) return st;
        const r = { ...st }; delete r.preparo;
        PREP_IDS.forEach((id) => { r[chavePrep(id)] = typeof st.preparo === 'number' ? st.preparo : clamp(Number(st.preparo[id]) || 0, 0, 1); });
        return r;
      }
      const temPreparo = (st) => PREP_IDS.some((id) => st[chavePrep(id)] > 0);
      function pose(p, o = {}) {
        const st0 = typeof p === 'string' ? POSES[p] : p;
        if (!st0) throw new Error(`[acervo] ${ID}: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
        const st = normalizarEstado(st0);
        const dur = o.duracao || 1.6;
        if (st.acesso > 0) prepararAcesso();
        if (st.corte === 'acesso') prepararCorteAcesso();
        if (temPreparo(st)) { prepararPreparo(o.preparo); if (st.corte === 'acesso' || (st.corte === undefined && estado.corte === 'acesso')) prepararCortePreparo(); }
        Object.assign(alvo, st);
        tweens = [];
        if (o.instantaneo) {
          Object.assign(estado, { ...st });
          if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
          aplicar();
          return 0;
        }
        let t = 0;
        // trocar de corte: fecha o atual antes de abrir o outro
        const trocaCorte = estado.corte && estado.corte !== st.corte && estado.abertura > 0.001;
        if (trocaCorte) { tw('abertura', 0, 0, dur * 0.6); t = dur * 0.6; }
        // abrir a cavidade de acesso (antes do corte que a mostra); fechar não anima (não há "restaurar")
        let tA = 0;
        if (st.acesso !== undefined) {
          if (st.acesso > estado.acesso + 1e-4) { tA = o.duracaoAcesso || Math.max(dur, 2.6); tw('acesso', st.acesso, t, tA); }
          else if (st.acesso < estado.acesso) estado.acesso = st.acesso;
        }
        const tCorte = t + (st.corte === 'acesso' ? tA : 0);
        if (trocaCorte) {
          tweens.push({ chave: 'corte', para: st.corte, t: -t, dur: 0, de: null });
          if (st.corte || st.abertura) tw('abertura', st.abertura, tCorte, dur);
        } else {
          if (st.corte !== undefined) estado.corte = st.corte || (estado.abertura > 0.001 ? estado.corte : null);
          if (st.corte) estado.corte = st.corte;
          tw('abertura', st.abertura ?? estado.abertura, tCorte, dur);
        }
        tw('explodir', st.explodir ?? estado.explodir, 0, dur);
        tw('raiox', st.raiox ?? estado.raiox, 0, dur * 0.8);
        if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
        // preparo: alarga depois de a cavidade abrir; voltar ao natural não anima (não há "desfazer")
        let tP = 0;
        PREP_IDS.forEach((id) => {
          const k = chavePrep(id);
          if (st[k] === undefined) return;
          if (st[k] > estado[k] + 1e-4) { tP = o.duracaoPreparo || 3; tw(k, st[k], t + tA, tP); } else if (st[k] < estado[k]) estado[k] = st[k];
        });
        return Math.max(tCorte + dur, t + tA, t + tA + tP);
      }
      // canal natural → preparado direto num valor (0..1), sem tween, num canal ou em todos
      // (preparo(0.5, 'MV'): a ponta da lima virtual na metade do caminho até o CT do MV)
      function preparo(t, canal) {
        t = clamp(t, 0, 1);
        const ids = canal && canal !== 'todos' ? [].concat(canal) : PREP_IDS;
        if (t > 0) { prepararPreparo(); if (estado.corte === 'acesso') prepararCortePreparo(); }
        ids.forEach((id) => { const k = chavePrep(id); tweens = tweens.filter((w) => w.chave !== k); estado[k] = t; alvo[k] = t; });
        aplicar();
        return t;
      }
      // a ponta da lima virtual num s (mm no trilho do canal, da entrada; o CT da configuração = 1)
      preparo.ate = (canal, s) => { prepararPreparo(); const c = PRE.G.canais[canal]; if (!c) return 0; return preparo((s - c.sTop) / (c.ct - c.sTop), canal); };
      // abertura da cavidade direto num valor (0..1), sem tween: abrir(0.5) = metade do caminho
      function abrir(v) {
        v = clamp(v, 0, 1);
        if (v > 0) prepararAcesso();
        tweens = tweens.filter((w) => w.chave !== 'acesso');
        estado.acesso = v; alvo.acesso = v;
        aplicar();
        return v;
      }
      function atualizar(dt) {
        tweens = tweens.filter((w) => {
          w.t += dt;
          if (w.t < 0) return true;
          if (w.chave === 'corte') { estado.corte = w.para; return false; }
          if (w.de === null) w.de = estado[w.chave];
          const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
          // a abertura da cavidade e o preparo andam em velocidade quase constante (broca e lima não "aceleram")
          const f = w.chave === 'acesso' || w.chave.startsWith('preparo') ? N.easeOut(p) * 0.35 + p * 0.65 : N.ease(p);
          estado[w.chave] = w.de + (w.para - w.de) * f;
          return p < 1;
        });
        if (!tweens.some((w) => w.chave === 'abertura' || w.chave === 'corte') && estado.abertura < 0.001 && alvo.corte === null) estado.corte = null;
        estado.giro += dt * estado.velGiro;
        aplicar();
      }
      function aplicar() {
        const ex = N.ease(estado.explodir);
        const ab = estado.abertura;
        const rx = estado.raiox;
        if (estado.acesso > 0.0005 && !ACS.pronto) prepararAcesso();
        const comAcesso = ACS.pronto && estado.acesso > 0.0005;
        // giro: o conjunto gira no eixo do dente; explodido, cada peça gira no próprio eixo
        pivo.rotation.y = estado.giro * (1 - ex);
        const cortado = Boolean(estado.corte) && ab > 0.0005;
        PECAS.forEach((p) => {
          const s = suportes[p];
          s.grupo.position.set(...EXPLODIDO[p].map((v) => v * ex));
          s.eixo.rotation.y = estado.giro * ex;
          s.grupo.visible = !cortado;
        });
        // dente inteiro, com a cavidade (e o morph da abertura) ou com os canais preparados (morph do preparo)
        const prepMax = Math.max(...PREP_IDS.map((id) => estado[chavePrep(id)] || 0));
        if (comAcesso && prepMax > 0.0005 && !PRE.pronto) prepararPreparo();
        const comPreparo = comAcesso && PRE.pronto && prepMax > 0.0005;
        const atual = comPreparo ? PRE.partes : comAcesso ? ACS.partes : partes;
        [partes, ACS.pronto && ACS.partes, PRE.pronto && PRE.partes].forEach((cj) => { if (cj && cj !== atual) PECAS.forEach((p) => { cj[p].visible = false; }); });
        if (comAcesso) morphAcesso(estado.acesso);
        if (comPreparo) morphPreparo();
        PECAS.forEach((p) => { if (fantasmas[p]) fantasmas[p].geometry = comPreparo ? PRE.geo[p] : comAcesso ? ACS.geo[p] : geo[p]; });
        // raio-x: o material normal some, o fantasma aparece; a polpa acende
        const normal = 1 - rx;
        [['esmalte', atual.esmalte], ['dentina', atual.dentina]].forEach(([p, o]) => {
          o.visible = normal > 0.02;
          const m = o.material;
          const transp = normal < 0.999;
          if (m.transparent !== transp) { m.transparent = transp; m.needsUpdate = true; }
          m.opacity = normal; m.depthWrite = normal > 0.98;
          fantasmas[p].visible = rx > 0.02;
          if (fantasmas[p].material.uniforms) fantasmas[p].material.uniforms.forca.value = rx;
          else fantasmas[p].material.opacity = 0.15 * rx;
        });
        atual.polpa.visible = rx < 0.98;
        fantasmas.polpa.visible = rx > 0.02;
        if (fantasmas.polpa.material.uniforms) fantasmas.polpa.material.uniforms.forca.value = rx;
        // cortes (o do acesso, com algum canal preparado, é o corte 'preparo': a mesma cena, com o morph)
        if (cortado && estado.corte === 'acesso' && comPreparo && !PRE.corte) prepararCortePreparo();
        const corteVisto = cortado && estado.corte === 'acesso' && comPreparo && PRE.corte ? 'preparo' : estado.corte;
        Object.values(cortes).forEach((c) => {
          const ativo = cortado && corteVisto === c.nome;
          c.a.grupo.visible = ativo; c.b.grupo.visible = ativo;
          if (!ativo) return;
          const e = N.ease(ab);
          const n = c.plano.n;
          if (c.nome === 'transversal') {
            // a coroa sobe, inclina para trás e se apaga: ficam as raízes com os canais no corte
            c.b.grupo.position.set(0, 16 * e, -3 * e);
            c.b.grupo.rotation.x = -0.5 * e;
          } else {
            // a metade vestibular desliza para fora (+n) e se afasta; a lingual mostra o corte
            c.b.grupo.position.set(n[0] * 16 * e, n[1] * 16 * e + 1.5 * e, n[2] * 16 * e);
            c.b.grupo.rotation.y = 0.5 * e * (LADO < 0 ? -1 : 1);
          }
          const fadeB = 1 - smoothstep(0.55, 1, ab);
          c.b.grupo.visible = fadeB > 0.02;
          Object.values(c.b.pecas).concat([c.b.tampa]).forEach((o) => {
            const m = o.material; const tr = fadeB < 0.999;
            if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
            m.opacity = fadeB; m.depthWrite = !tr;
          });
        });
      }
      aplicar();

      // ------------------------------------------------ medida: esfera SÓ do dente
      // Box3.setFromObject(dente.grupo) conta tudo o que estiver pendurado no grupo (grampo, lençol de
      // 127 mm, a lima): o dente "encolhe" no enquadramento. esfera(pose?) mede só as malhas do próprio
      // dente que estão visíveis naquela pose, nas coordenadas do GRUPO (o centro vai direto para o
      // enquadramento da cena). Com pose, mede e volta ao estado de antes (sem mudar nada).
      const _m4 = new THREE.Matrix4(); const _inv = new THREE.Matrix4(); const _bb = new THREE.Box3();
      function esfera(p) {
        const salvo = { ...estado }; const salvoAlvo = { ...alvo }; const salvoTw = tweens;
        if (p) pose(p, { instantaneo: true });
        grupo.updateMatrixWorld(true);
        _inv.copy(grupo.matrixWorld).invert();
        const box = new THREE.Box3();
        const visivel = (o) => { for (let q2 = o; q2 && q2 !== grupo; q2 = q2.parent) if (!q2.visible) return false; return true; };
        proprios.forEach((o) => {
          if (!visivel(o)) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          _m4.multiplyMatrices(_inv, o.matrixWorld);
          _bb.copy(o.geometry.boundingBox).applyMatrix4(_m4); box.union(_bb);
        });
        if (p) { Object.assign(estado, salvo); Object.assign(alvo, salvoAlvo); tweens = salvoTw; aplicar(); grupo.updateMatrixWorld(true); }
        const sph = box.getBoundingSphere(new THREE.Sphere());
        sph.centro = sph.center.toArray(); sph.raio = sph.radius;
        return sph;
      }
      // preparar('acesso' | 'acesso-corte' | 'canais'): gera agora (fora da animação) o que a pose vai pedir
      // preparar('preparo' | 'preparo-corte', cfg): o canal preparado (cfg: { tamanho, conicidade, ct,
      // recuo, canais: 'todos' | 'MV' | ['MV', 'D'], diametroMax, folga }; padrão 25/.08, CT = canal − 1 mm,
      // todos os canais). preparar('MV' | 'todos', cfg) = preparar('preparo-corte', { ...cfg, canais }).
      function preparar(nome, cfg) {
        const t1 = performance.now();
        if (nome === 'acesso' || nome === 'acesso-corte') prepararAcesso();
        if (nome === 'acesso-corte') prepararCorteAcesso();
        if (nome === 'canais') linhasCentrais();
        if (nome === 'preparo') prepararPreparo(cfg);
        if (nome === 'preparo-corte') prepararCortePreparo(cfg);
        if (nome === 'todos' || CANAIS[nome]) prepararCortePreparo({ ...(cfg || {}), canais: nome });
        if (PRE.pronto) { PRE.ultimo = ''; aplicar(); }
        return Math.round(performance.now() - t1);
      }

      // ------------------------------------------------ limpeza
      function dispose() {
        grupo.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            Object.values(m.uniforms || {}).forEach((u) => u.value && u.value.isTexture && u.value.dispose());
            m.dispose();
          });
        });
        Object.values(cortes).forEach((c) => { c.dados.textura.dispose(); if (c.dados.mapaPreparo) c.dados.mapaPreparo.dispose(); });
      }

      const info = {
        triangulos: [mEsm, mCorpo, mPolpa].reduce((s, m) => s + m.indices.length / 3, 0),
        vertices: [mEsm, mCorpo, mPolpa].reduce((s, m) => s + m.posicoes.length / 3, 0),
        ms: Math.round(performance.now() - t0), msMalha: Math.round(tMalha), passo, avaliacoes: res.avaliacoes,
        residuoPlanoLongitudinal: plL.residuo,
      };
      const espacoOut = new Float64Array(NCAMPOS);
      const objeto = {
        grupo, pivo, modelo, partes, fantasmas, suportes, cortes, ancoras, materiais, poses: POSES, estado, alvo,
        pose, atualizar, aplicar, cortar, dispose, info, medidas: MEDIDAS, campo, centroY: CENTRO_Y,
        ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
        esfera, preparar, abrir, campoAcesso, preparo,
        // o canal preparado desta instância: parâmetros, canais (trilho, ct, sTop), campo (o dente com o
        // acesso e o volume da lima vazio) e espaco(x, y, z) = espaço do canal (natural ∪ lima; < 0 dentro)
        canalPreparado: {
          get pronto() { return PRE.pronto; }, get parametros() { const G = PRE.G || preparoPadrao(); return G.parametros; },
          get canais() { const G = PRE.G || preparoPadrao(); return G.canais; },
          get envelope() { const G = PRE.G || preparoPadrao(); return G.env; },
          campo(x, y, z, out) { const G = PRE.G || preparoPadrao(); if (!G.campo) G.campo = campoPreparoDe(G); return G.campo(x, y, z, out); },
          espaco(x, y, z) { const G = PRE.G || preparoPadrao(); if (!G.espaco) G.espaco = espacoCanalPreparadoDe(G); return G.espaco(x, y, z); },
          get info() { return { ms: PRE.ms, cache: PRE.cache, triangulos: PRE.triangulos, vertMorph: PRE.morph.reduce((a, m) => a + m.idx.length, 0) }; },
        },
        acesso: { parametros: ACESSO, get partes() { return ACS.partes; }, get pronto() { return ACS.pronto; }, get info() { return { ms: ACS.ms, cache: ACS.cache, triangulos: ACS.triangulos, dMax: ACS.dMax }; } },
      };
      // espécie (não enumerável: a API do 36 continua com as mesmas chaves)
      Object.defineProperty(objeto, 'especie', { value: { id: E.id, lado: LADO, canais: Object.keys(CANAIS), raizes: Object.keys(RAIZ), espelhoDe: E.espelhoDe || null } });
      // canais: { MV, ML, D } (os da espécie) → linha central (pontos em mm, coordenadas do MODELO:
      // pendure quem segue o canal em dente.modelo), diâmetros, comprimento, entrada, forame.
      // Calculado na primeira leitura.
      Object.defineProperty(objeto, 'canais', { enumerable: true, get: () => linhasCentrais() });
      return objeto;
    }

    return {
      id: ID, especie: E.id, lado: LADO, nome: E.nome, medidas: MEDIDAS,
      NCAMPOS, CAIXA, CENTRO_Y, PLANO_TRANSVERSAL_Y,
      campo, campoAcesso, pontos, eixoCanal, planoLongitudinal,
      canais: linhasCentrais, cavidadeAcesso, acesso: ACESSO, orificios, alturasAcesso,
      campoPreparo, campoCanalPreparado, espacoCanalPreparado, geometriaPreparo, preparoPadrao, envelopeLima, normalizarPreparo,
      limparMemoria: () => { Object.keys(CANAIS_MEMO).forEach((k) => delete CANAIS_MEMO[k]); Object.keys(PREP_MEMO).forEach((k) => delete PREP_MEMO[k]); PREP_PAD = null; ORIF = null; },
      internos: { LADO, CUSPIDES, RAIZ, CANAIS, CAMARA, CORNOS, am, ad, bv, bl, jac, oclusal, canalEixo, camaraCampo, assoalhoY, contornoAcesso, secaoPolpa },
      criar,
    };
  }

  // =====================================================================================
  // ---------------------------------------------------------------- registro das espécies
  // =====================================================================================
  // registrar(dados): guarda a espécie (id = número FDI como texto: '36', '46'…). Uma espécie com
  // `espelho: { id, nome }` sabe gerar a do outro lado (espelhar) mesmo sem o módulo dele.
  GD.registrar = (dados) => {
    if (!dados || !dados.id) throw new Error('[acervo] dente: espécie sem id');
    GD.especies[dados.id] = dados;
    delete MONTADAS[dados.id];
    return dados;
  };
  // Espécie espelhada no plano sagital (x → −x): os mesmos dados (a mesma anatomia conferida), o
  // outro lado. Rótulos M/D/V/L, canais e âncoras não mudam de nome (são anatômicos); só o sinal de x.
  GD.espelhar = (baseId, extra = {}) => {
    const B = GD.especies[baseId];
    if (!B) throw new Error(`[acervo] dente: espelhar "${baseId}" — carregue o módulo dele antes (objetos/dente-${baseId}/dente-${baseId}.js).`);
    const E = B.espelho || {};
    return {
      ...B, id: E.id, nome: E.nome, espelho: { id: B.id, nome: B.nome }, ...extra,
      lado: -B.lado, espelhoDe: B.id,
      medidas: { ...B.medidas, forma: `espelho do ${B.id} no plano sagital (mesma anatomia, outro lado)`, ...(extra.medidas || {}) },
    };
  };
  // a máquina montada de uma espécie (uma por página: as malhas, os canais e o cache são dela)
  GD.especie = (id) => {
    id = String(id);
    if (MONTADAS[id]) return MONTADAS[id];
    let E = GD.especies[id];
    if (!E) {
      const base = Object.values(GD.especies).find((s) => s.espelho && s.espelho.id === id);
      if (base) E = GD.espelhar(base.id);
    }
    if (!E) throw new Error(`[acervo] dente: espécie "${id}" não registrada (${Object.keys(GD.especies).join(', ') || 'nenhuma'}).`);
    MONTADAS[id] = montar(E);
    return MONTADAS[id];
  };
  GD.criarDente = (THREE, id, opts = {}) => GD.especie(id).criar(THREE, opts);
  // O objeto do catálogo (A.objetos['dente-<id>']): a máquina da espécie + definirLado (legado do
  // dente-36: definirLado('46') faz campo, pontos, canais… responderem pelo espelho; criar com
  // { lado: '46' } cria o espelho). Ferramentas que já sabem a espécie não precisam dele.
  const CHAVES = ['medidas', 'NCAMPOS', 'CAIXA', 'CENTRO_Y', 'PLANO_TRANSVERSAL_Y', 'campo', 'campoAcesso', 'pontos', 'eixoCanal', 'planoLongitudinal', 'canais', 'cavidadeAcesso', 'acesso', 'orificios', 'alturasAcesso', 'internos',
    'campoPreparo', 'campoCanalPreparado', 'espacoCanalPreparado', 'geometriaPreparo', 'preparoPadrao', 'envelopeLima', 'normalizarPreparo'];
  GD.modulo = (id, extra = {}) => {
    id = String(id);
    const proprio = GD.especie(id);
    const espelhoId = (GD.especies[id].espelho || {}).id;
    let atual = proprio;
    const qual = (lado) => { const l = String(lado || id); return l === id ? proprio : l === espelhoId ? GD.especie(l) : null; };
    const mod = {
      id: `dente-${id}`, nome: proprio.nome, especie: id, lado: id, dente: true, gerador: GD,
      definirLado(lado) { const k = qual(lado); if (k) atual = k; return atual.especie; },
      limparMemoria: () => { proprio.limparMemoria(); if (atual !== proprio) atual.limparMemoria(); },
      criar(THREE, opts = {}) { const k = qual(opts.lado) || proprio; atual = k; return k.criar(THREE, opts); },
      ...extra,
    };
    CHAVES.forEach((k) => Object.defineProperty(mod, k, { enumerable: true, get: () => atual[k] }));
    return mod;
  };
})(typeof window !== 'undefined' ? window : globalThis);
