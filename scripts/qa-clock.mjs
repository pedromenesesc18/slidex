// Relógio virtual do QA (frames.mjs, motion-frames.mjs): o quadro "900 ms" mostra o deck em
// exatamente 900 ms depois do clique, por mais lenta que seja a GPU (swiftshader leva ~2 s por
// captura com WebGL e roda o 3D a 2–5 quadros/s).
//
// Até hold() a página roda em tempo real (a caminhada pelo teclado é real). Em hold() o tempo da
// página para: performance.now/Date.now congelam, requestAnimationFrame/setTimeout/setInterval
// passam para uma fila virtual e as animações CSS/WAAPI são pausadas. advance(ms) anda o tempo
// em passos exatos de 1/60 s: timers vencidos, uma rodada de rAF por passo (dt exato para o 3D e
// os canvas), animações CSS/WAAPI postas no instante certo (as criadas durante o avanço nascem no
// passo em que apareceram). O engine (>= 2026.11.18) só roda os onFrame enquanto avança (lazy) e
// desenha o quadro final em Slidex.renderNow(). Vídeo continua em tempo real.
//
//   await page.addInitScript(CLOCK_INIT);   // antes de abrir o deck
//   await hold(page); await page.keyboard.press('ArrowRight'); await advance(page, 900);
//   await page.screenshot(...)               // o quadro fica parado em t: a captura lenta não importa

export const CLOCK_INIT = () => {
  if (window.__sxClock) return;
  const real = {
    now: performance.now.bind(performance), dateNow: Date.now,
    raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window),
    st: window.setTimeout.bind(window), ct: window.clearTimeout.bind(window),
  };
  let held = false; let vt = 0; let vt0 = 0; let date0 = 0; let nextId = 1;
  const timers = new Map();   // id → { due, fn, args, every, realId }
  const rafs = new Map();     // id → { fn, realId }
  const anims = new Map();    // Animation → { v0, c0 }
  const run = (fn, args) => { try { if (typeof fn === 'function') fn(...args); else (0, eval)(String(fn)); } catch (err) { real.st(() => { throw err; }); } };
  performance.now = () => (held ? vt : real.now());
  Date.now = () => (held ? Math.round(date0 + (vt - vt0)) : real.dateNow());
  const arm = (id, r) => {
    r.realId = real.st(() => {
      if (held || !timers.has(id)) return;
      if (r.every == null) timers.delete(id); else { r.due = real.now() + r.every; arm(id, r); }
      run(r.fn, r.args);
    }, Math.max(0, r.due - real.now()));
  };
  const addTimer = (fn, ms, args, every) => {
    const id = nextId++;
    const d = Math.max(0, Number(ms) || 0);
    const r = { due: performance.now() + d, fn, args, every: every ? Math.max(1, d) : null };
    timers.set(id, r);
    if (!held) arm(id, r);
    return id;
  };
  const clear = (id) => { const r = timers.get(id); if (r) { if (r.realId != null) real.ct(r.realId); timers.delete(id); } };
  window.setTimeout = (fn, ms, ...args) => addTimer(fn, ms, args, false);
  window.setInterval = (fn, ms, ...args) => addTimer(fn, ms, args, true);
  window.clearTimeout = clear;
  window.clearInterval = clear;
  window.requestAnimationFrame = (fn) => {
    const id = nextId++;
    const r = { fn };
    rafs.set(id, r);
    if (!held) r.realId = real.raf((ts) => { if (held || !rafs.has(id)) return; rafs.delete(id); fn(ts); });
    return id;
  };
  window.cancelAnimationFrame = (id) => { const r = rafs.get(id); if (r) { if (r.realId != null) real.caf(r.realId); rafs.delete(id); } };
  // Every CSS/WAAPI animation at the virtual time it should be at (first seen = born now).
  const syncAnims = () => {
    for (const a of document.getAnimations()) {
      if (!anims.has(a)) { anims.set(a, { v0: vt, c0: Number(a.currentTime) || 0 }); try { a.pause(); } catch (_) { /* segue */ } }
      const s = anims.get(a);
      try { a.currentTime = s.c0 + (vt - s.v0) * (a.playbackRate || 1); } catch (_) { /* segue */ }
    }
  };
  const clock = {
    lazy: false,
    get held() { return held; },
    get time() { return held ? vt - vt0 : 0; },   // ms virtuais desde hold()
    hold() {
      if (held) return;
      vt = vt0 = real.now(); date0 = real.dateNow(); held = true;
      timers.forEach((r) => { if (r.realId != null) { real.ct(r.realId); r.realId = null; } });
      rafs.forEach((r) => { if (r.realId != null) { real.caf(r.realId); r.realId = null; } });
      syncAnims();
    },
    sync: syncAnims,
    async advance(ms, step = 1000 / 60) {
      if (!held) clock.hold();
      const t0 = real.now();
      const end = vt + Math.max(0, Number(ms) || 0);
      clock.lazy = true;
      try {
        while (vt < end - 1e-6) {
          vt = Math.min(end, vt + step);
          for (;;) {                                   // timers vencidos, em ordem
            let id = null; let best = Infinity;
            timers.forEach((r, k) => { if (r.due <= vt && r.due < best) { best = r.due; id = k; } });
            if (id == null) break;
            const r = timers.get(id);
            if (r.every == null) timers.delete(id); else r.due += r.every;
            run(r.fn, r.args);
          }
          const batch = [...rafs.values()];            // uma rodada de quadros por passo
          rafs.clear();
          batch.forEach((r) => run(r.fn, [vt]));
          syncAnims();
          await null;                                  // promessas (finished, then) no passo certo
        }
      } finally { clock.lazy = false; }
      syncAnims();
      if (window.Slidex && Slidex.renderNow) Slidex.renderNow();
      return Math.round(real.now() - t0);
    },
  };
  window.__sxClock = clock;
};

export const hold = (page) => page.evaluate(() => window.__sxClock && window.__sxClock.hold());
export const advance = (page, ms) => page.evaluate((m) => (window.__sxClock ? window.__sxClock.advance(m) : null), ms);
