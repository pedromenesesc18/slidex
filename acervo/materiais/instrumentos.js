/* Slidex · acervo 3D · família INSTRUMENTOS — materiais e geometria de torno
   Script clássico (abre do disco, sem rede). Carregue DEPOIS de materiais/materiais.js (se usar) e
   ANTES dos objetos da família (lima-niti, lima-k, seringa-carpule).

     const MI = SlidexAcervo.familias.instrumentos;
     MI.materiais.niti(THREE, { variante: 'azul' });              // material pronto
     MI.geo.revolucao(THREE, MI.geo.arredondar([[0, 0], [2, 0, 0.3], [2, 5]]), { n: 96 });

   Também acrescenta os materiais novos em SlidexAcervo.materiais (sem trocar os que já existem).

   Unidades: milímetros. Os números físicos (IOR, rugosidade, espessura de óxido) são aproximações
   para render, não dados de aula; a base de cada um está em `catalogo[nome].base`.

   Metal "escovado": estrias finas de rugosidade no shader (escovado(), sem textura), ao longo de
   uma coordenada da uv. Nas peças de torno (revolucao) v = comprimento do perfil: as estrias viram
   anéis, como aço torneado. (A anisotropia do three r160 foi testada e estoura o brilho sem
   tangentes: não é usada.) */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.familias = A.familias || {};

  // ------------------------------------------------------------ materiais
  const fis = (THREE, base, o = {}) => {
    const extra = { ...o };
    ['variante', 'cor', 'direcao', 'brilho', 'opaco'].forEach((k) => delete extra[k]);
    return new THREE.MeshPhysicalMaterial({ ...base, ...extra });
  };
  const catalogo = {
    niti: { rotulo: 'NiTi (níquel-titânio)', base: 'liga quase equiatômica, cinza levemente quente, retificada. Variantes de tratamento térmico de superfície: "dourado" e "azul" = cor de interferência da camada de óxido (filme fino → iridescência), não pigmento' },
    acoInox: { rotulo: 'Aço inoxidável', base: 'metal claro e frio; "escovado" (estrias de rugosidade em anel, ~0,25) ou "polido" (0,08)' },
    acoFratura: { rotulo: 'Superfície de fratura', base: 'metal fosco (rugosidade alta), mais escuro que a superfície retificada' },
    aluminio: { rotulo: 'Alumínio (selo do tubete)', base: 'metal acetinado, um pouco mais escuro e mais fosco que o aço; torneado (estrias em anel)' },
    plastico: { rotulo: 'Plástico injetado (cabo, canhão)', base: 'polipropileno/ABS: dielétrico, rugosidade ~0,35, brilho de verniz fraco; cor por opção (código ISO no cabo da lima)' },
    plasticoTranslucido: { rotulo: 'Plástico translúcido (canhão da agulha)', base: 'polipropileno colorido translúcido: transmissão parcial' },
    silicone: { rotulo: 'Silicone (cursor/stop)', base: 'elastômero macio, levemente translúcido, brilho de borda (sheen)' },
    borrachaEmbolo: { rotulo: 'Borracha do êmbolo do tubete', base: 'elastômero fosco, sheen; cor por opção' },
    diafragma: { rotulo: 'Diafragma do tubete', base: 'borracha clara, fosca' },
    vidroTubete: { rotulo: 'Vidro do tubete com solução', base: 'vidro borossilicato (IOR ~1,47) cheio de solução aquosa (~1,34): transmissão total; espessura grande = a lente do cilindro cheio' },
    resinaAcrilica: { rotulo: 'Resina acrílica (bloco de canal simulado)', base: 'PMMA: IOR ~1,49, transmissão total, levemente azulada' },
    sangue: { rotulo: 'Sangue (refluxo)', base: 'vermelho-escuro, úmido; opaco (fio denso)' },
    canalFantasma: { rotulo: 'Canal (fantasma)', base: 'borda de Fresnel aditiva: mostra o canal dentro do bloco transparente' },
  };

  function niti(THREE, o = {}) {
    // óxido: cor de base (F0 do metal) + iridescência (filme fino de TiO2, IOR ~2,2)
    const V = {
      natural: { color: '#b9b5ad', roughness: 0.24, iridescence: 0 },
      dourado: { color: '#cfa55a', roughness: 0.22, iridescence: 0.35, iridescenceIOR: 2.2, iridescenceThicknessRange: [260, 380] },
      azul: { color: '#4b67a8', roughness: 0.24, iridescence: 0.55, iridescenceIOR: 2.2, iridescenceThicknessRange: [160, 260] },
    };
    const v = V[o.variante || 'natural'] || { ...V.natural, color: o.variante };
    return fis(THREE, { metalness: 1, envMapIntensity: 1.15, ...v }, o);
  }
  // Estrias de rugosidade (escovado/torneado): ruído 1D na coordenada uv[eixo] (mm), 'densidade'
  // estrias por mm. Encadeia com outros onBeforeCompile (chave de cache própria).
  function escovado(mat, o = {}) {
    const eixo = o.eixo === 'u' ? 'x' : 'y';
    const antes = mat.onBeforeCompile; const chaveAntes = mat.customProgramCacheKey ? mat.customProgramCacheKey.call(mat) : '';
    mat.onBeforeCompile = function (shader, r) {
      if (antes) antes.call(this, shader, r);
      shader.uniforms.uEscDens = { value: o.densidade ?? 34 }; shader.uniforms.uEscForca = { value: o.forca ?? 0.12 };
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vEscUv;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvEscUv = uv;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vEscUv; uniform float uEscDens, uEscForca;
        float escH(float n) { return fract(sin(n) * 43758.5453); }
        float escR(float x) { float i = floor(x); float f = fract(x); return mix(escH(i), escH(i + 1.0), f * f * (3.0 - 2.0 * f)); }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        { float e = vEscUv.${eixo} * uEscDens; float s = 0.6 * escR(e) + 0.3 * escR(e * 3.7 + 11.0) + 0.1 * escR(e * 11.3 + 5.0);
          roughnessFactor = clamp(roughnessFactor + uEscForca * (s - 0.5) * 2.0, 0.02, 1.0); }`);
    };
    mat.customProgramCacheKey = () => `${chaveAntes}|escovado-${eixo}`;
    return mat;
  }
  const materiais = {
    catalogo, escovado,
    niti,
    acoInox: (THREE, o = {}) => (o.brilho === 'polido'
      ? fis(THREE, { color: '#dfe3e8', metalness: 1, roughness: 0.075, envMapIntensity: 1.25 }, o)
      : escovado(fis(THREE, { color: '#d5d9df', metalness: 1, roughness: 0.22, envMapIntensity: 1.2 }, o), { densidade: 30, forca: 0.1 })),
    acoFratura: (THREE, o = {}) => fis(THREE, { color: '#9d9a94', metalness: 1, roughness: 0.62, envMapIntensity: 0.9 }, o),
    aluminio: (THREE, o = {}) => fis(THREE, { color: o.cor || '#c9cdd3', metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }, o),
    plastico: (THREE, o = {}) => fis(THREE, { color: o.cor || '#d32f2f', roughness: 0.34, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.3, sheen: 0.15, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.9 }, o),
    plasticoTranslucido: (THREE, o = {}) => fis(THREE, { color: o.cor || '#9aa3ad', roughness: 0.3, metalness: 0, transmission: 0.45, thickness: 1.5, ior: 1.49, attenuationColor: new THREE.Color(o.cor || '#9aa3ad'), attenuationDistance: 2.5, clearcoat: 0.3, envMapIntensity: 0.9 }, o),
    silicone: (THREE, o = {}) => fis(THREE, { color: o.cor || '#e8742a', roughness: 0.48, metalness: 0, transmission: 0.25, thickness: 1.0, ior: 1.41, attenuationColor: new THREE.Color(o.cor || '#e8742a'), attenuationDistance: 1.2, sheen: 0.5, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffffff') }, o),
    borrachaEmbolo: (THREE, o = {}) => fis(THREE, { color: o.cor || '#3b4048', roughness: 0.72, metalness: 0, sheen: 0.55, sheenRoughness: 0.5, sheenColor: new THREE.Color('#d9dde3') }, o),
    diafragma: (THREE, o = {}) => fis(THREE, { color: o.cor || '#d8cfc0', roughness: 0.66, metalness: 0, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }, o),
    vidroTubete: (THREE, o = {}) => fis(THREE, { color: '#ffffff', roughness: 0.02, metalness: 0, transmission: 1, thickness: 5.5, ior: 1.4, specularIntensity: 1, attenuationColor: new THREE.Color('#f1f8f6'), attenuationDistance: 60, envMapIntensity: 1.25, clearcoat: 0.6, clearcoatRoughness: 0.02 }, o),
    resinaAcrilica: (THREE, o = {}) => fis(THREE, { color: '#ffffff', roughness: 0.04, metalness: 0, transmission: 1, thickness: 4, ior: 1.49, attenuationColor: new THREE.Color('#e9f2ff'), attenuationDistance: 30, envMapIntensity: 1.1, depthWrite: false }, o),
    sangue: (THREE, o = {}) => fis(THREE, { color: '#6e0a12', roughness: 0.32, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.3, sheenColor: new THREE.Color('#ff6a5a'), emissive: new THREE.Color('#2a0205'), emissiveIntensity: 1 }, o),
    canalFantasma: (THREE, o = {}) => new THREE.ShaderMaterial({
      uniforms: { cor: { value: new THREE.Color(o.cor || '#9fd0ff') }, forca: { value: 1 }, intensidade: { value: o.intensidade ?? 0.55 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 cor; uniform float forca, intensidade; varying vec3 vN; varying vec3 vV;
        void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
          gl_FragColor = vec4(cor * (0.04 + f * intensidade) * forca, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }),
  };

  // ------------------------------------------------------------ cores ISO (para os cabos e canhões)
  // ISO 3630-1 (instrumentos endodônticos): cor do cabo pelo tamanho (diâmetro da ponta × 100).
  const CORES_ISO_LIMA = {
    6: '#f2a7c3', 8: '#8f9296', 10: '#7a4da3', 15: '#f4f4f1', 20: '#f2c318', 25: '#d22b2b', 30: '#1f5fc4', 35: '#2b8a3e', 40: '#1b1b1d',
    45: '#f4f4f1', 50: '#f2c318', 55: '#d22b2b', 60: '#1f5fc4', 70: '#2b8a3e', 80: '#1b1b1d', 90: '#f4f4f1', 100: '#f2c318', 110: '#d22b2b',
    120: '#1f5fc4', 130: '#2b8a3e', 140: '#1b1b1d',
  };
  // ISO 6009 (canhão de agulha descartável): cor pelo calibre. Só os dois calibres usados aqui.
  const CORES_ISO_AGULHA = { 27: '#8b9096', 30: '#f0c419' };

  // ------------------------------------------------------------ geometria de torno
  // Perfil com cantos arredondados: pts = [[r, y, raio?], …] (mm). raio > 0 troca o canto por um
  // arco tangente aos dois lados (bisel de vitrine); raio 0/ausente = aresta viva (vértice
  // duplicado: normal dura). Devolve [{ r, y, duro }].
  function arredondar(pts, segs = 6) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [r, y, raio] = pts[i];
      if (!raio || i === 0 || i === pts.length - 1) { out.push({ r, y, duro: i > 0 && i < pts.length - 1 }); continue; }
      const [r0, y0] = pts[i - 1]; const [r1, y1] = pts[i + 1];
      const a = [r0 - r, y0 - y]; const b = [r1 - r, y1 - y];
      const la = Math.hypot(...a); const lb = Math.hypot(...b);
      const ua = [a[0] / la, a[1] / la]; const ub = [b[0] / lb, b[1] / lb];
      const cosT = Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1]));
      const th = Math.acos(cosT);
      if (th < 1e-3 || th > Math.PI - 1e-3) { out.push({ r, y, duro: false }); continue; }
      const t = Math.min(raio / Math.tan(th / 2), la * 0.49, lb * 0.49);
      const rr = t * Math.tan(th / 2);
      const p0 = [r + ua[0] * t, y + ua[1] * t]; const p1 = [r + ub[0] * t, y + ub[1] * t];
      const bis = [ua[0] + ub[0], ua[1] + ub[1]]; const lbis = Math.hypot(...bis);
      const d = rr / Math.sin(th / 2);
      const c = [r + (bis[0] / lbis) * d, y + (bis[1] / lbis) * d];
      let a0 = Math.atan2(p0[1] - c[1], p0[0] - c[0]); let a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
      let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      for (let k = 0; k <= segs; k++) { const ang = a0 + (da * k) / segs; out.push({ r: c[0] + rr * Math.cos(ang), y: c[1] + rr * Math.sin(ang), duro: false }); }
    }
    return out;
  }

  // Sólido de revolução em torno de +y. perfil = [{ r, y, duro }] (de arredondar). opts:
  //   n: segmentos na volta · mod(theta, y, r, i) → r (relevo: estrias, rosca, recartilhado)
  //   fatia: [theta0, theta1] (abre a peça) · densificar: passo máx. ao longo do perfil (mm)
  // uv: u = volta (0..1), v = comprimento do perfil (mm). Normais suaves com aresta viva nos
  // vértices "duros", costura da volta e polos (r = 0) corrigidos.
  function revolucao(THREE, perfil, o = {}) {
    let P = perfil;
    if (o.densificar) {
      const D = [P[0]];
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1]; const b = P[i];
        const k = Math.max(1, Math.ceil(Math.hypot(b.r - a.r, b.y - a.y) / o.densificar));
        for (let j = 1; j <= k; j++) D.push({ r: a.r + ((b.r - a.r) * j) / k, y: a.y + ((b.y - a.y) * j) / k, duro: j === k ? b.duro : false });
      }
      P = D;
    }
    // linhas do perfil: canto duro vira dois vértices (fim de um trecho, começo do outro)
    const linhas = [];
    P.forEach((p, i) => { linhas.push({ ...p, quebra: false }); if (p.duro) linhas.push({ ...p, quebra: true }); });
    const n = o.n || 96;
    const t0 = o.fatia ? o.fatia[0] : 0; const t1 = o.fatia ? o.fatia[1] : Math.PI * 2;
    const fechado = !o.fatia;
    const nc = n + 1;
    const pos = new Float32Array(linhas.length * nc * 3); const uv = new Float32Array(linhas.length * nc * 2);
    let s = 0;
    linhas.forEach((p, i) => {
      if (i > 0) s += Math.hypot(p.r - linhas[i - 1].r, p.y - linhas[i - 1].y);
      for (let j = 0; j < nc; j++) {
        const th = t0 + ((t1 - t0) * j) / n;
        const r = o.mod ? o.mod(th, p.y, p.r, i) : p.r;
        const k = i * nc + j;
        pos[3 * k] = r * Math.sin(th); pos[3 * k + 1] = p.y; pos[3 * k + 2] = r * Math.cos(th);
        uv[2 * k] = j / n; uv[2 * k + 1] = s;
      }
    });
    const idx = [];
    for (let i = 0; i < linhas.length - 1; i++) {
      if (linhas[i + 1].quebra) continue;   // par duplicado do canto duro: sem faixa degenerada
      for (let j = 0; j < n; j++) {
        const a = i * nc + j; const b = a + 1; const c = a + nc; const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    orientarParaFora(g, linhas.map((l) => l.r));
    g.computeVertexNormals();
    const N = g.attributes.normal.array;
    // costura da volta: média das duas colunas
    if (fechado) for (let i = 0; i < linhas.length; i++) {
      const a = i * nc; const b = i * nc + n;
      for (let c = 0; c < 3; c++) { const m = (N[3 * a + c] + N[3 * b + c]) / 2; N[3 * a + c] = m; N[3 * b + c] = m; }
    }
    // polos: normal no eixo
    linhas.forEach((p, i) => {
      if (p.r > 1e-5) return;
      const viz = linhas[i + 1] && !linhas[i + 1].quebra ? linhas[i + 1] : linhas[i - 1];
      const sgn = viz && viz.y > p.y ? -1 : 1;
      for (let j = 0; j < nc; j++) { const k = i * nc + j; N[3 * k] = 0; N[3 * k + 1] = sgn; N[3 * k + 2] = 0; }
    });
    for (let k = 0; k < N.length; k += 3) { const l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; }
    g.attributes.normal.needsUpdate = true;
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }

  // Garante triângulos com a face para fora: compara a normal geométrica com a direção radial
  // nos triângulos longe do eixo; se a maioria aponta para dentro, inverte todos.
  function orientarParaFora(g, rs) {
    const P = g.attributes.position.array; const I = g.index.array;
    let pro = 0; let contra = 0;
    for (let t = 0; t < I.length; t += 3 * Math.max(1, Math.floor(I.length / 3 / 4000))) {
      const a = I[t]; const b = I[t + 1]; const c = I[t + 2];
      const ux = P[3 * b] - P[3 * a]; const uy = P[3 * b + 1] - P[3 * a + 1]; const uz = P[3 * b + 2] - P[3 * a + 2];
      const vx = P[3 * c] - P[3 * a]; const vy = P[3 * c + 1] - P[3 * a + 1]; const vz = P[3 * c + 2] - P[3 * a + 2];
      const nx = uy * vz - uz * vy; const nz = ux * vy - uy * vx;
      const cx = (P[3 * a] + P[3 * b] + P[3 * c]) / 3; const cz = (P[3 * a + 2] + P[3 * b + 2] + P[3 * c + 2]) / 3;
      const rr = Math.hypot(cx, cz); if (rr < 1e-4) continue;
      const dd = (nx * cx + nz * cz) / rr;
      if (Math.abs(dd) < 1e-9) continue;
      if (dd > 0) pro++; else contra++;
    }
    if (contra > pro) for (let t = 0; t < I.length; t += 3) { const s = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = s; }
  }

  // Tubo (fio) ao longo de uma curva com raio variável: pts = [[x, y, z], …], raio(t) (t 0..1).
  // Pontas fechadas em calota. Normais suaves. Usado no refluxo de sangue e no canal simulado.
  function tubo(THREE, pts, raio, o = {}) {
    const n = o.n || 16; const m = pts.length;
    const V = (i) => pts[i];
    const tang = pts.map((p, i) => {
      const a = V(Math.max(0, i - 1)); const b = V(Math.min(m - 1, i + 1));
      const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; return t.map((v) => v / l);
    });
    // referencial por transporte paralelo
    let nrm = Math.abs(tang[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
    let bin = norm(cruz(tang[0], nrm)); nrm = norm(cruz(bin, tang[0]));
    const pos = []; const uv = [];
    for (let i = 0; i < m; i++) {
      if (i > 0) { bin = norm(cruz(tang[i], nrm)); nrm = norm(cruz(bin, tang[i])); }
      const r = raio(i / (m - 1));
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a);
        pos.push(pts[i][0] + r * (c * nrm[0] + s * bin[0]), pts[i][1] + r * (c * nrm[1] + s * bin[1]), pts[i][2] + r * (c * nrm[2] + s * bin[2]));
        uv.push(j / n, i / (m - 1));
      }
    }
    const idx = [];
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; const b = a + 1; const c = a + n + 1; const d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    // costura
    const N = g.attributes.normal.array;
    for (let i = 0; i < m; i++) { const a = i * (n + 1); const b = a + n; for (let c = 0; c < 3; c++) { const v = (N[3 * a + c] + N[3 * b + c]) / 2; N[3 * a + c] = v; N[3 * b + c] = v; } }
    g.computeBoundingSphere();
    return g;
  }

  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  // Tweens simples (o mesmo modelo do dente-36): pose agenda; atualizar(dt) avança.
  function animador(estado) {
    let tweens = [];
    return {
      para(chave, valor, atraso = 0, dur = 1.2, curva = ease) { tweens.push({ chave, de: null, para: valor, t: -atraso, dur, curva }); },
      limpar() { tweens = []; },
      passo(dt) {
        tweens = tweens.filter((w) => {
          w.t += dt;
          if (w.t < 0) return true;
          if (w.de === null) w.de = estado[w.chave];
          const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
          estado[w.chave] = w.de + (w.para - w.de) * w.curva(p);
          return p < 1;
        });
      },
      restante: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  function dispor(grupo) {
    grupo.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
  }

  const familia = {
    id: 'instrumentos',
    materiais, catalogo, coresIsoLima: CORES_ISO_LIMA, coresIsoAgulha: CORES_ISO_AGULHA,
    geo: { arredondar, revolucao, tubo, orientarParaFora },
    anim: { ease, animador }, dispor,
  };
  A.familias.instrumentos = familia;
  // materiais novos também em SlidexAcervo.materiais (sem sobrescrever os da biblioteca comum)
  const juntar = () => {
    if (!A.materiais) return;
    Object.entries(materiais).forEach(([k, f]) => { if (k !== 'catalogo' && !(k in A.materiais)) A.materiais[k] = f; });
    if (A.materiais.catalogo) Object.entries(catalogo).forEach(([k, v]) => { if (!(k in A.materiais.catalogo)) A.materiais.catalogo[k] = v; });
  };
  juntar();
  familia.juntar = juntar;
})(typeof window !== 'undefined' ? window : globalThis);

// ---- obturação ----
// Materiais da família OBTURAÇÃO (cone-guta, cone-papel, espacador, agulha-irrigacao, obturacao).
// Bloco próprio (outra IIFE): acrescenta em SlidexAcervo.familias.instrumentos.materiais e no
// catálogo, sem trocar nada do bloco de cima. Cor e rugosidade são aproximações para render
// (forma desenhada), não dados de aula. Sem textura com luz pintada: fibras e umidade são
// variações de albedo/rugosidade calculadas no shader sobre a coordenada da PEÇA RETA (atributo
// aReta = posição antes de seguir o canal; sem ele, a posição), então acompanham a peça curvada.
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const F = A.familias && A.familias.instrumentos;
  if (!F) return;
  const cat = {
    papelAbsorvente: { rotulo: 'Papel absorvente (cone de papel)', base: 'papel enrolado: dielétrico muito fosco (rugosidade ~0,9), sheen de fibra; fibras alongadas no eixo e emenda helicoidal do enrolamento como variação leve de albedo; umidade = frente que sobe da ponta (uniforms userData.umidade: frente em mm, borda, cor úmida), mais escura e menos rugosa' },
    cimentoEndodontico: { rotulo: 'Cimento obturador (camada)', base: 'pasta clara, semifosca; cor desenhada (varia por produto); camada fina meio transparente (opacidade 0,45) para o núcleo de guta aparecer' },
    liquidoIrrigante: { rotulo: 'Solução irrigadora (fantasma)', base: 'líquido incolor: borda de Fresnel aditiva com listras que correm ao longo da peça (uniform tempo); mostra o líquido sem esconder o que está dentro' },
  };
  // encadeia onBeforeCompile (o mesmo padrão de escovado)
  function encadear(mat, chave, fn) {
    const antes = mat.onBeforeCompile; const chaveAntes = mat.customProgramCacheKey ? mat.customProgramCacheKey.call(mat) : '';
    mat.onBeforeCompile = function (shader, r) { if (antes) antes.call(this, shader, r); fn(shader); };
    mat.customProgramCacheKey = () => `${chaveAntes}|${chave}`;
    return mat;
  }
  const RUIDO = `
    float obHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float obRuido(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(obHash(i), obHash(i + vec2(1.0, 0.0)), u.x), mix(obHash(i + vec2(0.0, 1.0)), obHash(i + vec2(1.0, 1.0)), u.x), u.y); }`;
  function papelAbsorvente(THREE, o = {}) {
    const mat = new THREE.MeshPhysicalMaterial({ color: o.cor || '#f0eee8', roughness: 0.9, metalness: 0, sheen: 0.4, sheenRoughness: 0.75, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.8 });
    const u = o.umidade || {
      uUmFrente: { value: -1 },                 // mm da ponta (peça reta) até onde está úmido; < 0 = seco
      uUmBorda: { value: o.borda ?? 0.9 },      // largura da transição (mm)
      uUmCor: { value: new THREE.Color(o.corUmida || '#7d6e5a') },
      uFibra: { value: o.fibras ?? 1 },
      uHelice: { value: o.passoHelice ?? 3.5 }, // passo da emenda do enrolamento (mm) — forma desenhada (fotos)
    };   // o.umidade: os uniforms de outro papel (a faixa colorida do colo molha junto com o corpo)
    mat.userData.umidade = u;
    return encadear(mat, 'papel-obturacao', (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aReta;\nvarying vec3 vReta;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvReta = (dot(aReta, aReta) > 0.0) ? aReta : position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vReta;\nuniform float uUmFrente, uUmBorda, uFibra, uHelice;\nuniform vec3 uUmCor;${RUIDO}
        float obFibra(vec3 r) { float a = atan(r.x, r.z); float rr = max(length(r.xz), 0.05);
          vec2 q = vec2(a * rr * 70.0, r.y * 3.0);
          float f = 0.55 * obRuido(q) + 0.3 * obRuido(q * vec2(2.3, 1.7) + 7.0) + 0.15 * obRuido(q * vec2(5.1, 3.3) + 3.0);
          float h = fract(a / 6.2831853 + r.y / uHelice); float costura = smoothstep(0.0, 0.025, h) * smoothstep(0.0, 0.025, 1.0 - h);
          return f * mix(0.55, 1.0, costura); }
        float obUmido(vec3 r) { if (uUmFrente < 0.0) return 0.0; float j = (obRuido(vec2(atan(r.x, r.z) * 3.0, r.y * 2.0)) - 0.5) * uUmBorda * 0.7;
          return 1.0 - smoothstep(uUmFrente - 0.5 * uUmBorda, uUmFrente + 0.5 * uUmBorda, r.y + j); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float obF = obFibra(vReta); float obU = obUmido(vReta);
        diffuseColor.rgb *= mix(1.0, 0.86 + 0.2 * obF, uFibra);
        diffuseColor.rgb = mix(diffuseColor.rgb, uUmCor * (0.92 + 0.12 * obF), obU);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(mix(roughnessFactor + 0.08 * uFibra * (obF - 0.5), 0.34, obU), 0.05, 1.0);`);
    });
  }
  // camada fina: meio transparente (o núcleo de guta aparece por baixo, como numa película)
  const cimentoEndodontico = (THREE, o = {}) => new THREE.MeshPhysicalMaterial({ color: o.cor || '#ece2cc', roughness: 0.5, metalness: 0, sheen: 0.25, sheenColor: new THREE.Color('#ffffff'), clearcoat: 0.15, clearcoatRoughness: 0.4, transparent: (o.opacidade ?? 0.45) < 1, opacity: o.opacidade ?? 0.45 });
  function liquidoIrrigante(THREE, o = {}) {
    return new THREE.ShaderMaterial({
      uniforms: { cor: { value: new THREE.Color(o.cor || '#bfe6ff') }, forca: { value: 1 }, intensidade: { value: o.intensidade ?? 0.8 }, tempo: { value: 0 }, listras: { value: o.listras ?? 1 }, velocidade: { value: o.velocidade ?? 6 } },
      vertexShader: `attribute vec3 aReta; varying vec3 vN; varying vec3 vV; varying float vY;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          vY = (dot(aReta, aReta) > 0.0) ? aReta.y : position.y; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 cor; uniform float forca, intensidade, tempo, listras, velocidade; varying vec3 vN; varying vec3 vV; varying float vY;
        void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
          float l = 0.5 + 0.5 * sin(vY * 9.0 - tempo * velocidade); l = mix(1.0, 0.55 + 0.9 * l * l, listras);
          gl_FragColor = vec4(cor * (0.05 + f * intensidade) * l * forca, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
  }
  Object.assign(F.materiais, { papelAbsorvente, cimentoEndodontico, liquidoIrrigante });
  // cor da guta-percha dos cones e da obturação: salmão das fotos de fabricantes (catálogo DiaDent,
  // Coltene ROEKO; ver objetos/cone-guta/referencias.md). Varia por fabricante: forma desenhada.
  F.corGutaReferencia = '#e2683a';
  Object.assign(F.catalogo, cat);
  if (F.materiais.catalogo && F.materiais.catalogo !== F.catalogo) Object.assign(F.materiais.catalogo, cat);
  if (F.juntar) F.juntar();
})(typeof window !== 'undefined' ? window : globalThis);
// ---- fim obturação ----
// ---- torno / instrumental clínico ----
// Materiais do instrumental de mão (objetos/instrumental-mao: espelho, sondas, calcador, escavador,
// pinça clínica). Acrescenta à família sem trocar nada do que existe; o gerador tem fallback se este
// bloco faltar. Números de render (rugosidade, cor), não dados de aula.
(function (raiz) {
  'use strict';
  const A = raiz.SlidexAcervo || {};
  const F = A.familias && A.familias.instrumentos;
  if (!F) return;
  const cat = {
    acoAcetinado: { rotulo: 'Aço inox acetinado (cabo de instrumento)', base: 'jateado/escovado fino: metal claro, rugosidade ~0,34 com estrias de escovado em anel (torneado); menos brilho que o polido da haste' },
    espelhoFrontal: { rotulo: 'Espelho de superfície frontal (ródio)', base: 'camada refletora na face de cima do vidro (sem imagem dupla): metal quase perfeito, levemente frio; reflete o HDRI do estúdio (modo "env" do espelho clínico)' },
    vidroEspelho: { rotulo: 'Vidro do espelho (borda)', base: 'vidro de soda-cal visto pela borda: esverdeado, liso, verniz alto; opaco para não custar um passe de transmissão' },
  };
  const fis = (THREE, base, o = {}) => { const x = { ...o }; ['cor', 'eixo', 'densidadeU'].forEach((k) => delete x[k]); return new THREE.MeshPhysicalMaterial({ ...base, ...x }); };
  const novos = {
    acoAcetinado: (THREE, o = {}) => F.materiais.escovado(fis(THREE, { color: o.cor || '#cdd1d6', metalness: 1, roughness: 0.34, envMapIntensity: 1.15 }, o), { densidade: o.eixo === 'u' ? (o.densidadeU ?? 420) : 42, forca: 0.14, eixo: o.eixo }),
    espelhoFrontal: (THREE, o = {}) => fis(THREE, { color: o.cor || '#e4e8ec', metalness: 1, roughness: 0.018, envMapIntensity: 1.45 }, o),
    vidroEspelho: (THREE, o = {}) => fis(THREE, { color: o.cor || '#a9c2ba', roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.1 }, o),
  };
  Object.entries(novos).forEach(([k, f]) => { if (!(k in F.materiais)) F.materiais[k] = f; });
  Object.entries(cat).forEach(([k, v]) => { if (!(k in F.catalogo)) F.catalogo[k] = v; });
  if (F.materiais.catalogo && F.materiais.catalogo !== F.catalogo) Object.entries(cat).forEach(([k, v]) => { if (!(k in F.materiais.catalogo)) F.materiais.catalogo[k] = v; });
  if (F.juntar) F.juntar();
})(typeof window !== 'undefined' ? window : globalThis);
// ---- fim torno / instrumental clínico ----
