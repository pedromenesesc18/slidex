/*!
 * Slidex engine 2026.11.18 — runtime for cinematic HTML slide decks.
 * (The version is a date: QA tools compare it, and the file's hash, with the plugin's engine.)
 * Zero dependencies. Slides are authored on a fixed 1920×1080 canvas
 * and scaled to fit any screen.
 *
 * Authoring API (HTML attributes):
 *   <section class="sx-slide" data-transition="fade|slide|cover|zoom|blur|cube|portal|none">
 *   data-anim="fade|rise|drop|left|right|zoom|pop|blur|reveal|wipe|tilt|lock|draw|count|roll|
 *              grow|tiles|words|stagger"
 *   data-delay="ms"  data-duration="ms"
 *   data-step[="n"]          → element appears on the next advance (same n = together)
 *   data-state="name"        → (on a step) adds "name" to the slide's data-state when revealed
 *   data-track="--var|attr|currentTime" data-values="a|b|c"
 *                            → value follows the step (CSS var, attribute, video time)
 *   data-morph="id"          → element flies between consecutive slides sharing the id
 *   data-portal              → the "portal" transition dives through this element
 *   data-count="1234"        → animated counter (data-decimals, data-prefix, data-suffix)
 *   data-depth="0.5"         → pointer parallax layer inside .sx-parallax
 *   video[data-scrub="pointer"] → video time follows the pointer (character tracking)
 *   data-scene="name"        → Three.js scene registered with Slidex.scene(name, setup)
 *   <div class="sx-world" data-scene="name"> (child of .sx-deck, outside the slides)
 *                            → ONE persistent 3D world behind the whole deck. Slides with
 *                              data-world are transparent and show it; the scene hears every
 *                              slide/step change (onSlide) and flies its camera between shots.
 *   data-camera="state: 61% 31% 2.2; other: 40% 50% 1.6; later: none"
 *                            → camera dive: while the slide has that state, the element zooms so
 *                              the focus point (in % of the element) lands at the slide centre
 *   data-tilt                → 3D parallax tilt following the pointer
 *   video[data-chapters="0|38.6|100|171"] → one chapter per click: plays it and stops at its end;
 *                              [data-chapter-go="k"] jumps to chapter k; [data-sound] toggles audio
 *   class="sx-spotlight"     → a soft light that follows the pointer over the slide
 *   class="sx-carousel" > .sx-carousel-item → 3D carousel, one item to the front per click
 *   class="sx-reel" > ol > li → rolling step list: giant number + one step per click + progress bar
 *   data-fit                 → shrink text until it fits its box
 *   class="sx-math"          → TeX rendered with KaTeX (loaded on demand)
 *   <aside class="sx-notes"> → speaker notes (press N)
 *
 * Keys: → / Space / PgDn next · ← / PgUp prev · Home/End · O overview ·
 *       N notes · F fullscreen · T cycle themes · ? help
 * URL:  #7 opens slide 7 · ?print renders every slide statically (PDF/QA)
 */
(() => {
  'use strict';

  const VERSION = '2026.11.18';
  const W = 1920;
  const H = 1080;
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const PRINT = params.has('print');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Where this file lives: local vendor files (Three.js) are looked up next to it.
  const ENGINE_DIR = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '');

  const EASE = {
    out: 'cubic-bezier(0.16, 1, 0.3, 1)',
    inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  };

  // Entrance keyframes. Every entrance ends at the element's natural state.
  const ENTRANCES = {
    fade: [{ opacity: 0 }, { opacity: 1 }],
    rise: [{ opacity: 0, transform: 'translateY(48px)' }, { opacity: 1, transform: 'none' }],
    drop: [{ opacity: 0, transform: 'translateY(-48px)' }, { opacity: 1, transform: 'none' }],
    left: [{ opacity: 0, transform: 'translateX(-72px)' }, { opacity: 1, transform: 'none' }],
    right: [{ opacity: 0, transform: 'translateX(72px)' }, { opacity: 1, transform: 'none' }],
    zoom: [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }],
    pop: [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }],
    blur: [{ opacity: 0, filter: 'blur(16px)', transform: 'scale(1.04)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
    reveal: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
    wipe: [{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(24px)' }, { clipPath: 'inset(0% 0 0 0)', transform: 'none' }],
    tilt: [
      { opacity: 0, transform: 'perspective(1400px) rotateX(28deg) translateY(80px)' },
      { opacity: 1, transform: 'none' },
    ],
    // Targeting reticle locking onto its subject.
    lock: [{ opacity: 0, transform: 'scale(1.35)' }, { opacity: 1, transform: 'none' }],
    grow: null, // axis-dependent, see animateIn
  };

  const DEFAULT_DURATION = {
    pop: 700, draw: 1600, count: 1800, grow: 1100, reveal: 900, wipe: 900, blur: 1000, tilt: 1100,
    roll: 1500, tiles: 1400, lock: 650,
  };

  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------------------------------------------------------- setup
  const deck = document.querySelector('.sx-deck');
  if (!deck) return;
  // PDF of a process: <section data-print="passos"> prints one page per step (0…final), so the
  // cause (step 1) does not vanish behind the effect (last step). data-print-step="k" prints
  // that single step instead of the last. Each copy is a slide of its own with data-print-step:
  // SVG/HTML follow it, the persistent world stages one still per copy (its step), scenes inside
  // a slide start at that step, and a canvas script that runs one instance per slide (no id;
  // querySelectorAll) and reads slide.dataset.step in ?print draws it too.
  // The copies are made here, BEFORE the deck's scripts run (so per-slide scripts see them), and
  // have no ids (they would be duplicates). What a script draws by id (getElementById('regua'))
  // reaches only the original, so once the deck's scripts ran the engine (1) calls the
  // Slidex.onPrintCopy hooks for each copy, (2) copies into each copy what scripts generated inside
  // id elements of the original (children and drawing attributes), when the copy's counterpart is
  // still untouched, and (3) checks the pages of each slide against each other: a drawing, canvas
  // or table that a script filled in some pages and left empty in others is reported
  // (console.warn + Slidex.printIssues, which export-pdf prints).
  const PRINT_EARLY = new URLSearchParams(location.search).has('print');
  const printGroups = [];
  if (PRINT_EARLY) {
    const VOID = /^(IMG|BR|HR|INPUT|SOURCE|TRACK|META|LINK|WBR|AREA|COL|EMBED|PARAM|VIDEO|AUDIO|IFRAME|SCRIPT|STYLE|TEMPLATE)$/;
    $$('.sx-slide[data-print="passos"]', deck).forEach((s) => {
      const nums = new Set();
      let loose = 0;
      $$('[data-step]', s).forEach((e) => {
        const v = e.dataset.step;
        if (v !== '' && !isNaN(Number(v))) nums.add(Number(v)); else loose++;
      });
      // Components that add their own clicks (carousel, reel, chapter video) count too.
      $$('.sx-carousel', s).forEach((c) => { loose += Math.max(0, $$(':scope > .sx-carousel-item', c).length - 1); });
      $$('.sx-reel', s).forEach((r) => { loose += Math.max(0, $$(':scope > :is(ol, ul) > li', r).length - 1); });
      $$('video[data-chapters]', s).forEach((v) => { loose += Math.max(0, v.dataset.chapters.split('|').length - 2); });
      // Same count as the engine's steps: distinct numbers + unnumbered ones.
      const n = nums.size + loose;
      if (!n) return;
      // Elements a script may fill: drawings, canvases, tables, id targets and empty containers.
      // Tagged (data-sx-pc) before cloning, so the original and every copy carry the same tags.
      const tagged = $$('*', s).filter((e) => !e.closest('.sx-notes') && (
        e.matches('svg, canvas, table, tbody, [id]')
        || (!e.firstElementChild && !e.textContent.trim() && !VOID.test(e.tagName)
          && !(e instanceof SVGElement && !e.matches('g, svg')))
      ));
      tagged.forEach((e, i) => e.setAttribute('data-sx-pc', String(i)));
      const g = { original: s, copies: [], pristine: [], ids: [] };
      tagged.forEach((e, i) => {
        g.pristine[i] = e.tagName === 'CANVAS' ? false : contentSize(e);
        if (e.id) g.ids.push({ i, id: e.id, html: e.innerHTML, attrs: drawAttrs(e) });
      });
      for (let k = 0; k < n; k++) {
        const c = s.cloneNode(true);
        c.dataset.printStep = String(k);
        c.dataset.printClone = '';
        c.removeAttribute('data-print');
        if (c.id) { c.dataset.printOf = c.id; c.removeAttribute('id'); }
        c.querySelectorAll('[id]').forEach((e) => { e.dataset.printOf = e.id; e.removeAttribute('id'); });
        s.before(c);
        g.copies.push(c);
      }
      // What an untouched copy holds (its own ids are gone): the "nobody drew here" reference.
      g.ids.forEach((r) => {
        const x = g.copies[0].querySelector(`[data-sx-pc="${r.i}"]`);
        r.copyHtml = x ? x.innerHTML : null;
      });
      s.dataset.printStep = String(n);
      printGroups.push(g);
    });
  }
  // ?print findings for the QA tools (export-pdf prints them; snapshot can read them):
  // { level: 'warn' | 'info', page (1-based, counting the per-step copies), msg }.
  const printIssues = [];
  function printIssue(level, slide, msg) {
    const page = Array.from(deck.querySelectorAll('.sx-slide')).indexOf(slide) + 1;
    printIssues.push({ level, page, msg });
    (level === 'warn' ? console.warn : console.info)(`[slidex] página ${page}: ${msg}`);
    return true;
  }
  // How much a script put in an element (descendants + text).
  function contentSize(e) { return e.querySelectorAll('*').length + e.textContent.trim().length; }
  // Attributes a script draws with (d, points, x1, transform, width…), not the engine's own
  // (class, style, data-*, aria-*), which differ between the copies on purpose.
  function drawAttrs(e) {
    const out = {};
    Array.from(e.attributes).forEach((a) => {
      if (/^(id|class|style)$|^(data|aria)-/.test(a.name)) return;
      out[a.name] = a.value;
    });
    return out;
  }
  const slides = $$('.sx-slide', deck);
  if (!slides.length) return;

  if (params.get('theme')) root.dataset.theme = params.get('theme');
  if (PRINT) root.classList.add('sx-print');
  if (REDUCED) root.classList.add('sx-reduced');

  // Stage wraps the deck so the 1920×1080 canvas can be scaled & centered.
  let stage = deck.parentElement;
  if (!stage.classList.contains('sx-stage')) {
    stage = document.createElement('div');
    stage.className = 'sx-stage';
    deck.parentNode.insertBefore(stage, deck);
    stage.appendChild(deck);
  }

  // Chapters: a slide with data-chapter="Nome" opens a section; it and the following slides get a
  // quiet corner mark with the section name (wayfinding without a kicker above every title).
  // Colored section openers (sx-bg-accent) don't repeat their own name. data-chapter="" ends the
  // section; data-no-chapter skips the mark on one slide.
  (() => {
    let chapter = '';
    slides.forEach((slide) => {
      if (slide.hasAttribute('data-chapter')) {
        chapter = slide.dataset.chapter;
        if (slide.classList.contains('sx-bg-accent')) return;
      }
      if (!chapter || slide.hasAttribute('data-no-chapter') || slide.querySelector(':scope > .sx-chapter')) return;
      const mark = document.createElement('div');
      mark.className = 'sx-chapter';
      mark.textContent = chapter;
      slide.prepend(mark);
    });
  })();

  // Normalize composite animations into elementary ones before indexing.
  slides.forEach((slide) => {
    $$('[data-anim="stagger"]', slide).forEach((parent) => {
      const childAnim = parent.dataset.stagger || 'rise';
      const gap = Number(parent.dataset.gap || 90);
      const base = Number(parent.dataset.delay || 0);
      // Gaps shrink as the group goes on (a wave, not a metronome). data-decay="1" = uniform.
      const decay = Number(parent.dataset.decay || 0.82);
      parent.removeAttribute('data-anim');
      let at = base;
      Array.from(parent.children).forEach((child, i) => {
        if (i > 0) at += gap * Math.pow(decay, i - 1);
        if (!child.dataset.anim) child.dataset.anim = childAnim;
        if (!child.dataset.delay) child.dataset.delay = String(Math.round(at));
        if (parent.dataset.duration && !child.dataset.duration) child.dataset.duration = parent.dataset.duration;
      });
    });
    // Odometer: every character becomes a column; digits roll on a 0–9 strip.
    $$('[data-anim="roll"]', slide).forEach(buildRoll);
    // Marquee: duplicate the track once so it loops seamlessly.
    $$('.sx-marquee-track', slide).forEach((track) => {
      if (track.dataset.sxDup) return;
      track.dataset.sxDup = '1';
      Array.from(track.children).forEach((c) => {
        const copy = c.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
      });
    });
    $$('[data-anim="words"]', slide).forEach((el) => {
      const gap = Number(el.dataset.gap || 70);
      const base = Number(el.dataset.delay || 0);
      const wordAnim = el.dataset.stagger || 'rise';
      el.removeAttribute('data-anim');
      el.classList.add('sx-words');
      const decay = Number(el.dataset.decay || 0.9);
      let at = base;
      splitWords(el).forEach((span, i) => {
        if (i > 0) at += gap * Math.pow(decay, i - 1);
        span.dataset.anim = wordAnim;
        span.dataset.delay = String(Math.round(at));
        if (el.dataset.duration) span.dataset.duration = el.dataset.duration;
      });
    });
  });

  function buildRoll(el) {
    if (el.dataset.sxRoll) return;
    el.dataset.sxRoll = '1';
    const text = el.textContent.trim();
    el.textContent = '';
    // The wheel lives in its own inline-flex span: the author's element can be block, flex…
    // without stacking the digits (display:block on .sx-roll did).
    const wheel = document.createElement('span');
    wheel.className = 'sx-roll';
    wheel.setAttribute('aria-label', text);
    el.dataset.rollValue = text;
    el.appendChild(wheel);
    Array.from(text).forEach((ch) => {
      const col = document.createElement('span');
      col.className = 'sx-roll-col';
      col.setAttribute('aria-hidden', 'true');
      if (/\d/.test(ch)) {
        const strip = document.createElement('span');
        strip.className = 'sx-roll-strip';
        // two turns of the wheel: 0–9 0–9, the target lives in the second turn
        for (let k = 0; k < 20; k++) {
          const d = document.createElement('span');
          d.textContent = String(k % 10);
          strip.appendChild(d);
        }
        strip.dataset.digit = ch;
        col.appendChild(strip);
      } else {
        col.classList.add('is-static');
        col.textContent = ch === ' ' ? ' ' : ch;
      }
      wheel.appendChild(col);
    });
  }

  function rollStrips(el) { return $$('.sx-roll-strip', el); }
  function setRollFinal(el, final) {
    rollStrips(el).forEach((s) => {
      s.getAnimations().forEach((a) => a.cancel());
      s.style.transform = final ? `translateY(-${(10 + Number(s.dataset.digit)) * 5}%)` : 'translateY(0)';
    });
  }

  function splitWords(el) {
    const out = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) {
              frag.appendChild(document.createTextNode(p));
            } else {
              const s = document.createElement('span');
              s.className = 'sx-word';
              s.textContent = p;
              frag.appendChild(s);
              out.push(s);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && !child.classList.contains('sx-math')) {
          walk(child);
        }
      });
    };
    walk(el);
    return out;
  }

  // Components that own the slide's clicks: they add their own (invisible) step markers
  // before the slides are indexed.
  function addMarkers(slide, n) {
    for (let i = 0; i < n; i++) {
      const m = document.createElement('span');
      m.className = 'sx-marker';
      m.dataset.step = '';
      m.setAttribute('aria-hidden', 'true');
      slide.appendChild(m);
    }
  }
  slides.forEach((slide) => {
    $$('video[data-chapters]', slide).forEach((v) => {
      v._sxChapters = v.dataset.chapters.split('|').map(Number);
      addMarkers(slide, v._sxChapters.length - 1);
    });
    $$('.sx-carousel', slide).forEach((c) => {
      const items = $$(':scope > .sx-carousel-item', c);
      const ring = document.createElement('div');
      ring.className = 'sx-carousel-ring';
      items.forEach((it, k) => { it.style.setProperty('--k', String(k)); ring.appendChild(it); });
      c.prepend(ring);
      c._sxItems = items;
      addMarkers(slide, items.length - 1);
    });
    $$('.sx-reel', slide).forEach((r) => {
      const list = r.querySelector('ol, ul');
      const items = list ? $$(':scope > li', list) : [];
      const num = document.createElement('div');
      num.className = 'sx-reel-num';
      num.setAttribute('aria-hidden', 'true');
      num.innerHTML = `<div>${items.map((_, k) => `<span>${String(k + 1).padStart(2, '0')}</span>`).join('')}</div>`;
      const win = document.createElement('div');
      win.className = 'sx-reel-window';
      list.before(win);
      win.appendChild(list);
      const bar = document.createElement('div');
      bar.className = 'sx-reel-bar';
      bar.innerHTML = items.map(() => '<i></i>').join('');
      const body = document.createElement('div');
      body.className = 'sx-reel-body';
      win.before(body);
      if (r.dataset.label) {
        const lab = document.createElement('p');
        lab.className = 'sx-reel-label';
        lab.textContent = r.dataset.label;
        body.appendChild(lab);
      }
      body.append(win, bar);
      r.prepend(num);
      r._sxItems = items;
      r._sxBar = $$('i', bar);
      addMarkers(slide, items.length - 1);
    });
  });

  // Index steps & animations per slide.
  const model = slides.map((slide, index) => {
    const stepEls = $$('[data-step]', slide);
    const explicit = stepEls.map((e) => e.dataset.step).filter((v) => v !== '' && !isNaN(Number(v)));
    let auto = explicit.length ? Math.max(...explicit.map(Number)) : 0;
    // Steps without number get sequential numbers in DOM order, after explicit ones.
    const order = new Map();
    stepEls.forEach((el) => {
      const v = el.dataset.step;
      const n = v !== '' && !isNaN(Number(v)) ? Number(v) : ++auto;
      order.set(el, n);
    });
    const stepNumbers = Array.from(new Set(order.values())).sort((a, b) => a - b);
    // Numbered and unnumbered steps on one slide: the unnumbered ones come AFTER every numbered
    // one (a caption numbered 1–3 + images without number = 6 steps, not 3). Said in ?print.
    if (PRINT && !slide.hasAttribute('data-print-clone')) {
      const loose = stepEls.filter((e) => e.dataset.step === '' && !e.classList.contains('sx-marker'));
      if (explicit.length && loose.length) {
        const top = Math.max(...explicit.map(Number));
        printIssue('warn', slide, `o slide mistura data-step numerado (${Array.from(new Set(explicit)).join(', ')}) e sem número (${loose.length}): ${loose.length > 1 ? `os sem número viram os passos ${top + 1}–${top + loose.length}` : `o sem número vira o passo ${top + 1}`}, DEPOIS de todos os numerados (${stepNumbers.length} cliques). Numere todos; os que entram juntos levam o mesmo número`);
      }
    }
    // group index: 0 = on enter, k = k-th step
    const groupOf = (el) => {
      const host = el.closest('[data-step]');
      if (!host || !slide.contains(host)) return 0;
      return stepNumbers.indexOf(order.get(host)) + 1;
    };
    const groups = Array.from({ length: stepNumbers.length + 1 }, () => []);
    const animated = $$('[data-anim], [data-step], [data-count]', slide);
    animated.forEach((el) => groups[groupOf(el)].push(el));
    // Step states: a revealed step with data-state="name" adds "name" to the slide's data-state.
    const states = Array.from({ length: stepNumbers.length + 1 }, () => []);
    stepEls.forEach((el) => {
      if (el.dataset.state) states[stepNumbers.indexOf(order.get(el)) + 1].push(...el.dataset.state.split(/\s+/));
    });
    const baseState = slide.dataset.state || '';
    // Step tracks: values that change with the step (CSS vars, attributes, video time).
    const tracks = $$('[data-track]', slide).map((el) => ({
      el,
      prop: el.dataset.track,
      values: (el.dataset.values || '').split('|').map((v) => v.trim()),
    }));
    const cameras = $$('[data-camera]', slide).map((el) => ({ el, shots: parseShots(el.dataset.camera) }));
    const widgets = $$('.sx-carousel, .sx-reel', slide);
    const chapters = $$('video[data-chapters]', slide);
    const tables = $$('table[data-focus]', slide);
    return {
      slide, index, groups, states, baseState, tracks, cameras, widgets, chapters, tables,
      steps: stepNumbers.length,
      notes: slide.querySelector('.sx-notes'),
    };
  });

  // ---------------------------------------------------------------- state
  let current = -1;
  let step = 0;
  let transition = null; // { finish() }
  const running = new Set();

  // ---------------------------------------------------------------- scaling
  let scale = 1;
  // Fit the 1920x1080 canvas to the window. CSS zoom (not transform: scale) so the browser lays
  // out and rasterizes the text AT the final size: a scaled transform inside the deck's 3D
  // context (perspective for cube/portal) makes GPU Chrome paint text at 1920 px and shrink the
  // bitmap, which looks soft on real screens. Offsets are whole device pixels.
  const ZOOM = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('zoom', '0.5');
  function fit() {
    if (PRINT) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    scale = Math.min(vw / W, vh / H);
    const dpr = window.devicePixelRatio || 1;
    const ox = Math.round(((vw - W * scale) / 2) * dpr) / dpr;
    const oy = Math.round(((vh - H * scale) / 2) * dpr) / dpr;
    if (ZOOM) {
      deck.style.zoom = String(scale);
      deck.style.transform = 'none';
      deck.style.left = `${ox / scale}px`;   // a zoomed element's own offsets are zoomed too
      deck.style.top = `${oy / scale}px`;
    } else {
      deck.style.left = '0px';
      deck.style.top = '0px';
      deck.style.transformOrigin = '0 0';
      deck.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
    }
    root.style.setProperty('--sx-scale', String(scale));
  }
  // Screen px per deck px, measured (getBoundingClientRect with zoom differs across engines).
  const screenScale = () => (deck.getBoundingClientRect().width / W) || scale;
  window.addEventListener('resize', fit);

  // ---------------------------------------------------------------- animations
  function track(anim) {
    running.add(anim);
    anim.finished.catch(() => {}).finally(() => running.delete(anim));
    return anim;
  }

  function showFinal(el) {
    el.classList.add('sx-in');
    if (el.dataset.count != null) el.textContent = formatCount(el, Number(el.dataset.count));
    if (el.dataset.sxRoll) setRollFinal(el, true);
    removeTiles(el);
  }

  function hide(el) {
    el.getAnimations().forEach((a) => a.cancel());
    el.classList.remove('sx-in');
    if (el.dataset.anim === 'draw') resetDraw(el, true);
    if (el.dataset.sxRoll) setRollFinal(el, false);
    removeTiles(el);
  }

  // Pixel-mosaic reveal: a grid of tiles covering the element flips away in random order.
  function removeTiles(el) {
    const t = el.querySelector(':scope > .sx-tiles');
    if (t) t.remove();
  }

  function playTiles(el, delay, duration) {
    removeTiles(el);
    const cols = Number(el.dataset.cols || 14);
    const rect = { w: el.offsetWidth || 1, h: el.offsetHeight || 1 };
    const rows = Math.max(1, Math.round(cols * rect.h / rect.w));
    const grid = document.createElement('div');
    grid.className = 'sx-tiles';
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const n = cols * rows;
    const order = Array.from({ length: n }, (_, i) => i);
    // Seeded shuffle so the pattern is the same on every run.
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const cells = [];
    for (let i = 0; i < n; i++) { const c = document.createElement('i'); grid.appendChild(c); cells.push(c); }
    el.appendChild(grid);
    const spread = duration * 0.75;
    let last = null;
    order.forEach((cellIndex, k) => {
      last = track(cells[cellIndex].animate(
        [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.6)' }],
        { duration: duration * 0.3, delay: delay + (k / n) * spread, easing: EASE.out, fill: 'both' }
      ));
    });
    if (last) last.finished.then(() => { if (grid.isConnected) grid.remove(); }).catch(() => {});
  }

  function formatCount(el, value) {
    const decimals = Number(el.dataset.decimals || 0);
    const locale = el.dataset.locale || document.documentElement.lang || 'pt-BR';
    const num = value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return `${el.dataset.prefix || ''}${num}${el.dataset.suffix || ''}`;
  }

  function drawables(el) {
    const shapes = el.matches('path, line, polyline, polygon, circle, ellipse, rect')
      ? [el]
      : $$('path, line, polyline, polygon, circle, ellipse, rect', el);
    return shapes.filter((s) => typeof s.getTotalLength === 'function' && !s.closest('defs, marker'));
  }

  // Arrowheads (markers) only appear once their line has been drawn.
  function toggleMarkers(s, show) {
    ['marker-start', 'marker-mid', 'marker-end'].forEach((attr) => {
      const key = `sx${attr.replace('marker-', 'Marker')}`;
      if (show) {
        if (s.dataset[key]) { s.setAttribute(attr, s.dataset[key]); delete s.dataset[key]; }
      } else if (s.hasAttribute(attr)) {
        s.dataset[key] = s.getAttribute(attr);
        s.removeAttribute(attr);
      }
    });
  }

  function resetDraw(el, hidden) {
    drawables(el).forEach((s) => {
      s.getAnimations().forEach((a) => a.cancel());
      toggleMarkers(s, !hidden);
      if (hidden) {
        let len = 0;
        try { len = s.getTotalLength(); } catch (_) { len = 0; }
        s.style.strokeDasharray = `${len} ${len + 16}`;
        s.style.strokeDashoffset = `${len + 16}`;
      } else {
        s.style.strokeDasharray = '';
        s.style.strokeDashoffset = '';
      }
    });
  }

  function animateIn(el, extraDelay = 0) {
    const type = el.dataset.anim
      || (el.dataset.count != null ? 'count'
        : el.hasAttribute('data-step') ? (el.querySelector('[data-anim]') ? 'fade' : 'rise') : 'fade');
    const delay = Number(el.dataset.delay || 0) + extraDelay;
    const duration = Number(el.dataset.duration || DEFAULT_DURATION[type] || 800);
    if (type === 'css') {
      // The deck's own CSS animates it (`.x.sx-in { animation: … }`): just (re)trigger the class.
      // Every other type cancels the element's animations — including CSS ones — and runs its own.
      el.classList.remove('sx-in');
      void el.offsetWidth;
      if (delay) el.style.animationDelay = `${delay}ms`;
      el.classList.add('sx-in');
      return;
    }
    el.getAnimations().forEach((a) => a.cancel());

    if (REDUCED) {
      // Reduced motion is less and softer, not zero: a short opacity fade, no delay, no travel.
      showFinal(el);
      if (type === 'draw') resetDraw(el, false);
      track(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' }));
      return;
    }

    if (type === 'draw') {
      el.classList.add('sx-in');
      const shapes = drawables(el);
      const per = shapes.length > 1 ? Math.min(220, duration / shapes.length) : 0;
      shapes.forEach((s, i) => {
        let len = 0;
        try { len = s.getTotalLength(); } catch (_) { len = 0; }
        s.style.strokeDasharray = `${len} ${len + 16}`;
        toggleMarkers(s, false);
        track(s.animate(
          [{ strokeDashoffset: len + 16 }, { strokeDashoffset: 0 }],
          { duration, delay: Math.round(delay + per * (1 - Math.pow(0.85, i)) / 0.15), easing: EASE.inOut, fill: 'both' }
        )).finished.then(() => {
          s.style.strokeDasharray = '';
          s.style.strokeDashoffset = '';
          toggleMarkers(s, true);
          s.getAnimations().forEach((a) => a.cancel());
        }).catch(() => {});
      });
      // Fills, text and markers fade in alongside the strokes.
      track(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay, easing: EASE.out, fill: 'backwards' }));
      return;
    }

    if (type === 'roll') {
      el.classList.add('sx-in');
      const strips = rollStrips(el);
      strips.forEach((s, i) => {
        s.getAnimations().forEach((a) => a.cancel());
        const target = `translateY(-${(10 + Number(s.dataset.digit)) * 5}%)`;
        s.style.transform = target;
        // Rightmost digits spin longest, like a mechanical counter.
        const extra = i * 140;
        track(s.animate([{ transform: 'translateY(0)' }, { transform: target }],
          { duration: duration + extra, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
      });
      track(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay, easing: EASE.out, fill: 'backwards' }));
      return;
    }

    if (type === 'tiles') {
      el.classList.add('sx-in');
      playTiles(el, delay, duration);
      return;
    }

    if (type === 'count') {
      el.classList.add('sx-in');
      const target = Number(el.dataset.count ?? parseFloat(el.textContent.replace(/[^\d.-]/g, '')));
      const from = Number(el.dataset.from || 0);
      const start = performance.now() + delay;
      el.textContent = formatCount(el, from);
      const tick = (now) => {
        if (!el.classList.contains('sx-in')) return;
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = formatCount(el, from + (target - from) * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      track(el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
        { duration: 700, delay, easing: EASE.out, fill: 'backwards' }));
      return;
    }

    let frames = ENTRANCES[type];
    if (type === 'grow') {
      const vertical = el.dataset.axis === 'y' || el.closest('.sx-columns');
      frames = vertical
        ? [{ transform: 'scaleY(0)', transformOrigin: '50% 100%' }, { transform: 'scaleY(1)', transformOrigin: '50% 100%' }]
        : [{ transform: 'scaleX(0)', transformOrigin: '0% 50%' }, { transform: 'scaleX(1)', transformOrigin: '0% 50%' }];
    }
    if (!frames) frames = ENTRANCES.fade;

    el.classList.add('sx-in');
    // No bounce: everything decelerates (exponential ease-out). Overshoot only belongs to
    // motion that carries real momentum, which slide entrances don't.
    track(el.animate(frames, { duration, delay, easing: EASE.out, fill: 'backwards' }));
  }

  function playGroup(m, g, baseDelay) {
    const els = m.groups[g] || [];
    els.forEach((el) => {
      if (el.dataset.morphActive) return;
      animateIn(el, baseDelay);
    });
  }

  function setSlideState(m, upToStep, animate, baseDelay = 0) {
    m.groups.forEach((els, g) => {
      els.forEach((el) => {
        if (g <= upToStep) {
          if (animate && g === upToStep) return; // played below
          if (animate && g === 0 && upToStep === 0) return;
          showFinal(el);
          if (el.dataset.anim === 'draw') resetDraw(el, false);
        } else {
          hide(el);
        }
      });
    });
    if (animate) playGroup(m, upToStep, baseDelay);
  }

  // ---------------------------------------------------------------- step states & tracks
  function applyStepEffects(m, s, instant = false, notify = true) {
    const names = [m.baseState];
    for (let g = 1; g <= s; g++) names.push(...m.states[g]);
    const value = names.filter(Boolean).join(' ');
    if (value) m.slide.dataset.state = value; else delete m.slide.dataset.state;
    m.slide.dataset.step = String(s);
    m.tracks.forEach((t) => {
      if (!t.values.length) return;
      const v = t.values[Math.min(s, t.values.length - 1)];
      applyTrack(t.el, t.prop, v, instant);
    });
    sceneStep(m, s, instant);
    m.widgets.forEach((w) => setWidget(w, s));
    m.tables.forEach((t) => tableFocus(t, s));
    m.chapters.forEach((v) => chapterGo(v, s, instant));
    if (notify && m.index === current) notifyGlobal(m, s, instant);
    m.cameras.forEach((c) => aimCamera(c, m.slide, instant));
  }

  // ---------------------------------------------------------------- camera dive
  // data-camera="state: fx fy zoom; …" — the last listed shot whose state the slide has wins.
  function parseShots(spec) {
    return spec.split(';').map((part) => {
      const [state, rest = ''] = part.split(':').map((x) => x.trim());
      if (rest === 'none') return state ? { state, none: true } : null; // "estado: none" = back to the wide view
      const [fx = '50%', fy = '50%', z = '2'] = rest.split(/\s+/);
      return state ? { state, fx: parseFloat(fx) / 100, fy: parseFloat(fy) / 100, z: Number(z) } : null;
    }).filter(Boolean);
  }

  // Untransformed box of el in slide coordinates (the offset chain ignores transforms).
  function layoutBox(el, slide) {
    let x = 0;
    let y = 0;
    let n = el;
    while (n && n !== slide) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  }

  function aimCamera(c, slide, instant) {
    if (PRINT) return; // the PDF/handout shows the whole picture, not the close-up
    const states = (slide.dataset.state || '').split(/\s+/);
    const shot = c.shots.filter((sh) => states.includes(sh.state)).pop();
    let to = 'none';
    let z = 1;
    if (shot && !shot.none) {
      const b = layoutBox(c.el, slide);
      z = shot.z;
      const tx = W / 2 - b.x - z * shot.fx * b.w;
      const ty = H / 2 - b.y - z * shot.fy * b.h;
      to = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${z})`;
    }
    if ((c.to || 'none') === to) return;
    const from = c.to || 'none';
    const fromZ = c.z || 1;
    c.to = to;
    c.z = z;
    c.el.style.transformOrigin = '0 0';
    c.el.style.transform = to === 'none' ? '' : to;
    c.el.style.setProperty('--sx-zoom', String(z));
    c.el.classList.toggle('sx-dived', z !== 1);
    if (c.anim) c.anim.cancel();
    if (instant || REDUCED || PRINT) return;
    // A camera move: slow in, slow out, long enough to read as travel rather than a jump.
    c.anim = c.el.animate(
      [{ transform: from, '--sx-zoom': fromZ }, { transform: to, '--sx-zoom': z }],
      { duration: Number(c.el.dataset.cameraDuration || 1300), easing: EASE.inOut },
    );
  }

  function applyTrack(el, prop, value, instant) {
    if (prop.startsWith('--')) {
      el.style.setProperty(prop, value);
    } else if (prop === 'currentTime' && el instanceof HTMLMediaElement) {
      seekVideo(el, Number(value), instant);
    } else if (prop === 'class') {
      const prev = el.dataset.sxTrackClass;
      if (prev) prev.split(/\s+/).filter(Boolean).forEach((c) => el.classList.remove(c));
      value.split(/\s+/).filter(Boolean).forEach((c) => el.classList.add(c));
      el.dataset.sxTrackClass = value;
    } else {
      el.setAttribute(prop, value);
    }
  }

  // ---------------------------------------------------------------- data table: focus by step
  // <table class="sx-table" data-focus="|r2|r3 r4|c3|r2c3">: one value per step, | separated
  // (like data-values): rN = body row N, cN = column N (1-based, counting colspan, header
  // included), rNcM = one cell; several tokens = several at once; empty = no focus. The table
  // gets .has-focus (the rest is quieted by CSS) and the focused rows/cells .is-focus.
  function tableFocus(t, s) {
    const vals = t.dataset.focus.split('|');
    const spec = (vals[Math.min(s, vals.length - 1)] || '').trim();
    const rows = $$(':scope > tbody > tr', t);
    const cellAt = (tr, c) => {
      let x = 0;
      for (const cell of Array.from(tr.cells)) { x += cell.colSpan || 1; if (x >= c) return cell; }
      return null;
    };
    $$('.is-focus', t).forEach((e) => e.classList.toggle('is-focus', false));
    let any = false;
    spec.split(/\s+/).filter(Boolean).forEach((tok) => {
      const k = /^(?:r(\d+))?(?:c(\d+))?$/i.exec(tok);
      if (!k || (!k[1] && !k[2])) return;
      const r = Number(k[1] || 0);
      const c = Number(k[2] || 0);
      const mark = (e) => { if (e) { e.classList.add('is-focus'); any = true; } };
      if (r && !c) mark(rows[r - 1]);
      else if (c && !r) $$('tr', t).forEach((tr) => mark(cellAt(tr, c)));
      else if (rows[r - 1]) mark(cellAt(rows[r - 1], c));
    });
    t.classList.toggle('has-focus', any);
  }

  // ---------------------------------------------------------------- carousel & reel
  function setWidget(w, s) {
    const n = w._sxItems.length;
    const k = Math.max(0, Math.min(n - 1, s));
    w.style.setProperty('--i', String(k));
    w._sxItems.forEach((it, j) => it.classList.toggle(w.classList.contains('sx-reel') ? 'is-current' : 'is-front', j === k));
    if (w._sxBar) w._sxBar.forEach((b, j) => b.classList.toggle('is-on', j <= k));
  }

  // ---------------------------------------------------------------- chapter video
  // Step s = chapter s playing (it stops at its end). A click in the middle of a chapter skips
  // to the start of the next one; going back parks at the start of that chapter. In the PDF the
  // poster stays.
  function chapterGo(v, s, instant) {
    const b = v._sxChapters;
    const prev = v._sxSeg || 0;
    v._sxSeg = s;
    if (PRINT) return;
    if (v._sxRaf) cancelAnimationFrame(v._sxRaf);
    v.pause();
    const go = () => {
      if (s === 0) { v.currentTime = b[0]; return; }
      v.currentTime = b[s - 1];
      if (instant || s < prev) return;
      const end = Math.min(b[s], (v.duration || b[s]) - 0.04);
      v.play().catch(() => {});
      const watch = () => {
        if (v.currentTime >= end - 0.02 || v.ended) { v.pause(); return; }
        v._sxRaf = requestAnimationFrame(watch);
      };
      v._sxRaf = requestAnimationFrame(watch);
    };
    if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
  }

  function setupChapters() {
    model.forEach((m) => {
      if (!m.chapters.length) return;
      const v = m.chapters[0];
      $$('[data-chapter-go]', m.slide).forEach((el) => el.addEventListener('click', () => {
        const k = Number(el.dataset.chapterGo);
        if (m.index !== current) return;
        v._sxSeg = k - 1;                      // forward: play chapter k from its start
        step = Math.min(k, m.steps);
        setSlideState(m, step, false);
        applyStepEffects(m, step, false);
        updateUI();
      }));
      $$('[data-sound]', m.slide).forEach((btn) => btn.addEventListener('click', () => {
        v.muted = !v.muted;
        btn.setAttribute('aria-pressed', String(!v.muted));
        btn.blur();                            // Space and arrows keep driving the slides
      }));
    });
  }

  // Forward: play at natural speed and stop on the mark (smooth with any encoding).
  // Backward: scrub frame by frame (smoothest with all-intra video, see visuals.md).
  function seekVideo(v, t, instant) {
    if (v._sxRaf) cancelAnimationFrame(v._sxRaf);
    v.pause();
    const ready = () => v.readyState >= 1;
    const go = () => {
      const target = Math.min(t, (v.duration || t) - 0.04);
      if (instant || REDUCED || PRINT) { v.currentTime = target; return; }
      const from = v.currentTime;
      if (target > from + 0.01) {
        v.playbackRate = Number(v.dataset.rate || 1);
        v.play().catch(() => { v.currentTime = target; });
        const watch = () => {
          if (v.currentTime >= target - 0.02 || v.ended) { v.pause(); v.currentTime = target; return; }
          v._sxRaf = requestAnimationFrame(watch);
        };
        v._sxRaf = requestAnimationFrame(watch);
      } else if (target < from - 0.01) {
        const dur = Math.min(1600, Math.max(400, (from - target) * 700));
        const start = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - start) / dur);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          v.currentTime = from + (target - from) * e;
          if (k < 1) v._sxRaf = requestAnimationFrame(tick);
        };
        v._sxRaf = requestAnimationFrame(tick);
      }
    };
    if (ready()) go(); else v.addEventListener('loadedmetadata', go, { once: true });
  }

  // ---------------------------------------------------------------- pointer: parallax & scrub
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, last: 0 };
  let pointerLoop = 0;
  function onPointerMove(e) {
    const r = deck.getBoundingClientRect();
    pointer.tx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    pointer.ty = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    pointer.last = performance.now();
  }
  let pointerPrev = 0;
  function pointerTick(now) {
    pointerLoop = requestAnimationFrame(pointerTick);
    const dt = Math.min(0.1, pointerPrev ? (now - pointerPrev) / 1000 : 0.016);
    pointerPrev = now;
    const slide = slides[current];
    if (!slide) return;
    const layers = slide._sxDepth || (slide._sxDepth = $$('[data-depth]', slide));
    const scrubs = slide._sxScrub || (slide._sxScrub = $$('video[data-scrub="pointer"]', slide));
    const spot = slide.classList.contains('sx-spotlight');
    if (!layers.length && !scrubs.length && !spot) return;
    // Idle: a slow drift so the scene keeps breathing when nobody touches the mouse.
    if (now - pointer.last > 2500) {
      pointer.tx = Math.sin(now / 3200) * 0.18;
      pointer.ty = Math.cos(now / 4100) * 0.1;
    }
    // Frame-rate independent smoothing (same feel at 60 and 120 Hz), time constant ~0.27 s.
    const k = 1 - Math.exp(-dt / 0.27);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    if (spot) {
      slide.style.setProperty('--sx-mx', `${((pointer.x + 0.5) * 100).toFixed(2)}%`);
      slide.style.setProperty('--sx-my', `${((pointer.y + 0.5) * 100).toFixed(2)}%`);
    }
    layers.forEach((el) => {
      const d = Number(el.dataset.depth);
      const range = Number(el.dataset.range || 60);
      el.style.transform = `translate3d(${(-pointer.x * d * range).toFixed(2)}px, ${(-pointer.y * d * range).toFixed(2)}px, 0) scale(${1 + Math.abs(d) * 0.06})`;
    });
    scrubs.forEach((v) => {
      if (!v.duration) return;
      const axis = v.dataset.axis === 'y' ? pointer.y : pointer.x;
      const target = (axis + 0.5) * (v.duration - 0.05);
      if (Math.abs(v.currentTime - target) > 0.03 && !v.seeking) v.currentTime = target;
    });
  }

  // ---------------------------------------------------------------- 3D scenes (Three.js, on demand)
  // Local copy first (engine/vendor/three.src.js: works offline, in the classroom), then the CDN.
  // A deck can point elsewhere with <main class="sx-deck" data-three="module url">.
  const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
  const sceneDefs = new Map();
  const sceneInstances = [];
  let threeModule = null;
  let threeLoading = null;
  let sceneLoop = 0;

  function loadThree() {
    if (threeModule) return Promise.resolve(threeModule);
    if (!threeLoading) {
      // Module source as a string (vendor/three.src.js, a classic script) imported from a Blob:
      // module scripts cannot load from file://, a Blob can — the deck works offline.
      const fromSource = () => {
        const url = URL.createObjectURL(new Blob([window.SLIDEX_THREE_SRC], { type: 'text/javascript' }));
        return import(url);
      };
      const viaScript = () => new Promise((resolve, reject) => {
        if (window.SLIDEX_THREE_SRC) { resolve(); return; }
        const tag = document.createElement('script');
        tag.src = `${ENGINE_DIR}vendor/three.src.js`;
        tag.onload = resolve;
        tag.onerror = reject;
        document.head.appendChild(tag);
      }).then(fromSource);
      const loaders = [
        window.SLIDEX_THREE_SRC && fromSource,
        deck.dataset.three && (() => import(deck.dataset.three)),
        ENGINE_DIR && viaScript,
        () => import(THREE_CDN),
      ].filter(Boolean);
      const tryNext = (i) => loaders[i]().catch((err) => {
        if (i + 1 < loaders.length) return tryNext(i + 1);
        throw err;
      });
      threeLoading = tryNext(0).then((m) => { threeModule = m; return m; }).catch((err) => {
        console.warn('[slidex] Three.js não carregou:', err);
        return null;
      });
    }
    return threeLoading;
  }

  function registerScene(name, setup) {
    sceneDefs.set(name, setup);
    if (threeModule) initScenes();
    else if ($$(`[data-scene="${name}"]`).length) loadThree().then(initScenes);
  }

  function initScenes() {
    if (!threeModule) return;
    const THREE = threeModule;
    $$('[data-scene]').forEach((host) => {
      if (host._sxScene || !sceneDefs.has(host.dataset.scene)) return;
      const slide = host.closest('.sx-slide');
      const global = !slide;
      const canvas = host.tagName === 'CANVAS' ? host : host.appendChild(document.createElement('canvas'));
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: PRINT });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 200);
      const inst = {
        host, slide, renderer, scene, camera, THREE, global,
        frames: [], steps: [], enters: [], slideFns: [], poseFns: [], labels: [], key: '', step: 0, t0: performance.now(), visible: false,
        css: (name) => getComputedStyle(slide || deck).getPropertyValue(name).trim(),
      };
      const api = {
        THREE, scene, camera, renderer, canvas, host,
        pointer, // smoothed pointer, -0.5..0.5
        css: inst.css,
        color: (name) => new THREE.Color(inst.css(name) || '#888'),
        onFrame: (fn) => inst.frames.push(fn), // fn(t seconds, now ms, dt seconds)
        // Frame-rate independent approach to a target: x = damp(x, target, 0.3, dt).
        damp: (x, target, tau, dt) => target + (x - target) * Math.exp(-dt / Math.max(tau, 1e-4)),
        reduced: REDUCED,
        onStep: (fn) => inst.steps.push(fn),
        // fn(instant): the slide was just entered (instant = no entrance motion: jump, print, reduced)
        onEnter: (fn) => inst.enters.push(fn),
        // Persistent world only: fn({ index, slide, step, instant, opening }) on every slide or step
        // change. opening = the deck was just opened (or Slidex.goto(0, { opening: true })): play
        // the cover's entrance even if the shot did not change.
        onSlide: (fn) => inst.slideFns.push(fn),
        // ?print QA only: fn(pose) puts the camera at an extreme of its live motion (idle orbit and
        // pointer), fn(null) puts it back. pose = { giro: ±1 (sin of the orbit), x: ±0.5, y: ±0.5
        // (pointer), name }. The engine stages one QA still per pose (img.sx-world-qa[data-pose]),
        // so text the object only reaches live, by orbiting, is caught too.
        onPose: (fn) => inst.poseFns.push(fn),
        get step() { return inst.step; },
        get print() { return PRINT; },
        // Declare how long the motion just started lasts (seconds), for QA timing.
        busy: (sec) => busy(sec * 1000),
        // HTML label pinned to a 3D object: label(el, object3D, { offset: [x, y, z], world, px }).
        // offset is in the OBJECT's own axes (it turns and scales with it: on a lathe piece laid
        // down with rotation.z, "up" [0, 1, 0] points sideways); world: true reads it in WORLD
        // axes from the object's origin (always up = +y); px: [dx, dy] shifts the projected point
        // in slide px. The engine projects the point every frame and sets el's left/top (slide
        // px) and --sx-label-x/-y; your CSS anchors it (translate, a leader line…). Measured by the
        // lint like any HTML text; put data-on-world + an opaque plate on labels ON the object.
        label: (el, obj, opts = {}) => {
          if (el && obj) inst.labels.push({ el, obj, offset: opts.offset || [0, 0, 0], world: Boolean(opts.world), px: opts.px || [0, 0] });
        },
      };
      host._sxScene = inst;
      sizeScene(inst);
      try { sceneDefs.get(host.dataset.scene)(api); } catch (err) { console.error('[slidex] cena', host.dataset.scene, err); }
      sceneInstances.push(inst);
      if (global) {
        if (PRINT) stageShots(inst);
        else if (opening && current >= 0) flushOpening();
        else if (current >= 0) notifyGlobal(model[current], step, false);
        return;
      }
      const m = model[slides.indexOf(slide)];
      const s = PRINT ? printStep(m) : (slides.indexOf(slide) === current ? step : 0);
      inst.step = s;
      inst.steps.forEach((fn) => fn(s, true));
      if (PRINT || slides.indexOf(slide) === current) inst.enters.forEach((fn) => fn(true));
      renderScene(inst, performance.now());
      if (PRINT && inst.labels.length) placeLabels(inst, slide);   // the PDF gets placed labels too
    });
    if (!sceneLoop && !PRINT) sceneLoop = requestAnimationFrame(sceneTick);
  }

  function sizeScene(inst) {
    const w = inst.host.clientWidth || 800;
    const h = inst.host.clientHeight || 450;
    const dpr = Math.min(2, (window.devicePixelRatio || 1) * (PRINT ? 1 : Math.max(scale, 0.5)));
    inst.renderer.setPixelRatio(dpr);
    inst.renderer.setSize(w, h, false);
    inst.camera.aspect = w / h;
    inst.camera.updateProjectionMatrix();
  }

  // dt is capped at 0.1 s live (a tab that was hidden comes back without a jump). Under the QA
  // clock of frames.mjs (window.__sxClock) time is virtual: performance.now and the frame
  // callbacks advance in exact 1/60 s steps however slow the GPU is, so 3D moves at real speed in
  // the frames; while it steps (lazy) the scene runs onFrame without drawing, and
  // Slidex.renderNow() draws the frame that is captured.
  const qaLazy = () => !PRINT && Boolean(window.__sxClock && window.__sxClock.lazy);
  function renderScene(inst, now) {
    const t = (now - inst.t0) / 1000;
    const dt = Math.min(0.1, inst.last ? Math.max(0, now - inst.last) / 1000 : 1 / 60);
    inst.last = now;
    inst.frames.forEach((fn) => fn(t, now, dt));
    if (qaLazy()) { inst.dirty = true; return; }
    drawScene(inst);
  }
  function drawScene(inst) {
    inst.dirty = false;
    inst.renderer.render(inst.scene, inst.camera);
    if (inst.labels.length && !PRINT) placeLabels(inst, inst.global ? slides[current] : inst.slide);
  }
  function renderNow() { sceneInstances.forEach((inst) => { if (inst.dirty) drawScene(inst); }); }

  let labelV;
  let labelW;
  function placeLabels(inst, slide) {
    if (!slide) return;
    const T = inst.THREE;
    labelV = labelV || new T.Vector3();
    labelW = labelW || new T.Vector3();
    const W = slide.offsetWidth || 1920;
    const H = slide.offsetHeight || 1080;
    const box = inst.global ? null : inst.host;
    inst.labels.forEach((l) => {
      if (!slide.contains(l.el)) return;
      l.obj.updateWorldMatrix(true, false);
      if (l.world) labelV.setFromMatrixPosition(l.obj.matrixWorld).add(labelW.set(...l.offset));
      else labelV.set(...l.offset).applyMatrix4(l.obj.matrixWorld);
      labelV.project(inst.camera);
      // NDC → px of the canvas → px of the slide (a scene inside a slide is offset by its host).
      const cw = box ? box.offsetWidth : W;
      const ch = box ? box.offsetHeight : H;
      let x = (labelV.x + 1) / 2 * cw + l.px[0];
      let y = (1 - labelV.y) / 2 * ch + l.px[1];
      if (box) { let n = box; while (n && n !== slide) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } }
      // x/y are slide px; if the label sits in a positioned wrapper (any `position: relative`
      // child of the slide is one), subtract the wrapper's offset so left/top land right.
      for (let n = l.el.offsetParent; n && n !== slide && slide.contains(n); n = n.offsetParent) { x -= n.offsetLeft; y -= n.offsetTop; }
      l.el.style.left = `${x.toFixed(1)}px`;
      l.el.style.top = `${y.toFixed(1)}px`;
      l.el.style.setProperty('--sx-label-x', `${x.toFixed(1)}px`);
      l.el.style.setProperty('--sx-label-y', `${y.toFixed(1)}px`);
      l.el.classList.toggle('sx-label-behind', labelV.z > 1);
    });
  }

  function sceneTick(now) {
    sceneLoop = requestAnimationFrame(sceneTick);
    sceneInstances.forEach((inst) => {
      const live = inst.global
        ? slides.some((sl) => sl.hasAttribute('data-world') && (sl.classList.contains('sx-active') || sl.classList.contains('sx-leaving')))
        : inst.slide.classList.contains('sx-active') || inst.slide.classList.contains('sx-leaving');
      if (live) renderScene(inst, now);
    });
  }

  // The persistent world hears where the presentation is.
  function notifyGlobal(m, s, instant, isOpening = false) {
    sceneInstances.forEach((inst) => {
      if (!inst.global) return;
      const key = `${m.index}:${s}`;
      if (inst.key === key && !isOpening) return;
      inst.key = key;
      inst.slideFns.forEach((fn) => fn({ index: m.index, slide: m.slide, step: s, instant: Boolean(instant || REDUCED), opening: isOpening }));
    });
  }

  // The deck's opening reaches the world once, whenever the world is ready (Three.js loads after
  // the first goto): the cover's shot plays its entrance — except in print, under reduced motion,
  // or when the URL jumps straight to another slide/step (#7).
  let opening = null; // { instant } while the opening has not reached the world
  function flushOpening() {
    if (!opening || current < 0 || !sceneInstances.some((inst) => inst.global)) return;
    const { instant } = opening;
    opening = null;
    notifyGlobal(model[current], step, instant, true);
  }

  // PDF/QA: there is no world behind printed pages, so each data-world slide gets a still
  // of its own shot (img.sx-world-shot: the printed step) as its first child. For the pixel QA,
  // every step of the slide also gets a smaller hidden still (img.sx-world-qa[data-step="k"]),
  // plus one per extreme pose of the live camera when the scene declares api.onPose — text the
  // object covers at step 1, or only while orbiting, is invisible in the printed still.
  // Copies made by data-print="passos" get their own printed step (data-print-step) and no QA
  // stills (the original slide carries them for all steps).
  const QA_POSES = [
    { name: 'giro+ y+', giro: 1, x: 0.5, y: 0.5 }, { name: 'giro+ y-', giro: 1, x: 0.5, y: -0.5 },
    { name: 'giro- y+', giro: -1, x: -0.5, y: 0.5 }, { name: 'giro- y-', giro: -1, x: -0.5, y: -0.5 },
  ];
  function stageShots(inst) {
    let now = performance.now();
    // The world host is hidden in print (clientWidth 0 → 800×450 default): render the stills at
    // the slide's own size, so the PDF and the pixel QA get full resolution.
    const W = slides[0].offsetWidth || 1920;
    const H = slides[0].offsetHeight || 1080;
    const size = (w, h) => {
      inst.renderer.setPixelRatio(1);
      inst.renderer.setSize(w, h, false);
      inst.camera.aspect = w / h;
      inst.camera.updateProjectionMatrix();
    };
    const settle = () => { for (let i = 0; i < 3; i++) { now += 16; renderScene(inst, now); } };
    // A still (+ its QA mask: the same frame without floor/shadows/backdrops, objects with
    // userData.fundo = true, so text over the floor is not "text over the object").
    const still = (cls) => {
      const img = new Image();
      img.className = cls;
      img.alt = '';
      img.src = inst.renderer.domElement.toDataURL('image/png');
      const fundo = [];
      inst.scene.traverse((o) => { if (o.userData && o.userData.fundo && o.visible) fundo.push(o); });
      if (fundo.length) {
        fundo.forEach((o) => { o.visible = false; });
        inst.renderer.render(inst.scene, inst.camera);
        img.dataset.qaMask = inst.renderer.domElement.toDataURL('image/png');
        fundo.forEach((o) => { o.visible = true; });
      }
      return img;
    };
    const pose = (p) => inst.poseFns.forEach((fn) => { try { fn(p); } catch (err) { console.error('[slidex] onPose', err); } });
    const frozen = [];
    model.forEach((m) => {
      if (!m.slide.hasAttribute('data-world')) return;
      const ps = printStep(m);
      const qa = [];
      if (!m.slide.hasAttribute('data-print-clone')) {
        size(Math.round(W / 2), Math.round(H / 2));
        for (let k = 0; k <= m.steps; k++) {
          inst.key = '';
          notifyGlobal(m, k, true);
          settle();
          const img = still('sx-world-qa');
          img.dataset.step = String(k);
          qa.push(img);
          if (k !== ps || !inst.poseFns.length) continue;
          QA_POSES.forEach((p) => {
            pose(p);
            settle();
            const pi = still('sx-world-qa');
            pi.dataset.step = String(k);
            pi.dataset.pose = p.name;
            qa.push(pi);
          });
          pose(null);
        }
      }
      size(W, H);
      inst.key = '';
      notifyGlobal(m, ps, true);
      settle();
      const img = still('sx-world-shot');
      placeLabels(inst, m.slide);
      // The labels of this page keep what the scene did to them at THIS still (a label whose
      // opacity follows the world's state): the stills of the next pages run onFrame again and
      // would leave every page with the last page's state.
      inst.labels.forEach((l) => {
        if (m.slide.contains(l.el)) frozen.push([l.el, l.el.getAttribute('style'), l.el.getAttribute('class'), l.el.hidden]);
      });
      qa.forEach((q) => { q.hidden = true; q.setAttribute('aria-hidden', 'true'); });
      m.slide.prepend(img, ...qa);
    });
    frozen.forEach(([el, style, cls, hidden]) => {
      if (style == null) el.removeAttribute('style'); else el.setAttribute('style', style);
      if (cls == null) el.removeAttribute('class'); else el.setAttribute('class', cls);
      el.hidden = hidden;
    });
  }

  function sceneStep(m, s, instant) {
    sceneInstances.forEach((inst) => {
      if (inst.slide !== m.slide || inst.step === s) return;
      inst.step = s;
      inst.steps.forEach((fn) => fn(s, instant));
    });
  }

  window.addEventListener('resize', () => sceneInstances.forEach(sizeScene));

  // ---------------------------------------------------------------- transitions
  // Reduced motion is not zero motion: a short crossfade instead of moving the slide.
  function kindOf(to) {
    return REDUCED ? 'fade' : (to.dataset.transition || deck.dataset.transition || 'fade');
  }

  function slideTransition(from, to, dir) {
    const kind = kindOf(to);
    const d = REDUCED ? 250 : Number(to.dataset.transitionDuration || deck.dataset.transitionDuration || 750);
    const fwd = dir >= 0;
    const opts = { duration: d, easing: EASE.inOut, fill: 'both' };
    let outF;
    let inF;
    switch (kind) {
      case 'none':
        return [null, null, 0];
      case 'slide':
        outF = [{ transform: 'translateX(0)' }, { transform: `translateX(${fwd ? -100 : 100}%)` }];
        inF = [{ transform: `translateX(${fwd ? 100 : -100}%)` }, { transform: 'translateX(0)' }];
        break;
      case 'cover':
        outF = [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0.92)', opacity: 0.4 }];
        inF = [{ transform: `translateY(${fwd ? 100 : -100}%)` }, { transform: 'translateY(0)' }];
        break;
      case 'zoom':
        outF = [{ transform: 'scale(1)', opacity: 1, filter: 'blur(0)' }, { transform: `scale(${fwd ? 1.25 : 0.8})`, opacity: 0, filter: 'blur(8px)' }];
        inF = [{ transform: `scale(${fwd ? 0.8 : 1.25})`, opacity: 0, filter: 'blur(8px)' }, { transform: 'scale(1)', opacity: 1, filter: 'blur(0)' }];
        break;
      case 'blur':
        outF = [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(16px)' }];
        inF = [{ opacity: 0, filter: 'blur(16px)' }, { opacity: 1, filter: 'blur(0)' }];
        break;
      case 'cube': {
        const z = W / 2;
        const a = fwd ? -90 : 90;
        outF = [
          { transform: `translateZ(-${z}px) rotateY(0deg) translateZ(${z}px)`, filter: 'brightness(1)' },
          { transform: `translateZ(-${z}px) rotateY(${a}deg) translateZ(${z}px)`, filter: 'brightness(0.4)' },
        ];
        inF = [
          { transform: `translateZ(-${z}px) rotateY(${-a}deg) translateZ(${z}px)`, filter: 'brightness(0.4)' },
          { transform: `translateZ(-${z}px) rotateY(0deg) translateZ(${z}px)`, filter: 'brightness(1)' },
        ];
        opts.duration = d * 1.2;
        break;
      }
      case 'portal': {
        // Dive through an element of the current slide (data-portal) — a lens, a window,
        // a circle — and the next slide opens out of it.
        const deckRect = deck.getBoundingClientRect();
        const portal = (fwd ? from : to).querySelector('[data-portal]');
        let cx = W / 2;
        let cy = H / 2;
        let r0 = 0;
        if (portal) {
          const pr = portal.getBoundingClientRect();
          const k = screenScale();
          cx = (pr.left + pr.width / 2 - deckRect.left) / k;
          cy = (pr.top + pr.height / 2 - deckRect.top) / k;
          r0 = Math.min(pr.width, pr.height) / 2 / k;
        }
        const r1 = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40;
        const at = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
        const zoom = Math.max(2, r1 / Math.max(r0, 60));
        opts.duration = d * 1.4;
        opts.easing = 'cubic-bezier(0.7, 0, 0.2, 1)';
        if (fwd) {
          outF = [
            { transformOrigin: at, transform: 'scale(1)', filter: 'blur(0)' },
            { transformOrigin: at, transform: `scale(${zoom.toFixed(2)})`, filter: 'blur(6px)' },
          ];
          inF = [
            { clipPath: `circle(${r0.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(0.6)' },
            { clipPath: `circle(${r1.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(1)' },
          ];
          to.style.zIndex = '2';
        } else {
          // Going back: the current slide shrinks into the portal of the previous one.
          outF = [
            { clipPath: `circle(${r1.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(1)' },
            { clipPath: `circle(${r0.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(0.6)' },
          ];
          inF = [
            { transformOrigin: at, transform: `scale(${zoom.toFixed(2)})`, filter: 'blur(6px)' },
            { transformOrigin: at, transform: 'scale(1)', filter: 'blur(0)' },
          ];
          from.style.zIndex = '2';
        }
        break;
      }
      case 'fade':
      default:
        outF = [{ opacity: 1 }, { opacity: 0 }];
        inF = [{ opacity: 0 }, { opacity: 1 }];
        opts.duration = d * 0.8;
    }
    return [outF, inF, opts];
  }

  function morphPairs(from, to) {
    const pairs = [];
    $$('[data-morph]', to).forEach((el) => {
      const src = from.querySelector(`[data-morph="${CSS.escape(el.dataset.morph)}"]`);
      if (src) pairs.push([src, el]);
    });
    return pairs;
  }

  function finishTransition() {
    if (transition) transition.finish();
  }

  // The persistent world stops rendering behind opaque slides, but its last frame stays on the
  // canvas: hide it unless a data-world slide is on screen, or it shows through every
  // semi-transparent moment between two ordinary slides (the "ghost" of the 3D object).
  function setWorldShown(on) {
    if (PRINT) return;
    $$('.sx-world', deck).forEach((w) => { w.style.visibility = on ? '' : 'hidden'; });
  }

  function runTransition(fromIdx, toIdx, dir) {
    const from = slides[fromIdx];
    const to = slides[toIdx];
    const pairs = REDUCED ? [] : morphPairs(from, to);
    const anims = [];
    let done = false;

    from.classList.add('sx-leaving');
    to.classList.add('sx-active');
    setWorldShown(from.hasAttribute('data-world') || to.hasAttribute('data-world'));

    const finish = () => {
      if (done) return;
      done = true;
      anims.forEach((a) => a.cancel());
      setWorldShown(to.hasAttribute('data-world'));
      from.classList.remove('sx-leaving', 'sx-active');
      from.style.zIndex = '';
      to.style.zIndex = '';
      pairs.forEach(([src, dst]) => {
        src.style.opacity = '';
        delete dst.dataset.morphActive;
        dst.style.position = dst.dataset.sxPos || '';
        dst.style.zIndex = '';
        delete dst.dataset.sxPos;
      });
      transition = null;
    };

    let total = 0;
    if (pairs.length) {
      // Magic-move: old slide fades on top; shared elements fly to their new place.
      const d = Number(to.dataset.transitionDuration || deck.dataset.transitionDuration || 1000);
      total = d;
      from.style.zIndex = '1';
      pairs.forEach(([src, dst]) => {
        const a = src.getBoundingClientRect();
        const b = dst.getBoundingClientRect();
        dst.dataset.morphActive = '1';
        showFinal(dst);
        dst.dataset.sxPos = dst.style.position;
        if (getComputedStyle(dst).position === 'static') dst.style.position = 'relative';
        dst.style.zIndex = '5';
        src.style.opacity = '0';
        const k = screenScale();
        const dx = (a.left - b.left) / k;
        const dy = (a.top - b.top) / k;
        const sx = b.width ? a.width / b.width : 1;
        const sy = b.height ? a.height / b.height : 1;
        anims.push(dst.animate(
          [
            { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
            { transformOrigin: '0 0', transform: 'none' },
          ],
          { duration: d, easing: EASE.inOut }
        ));
      });
      anims.push(from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d * 0.6, easing: EASE.inOut, fill: 'both' }));
    } else {
      let [outF, inF, opts] = slideTransition(from, to, dir);
      // Between two opaque slides a crossfade leaves BOTH half visible mid-way: two texts on
      // top of each other, and whatever is behind (the world's last frame) shows through — the
      // "ghost" of fast navigation. Fade THROUGH the background instead: the old slide leaves,
      // the new one arrives right after, with only a short overlap (blur keeps its blur).
      const through = outF && /^(fade|blur)$/.test(kindOf(to)) && !from.hasAttribute('data-world') && !to.hasAttribute('data-world');
      if (through) {
        const d = opts.duration;
        total = d;
        anims.push(from.animate(outF, { ...opts, duration: d * 0.45, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' }));
        anims.push(to.animate(inF, { ...opts, duration: d * 0.6, delay: d * 0.4, easing: 'cubic-bezier(0, 0, 0.2, 1)' }));
        outF = null;
      }
      if (outF) {
        total = opts.duration;
        // Exits are shorter than entrances for crossfade-like transitions.
        const outDur = /^(fade|blur|zoom)$/.test(kindOf(to)) ? opts.duration * 0.75 : opts.duration;
        anims.push(from.animate(outF, { ...opts, duration: outDur }));
        anims.push(to.animate(inF, opts));
      }
    }

    transition = { finish };
    if (!total) finish();
    else Promise.all(anims.map((a) => a.finished)).then(finish).catch(() => {});
    return total;
  }

  // The step a printed page shows: data-print-step, else the last.
  function printStep(m) {
    const v = m.slide.dataset.printStep;
    return v != null && v !== '' ? Math.max(0, Math.min(m.steps, Number(v))) : m.steps;
  }

  // ---------------------------------------------------------------- busy (QA timing contract)
  // 3D and canvas motion is invisible to document.getAnimations(). Scenes and simulations
  // declare how long the motion they just started lasts — api.busy(seconds) in a scene,
  // Slidex.busy(ms) anywhere — and motion-frames/frames read Slidex.busyFor.
  // Reset on every slide/step change; whoever starts motion declares it again.
  // busy(0) is a declaration too ("this step starts no motion of mine"): QA reads busyDeclared
  // (ms from the click to the end of everything declared, or null when nobody declared).
  // Motion that never ends (a sand-glass that keeps running) is not busy: put data-loop="why"
  // on the canvas (or an ancestor), like a CSS loop.
  let busyUntil = 0;
  let busyMark = 0;
  let busyDecl = null;
  function resetBusy() { busyUntil = 0; busyMark = performance.now(); busyDecl = null; }
  const busy = (ms) => {
    const t = performance.now();
    const d = Math.max(0, Number(ms) || 0);
    busyUntil = Math.max(busyUntil, t + d);
    busyDecl = Math.max(busyDecl || 0, Math.round(t - busyMark + d));
  };

  // ---------------------------------------------------------------- navigation
  function goto(index, opts = {}) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    const { stepTo = 0, instant = false } = opts;
    finishTransition();
    resetBusy();
    // opening: the deck was just opened (boot), or QA replays it (Slidex.goto(0, { opening: true })):
    // no slide transition, the entrance plays, and the world gets its opening.
    const isOpening = current < 0 || Boolean(opts.opening);
    if (index === current && !isOpening) {
      step = Math.min(stepTo, model[index].steps);
      setSlideState(model[index], step, false);
      applyStepEffects(model[index], step, true);
      updateUI();
      return;
    }
    const prev = current;
    const dir = prev < 0 ? 1 : Math.sign(index - prev);
    current = index;
    step = Math.min(stepTo, model[index].steps);

    const m = model[index];
    if (prev >= 0) $$('video', slides[prev]).forEach((v) => { cancelAnimationFrame(v._sxRaf); v.pause(); });
    applyStepEffects(m, step, true, false);
    let delay = 0;
    if (prev >= 0 && !instant && !isOpening) {
      // Hide everything that will animate before the slide becomes visible.
      m.groups.forEach((els) => els.forEach(hide));
      delay = runTransition(prev, index, dir) * 0.45;
    } else {
      slides.forEach((s, i) => s.classList.toggle('sx-active', i === index));
      slides.forEach((s) => s.classList.remove('sx-leaving'));
      setWorldShown(m.slide.hasAttribute('data-world'));
    }
    const animate = !instant && step === 0;
    setSlideState(m, step, animate, delay);
    onEnterSlide(m, !animate);
    if (isOpening) {
      opening = { instant: PRINT || REDUCED || index !== 0 || step > 0 };
      sceneInstances.forEach((inst) => { if (inst.global) inst.key = ''; });
      flushOpening();
    } else {
      opening = null;
      notifyGlobal(m, step, instant);
    }
    updateUI();
    syncHash();
    document.dispatchEvent(new CustomEvent('slidex:change', { detail: { index, step } }));
  }

  function next() {
    const m = model[current];
    if (step < m.steps) {
      finishTransition();
      resetBusy();
      opening = null;
      step += 1;
      playGroup(m, step, 0);
      applyStepEffects(m, step, false);
      updateUI();
      document.dispatchEvent(new CustomEvent('slidex:step', { detail: { index: current, step } }));
    } else if (current < slides.length - 1) {
      goto(current + 1);
    }
  }

  function prev() {
    const m = model[current];
    if (step > 0) {
      (m.groups[step] || []).forEach(hide);
      resetBusy();
      opening = null;
      step -= 1;
      applyStepEffects(m, step, false);
      updateUI();
    } else if (current > 0) {
      goto(current - 1, { stepTo: model[current - 1].steps });
    }
  }

  function syncHash() {
    const h = `#${current + 1}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }

  function readHash() {
    const n = parseInt(location.hash.slice(1), 10);
    return Number.isFinite(n) ? n - 1 : 0;
  }

  // ---------------------------------------------------------------- per-slide hooks
  function onEnterSlide(m, instant) {
    $$('[data-fit]', m.slide).forEach(fitText);
    sceneInstances.forEach((inst) => {
      if (inst.slide === m.slide) inst.enters.forEach((fn) => fn(instant || REDUCED || PRINT));
    });
    $$('video[data-autoplay]', m.slide).forEach((v) => { v.currentTime = 0; v.play().catch(() => {}); });
  }

  function fitText(el) {
    const max = Number(el.dataset.fitMax || parseFloat(getComputedStyle(el).fontSize));
    if (!el.dataset.fitBase) el.dataset.fitBase = String(max);
    let size = Number(el.dataset.fitBase);
    el.style.fontSize = `${size}px`;
    let guard = 60;
    while (guard-- > 0 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && size > Number(el.dataset.fitMin || 22)) {
      size *= 0.94;
      el.style.fontSize = `${size}px`;
    }
  }

  // ---------------------------------------------------------------- UI chrome
  const ui = document.createElement('div');
  ui.className = 'sx-ui';
  ui.innerHTML = `
    <div class="sx-progress"><span></span></div>
    <div class="sx-counter"></div>
    <div class="sx-notes-panel" hidden><div class="sx-notes-head">Notas do apresentador</div><div class="sx-notes-body"></div></div>
    <div class="sx-help" hidden>
      <div class="sx-help-card">
        <strong>Atalhos</strong>
        <dl>
          <dt>→ · Espaço</dt><dd>Avançar</dd>
          <dt>←</dt><dd>Voltar</dd>
          <dt>O</dt><dd>Visão geral</dd>
          <dt>N</dt><dd>Notas</dd>
          <dt>F</dt><dd>Tela cheia</dd>
          <dt>T</dt><dd>Trocar tema</dd>
          <dt>Home · End</dt><dd>Início · Fim</dd>
        </dl>
      </div>
    </div>`;
  if (!PRINT) document.body.appendChild(ui);
  const progressBar = ui.querySelector('.sx-progress span');
  const counter = ui.querySelector('.sx-counter');
  const notesPanel = ui.querySelector('.sx-notes-panel');
  const notesBody = ui.querySelector('.sx-notes-body');
  const help = ui.querySelector('.sx-help');

  function updateUI() {
    if (PRINT) return;
    const m = model[current];
    const totalUnits = model.reduce((s, x) => s + 1 + x.steps, 0) - 1 || 1;
    const doneUnits = model.slice(0, current).reduce((s, x) => s + 1 + x.steps, 0) + step;
    progressBar.style.transform = `scaleX(${doneUnits / totalUnits})`;
    counter.textContent = `${current + 1} / ${slides.length}`;
    notesBody.innerHTML = m.notes ? m.notes.innerHTML : '<em>Sem notas para este slide.</em>';
    root.dataset.slide = String(current + 1);
  }

  // Overview grid with static clones.
  let overview = null;
  function toggleOverview(force) {
    const open = force ?? !overview;
    if (!open) {
      if (overview) overview.remove();
      overview = null;
      return;
    }
    if (overview) return;
    overview = document.createElement('div');
    overview.className = 'sx-overview';
    const k = 0.17;
    slides.forEach((s, i) => {
      const cell = document.createElement('button');
      cell.className = 'sx-thumb' + (i === current ? ' is-current' : '');
      cell.style.width = `${W * k}px`;
      cell.style.height = `${H * k}px`;
      const inner = document.createElement('div');
      inner.className = 'sx-thumb-inner';
      inner.style.transform = `scale(${k})`;
      const clone = s.cloneNode(true);
      clone.classList.add('sx-active', 'sx-static');
      clone.classList.remove('sx-leaving');
      clone.removeAttribute('style');
      $$('[id]', clone).forEach((e) => e.removeAttribute('id'));
      $$('[data-anim="draw"] *', clone).forEach((e) => {
        e.style.strokeDasharray = '';
        e.style.strokeDashoffset = '';
        toggleMarkers(e, true);
      });
      $$('[data-count]', clone).forEach((e) => { e.textContent = formatCount(e, Number(e.dataset.count)); });
      $$('[data-sx-roll]', clone).forEach((e) => setRollFinal(e, true));
      $$('.sx-tiles', clone).forEach((e) => e.remove());
      inner.appendChild(clone);
      cell.appendChild(inner);
      const label = document.createElement('span');
      label.className = 'sx-thumb-label';
      label.textContent = String(i + 1);
      cell.appendChild(label);
      cell.addEventListener('click', () => { toggleOverview(false); goto(i); });
      overview.appendChild(cell);
    });
    // Clones must live inside a deck-like context to inherit theme styles.
    overview.classList.add('sx-deck-context');
    document.body.appendChild(overview);
    overview.querySelector('.is-current')?.scrollIntoView({ block: 'center' });
  }

  function cycleTheme() {
    const list = (root.dataset.themes || '').split(/\s+/).filter(Boolean);
    if (list.length < 2) return;
    const i = list.indexOf(root.dataset.theme);
    root.dataset.theme = list[(i + 1) % list.length];
    toast(`Tema: ${root.dataset.theme}`);
  }

  let toastTimer;
  function toast(msg) {
    let t = ui.querySelector('.sx-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'sx-toast';
      ui.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 1400);
  }

  // ---------------------------------------------------------------- input
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    const key = e.key;
    if (overview && (key === 'Escape' || key === 'o' || key === 'O')) { toggleOverview(false); return; }
    if (!help.hidden && key === 'Escape') { help.hidden = true; return; }
    switch (key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        e.preventDefault(); prev(); break;
      case 'Home': goto(0); break;
      case 'End': goto(slides.length - 1, { stepTo: model[slides.length - 1].steps }); break;
      case 'o': case 'O': toggleOverview(); break;
      case 'n': case 'N': notesPanel.hidden = !notesPanel.hidden; break;
      case 'f': case 'F':
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => {});
        break;
      case 't': case 'T': cycleTheme(); break;
      case '?': help.hidden = !help.hidden; break;
      default: break;
    }
  });

  let touch = null;
  stage.addEventListener('touchstart', (e) => { touch = e.touches[0]; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (!touch) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touch.clientX;
    const dy = t.clientY - touch.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : prev)();
    touch = null;
  });

  window.addEventListener('hashchange', () => {
    const i = readHash();
    if (i !== current) goto(i);
  });

  // 3D tilt following the pointer.
  function setupTilt() {
    if (REDUCED || PRINT) return;
    $$('[data-tilt]').forEach((el) => {
      const max = Number(el.dataset.tilt || 10);
      el.classList.add('sx-tilt');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--sx-rx', `${(-py * max).toFixed(2)}deg`);
        el.style.setProperty('--sx-ry', `${(px * max).toFixed(2)}deg`);
        el.style.setProperty('--sx-gx', `${((px + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty('--sx-gy', `${((py + 0.5) * 100).toFixed(1)}%`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--sx-rx', '0deg');
        el.style.setProperty('--sx-ry', '0deg');
      });
    });
  }

  // KaTeX on demand for .sx-math elements.
  function setupMath() {
    const els = $$('.sx-math');
    if (!els.length) return Promise.resolve();
    const v = '0.16.9';
    const base = `https://cdnjs.cloudflare.com/ajax/libs/KaTeX/${v}`;
    const render = () => els.forEach((el) => {
      const tex = el.dataset.tex || el.textContent;
      el.dataset.tex = tex;
      try {
        window.katex.render(tex, el, { displayMode: !el.classList.contains('sx-inline'), throwOnError: false });
      } catch (_) { /* keep raw TeX */ }
    });
    if (window.katex) { render(); return Promise.resolve(); }
    return new Promise((resolve) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = `${base}/katex.min.css`;
      document.head.appendChild(css);
      const s = document.createElement('script');
      s.src = `${base}/katex.min.js`;
      s.onload = () => { render(); resolve(); };
      s.onerror = () => resolve();
      document.head.appendChild(s);
    });
  }

  // ---------------------------------------------------------------- boot
  const mathReady = setupMath();
  setupTilt();
  setupChapters();

  if (PRINT) {
    slides.forEach((s) => s.classList.add('sx-active', 'sx-static'));
    model.forEach((m) => {
      const ps = printStep(m);
      m.groups.forEach((els, g) => els.forEach((el) => { if (g <= ps) showFinal(el); else el.classList.add('sx-print-hidden'); }));
      applyStepEffects(m, ps, true, false);
      onEnterSlide(m, true);
    });
    current = 0;
  } else {
    fit();
    const start = readHash();
    goto(start, { instant: true });
    if (step === 0) model[current].groups[0].forEach(hide);
    // Play the opening slide's entrance once fonts are ready.
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      root.classList.add('sx-ready');
      if (current === start && step === 0) playGroup(model[current], 0, 150);
    });
    // Parallax, idle drift and pointer scrub are continuous motion: off under reduced motion.
    if (!REDUCED) {
      stage.addEventListener('pointermove', onPointerMove);
      pointerLoop = requestAnimationFrame(pointerTick);
    }
  }

  // Scenes: Three.js loads only when the deck has a [data-scene]. Inline deck scripts
  // register their scenes (Slidex.scene) before the async import resolves.
  const scenesReady = $$('[data-scene]').length
    ? loadThree().then(() => new Promise((r) => setTimeout(r, 30))).then(() => { initScenes(); })
    : Promise.resolve();

  Promise.all([mathReady, scenesReady, document.fonts ? document.fonts.ready : null]).then(() => {
    root.classList.add('sx-loaded');
  });

  // ---------------------------------------------------------------- print copies after the scripts
  // Slidex.onPrintCopy(fn): in ?print, fn({ copy, step, original }) once per copy made by
  // data-print="passos" (copy = the copy's <section>, step = the step it prints), after the
  // deck's scripts ran: draw there what your script draws by id in the original (a ruler, a
  // canvas, a table). Register it while your script runs (top level), not later.
  const printCopyFns = [];
  let printHooksRan = false;
  function callCopyHook(fn) {
    printGroups.forEach((g) => g.copies.forEach((copy) => {
      try { fn({ copy, slide: copy, original: g.original, step: Number(copy.dataset.printStep) }); }
      catch (err) { console.error('[slidex] onPrintCopy', err); }
    }));
  }
  function onPrintCopy(fn) {
    if (!PRINT || typeof fn !== 'function') return;
    printCopyFns.push(fn);
    if (printHooksRan) callCopyHook(fn);
  }
  const stripIds = (root) => root.querySelectorAll('[id]').forEach((e) => { e.dataset.printOf = e.id; e.removeAttribute('id'); });
  // What a script generated inside an id element of the original reaches the copies where that
  // element is still as it was cloned (nobody drew there).
  function syncPrintCopies() {
    printGroups.forEach((g) => g.ids.forEach((r) => {
      const o = g.original.querySelector(`[data-sx-pc="${r.i}"]`);
      // A canvas's drawing is not markup: it is checked below (empty pages), never copied.
      if (!o || r.copyHtml == null || o.tagName === 'CANVAS') return;
      const attrs = drawAttrs(o);
      const changedAttrs = Object.keys(attrs).filter((k) => attrs[k] !== r.attrs[k]);
      const changedHtml = o.innerHTML !== r.html;
      if (!changedHtml && !changedAttrs.length) return;
      let n = 0;
      g.copies.forEach((c) => {
        const x = c.querySelector(`[data-sx-pc="${r.i}"]`);
        if (!x || x.innerHTML !== r.copyHtml) return;
        const xa = drawAttrs(x);
        if (Object.keys(r.attrs).some((k) => xa[k] !== r.attrs[k])) return;
        if (changedHtml) { x.innerHTML = o.innerHTML; stripIds(x); }
        changedAttrs.forEach((k) => x.setAttribute(k, attrs[k]));
        n++;
      });
      if (n && !r.noted) r.noted = printIssue('info', g.original, `#${r.id}: o que o script desenhou no original (por id) foi copiado para ${n} cópia(s) por passo — é o desenho do último passo; se ele muda com o passo, desenhe cada cópia com Slidex.onPrintCopy`);
    }));
  }
  // Ink of a canvas (2D or WebGL with preserveDrawingBuffer), unreadable = assume drawn.
  function inkOf(c) {
    if (!c.width || !c.height) return false;
    try {
      const t = document.createElement('canvas');
      t.width = 192; t.height = 108;
      const x = t.getContext('2d', { willReadFrequently: true });
      x.drawImage(c, 0, 0, t.width, t.height);
      const d = x.getImageData(0, 0, t.width, t.height).data;
      for (let k = 3; k < d.length; k += 4) if (d[k]) return true;
      return false;
    } catch (_) { return true; }
  }
  const tagOf = (e) => {
    const id = e.dataset.printOf || e.id;
    const cls = typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '';
    return `<${e.tagName.toLowerCase()}${id ? `#${id}` : ''}${cls.trim() ? `.${cls.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}>`;
  };
  // The pages of one slide (copies + original) against each other: an element that a script
  // filled in some pages and left as cloned in others, visible there → warn on those pages.
  function checkPrintCopies() {
    const shown = (e) => (e.checkVisibility ? e.checkVisibility({ visibilityProperty: true }) : e.getClientRects().length > 0);
    printGroups.forEach((g) => {
      const pages = [...g.copies, g.original];
      const covered = new Set();
      for (let i = g.pristine.length - 1; i >= 0; i--) {
        if (covered.has(i)) continue;
        const els = pages.map((pg) => pg.querySelector(`[data-sx-pc="${i}"]`));
        if (els.some((e) => !e) || els[0].closest('[data-print-vazio], [data-lint-ignore~="print-copy"]')) continue;
        const filled = els.map((e) => (e.tagName === 'CANVAS' ? inkOf(e) : contentSize(e) !== g.pristine[i]));
        if (!filled.some(Boolean) || filled.every(Boolean)) continue;
        const empty = pages.filter((pg, j) => !filled[j] && shown(els[j]));
        if (!empty.length) continue;
        for (let a = els[0].parentElement; a && a !== g.copies[0]; a = a.parentElement) if (a.dataset.sxPc) covered.add(Number(a.dataset.sxPc));
        const steps = empty.map((pg) => pg.dataset.printStep).join(', ');
        const what = els[0].tagName === 'CANVAS' ? 'canvas' : 'desenho/conteúdo';
        printIssue('warn', empty[0], `${what} ${tagOf(els[pages.length - 1])} sai VAZIO no PDF por passo (passo ${steps}; ${empty.length} de ${pages.length} páginas) e desenhado nas outras: o script não alcança essas cópias (acha o elemento por id ou com querySelector, que pega só o primeiro). Use classe + querySelectorAll (uma instância por slide) ou Slidex.onPrintCopy. Vazio de propósito: data-print-vazio`);
      }
    });
  }
  // CSS that targets an id the copies do not have.
  function checkCssIds() {
    const ids = new Map();
    printGroups.forEach((g) => {
      if (g.original.id) ids.set(g.original.id, g.original);
      g.ids.forEach((r) => ids.set(r.id, g.original));
    });
    if (!ids.size) return;
    const sels = [];
    const walk = (rules) => Array.from(rules || []).forEach((r) => {
      if (r.selectorText) sels.push(r.selectorText);
      if (r.cssRules) walk(r.cssRules);
    });
    Array.from(document.styleSheets).forEach((sh) => { try { walk(sh.cssRules); } catch (_) { /* cross-origin */ } });
    ids.forEach((orig, id) => {
      const re = new RegExp(`#${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`);
      const hit = sels.find((t) => re.test(t));
      if (hit) printIssue('warn', orig, `a regra CSS "${hit.slice(0, 80)}" usa o id #${id}, que as cópias por passo (data-print="passos") não têm: nelas esse estilo some. Use uma classe`);
    });
  }
  let printReady = Promise.resolve();
  if (PRINT) {
    const domReady = document.readyState === 'loading'
      ? new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
    const loaded = document.readyState === 'complete'
      ? Promise.resolve() : new Promise((r) => window.addEventListener('load', r, { once: true }));
    domReady.then(() => {
      printHooksRan = true;
      printCopyFns.forEach(callCopyHook);
      syncPrintCopies();
    });
    printReady = Promise.all([domReady, loaded, mathReady, scenesReady, document.fonts ? document.fonts.ready : null])
      .then(() => new Promise((r) => setTimeout(r, 50)))
      .then(() => {
        try { syncPrintCopies(); checkPrintCopies(); checkCssIds(); } catch (err) { console.error('[slidex] cópias por passo', err); }
      });
  }

  window.Slidex = {
    get index() { return current; },
    get step() { return step; },
    get count() { return slides.length; },
    slides,
    goto: (i, o) => goto(i, o),
    next,
    prev,
    overview: toggleOverview,
    ready: () => Promise.all([mathReady, scenesReady, document.fonts ? document.fonts.ready : null, printReady]),
    scene: registerScene,
    version: VERSION,
    onPrintCopy,
    // ?print: what the engine found in the per-step copies and the steps ([{ level, page, msg }]).
    get printIssues() { return printIssues.slice(); },
    // QA clock (frames.mjs): draw the scenes now with the state their onFrame left.
    renderNow,
    // Canvas simulations: Slidex.busy(ms) when a step starts motion (busy(0): none); QA reads
    // busyFor (ms still to go) and busyDeclared (ms from the click to the declared end; null =
    // nothing declared since the last slide/step change).
    busy,
    get busyFor() { return Math.max(0, Math.round(busyUntil - performance.now())); },
    get busyDeclared() { return busyDecl; },
  };
})();
