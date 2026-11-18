// Receita Slidex (exemplo real, de um deck entregue). Leia receitas.md antes de adaptar.
// TÉCNICA (reaproveitável): corda/lençol pela equação da onda, presa nas pontas e no objeto;
//   partículas com gravidade que colidem com a curva e dão impulso aos nós; um modo por passo;
//   resolução min(2, devicePixelRatio); laço só com o slide visível; Slidex.busy por passo;
//   estado assentado no PDF e no movimento reduzido.
// CONTEÚDO DO EXEMPLO — não copie: o que sobe (saliva), o que cai (irrigante, lima) e onde fica
//   são da aula de Isolamento Absoluto. Os eventos do seu slide vêm do SEU original.
// Por que isolar? — corte com o lençol elástico entre o campo operatório (acima) e a boca (abaixo).
// O lençol é uma corda simulada (equação da onda): tudo o que bate nele o faz ondular.
// Passo 1: saliva e microrganismos sobem e batem por baixo. Passo 2: irrigante cai e fica por cima.
// Passo 3: uma lima cai e fica sobre o lençol.
(() => {
  const cv = document.getElementById('sim-porque');
  if (!cv) return;
  const slide = cv.closest('.sx-slide');
  const ctx = cv.getContext('2d');
  // Resolução interna = tamanho na tela × min(2, devicePixelRatio). Um 2× fixo é desperdício em
  // 1080p e, no QA (captura em escala reduzida), derrubava o renderer junto com o WebGL.
  const R = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(1040 * R); cv.height = Math.round(760 * R);
  const S = cv.width / 1040;               // desenho em unidades de 1040×760
  const W = 1040; const H = 760;
  const Y0 = 395;                           // altura do lençol em repouso (colo do dente)
  const NECK_L = 446; const NECK_R = 594;   // o furo abraça o colo
  const PRINT = document.documentElement.classList.contains('sx-print');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- lençol: duas cordas presas nas pontas
  function chain(x0, x1, n) {
    const xs = []; for (let i = 0; i <= n; i++) xs.push(x0 + ((x1 - x0) * i) / n);
    return { xs, u: new Float32Array(n + 1), v: new Float32Array(n + 1) };
  }
  const chains = [chain(0, NECK_L, 52), chain(NECK_R, W, 52)];
  function sheetY(x) {
    for (const c of chains) {
      if (x < c.xs[0] || x > c.xs[c.xs.length - 1]) continue;
      const f = ((x - c.xs[0]) / (c.xs[c.xs.length - 1] - c.xs[0])) * (c.xs.length - 1);
      const i = Math.min(c.xs.length - 2, Math.floor(f)); const t = f - i;
      return Y0 + c.u[i] * (1 - t) + c.u[i + 1] * t;
    }
    return null;                            // sobre o dente
  }
  function kick(x, dv) {
    for (const c of chains) {
      if (x < c.xs[0] || x > c.xs[c.xs.length - 1]) continue;
      const f = ((x - c.xs[0]) / (c.xs[c.xs.length - 1] - c.xs[0])) * (c.xs.length - 1);
      for (let i = Math.max(1, Math.floor(f) - 2); i <= Math.min(c.xs.length - 2, Math.floor(f) + 3); i++) c.v[i] += dv * Math.exp(-((i - f) ** 2) / 3);
    }
  }
  function stepSheet(dt) {
    for (const c of chains) {
      const n = c.u.length - 1;
      for (let k = 0; k < 4; k++) {
        const h = dt / 4;
        for (let i = 1; i < n; i++) {
          const a = 2600 * (c.u[i - 1] + c.u[i + 1] - 2 * c.u[i]) / 1 - 3.2 * c.v[i] - 18 * c.u[i];
          c.v[i] += a * h;
        }
        for (let i = 1; i < n; i++) c.u[i] += c.v[i] * h;
      }
    }
  }

  // ---------------------------------------------------------------- dente (coroa acima, raiz abaixo)
  const crownTop = (x) => {                 // superfície oclusal com cúspides
    const t = (x - NECK_L) / (NECK_R - NECK_L);
    return 262 + 16 * Math.cos(t * Math.PI * 4) - 6 * Math.sin(t * Math.PI);
  };
  const inCrown = (x, y) => x > NECK_L - 8 && x < NECK_R + 8 && y > crownTop(x) && y < Y0 + 6;
  function drawTooth() {
    // raiz e gengiva (lado da boca, apagadas)
    ctx.fillStyle = 'rgba(230, 120, 140, 0.22)';
    ctx.beginPath(); ctx.ellipse(520, 470, 210, 70, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(243, 231, 201, 0.35)';
    ctx.beginPath();
    ctx.moveTo(NECK_L + 6, Y0); ctx.bezierCurveTo(450, 520, 470, 600, 488, 640); ctx.lineTo(505, 640);
    ctx.bezierCurveTo(510, 560, 515, 480, 520, 450); ctx.bezierCurveTo(525, 480, 530, 560, 535, 640);
    ctx.lineTo(552, 640); ctx.bezierCurveTo(570, 600, 590, 520, NECK_R - 6, Y0); ctx.closePath(); ctx.fill();
    // coroa
    const g = ctx.createLinearGradient(0, 250, 0, Y0); g.addColorStop(0, '#fbf8f1'); g.addColorStop(1, '#e8dcc4');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(NECK_L, Y0);
    ctx.bezierCurveTo(NECK_L - 22, 340, NECK_L - 18, 290, NECK_L + 4, crownTop(NECK_L + 4));
    for (let x = NECK_L + 4; x <= NECK_R - 4; x += 4) ctx.lineTo(x, crownTop(x));
    ctx.bezierCurveTo(NECK_R + 18, 290, NECK_R + 22, 340, NECK_R, Y0); ctx.closePath(); ctx.fill();
    // grampo (mordentes no colo)
    ctx.fillStyle = '#c9d2de';
    ctx.beginPath(); ctx.moveTo(NECK_L - 26, Y0 - 4); ctx.lineTo(NECK_L + 2, Y0 - 16); ctx.lineTo(NECK_L + 2, Y0 + 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(NECK_R + 26, Y0 - 4); ctx.lineTo(NECK_R - 2, Y0 - 16); ctx.lineTo(NECK_R - 2, Y0 + 2); ctx.closePath(); ctx.fill();
  }
  function drawSheet() {
    ctx.lineCap = 'round';
    for (const c of chains) {
      ctx.beginPath();
      c.xs.forEach((x, i) => (i ? ctx.lineTo(x, Y0 + c.u[i]) : ctx.moveTo(x, Y0 + c.u[i])));
      ctx.strokeStyle = 'rgba(80, 160, 255, 0.35)'; ctx.lineWidth = 26; ctx.stroke();
      ctx.strokeStyle = '#1670e6'; ctx.lineWidth = 14; ctx.stroke();
      ctx.strokeStyle = 'rgba(190, 225, 255, 0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }

  // ---------------------------------------------------------------- saliva da boca
  let tAll = 0;
  function drawSaliva() {
    ctx.fillStyle = 'rgba(120, 200, 230, 0.16)';
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) ctx.lineTo(x, 660 + 8 * Math.sin(x * 0.02 + tAll * 1.6) + 5 * Math.sin(x * 0.047 - tAll));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  }

  // ---------------------------------------------------------------- partículas
  let parts = [];        // {x,y,vx,vy,kind,r,life,stuck}
  let lima = null;       // {x,y,vx,vy,a,w}
  let mode = 0; let spawnT = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function spawn(kind) {
    if (kind === 'germe') {
      const x = rnd(40, 1000);
      if (x > NECK_L - 40 && x < NECK_R + 40) return;
      parts.push({ x, y: rnd(650, 700), vx: rnd(-60, 60), vy: rnd(-620, -470), kind, r: rnd(5, 8), a: rnd(0, 6.3), life: 0 });
    } else {
      parts.push({ x: rnd(640, 680), y: 150, vx: rnd(-40, 40), vy: rnd(40, 90), kind, r: rnd(6, 9), life: 0 });
    }
  }
  function setMode(m, instant) {
    if (m === mode && !instant) return;
    mode = m;
    if (m < 3) lima = null;
    if (m === 3 && !lima) lima = { x: 230, y: -40, vx: 30, vy: 0, a: 0.5, w: 2.4 };
    if (instant || REDUCED || PRINT) settle(m);
    // Duração declarada para o QA (motion-frames, frames … :fim): o canvas é invisível para getAnimations().
    else if (window.Slidex && Slidex.busy) Slidex.busy(m === 3 ? 2200 : 1800);
  }
  // Estado assentado (PDF, movimento reduzido, salto): resíduos visíveis de cada passo
  function settle(m) {
    parts = [];
    chains.forEach((c) => { c.u.fill(0); c.v.fill(0); });
    if (m >= 1) for (let i = 0; i < 14; i++) { const x = rnd(40, 1000); if (x > NECK_L - 30 && x < NECK_R + 30) continue; parts.push({ x, y: rnd(430, 600), vx: 0, vy: 0, kind: 'germe', r: rnd(5, 8), a: rnd(0, 6), life: 1 }); }
    if (m >= 2) for (let i = 0; i < 12; i++) { const x = rnd(610, 820); parts.push({ x, y: Y0 - 10, vx: 0, vy: 0, kind: 'gota', r: rnd(6, 9), stuck: true, life: 1 }); }
    if (m >= 3) lima = { x: 250, y: Y0 - 14, vx: 0, vy: 0, a: 0.04, w: 0, rest: true };
  }

  function stepParts(dt) {
    const g = 900;
    parts.forEach((p) => {
      p.life += dt;
      if (p.stuck) {                               // gota parada sobre o lençol: acompanha a onda
        const sy = sheetY(p.x); if (sy !== null) p.y = sy - p.r - 5; return;
      }
      p.vy += g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const sy = sheetY(p.x);
      if (p.kind === 'germe') {
        p.a += dt * 3;
        if (sy !== null && p.y - p.r < sy + 8 && p.vy < 0) {        // bate por baixo e volta
          p.y = sy + 8 + p.r; kick(p.x, p.vy * 0.22); p.vy = -p.vy * 0.45; p.vx *= 0.8;
        }
        if (sy === null && p.y < Y0 + 30 && p.vy < 0) p.vy = -p.vy * 0.4;   // gengiva sob o dente
      } else {
        if (inCrown(p.x, p.y)) { p.vx += (p.x < 520 ? -1 : 1) * 300 * dt; p.y = Math.min(p.y, crownTop(p.x) - p.r); p.vy = Math.min(p.vy, 40); }
        if (sy !== null && p.y + p.r > sy - 8) { p.y = sy - 8 - p.r; kick(p.x, p.vy * 0.12); if (Math.abs(p.vy) < 160) p.stuck = true; p.vy = -p.vy * 0.25; p.vx *= 0.5; }
      }
    });
    parts = parts.filter((p) => p.y < H + 40 && p.life < (p.kind === 'germe' ? 4.5 : 99));
    if (lima && !lima.rest) {
      lima.vy += g * dt; lima.x += lima.vx * dt; lima.y += lima.vy * dt; lima.a += lima.w * dt;
      const half = 120; const ends = [-1, 1].map((s) => ({ x: lima.x + Math.cos(lima.a) * half * s, y: lima.y + Math.sin(lima.a) * half * s, s }));
      ends.forEach((e) => {
        const sy = sheetY(e.x); if (sy === null) return;
        if (e.y > sy - 6) {
          const pen = e.y - (sy - 6);
          lima.y -= pen; kick(e.x, lima.vy * 0.5);
          if (lima.vy > 0) lima.vy = -lima.vy * 0.28;
          lima.w += -e.s * Math.cos(lima.a) * 0.004 * Math.abs(lima.vy) - lima.w * 0.25;
          lima.vx *= 0.85;
        }
      });
      lima.a *= 0.995;
      if (Math.abs(lima.vy) < 25 && lima.y > Y0 - 40) { lima.w *= 0.9; if (Math.abs(lima.w) < 0.05) { lima.rest = true; lima.vy = 0; } }
    } else if (lima && lima.rest) {
      const sy = sheetY(lima.x); if (sy !== null) lima.y = sy - 14;
    }
  }

  function drawParts() {
    parts.forEach((p) => {
      if (p.kind === 'germe') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.fillStyle = 'rgba(126, 224, 129, 0.25)'; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 2.6, p.r * 1.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7ee081'; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.4, 1, p.x, p.y, p.r * 1.3);
        g.addColorStop(0, '#fff6c2'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, 'rgba(255, 180, 40, 0.7)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (p.stuck ? 1.6 : 1), p.r * (p.stuck ? 0.8 : 1.15), 0, 0, Math.PI * 2); ctx.fill();
      }
    });
    if (mode >= 2) {                                   // agulha da seringa
      ctx.fillStyle = '#c9d2de'; ctx.fillRect(656, 0, 8, 140);
      ctx.fillStyle = 'rgba(160, 200, 255, 0.5)'; ctx.fillRect(636, -20, 48, 40);
    }
    if (lima) {
      ctx.save(); ctx.translate(lima.x, lima.y); ctx.rotate(lima.a);
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.roundRect(-128, -13, 52, 26, 6); ctx.fill();
      ctx.fillStyle = '#d6dce6'; ctx.fillRect(-76, -4, 196, 8);
      ctx.strokeStyle = '#8b94a6'; ctx.lineWidth = 2;
      for (let x = -70; x < 116; x += 9) { ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x + 6, 4); ctx.stroke(); }
      ctx.restore();
    }
  }

  function draw() {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawSaliva(); drawTooth(); drawParts(); drawSheet();
  }

  // ---------------------------------------------------------------- laço
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const live = slide.classList.contains('sx-active') || slide.classList.contains('sx-leaving');
    const m = Number(slide.dataset.step || 0);
    if (m !== mode) setMode(m, false);
    if (!live) { last = 0; return; }
    const dt = last ? Math.min(0.033, (now - last) / 1000) : 1 / 60; last = now;
    if (REDUCED) { draw(); return; }
    tAll += dt; spawnT += dt;
    if (mode === 1 && spawnT > 0.09) { spawnT = 0; spawn('germe'); }
    if (mode === 2 && spawnT > 0.16) { spawnT = 0; spawn('gota'); }
    if (mode === 0) chains.forEach((c) => { for (let i = 1; i < c.u.length - 1; i++) c.v[i] += Math.sin(tAll * 1.3 + i * 0.3) * 0.6; });
    stepSheet(dt); stepParts(dt); draw();
  }
  if (PRINT) {
    const m = Number(slide.dataset.step || 3);
    setMode(m, true); draw();
  } else {
    setMode(0, true); draw();
    requestAnimationFrame(frame);
  }
})();
