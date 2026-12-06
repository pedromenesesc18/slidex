/* Slidex · acervo 3D · geradores/serie-temporal.js — PRIMITIVA UNIVERSAL "série temporal".

   Natureza visual: valores medidos no tempo (natureza "dado" da esteira: skills/slidex-esteira/
   references/naturezas.md). Serve a qualquer série com ou sem ciclo: CO₂ do ar, nível de um rio, preço,
   casos por semana, temperatura, produção mensal. O nicho não entra aqui: entra o DADO (um módulo
   .dados.js com a fonte, a versão e o sha256 do arquivo de origem) e o objeto fino que o escolhe
   (ex.: objetos/co2-mauna-loa/). Primeira primitiva criada pela esteira (2026-12-06); mínimo do piloto.

   A série vira uma FITA (tubo) cujo eixo passa EXATAMENTE pelos pontos do dado, em duas formas:
     linha   — o gráfico clássico: x = tempo, y = valor (z = 0);
     espiral — o tempo enrola no ciclo (uma volta por período, ex.: um ano): ângulo = fase do ciclo,
               raio = valor, altura = tempo. A sazonalidade vira a "ondulação" de cada volta.
   O mesmo mapa (t, v) → ponto serve à fita, à tendência, à grade e às âncoras: o que se vê pode ser
   lido de volta em valor (a conferência faz isso na MALHA, anel por anel: escala exposta em `escala`).

     const G = SlidexAcervo.geradores.serieTemporal;
     const o = G.criar(THREE, {
       serie: [{ t: 1958.2027, v: 315.71, tendencia: 314.44, marca: 'interpolado' | null }, …],   // t crescente
       ciclo: 1,                       // período (unidades de t) da espiral; sem ciclo: só a linha
       grade: [320, 340, …],           // valores das linhas de referência (só na linha)
       ancorasEm: [{ nome: 'ano-1960', t: 1960.04 }, { nome: 'eixo-1960', t: 1960.04, v: 310 }, …],
       qualidade: 'ultra' | 'padrao',
     });
     o.pose('linha' | 'espiral' | 'crescendo' | 'tendencia' | 'espiral-crescendo', { instantaneo, duracao }) → s
     o.desenhar(t, { duracao })        crescer: mostra a série até a fração t (0..1) do tempo, com o marcador na frente
     o.enrolar(t, { duracao })         transformar: 0 = linha, 1 = espiral (morph de vértices, sem regerar malha)
     o.mostrarTendencia(t)             separar: a curva de tendência (outra coluna do dado) aparece por cima
     o.destacar([[t0, t1], …], o)      comparar: os trechos pedidos acendem, o resto esmaece; destacar([]) limpa
     o.ancoraEm(t, nome, v)            apontar: um Object3D que acompanha o ponto da série no tempo t (ou o valor v fixo)
     o.valorEm(ponto, forma)           o inverso do mapa (para QA e para rótulos)

   Cores (dataviz: uma grandeza = um matiz; tendência = segundo contexto): a fita vai do azul escuro
   (#1757ac, começo) ao azul claro (#b6d5f8, fim) — o tempo, não o valor; meses marcados (`marca`)
   em cinza; a tendência em laranja (#e76624). Par azul/laranja validado no palco escuro (validate_palette:
   CVD ΔE 27). Nenhum texto na malha: rótulos são HTML nas âncoras.

   Unidades: mm do acervo (a escala do gráfico é forma desenhada; o VALOR é o do dado).
   Determinístico: nada de relógio dentro (atualizar(dt) recebe o tempo). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.geradores = A.geradores || {};

  // escala padrão (forma desenhada: proporção próxima à dos gráficos da fonte, 2,4 : 1)
  const ESCALA = { L: 120, H: 50, R0: 10, DR: 30, H2: 100, raio: 0.38, raioTendencia: 0.26, frenteTendencia: 0.7 };
  const COR = { inicio: '#1757ac', fim: '#b6d5f8', marcado: '#7d838c', tendencia: '#e76624', destaque: '#ffffff', grade: '#5b616b', marcador: '#ffffff' };
  const easeLocal = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function criar(THREE, opts = {}) {
    const t0r = (typeof performance !== 'undefined' ? performance : Date).now();
    const N0 = A.nucleo;
    const ease = (N0 && N0.ease) || easeLocal;
    const serie = (opts.serie || []).filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v));
    if (serie.length < 2) throw new Error('[acervo] serieTemporal: a série precisa de 2 pontos ou mais');
    for (let i = 1; i < serie.length; i++) if (!(serie[i].t > serie[i - 1].t)) throw new Error('[acervo] serieTemporal: t precisa crescer (índice ' + i + ')');
    const ultra = opts.qualidade === 'ultra';
    const nr = ultra ? 14 : 10;                                        // vértices por anel
    const passo = (opts.subdividir ?? (ultra ? 4 : 3)) + 1;             // anéis por intervalo do dado (o 1º é o ponto do dado)
    const E = { ...ESCALA, ...(opts.escala || {}) };
    const vals = serie.map((p) => p.v).concat(serie.filter((p) => Number.isFinite(p.tendencia)).map((p) => p.tendencia));
    const vmin = opts.vmin ?? Math.min(...vals); const vmax = opts.vmax ?? Math.max(...vals);
    const t0 = serie[0].t; const t1 = serie[serie.length - 1].t;
    const ciclo = opts.ciclo || 0;
    const fase0 = opts.fase0 ?? 0;                                     // t em que a volta começa (ângulo 0)
    const escala = { ...E, vmin, vmax, t0, t1, ciclo, fase0 };

    // ------------------------------------------------ o mapa (t, v) → ponto, nas duas formas
    const nv = (v) => (v - vmin) / (vmax - vmin);
    const nt = (t) => (t - t0) / (t1 - t0);
    function mapa(t, v, forma, out = [0, 0, 0]) {
      if (forma === 'espiral' && ciclo) {
        const a = 2 * Math.PI * (((t - fase0) / ciclo) % 1);
        const r = E.R0 + nv(v) * E.DR;
        out[0] = r * Math.sin(a); out[1] = -E.H2 / 2 + nt(t) * E.H2; out[2] = r * Math.cos(a);
      } else { out[0] = -E.L / 2 + nt(t) * E.L; out[1] = nv(v) * E.H - E.H / 2; out[2] = 0; }
      return out;
    }
    function valorEm(p, forma) {
      const [x, y, z] = Array.isArray(p) ? p : [p.x, p.y, p.z];
      if (forma === 'espiral' && ciclo) return { t: t0 + ((y + E.H2 / 2) / E.H2) * (t1 - t0), v: vmin + ((Math.hypot(x, z) - E.R0) / E.DR) * (vmax - vmin) };
      return { t: t0 + ((x + E.L / 2) / E.L) * (t1 - t0), v: vmin + ((y + E.H / 2) / E.H) * (vmax - vmin) };
    }

    // ------------------------------------------------ tubo com um anel EXATAMENTE em cada ponto do dado
    // (referencial por transporte paralelo; o centro de cada anel = o ponto: a conferência lê o valor dele)
    function tubo(pts, raio) {
      const n = pts.length; const P = new Float32Array(n * nr * 3); const Nn = new Float32Array(n * nr * 3);
      const tg = (i) => { const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(n - 1, i + 1)]; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d) || 1; return d.map((x) => x / l); };
      let T = tg(0); let Nv = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
      let B = norm(cruz(T, Nv)); Nv = norm(cruz(B, T));
      for (let i = 0; i < n; i++) {
        const Ti = tg(i);
        if (i > 0) { B = norm(cruz(Ti, Nv)); if (!Number.isFinite(B[0]) || Math.hypot(...cruz(Ti, Nv)) < 1e-6) B = norm(cruz(Ti, [0, 1, 0.3])); Nv = norm(cruz(B, Ti)); }
        for (let k = 0; k < nr; k++) {
          const a = (2 * Math.PI * k) / nr; const c = Math.cos(a); const s = Math.sin(a);
          const nx = c * Nv[0] + s * B[0]; const ny = c * Nv[1] + s * B[1]; const nz = c * Nv[2] + s * B[2];
          const j = (i * nr + k) * 3;
          P[j] = pts[i][0] + raio * nx; P[j + 1] = pts[i][1] + raio * ny; P[j + 2] = pts[i][2] + raio * nz;
          Nn[j] = nx; Nn[j + 1] = ny; Nn[j + 2] = nz;
        }
      }
      return { P, N: Nn };
    }
    function indices(n) {
      const I = new Uint32Array((n - 1) * nr * 6); let q = 0;
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < nr; k++) {
        const a = i * nr + k; const b = i * nr + ((k + 1) % nr); const c = a + nr; const d = b + nr;
        I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d;
      }
      return I;
    }
    // eixo com `passo` anéis por intervalo: o anel i·passo é o ponto i do dado (exato); os do meio
    // interpolam (t, v) e passam pelo MESMO mapa (na espiral seguem o arco, não a corda)
    function eixo(valores, forma, dz = 0) {
      const out = [];
      for (let i = 0; i < valores.length; i++) {
        const a = valores[i]; const b = valores[i + 1];
        const nSub = b ? passo : 1;
        for (let s = 0; s < nSub; s++) { const f = s / passo; const p = mapa(a.t + f * ((b ? b.t : a.t) - a.t), a.v + f * ((b ? b.v : a.v) - a.v), forma); p[2] += dz; out.push(p); }
      }
      return out;
    }
    function fita(valores, raio, nome, material, corDe, dz = 0) {
      const n = (valores.length - 1) * passo + 1;
      const L = tubo(eixo(valores, 'linha', dz), raio);
      const S = ciclo ? tubo(eixo(valores, 'espiral'), raio) : L;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L.P), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(L.N), 3));
      const cor = new Float32Array(n * nr * 3); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
      g.setIndex(new THREE.BufferAttribute(indices(n), 1));
      g.computeBoundingSphere();
      g.userData = { aneis: n, porAnel: nr, passo, pontos: valores.length, formas: { linha: L, espiral: S }, valores };
      const m = new THREE.Mesh(g, material); m.name = nome; m.castShadow = true; m.receiveShadow = true;
      m.userData.corDe = corDe;
      return m;
    }

    // ------------------------------------------------ materiais (um por parte)
    const materiais = {
      serie: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0 }),
      tendencia: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.0, transparent: true, opacity: 0, depthWrite: false }),
      grade: new THREE.LineBasicMaterial({ color: new THREE.Color(COR.grade), transparent: true, opacity: 0.8 }),
      marcador: new THREE.MeshStandardMaterial({ color: new THREE.Color(COR.marcador), emissive: new THREE.Color('#7fb4ff'), emissiveIntensity: 0.6, roughness: 0.3 }),
    };

    const grupo = new THREE.Group(); grupo.name = opts.id || 'serie-temporal';
    const pivo = new THREE.Group(); grupo.add(pivo);
    const modelo = new THREE.Group(); modelo.name = grupo.name + '-modelo'; pivo.add(modelo);
    const cIni = new THREE.Color(COR.inicio); const cFim = new THREE.Color(COR.fim); const cMarc = new THREE.Color(COR.marcado);
    const cTend = new THREE.Color(COR.tendencia); const cDest = new THREE.Color(COR.destaque);
    const partes = {};
    partes.serie = fita(serie, E.raio, 'serie', materiais.serie, (p) => (p.marca ? cMarc : cIni.clone().lerp(cFim, nt(p.t))));
    modelo.add(partes.serie);
    const comTend = serie.filter((p) => Number.isFinite(p.tendencia));
    if (comTend.length > 1) {
      // na linha, a tendência passa um pouco À FRENTE da série (z), para não sumir dentro dela; o z não muda o valor lido
      partes.tendencia = fita(comTend.map((p) => ({ t: p.t, v: p.tendencia, marca: null })), E.raioTendencia, 'tendencia', materiais.tendencia, () => cTend, E.frenteTendencia);
      partes.tendencia.visible = false; partes.tendencia.renderOrder = 2; modelo.add(partes.tendencia);
    }
    // grade: linhas de valor constante ao longo de todo o tempo (na linha; some na espiral)
    const gradeVals = (opts.grade || []).filter((v) => v >= vmin && v <= vmax);
    if (gradeVals.length) {
      const pos = [];
      gradeVals.forEach((v) => { const a = mapa(t0, v, 'linha'); const b = mapa(t1, v, 'linha'); pos.push(...a, ...b); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.userData = { valores: gradeVals };
      partes.grade = new THREE.LineSegments(g, materiais.grade); partes.grade.name = 'grade'; partes.grade.position.z = -E.raio * 2; modelo.add(partes.grade);
    }
    partes.marcador = new THREE.Mesh(new THREE.SphereGeometry(E.raio * 2.2, ultra ? 32 : 20, ultra ? 16 : 12), materiais.marcador);
    partes.marcador.name = 'marcador'; modelo.add(partes.marcador);

    // ------------------------------------------------ âncoras (seguem a série em qualquer forma)
    const ancoras = {}; const seguidores = [];
    const indicePorT = (t) => { let lo = 0; let hi = serie.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (serie[m].t <= t) lo = m; else hi = m; } return Math.abs(serie[hi].t - t) < Math.abs(serie[lo].t - t) ? hi : lo; };
    // v (opcional): âncora num valor FIXO em vez do valor da série (ex.: o eixo do tempo, v = vmin)
    function ancoraEm(t, nome, v) {
      const i = indicePorT(t); const a = new THREE.Object3D(); a.name = 'ancora-' + (nome || t); a.userData = { i, t: serie[i].t, v: v ?? serie[i].v };
      modelo.add(a); seguidores.push(a); if (nome) ancoras[nome] = a; return a;
    }
    ancoraEm(t0, 'inicio'); ancoraEm(t1, 'fim');
    (opts.ancorasEm || []).forEach((x) => ancoraEm(x.t, x.nome, x.v));
    gradeVals.forEach((v) => { const a = new THREE.Object3D(); a.name = 'ancora-grade-' + v; a.position.fromArray(mapa(t0, v, 'linha')); a.position.x -= 2; a.userData = { grade: v }; modelo.add(a); ancoras['grade-' + v] = a; });

    // ------------------------------------------------ estado, poses e animação (estado COMPLETO por pose)
    const estado = { forma: 0, desenho: 1, tendencia: 0, destaque: 0, inclinar: 0, giro: 0, velGiro: 0 };
    const POSES = {
      linha: { forma: 0, desenho: 1, tendencia: 0, destaque: 0, inclinar: 0, velGiro: 0 },
      crescendo: { forma: 0, desenho: 1, tendencia: 0, destaque: 0, inclinar: 0, velGiro: 0, desde: { desenho: 0 }, duracao: 4 },
      tendencia: { forma: 0, desenho: 1, tendencia: 1, destaque: 0, inclinar: 0, velGiro: 0 },
      ...(ciclo ? {
        espiral: { forma: 1, desenho: 1, tendencia: 0, destaque: 0, inclinar: 0.32, velGiro: 0.15, duracao: 2.4 },
        'espiral-crescendo': { forma: 1, desenho: 1, tendencia: 0, destaque: 0, inclinar: 0.32, velGiro: 0.15, desde: { desenho: 0 }, duracao: 5 },
      } : {}),
    };
    let tweens = [];
    const anima = (k, para, dur, de) => { tweens = tweens.filter((w) => w.k !== k); if (de !== undefined) estado[k] = de; tweens.push({ k, de: estado[k], para, t: 0, dur }); return dur; };
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error('[acervo] serieTemporal: pose "' + p + '" não existe (' + Object.keys(POSES).join(', ') + ')');
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      const chaves = Object.keys(st).filter((k) => k !== 'velGiro' && k !== 'duracao' && typeof st[k] === 'number');
      if (st.destaque === 0) mascara = null;
      if (o.instantaneo) { chaves.forEach((k) => { estado[k] = st[k]; }); if (!estado.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || st.duracao || 1.6;
      Object.entries(st.desde || {}).forEach(([k, v]) => { estado[k] = v; });
      chaves.forEach((k) => anima(k, st[k], dur));
      if (!estado.velGiro) tweens.push({ k: 'giro', de: estado.giro, para: Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, t: 0, dur: Math.min(dur, 1.6) });
      return dur;
    }
    const desenhar = (t, o = {}) => (o.instantaneo ? ((estado.desenho = t), aplicar(), 0) : anima('desenho', t, o.duracao || 3));
    const enrolar = (t, o = {}) => (o.instantaneo ? ((estado.forma = t), aplicar(), 0) : anima('forma', t, o.duracao || 2.4));
    const mostrarTendencia = (t, o = {}) => (o.instantaneo ? ((estado.tendencia = t), aplicar(), 0) : anima('tendencia', t, o.duracao || 1.2));
    let mascara = null;                                                 // anel → 1 se está num trecho destacado
    function destacar(trechos, o = {}) {
      if (!trechos || !trechos.length) return o.instantaneo ? ((estado.destaque = 0), (mascara = null), aplicar(), 0) : anima('destaque', 0, o.duracao || 0.8);
      mascara = serie.map((p) => (trechos.some(([a, b]) => p.t >= a && p.t <= b) ? 1 : 0));
      if (o.instantaneo) { estado.destaque = 1; aplicar(); return 0; }
      return anima('destaque', 1, o.duracao || 0.8, 0);
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; const q = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * ease(q); return q < 1; });
      if (!tweens.some((w) => w.k === 'giro')) estado.giro += dt * estado.velGiro;
      aplicar();
    }

    // ------------------------------------------------ aplicar: morph linha ↔ espiral, desenho, cores
    const cache = { forma: -1, destaque: -1, mascara: null, tendencia: -1 };
    function morph(mesh, f) {
      const g = mesh.geometry; const { linha, espiral } = g.userData.formas;
      const P = g.attributes.position.array; const Nn = g.attributes.normal.array;
      for (let j = 0; j < P.length; j++) { P[j] = linha.P[j] + (espiral.P[j] - linha.P[j]) * f; Nn[j] = linha.N[j] + (espiral.N[j] - linha.N[j]) * f; }
      g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
    }
    function pintar(mesh, d) {
      const g = mesh.geometry; const C = g.attributes.color.array; const vals = g.userData.valores; const c = new THREE.Color();
      const ps = g.userData.passo; const nA = g.userData.aneis;
      const apagar = mesh === partes.serie ? 1 - 0.5 * Math.min(1, Math.max(0, estado.tendencia)) : 1;   // a tendência em foco: a série recua
      for (let r = 0; r < nA; r++) {
        const i = Math.min(vals.length - 1, Math.floor(r / ps));     // anel → ponto do dado (o intervalo herda a cor do ponto inicial)
        c.copy(mesh.userData.corDe(vals[i])).multiplyScalar(apagar);
        if (mesh === partes.serie && mascara && d > 0) { if (mascara[i]) c.lerp(cDest, 0.55 * d); else c.multiplyScalar(1 - 0.72 * d); }
        for (let k = 0; k < nr; k++) { const j = (r * nr + k) * 3; C[j] = c.r; C[j + 1] = c.g; C[j + 2] = c.b; }
      }
      g.attributes.color.needsUpdate = true;
    }
    const tmp = [0, 0, 0]; const tmp2 = [0, 0, 0];
    const pontoEm = (t, v, f, out) => { mapa(t, v, 'linha', tmp); mapa(t, v, 'espiral', tmp2); for (let k = 0; k < 3; k++) out[k] = tmp[k] + (tmp2[k] - tmp[k]) * f; return out; };
    function aplicar() {
      const f = ciclo ? Math.min(1, Math.max(0, estado.forma)) : 0;
      if (f !== cache.forma) { morph(partes.serie, f); if (partes.tendencia) morph(partes.tendencia, f); cache.forma = f; }
      if (estado.destaque !== cache.destaque || mascara !== cache.mascara || estado.tendencia !== cache.tendencia) { pintar(partes.serie, estado.destaque); cache.destaque = estado.destaque; cache.mascara = mascara; cache.tendencia = estado.tendencia; }
      // desenho: anéis visíveis até a fração do TEMPO (não do índice: meses faltando não aceleram)
      const tLim = t0 + Math.min(1, Math.max(0, estado.desenho)) * (t1 - t0);
      const nVis = Math.max(1, indicePorTAte(tLim));
      partes.serie.geometry.setDrawRange(0, (nVis - 1) * passo * nr * 6);
      if (partes.tendencia) {
        const vt = partes.tendencia.geometry.userData.valores; let k = 0; while (k < vt.length && vt[k].t <= tLim) k++;
        partes.tendencia.geometry.setDrawRange(0, Math.max(0, k - 1) * passo * nr * 6);
        materiais.tendencia.opacity = estado.tendencia; partes.tendencia.visible = estado.tendencia > 0.002;
      }
      const ult = serie[nVis - 1];
      const pm = pontoEm(ult.t, ult.v, f, [0, 0, 0]); partes.marcador.position.fromArray(pm);
      partes.marcador.visible = estado.desenho < 0.999;
      if (partes.grade) { materiais.grade.opacity = 0.8 * (1 - f); partes.grade.visible = f < 0.98; }
      seguidores.forEach((a) => a.position.fromArray(pontoEm(a.userData.t, a.userData.v, f, [0, 0, 0])));
      pivo.rotation.set(estado.inclinar, estado.giro, 0, 'YXZ');
    }
    function indicePorTAte(t) { let lo = 0; let hi = serie.length; while (lo < hi) { const m = (lo + hi) >> 1; if (serie[m].t <= t) lo = m + 1; else hi = m; } return lo; }

    function enquadramento(p) {
      const esp = typeof p === 'string' ? /espiral/.test(p) : estado.forma > 0.5;
      return esp ? { alvo: [0, 0, 0], raio: Math.hypot(E.R0 + E.DR, E.H2 / 2) * 0.98 } : { alvo: [0, 0, 0], raio: Math.hypot(E.L / 2, E.H / 2) * 1.02 };
    }
    function dispose() { grupo.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); Object.values(materiais).forEach((m) => m.dispose()); }

    if (partes.tendencia) pintar(partes.tendencia, 0);                 // cor fixa da tendência (laranja)
    aplicar();
    let tri = 0;
    grupo.traverse((m) => { if (m.isMesh) tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, enquadramento, dispose,
      desenhar, enrolar, mostrarTendencia, destacar, ancoraEm, valorEm, mapa, escala, serie,
      info: { triangulos: tri, pontos: serie.length, aneis: partes.serie.geometry.userData.aneis, porAnel: nr, passo, ms: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0r) },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.geradores.serieTemporal = { id: 'serie-temporal', natureza: 'dado', ESCALA, COR, criar };
})(typeof window !== 'undefined' ? window : globalThis);
