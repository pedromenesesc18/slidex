/* Slidex · acervo 3D · pinca-palmer — pinça porta-grampo estilo Palmer (aço inox).

   A forma que o autor validou numa aula anterior (e a foto do material original): bicos longos que
   divergem levemente da articulação até as pontas; PONTAS DOBRADAS para baixo, com ombro (batente)
   e ESTRIAS na face de fora (é a face que empurra a parede do furo ao abrir o grampo); ARTICULAÇÃO
   em sobreposição com PARAFUSO; MOLA helicoidal entre os cabos logo atrás da articulação; TRAVA
   (placa curva presa num cabo, passando pelo outro); e os dois cabos que se abrem num grande ANEL.
   Alavanca sem cruzamento: apertar os cabos (vencendo a mola) ABRE os bicos.

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js; usa
   acervo/materiais/isolamento.js se carregado (aço polido com escovado e reflexo anisotrópico).

     const p = SlidexAcervo.objetos['pinca-palmer'].criar(THREE, { qualidade: 'ultra' });
     scene.add(p.grupo);
     p.pose('abrindo');                 // fechada | abrindo | segurando | abrindo-grampo
     p.segurar(grampo);                 // as pontas entram nos furos do grampo e o acompanham
                                        // (cabos para a mesial: lê grampo.distal; no 46 gira 180°)
     onFrame((t, now, dt) => p.atualizar(dt));

   Coordenadas (pinça solta): mm; articulação (parafuso) na origem; +z para os cabos, −z para as
   pontas; x é a direção em que os bicos abrem; +y é a face do parafuso (as pontas dobram para −y).
   Medidas: ficha.md (comprimento total ~170 mm: medida de catálogo; o resto é forma desenhada). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] pinca-palmer: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, smoothstep } = N.sdf;
  const GRAU = Math.PI / 180;

  const MEDIDAS = {
    unidade: 'mm',
    comprimentoTotal: { valor: 170, origem: 'catálogos de fabricantes de pinça porta-grampo (faixa usual 160–175 mm, ~6½")' },
    bicos: { comprimento: 68, origem: 'forma desenhada sobre a foto do material (proporção bico : total)' },
    pontas: { dobra: 65, inclinacaoParaFora: 24, comprimento: 4.6, diametro: 1.3, origem: 'forma desenhada; a inclinação acompanha a aba dos furos do grampo do acervo' },
    espacoEntrePontas: { fechada: 17, origem: 'forma desenhada (foto: pontas afastadas em repouso; cabem nos furos de um grampo de molar)' },
    anel: { diametroExterno: 57, origem: 'forma desenhada sobre a foto' },
    aberturaMaxima: { graus: 6, origem: 'forma desenhada (limite em que as pontas do anel quase se tocam)' },
  };

  // ---------------------------------------------------------------- varredura (sweep)
  // Seção superelíptica (meia-largura hw na direção "lado", meia-espessura ht na direção "cima",
  // expoente n: 2 = elipse, 4 = retângulo arredondado) varrida ao longo de uma curva, com referencial
  // de transporte paralelo (sem torção), tampas arredondadas e normais pela própria grade (sem costura).
  // nos: [{ p: [x, y, z], hw, ht, n }] (os valores são interpolados ao longo do comprimento);
  // o.passo (mm), o.voltas (pontos na seção), o.cima (vetor inicial), o.mod(s, cosT, sinT) → fator
  // da meia-largura (estrias), o.tampa: [início, fim].
  function varrer(THREE, nos, o = {}) {
    const curva = new THREE.CatmullRomCurve3(nos.map((q) => new THREE.Vector3(...q.p)), false, 'centripetal');
    const comp = curva.getLength();
    // atributos por comprimento (perfil monótono sobre o comprimento acumulado dos nós)
    const us = [0];
    for (let i = 1; i < nos.length; i++) us.push(us[i - 1] + Math.hypot(...nos[i].p.map((v, k) => v - nos[i - 1].p[k])));
    const tot = us[us.length - 1];
    const attr = (k) => N.sdf.perfil(nos.map((q, i) => [(us[i] / tot) * comp, q[k] ?? nos[0][k]]), 0.02);
    const fHw = attr('hw'); const fHt = attr('ht'); const fN = attr('n');
    // amostras: passo variável (o.passoEm(s) → mm)
    const ss = [0];
    for (;;) {
      const s = ss[ss.length - 1];
      const h = o.passoEm ? o.passoEm(s) : (o.passo || 0.3);
      if (s + h >= comp) { ss.push(comp); break; }
      ss.push(s + h);
    }
    const M = o.voltas || 40;
    const P = []; const T = [];
    ss.forEach((s) => { P.push(curva.getPointAt(Math.min(1, s / comp))); T.push(curva.getTangentAt(Math.min(1, s / comp)).normalize()); });
    // transporte paralelo (a partir do fim, se o.doFim: o "cima" vale onde a peça é plana)
    const cima = new THREE.Vector3(...(o.cima || [0, 1, 0]));
    const nS = ss.length;
    const Us = new Array(nS); const Ls = new Array(nS);
    const ordem = o.doFim ? [...Array(nS).keys()].reverse() : [...Array(nS).keys()];
    let up = cima.clone().addScaledVector(T[ordem[0]], -cima.dot(T[ordem[0]])).normalize();
    ordem.forEach((i, k) => {
      if (k > 0) {
        const ia = ordem[k - 1];
        const eixo = new THREE.Vector3().crossVectors(T[ia], T[i]);
        const sn = eixo.length();
        if (sn > 1e-8) { const ang = Math.atan2(sn, T[ia].dot(T[i])); up.applyAxisAngle(eixo.normalize(), ang); }
        up.addScaledVector(T[i], -up.dot(T[i])).normalize();
      }
      Us[i] = up.clone();
      Ls[i] = new THREE.Vector3().crossVectors(T[i], up).normalize();
    });
    // anéis (com tampas): cada anel = centro, escala, s
    const aneis = [];
    const tampa = o.tampa || [true, true];
    const capK = 7;
    const pushAnel = (i, desloc, esc, sExtra) => aneis.push({ i, desloc, esc, s: ss[i] + sExtra });
    if (tampa[0]) {
      const r0 = Math.min(fHw(0), fHt(0)) * 0.9;
      for (let k = capK; k >= 1; k--) { const a = (k / capK) * (Math.PI / 2); pushAnel(0, -r0 * Math.sin(a), Math.cos(a), -r0 * Math.sin(a)); }
    }
    for (let i = 0; i < ss.length; i++) pushAnel(i, 0, 1, 0);
    if (tampa[1]) {
      const r1 = Math.min(fHw(comp), fHt(comp)) * 0.9;
      for (let k = 1; k <= capK; k++) { const a = (k / capK) * (Math.PI / 2); pushAnel(ss.length - 1, r1 * Math.sin(a), Math.cos(a), r1 * Math.sin(a)); }
    }
    const nA = aneis.length; const W = M + 1;
    const pos = new Float32Array(nA * W * 3); const uv = new Float32Array(nA * W * 2);
    const ctr = new Float32Array(nA * 3);
    aneis.forEach((a, r) => {
      const i = a.i; const s = ss[i];
      const c = P[i].clone().addScaledVector(T[i], a.desloc);
      ctr.set([c.x, c.y, c.z], r * 3);
      const hw = fHw(s) * a.esc; const ht = fHt(s) * a.esc; const n = Math.max(2, fN(s));
      for (let j = 0; j <= M; j++) {
        const th = (j / M) * Math.PI * 2;
        const ct = Math.cos(th); const st = Math.sin(th);
        let x = hw * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / n);
        const y = ht * Math.sign(st) * Math.pow(Math.abs(st), 2 / n);
        if (o.mod) x *= o.mod(a.s, ct, st, Ls[i], Us[i]);
        const k = (r * W + j) * 3;
        pos[k] = c.x + Ls[i].x * x + Us[i].x * y; pos[k + 1] = c.y + Ls[i].y * x + Us[i].y * y; pos[k + 2] = c.z + Ls[i].z * x + Us[i].z * y;
        uv[(r * W + j) * 2] = a.s; uv[(r * W + j) * 2 + 1] = j / M;
      }
    });
    // normais pela grade (diferenças centrais; costura cíclica) e tangentes (ao longo do comprimento)
    const nor = new Float32Array(pos.length); const tan = new Float32Array(nA * W * 4);
    const get = (r, j, out) => { const k = (r * W + j) * 3; out.set(pos[k], pos[k + 1], pos[k + 2]); return out; };
    const a1 = new THREE.Vector3(); const a2 = new THREE.Vector3(); const b1 = new THREE.Vector3(); const b2 = new THREE.Vector3();
    const n3 = new THREE.Vector3(); const tl = new THREE.Vector3(); const cc = new THREE.Vector3();
    for (let r = 0; r < nA; r++) {
      const i = aneis[r].i;
      for (let j = 0; j <= M; j++) {
        const jm = (j - 1 + M) % M; const jp = (j + 1) % M;
        get(Math.min(nA - 1, r + 1), j, a1); get(Math.max(0, r - 1), j, a2); tl.subVectors(a1, a2);
        get(r, jp, b1); get(r, jm, b2); b1.sub(b2);
        n3.crossVectors(b1, tl);
        const k = (r * W + j) * 3;
        cc.set(pos[k] - ctr[r * 3], pos[k + 1] - ctr[r * 3 + 1], pos[k + 2] - ctr[r * 3 + 2]);
        if (n3.lengthSq() < 1e-14) n3.copy(T[i]).multiplyScalar(r < nA / 2 ? -1 : 1);
        else if (n3.dot(cc) < 0) n3.negate();
        n3.normalize();
        nor[k] = n3.x; nor[k + 1] = n3.y; nor[k + 2] = n3.z;
        if (tl.lengthSq() < 1e-12) tl.copy(T[i]);
        tl.addScaledVector(n3, -tl.dot(n3)).normalize();
        tan.set([tl.x, tl.y, tl.z, 1], (r * W + j) * 4);
      }
    }
    const idx = [];
    for (let r = 0; r < nA - 1; r++) for (let j = 0; j < M; j++) {
      const a = r * W + j; const b = a + 1; const c = a + W; const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    // orientação: o primeiro quadrilátero de um anel do meio olha para fora?
    {
      const r = Math.floor(nA / 2); const a = r * W; const b = a + 1; const c = a + W;
      const v = (q) => new THREE.Vector3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]);
      const fN2 = new THREE.Vector3().crossVectors(v(c).sub(v(a)), v(b).sub(v(a)));
      if (fN2.dot(new THREE.Vector3(nor[a * 3], nor[a * 3 + 1], nor[a * 3 + 2])) < 0) for (let t = 0; t < idx.length; t += 3) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));
    g.setIndex(nA * W > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    g.userData.comprimento = comp;
    g.userData.ultimo = { p: P[P.length - 1], t: T[T.length - 1] };
    return g;
  }

  // ---------------------------------------------------------------- desenho da alavanca A (+x)
  // A alavanca B é o espelho (x → −x) e fica por baixo na articulação.
  const TAU = 24 * GRAU;     // inclinação das pontas para fora (acompanha a aba do grampo)
  const KAPPA = 25 * GRAU;   // a ponta não é a 90° do bico: dobra 65°
  const PONTA = 4.6;         // comprimento da ponta depois da dobra (mm)
  const ENTRADA = 1.6;       // o furo do grampo fica a 1,6 mm da extremidade (a ponta atravessa a lâmina)
  const DIR_PONTA = [Math.sin(TAU), -Math.cos(TAU) * Math.cos(KAPPA), -Math.cos(TAU) * Math.sin(KAPPA)];
  function nosAlavanca(sinal) {
    const L = (x, y, z, hw, ht, n = 4) => ({ p: [sinal * x, sinal > 0 ? y : -y, z], hw, ht, n });
    // dobra: do fim do bico (x0, 0, z0) para baixo, na direção DIR_PONTA
    const x0 = 6.7; const z0 = -67.6; const rD = 1.6;
    const d = DIR_PONTA;
    const meio = [x0 + 0.35 * rD * d[0], -0.55 * rD, z0 - 0.75 * rD];
    const ini = [x0 + rD * 0.62 * d[0] + 0.2, -rD * 0.95, z0 - 1.45 * rD * 0.85];
    const fim = [ini[0] + d[0] * PONTA, ini[1] + d[1] * PONTA, ini[2] + d[2] * PONTA];
    const q = (a, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
    const ponta = [
      { p: fim, hw: 0.6, ht: 0.6, n: 2 },
      { p: q(ini, PONTA * 0.55), hw: 0.66, ht: 0.66, n: 2 },
      { p: q(ini, 0.55), hw: 0.7, ht: 0.7, n: 2.2 },
      { p: q(ini, 0.18), hw: 0.98, ht: 0.92, n: 3 },   // ombro (batente)
      { p: ini, hw: 1.0, ht: 0.95, n: 3.4 },
      { p: meio, hw: 1.05, ht: 0.95, n: 3.6 },
    ].map((k) => ({ ...k, p: [sinal > 0 ? k.p[0] : -k.p[0], k.p[1], k.p[2]] }));
    const resto = [
      L(x0, 0, z0, 1.25, 1.05, 3.6),
      L(6.2, 0, -62, 1.35, 1.1),
      L(5.1, 0, -48, 1.6, 1.25),
      L(4.0, 0, -33, 1.9, 1.45),
      L(3.3, 0.1, -20, 2.2, 1.55),
      L(2.9, 0.35, -11, 2.4, 1.5),
      L(1.6, 1.3, -5, 2.9, 1.24, 4.5),
      L(1.6, 1.3, 5, 2.9, 1.24, 4.5),
      L(2.9, 0.35, 11, 2.6, 1.55),
      L(4.3, 0.05, 18, 2.65, 1.85),
      L(5.8, 0, 25, 2.6, 1.95),
      L(7.3, 0, 33, 2.55, 2.0),
      L(10.0, 0, 40.5, 2.55, 1.8, 3.6),
      L(15.8, 0, 47.5, 2.6, 1.65, 3.4),
      L(22.4, 0, 56.5, 2.6, 1.6, 3.4),
      L(26.3, 0, 67.5, 2.6, 1.6, 3.4),
      L(25.9, 0, 78.5, 2.6, 1.6, 3.4),
      L(21.9, 0, 87.5, 2.6, 1.6, 3.4),
      L(16.3, 0, 93.2, 2.55, 1.6, 3.4),
      L(11.2, 0, 95.6, 2.5, 1.55, 3.2),
    ];
    return { nos: [...ponta, ...resto], pontaFim: [sinal * fim[0], fim[1], fim[2]], pontaEntrada: [sinal * (fim[0] - d[0] * ENTRADA), fim[1] - d[1] * ENTRADA, fim[2] - d[2] * ENTRADA], dir: [sinal * d[0], d[1], d[2]] };
  }

  const QUALIDADES = { ultra: { passo: 0.16, voltas: 56, passoFino: 0.035 }, padrao: { passo: 0.32, voltas: 36, passoFino: 0.06 }, rascunho: { passo: 0.6, voltas: 24, passoFino: 0.12 } };
  const BETA_MAX = 6 * GRAU;

  function criar(THREE, opts = {}) {
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const t0 = performance.now();
    const Mt = A.materiais;
    const aco = Mt && Mt.acoCirurgico ? Mt.acoCirurgico(THREE, { acabamento: opts.acabamento || 'polido', escovado: 'uv' }) : new THREE.MeshStandardMaterial({ color: '#e3e6ea', metalness: 1, roughness: 0.12 });
    const acoEscuro = Mt && Mt.acoCirurgico ? Mt.acoCirurgico(THREE, { acabamento: 'fosco', escovado: 'uv', cor: '#9ea3a9' }) : new THREE.MeshStandardMaterial({ color: '#9ea3a9', metalness: 1, roughness: 0.35 });
    const materiais = { aco, acoEscuro };

    const grupo = new THREE.Group(); grupo.name = 'pinca-palmer';
    const corpo = new THREE.Group(); grupo.add(corpo);           // giro (turntable)
    const malha = (g, m, nome) => { const o = new THREE.Mesh(g, m); o.name = nome; o.castShadow = true; o.receiveShadow = true; return o; };
    const partes = {}; const alavancas = {}; const desenho = {};
    [1, -1].forEach((sinal) => {
      const D = nosAlavanca(sinal);
      const nome = sinal > 0 ? 'A' : 'B';
      // estrias: sulcos transversais na face de fora da ponta (do ombro até perto da extremidade)
      const sEstria0 = 0.35; const sEstria1 = PONTA - 0.25;
      const g = varrer(THREE, D.nos, {
        voltas: q.voltas, doFim: true,
        passoEm: (s) => (s < PONTA + 3.5 ? q.passoFino : q.passo),
        mod: (s, ct, st, Lv) => {
          if (s < sEstria0 || s > sEstria1) return 1;
          const fora = ct * Math.sign(Lv.x * sinal);   // > 0: face voltada para fora (x do lado da alavanca)
          if (fora <= 0.15) return 1;
          const fase = ((PONTA - s) / 0.32) % 1;
          const sulco = Math.pow(Math.abs(Math.sin(fase * Math.PI)), 6);
          return 1 - 0.14 * sulco * smoothstep(0.15, 0.6, fora);
        },
      });
      const grp = new THREE.Group(); grp.name = `alavanca-${nome}`;
      partes[`alavanca${nome}`] = malha(g, aco, `alavanca-${nome}`);
      grp.add(partes[`alavanca${nome}`]);
      corpo.add(grp);
      alavancas[nome] = grp;
      desenho[nome] = D;
    });
    // articulação: um disco (olhal) em cada alavanca, sobrepostos: A por cima, B por baixo
    {
      const perfilDisco = [];
      const R = 4.5; const H = 2.48; const r = 0.75;
      perfilDisco.push(new THREE.Vector2(0.001, -H / 2));
      for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI; perfilDisco.push(new THREE.Vector2(R - r + r * Math.cos(a), (H / 2 - r) * Math.sign(Math.sin(a)) + r * Math.sin(a))); }
      perfilDisco.push(new THREE.Vector2(0.001, H / 2));
      const gD = new THREE.LatheGeometry(perfilDisco, 72);
      [['A', 1.3], ['B', -1.3]].forEach(([k, y]) => { const d = malha(gD, aco, `olhal-${k}`); d.position.y = y; alavancas[k].add(d); partes[`olhal${k}`] = d; });
    }
    // parafuso: cabeça abaulada com fenda (em cima) e porca chata (embaixo)
    {
      const perfilCab = [];
      for (let i = 0; i <= 16; i++) { const a = (i / 16) * (Math.PI / 2); perfilCab.push(new THREE.Vector2(2.45 * Math.cos(a) + 0.001, 0.95 * Math.sin(a))); }
      perfilCab.unshift(new THREE.Vector2(2.45, -0.05));
      const cab = new THREE.LatheGeometry(perfilCab.reverse().map((v) => v), 64);
      const cabeca = malha(cab, aco, 'parafuso'); cabeca.position.y = 2.55; corpo.add(cabeca);
      const fenda = malha(new THREE.BoxGeometry(4.2, 0.6, 0.55), acoEscuro, 'fenda'); fenda.position.y = 2.55 + 0.78; fenda.rotation.y = 0.6; corpo.add(fenda);
      const porca = malha(new THREE.CylinderGeometry(2.1, 2.2, 0.55, 48), aco, 'porca'); porca.position.y = -2.55 - 0.27; corpo.add(porca);
      partes.parafuso = cabeca; partes.porca = porca;
    }
    // mola helicoidal entre os cabos (eixo x), presa em alojamentos nos cabos
    const ZMOLA = 24.5;
    const xCabo = (z) => { const nos = desenho.A.nos.filter((k) => k.p[2] > 9 && k.p[2] < 34); for (let i = 0; i < nos.length - 1; i++) if (z >= nos[i].p[2] && z <= nos[i + 1].p[2]) { const t = (z - nos[i].p[2]) / (nos[i + 1].p[2] - nos[i].p[2]); return { x: nos[i].p[0] + (nos[i + 1].p[0] - nos[i].p[0]) * t, hw: nos[i].hw + (nos[i + 1].hw - nos[i].hw) * t }; } return { x: 5, hw: 2.2 }; };
    const cMola = xCabo(ZMOLA);
    const vao0 = 2 * (cMola.x - cMola.hw) + 2.0;   // + 1 mm dentro de cada alojamento
    const mola = new THREE.Group(); mola.position.set(0, 0, ZMOLA); corpo.add(mola);
    {
      const pts = []; const voltas = 7; const R = 1.05;
      for (let i = 0; i <= 420; i++) { const u = i / 420; const a = u * voltas * Math.PI * 2; pts.push(new THREE.Vector3((u - 0.5) * vao0, R * Math.cos(a), R * Math.sin(a))); }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 900, 0.24, 10, false);
      partes.mola = malha(g, aco, 'mola'); mola.add(partes.mola);
    }
    // trava: placa curva (arco com centro na articulação) presa no cabo B, passando pelo cabo A
    const ZTRAVA = 31;
    {
      const R = ZTRAVA; const c = xCabo(ZTRAVA);
      const a0 = Math.asin((-(c.x) - 0.6) / R); const a1 = Math.asin((c.x + c.hw + 2.6) / R);
      const nos = [];
      for (let i = 0; i <= 10; i++) { const a = a0 + ((a1 - a0) * i) / 10; nos.push({ p: [R * Math.sin(a), 0, R * Math.cos(a)], hw: 0.42, ht: 2.1, n: 6 }); }
      const g = varrer(THREE, nos, { passo: q.passo * 0.6, voltas: q.voltas, cima: [0, 1, 0] });
      partes.trava = malha(g, aco, 'trava');
      alavancas.B.add(partes.trava);
      // rebite da trava no cabo B
      const reb = malha(new THREE.CylinderGeometry(0.75, 0.75, 2.2, 24), aco, 'rebite'); reb.rotation.x = Math.PI / 2;
      reb.position.set(-c.x - 0.2, 0, ZTRAVA); alavancas.B.add(reb);
    }
    const tMalha = performance.now() - t0;

    // ------------------------------------------------ cinemática
    // β: cada alavanca gira β em torno do parafuso (eixo y); bicos abrem, cabos fecham.
    const vA = new THREE.Vector3(); const vB = new THREE.Vector3();
    const rotY = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
    const pontas = (beta) => ({ A: rotY(desenho.A.pontaEntrada, -beta), B: rotY(desenho.B.pontaEntrada, beta), dirA: rotY(desenho.A.dir, -beta), dirB: rotY(desenho.B.dir, beta) });
    const vaoPontas = (beta) => { const p = pontas(beta); return Math.hypot(p.A[0] - p.B[0], p.A[2] - p.B[2]); };
    const betaPara = (vao) => { let a = -3 * GRAU; let b = 14 * GRAU; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (vaoPontas(m) < vao) a = m; else b = m; } return (a + b) / 2; };

    // ------------------------------------------------ estado e poses
    // aperto 0..1 (β até 6°) — ou, segurando um grampo, β segue o vão entre os furos dele.
    // soltar 0..1: as pontas saem dos furos (para cima) e a pinça recua pelo cabo.
    const estado = { aperto: 0, giro: 0, velGiro: 0, soltar: 0, beta: 0 };
    const POSES = {
      fechada: { aperto: 0 },
      abrindo: { aperto: 1 },
      segurando: { soltar: 0, grampo: 'parado' },
      'abrindo-grampo': { soltar: 0, grampo: 'aberto' },
      soltando: { soltar: 1 },
    };
    let grampo = null; let tweens = [];
    const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] pinca-palmer: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      tweens = [];
      let dur = o.duracao || 1.2;
      if (st.grampo && grampo) dur = Math.max(dur, grampo.pose(st.grampo, { instantaneo: o.instantaneo, duracao: o.duracao }));
      if (o.instantaneo) { Object.keys(st).forEach((k) => { if (k in estado) estado[k] = st[k]; }); aplicar(); return 0; }
      Object.keys(st).forEach((k) => { if (k in estado) tw(k, st[k], 0, o.duracao || 1.2); });
      return dur;
    }
    function segurar(g) { grampo = g; estado.soltar = 0; }
    function largar() { grampo = null; corpo.matrixAutoUpdate = true; }
    function atualizar(dt) {
      tweens = tweens.filter((w) => {
        w.t += dt;
        if (w.t < 0) return true;
        if (w.de === null) w.de = estado[w.chave];
        const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
        estado[w.chave] = w.de + (w.para - w.de) * N.ease(p);
        return p < 1;
      });
      estado.giro += dt * estado.velGiro;
      aplicar();
    }
    const mA = new THREE.Matrix4(); const mB = new THREE.Matrix4(); const mInv = new THREE.Matrix4();
    const X = new THREE.Vector3(); const Y = new THREE.Vector3(); const Z = new THREE.Vector3();
    function aplicar() {
      let beta = estado.aperto * BETA_MAX;
      if (grampo) {
        const f = grampo.furos(true);
        const vao = f[0].pos.distanceTo(f[1].pos);
        const bHold = betaPara(vao);
        const s = N.ease(clamp(estado.soltar * 1.6, 0, 1));
        beta = bHold + (estado.aperto * BETA_MAX - bHold) * N.ease(clamp((estado.soltar - 0.35) / 0.65, 0, 1));
        // referencial do grampo (mundo): x = furo V − furo L, "baixo" = −(média dos eixos dos furos).
        // Os cabos saem para a MESIAL (para fora da boca). No dente espelhado (46: grampo.distal = −1)
        // a mesial é o outro lado de x: a pinça (objeto real, não espelhável) gira 180° em volta do
        // eixo do dente — x = furo L − furo V (a ponta A vai ao furo lingual). No 36 nada muda.
        X.subVectors(f[0].pos, f[1].pos).normalize();
        if (grampo.distal < 0) X.negate();
        Y.copy(f[0].eixo).add(f[1].eixo).normalize().negate();
        Y.addScaledVector(X, -Y.dot(X)).normalize();
        Z.crossVectors(X, Y);
        mA.makeBasis(X, Y, Z).setPosition(vA.addVectors(f[0].pos, f[1].pos).multiplyScalar(0.5));
        // referencial das pontas (pinça): x = ponta A − ponta B, "baixo" = média das direções das pontas
        const p = pontas(bHold);
        X.set(p.A[0] - p.B[0], p.A[1] - p.B[1], p.A[2] - p.B[2]).normalize();
        Y.set(p.dirA[0] + p.dirB[0], p.dirA[1] + p.dirB[1], p.dirA[2] + p.dirB[2]).normalize();
        Y.addScaledVector(X, -Y.dot(X)).normalize();
        Z.crossVectors(X, Y);
        mB.makeBasis(X, Y, Z).setPosition(vB.set((p.A[0] + p.B[0]) / 2, (p.A[1] + p.B[1]) / 2, (p.A[2] + p.B[2]) / 2));
        // soltar: sobe pelas pontas (6 mm) e recua pelo cabo (até 40 mm)
        const recuo = new THREE.Matrix4().makeTranslation(0, -7 * s, 0);   // y do referencial = "baixo
        const m = mA.clone().multiply(recuo).multiply(mInv.copy(mB).invert());
        const rec2 = N.ease(clamp((estado.soltar - 0.3) / 0.7, 0, 1));
        m.multiply(new THREE.Matrix4().makeTranslation(0, 14 * rec2, 38 * rec2));
        if (grupo.parent) { grupo.parent.updateWorldMatrix(true, false); m.premultiply(mInv.copy(grupo.parent.matrixWorld).invert()); }
        corpo.matrixAutoUpdate = false;
        corpo.matrix.copy(m);
        corpo.matrixWorldNeedsUpdate = true;
      } else {
        corpo.matrixAutoUpdate = true;
        corpo.rotation.set(0, estado.giro, 0);
        corpo.position.set(0, 0, 0);
      }
      estado.beta = beta;
      alavancas.A.rotation.y = -beta; alavancas.B.rotation.y = beta;
      // mola: o vão entre os alojamentos encolhe quando os cabos fecham
      const zA = rotY([cMola.x, 0, ZMOLA], -beta); const zB = rotY([-cMola.x, 0, ZMOLA], beta);
      const vao = (zA[0] - zB[0] - 2 * cMola.hw) + 2.0;
      mola.scale.x = clamp(vao / vao0, 0.25, 1.6);
      mola.position.z = (zA[2] + zB[2]) / 2;
    }
    aplicar();

    // âncoras (corpo): para rótulos
    const ancoras = {};
    const ancora = (nome, p, pai = corpo) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pai.add(o); ancoras[nome] = o; };
    ancora('pontaA', desenho.A.pontaFim, alavancas.A); ancora('pontaB', desenho.B.pontaFim, alavancas.B);
    ancora('bicoA', [4.2, 0, -40], alavancas.A);
    ancora('parafuso', [0, 3.4, 0]); ancora('mola', [0, 1.6, ZMOLA]); ancora('trava', [xCabo(ZTRAVA).x + 3.5, 1.2, ZTRAVA]);
    ancora('anel', [0, 0, 80]); ancora('anelA', [26.5, 0, 68], alavancas.A);
    ancora('estrias', [desenho.A.pontaFim[0] - DIR_PONTA[0] * 2.4, desenho.A.pontaFim[1] - DIR_PONTA[1] * 2.4, desenho.A.pontaFim[2] - DIR_PONTA[2] * 2.4], alavancas.A);

    function dispose() { grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); Object.values(materiais).forEach((m) => m.dispose()); }
    let tri = 0; grupo.traverse((o) => { if (o.isMesh) tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
    const info = { triangulos: tri, ms: Math.round(performance.now() - t0), msMalha: Math.round(tMalha), vaoFechada: vaoPontas(0), vaoMaximo: vaoPontas(BETA_MAX) };
    return {
      grupo, corpo, alavancas, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info, medidas: MEDIDAS,
      segurar, largar, pontas, vaoPontas, betaPara,
      get grampo() { return grampo; },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos['pinca-palmer'] = { id: 'pinca-palmer', nome: 'Pinça porta-grampo (estilo Palmer)', medidas: MEDIDAS, criar, varrer };
})(typeof window !== 'undefined' ? window : globalThis);
