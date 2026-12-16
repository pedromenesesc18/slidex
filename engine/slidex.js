/*!
 * Slidex engine 2026.11.28 — runtime for cinematic HTML slide decks.
 * (The version is a date: QA tools compare it, and the file's hash, with the plugin's engine.)
 * Zero dependencies. Slides are authored on a fixed 1920×1080 canvas
 * and scaled to fit any screen.
 *
 * Authoring API (HTML attributes):
 *   <section class="sx-slide" data-transition="fade|slide|cover|zoom|blur|cube|portal|none">
 *   data-transition="particulas|estilhacar|liquido|dobra|tunel|metamorfose|glitch|vidro"
 *                            → WebGL shader between images of the two slides (see "WebGL transitions")
 *   data-anim="fade|rise|drop|left|right|zoom|pop|blur|reveal|wipe|tilt|lock|draw|count|roll|
 *              grow|tiles|words|stagger"
 *   data-delay="ms"  data-duration="ms"
 *   data-step[="n"]          → element appears on the next advance (same n = together)
 *   data-state="name"        → (on a step) adds "name" to the slide's data-state when revealed
 *   data-track="--var|attr|currentTime" data-values="a|b|c"
 *                            → value follows the step (CSS var, attribute, video time)
 *   data-morph="id"          → BRIDGE ELEMENT: the element of two neighbouring slides sharing the
 *                              id IS the transition: it flies from its box to the new one, its two
 *                              looks blended and scaled uniformly (text never stretches), shape
 *                              (radius, background, border, shadow, colour) interpolated, still
 *                              animating; the old slide leaves at once, the new one's rest enters
 *                              as it lands. ← flies back. Options (on the LATER slide's element):
 *     data-morph-curve="arco|arco-baixo|reto [bend]"  path (default reto; bend 0.3)
 *     data-morph-duration="ms"  data-morph-delay="ms"  per pair
 *     data-morph-gap="ms"       (on the slide or the deck) stagger between pairs (default 70)
 *   data-morph-from="id"     → non-consecutive bridge: comes back from [data-morph="id"] of the
 *                              nearest earlier slide (the cover's object in the closing slide)
 *   data-portal              → the "portal" transition dives through this element
 *   data-count="1234"        → animated counter (data-decimals, data-prefix, data-suffix)
 *   data-depth="0.5"         → pointer parallax layer inside .sx-parallax
 *   video[data-scrub="pointer"] → video time follows the pointer (character tracking)
 *   data-scene="name"        → Three.js scene registered with Slidex.scene(name, setup)
 *   <div class="sx-world" data-scene="name"> (child of .sx-deck, outside the slides)
 *                            → ONE persistent 3D world behind the whole deck. Slides with
 *                              data-world are transparent and show it; the scene hears every
 *                              slide/step change (onSlide) and flies its camera between shots.
 *   data-world-ancora[="name"] (an empty box in a data-world slide) → BRIDGE OBJECT: where the
 *                              world's object stands in THIS slide's layout; the scene reads it
 *                              with api.anchor(slide) and places the object with api.fit(box, r)
 *   data-world-fundo="#hex"  → (on data-world slides) the world's backdrop colour; the engine
 *                              eases it from slide to slide (api.background) and prints it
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
 * Keys: → / Space / PgDn next · ← / PgUp prev · R repeat the current step's demonstration ·
 *       Home/End · O overview ·
 *       N notes · F fullscreen · T cycle themes · ? help
 * URL:  #7 opens slide 7 · ?print renders every slide statically (PDF/QA)
 */
(() => {
  'use strict';

  const VERSION = '2026.12.16';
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
  // data-world-fundo="#hex": the colour of the world behind that slide (the CSS paints it in print).
  slides.forEach((sl) => { if (sl.dataset.worldFundo) sl.style.setProperty('--sx-world-fundo', sl.dataset.worldFundo); });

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
    // Entrances (WAAPI) are cancelled; the element's own CSS loops (a spinning part, a pulse) are
    // not: a cancelled CSS animation never restarts, and the element would be frozen when it shows.
    el.getAnimations().forEach((a) => {
      if (typeof CSSAnimation !== 'undefined' && (a instanceof CSSAnimation || a instanceof CSSTransition)) return;
      a.cancel();
    });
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
        // BRIDGE OBJECT (persistent world): the slide says WHERE the object goes, in its own
        // layout. anchor(slide, name?) → the box (slide px, untransformed) of the slide's
        // [data-world-ancora] (or [data-world-ancora="name"]) + its center, or null:
        //   { el, name, x, y, w, h, cx, cy }
        anchor: (s, name) => {
          const sl = s || slides[current];
          if (!sl) return null;
          const el = name ? sl.querySelector(`[data-world-ancora="${CSS.escape(name)}"]`) : sl.querySelector('[data-world-ancora]');
          if (!el) return null;
          const b = layoutBox(el, sl);
          return { el, name: el.dataset.worldAncora || '', x: b.x, y: b.y, w: b.w, h: b.h, cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
        },
        // fit(box, radius, { camera, out }) → the world point where an object of bounding radius
        // `radius` (scene units) centred there is seen at the box's centre, with its diameter
        // ≈ the box's smaller side — for that camera (default: the scene camera as it is now;
        // pass a fixed reference camera when the real one flies). The object flies between the
        // anchors of the slides by damping its position toward fit() of each one.
        fit: (box, radius, o = {}) => {
          const cam = o.camera || camera;
          const out = o.out || new THREE.Vector3();
          if (!box) return out;
          cam.updateMatrixWorld();
          const nx = (box.cx / W) * 2 - 1;
          const ny = 1 - (box.cy / H) * 2;
          const frac = Math.max(1e-3, Math.min(box.w, box.h) / H);
          const dist = radius / (Math.tan((cam.fov * Math.PI) / 360) * frac);
          const dir = new THREE.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
          const fwd = cam.getWorldDirection(new THREE.Vector3());
          return out.copy(cam.position).addScaledVector(dir, dist / Math.max(1e-3, dir.dot(fwd)));
        },
        // Continuous background: data-world-fundo="#hex" on the data-world slides. The engine
        // eases the colour from one slide to the next (instant in print, a jump, reduced motion)
        // and paints it behind the canvas (.sx-world); a scene that paints its own backdrop reads
        // it here every frame (null when no slide declares one).
        get background() { return inst.bg ? inst.bg.cur : null; },
      };
      host._sxScene = inst;
      const fundos = global ? slides.filter((sl) => sl.dataset.worldFundo) : [];
      if (fundos.length) inst.bg = { cur: new THREE.Color(fundos[0].dataset.worldFundo), target: new THREE.Color(fundos[0].dataset.worldFundo) };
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
    if (inst.bg) {
      // the backdrop colour follows the slide (time constant 0.3 s)
      const c = inst.bg.cur;
      const k = 1 - Math.exp(-dt / 0.3);
      c.r += (inst.bg.target.r - c.r) * k;
      c.g += (inst.bg.target.g - c.g) * k;
      c.b += (inst.bg.target.b - c.b) * k;
      if (!PRINT) inst.host.style.backgroundColor = `#${c.getHexString()}`;
    }
    inst.frames.forEach((fn) => fn(t, now, dt));
    if (qaLazy()) { inst.dirty = true; return; }
    drawScene(inst);
  }
  function drawScene(inst) {
    inst.dirty = false;
    inst.renderer.render(inst.scene, inst.camera);
    // a morph flying a copy of this canvas: the copy gets this very frame (a WebGL buffer is only
    // readable right after it is drawn)
    if (inst.mirrors && inst.mirrors.size) inst.mirrors.forEach((c) => copyCanvas(inst.renderer.domElement, c));
    if (inst.labels.length && !PRINT) placeLabels(inst, inst.global ? slides[current] : inst.slide);
  }
  function renderNow() {
    sceneInstances.forEach((inst) => { if (inst.dirty) drawScene(inst); });
    if (glx.active && glx.active.dirty) glDraw(glx.active);
  }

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
      if (inst.bg && m.slide.dataset.worldFundo) {
        inst.bg.target.set(m.slide.dataset.worldFundo);
        if (instant || PRINT || isOpening) inst.bg.cur.copy(inst.bg.target);   // reduced motion keeps the colour fade (no motion)
      }
      inst.slideFns.forEach((fn) => fn({ index: m.index, slide: m.slide, step: s, instant: Boolean(instant || REDUCED), opening: isOpening, replay: replaying }));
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
      inst.steps.forEach((fn) => fn(s, instant, { replay: replaying }));
    });
  }

  window.addEventListener('resize', () => sceneInstances.forEach(sizeScene));

  // ---------------------------------------------------------------- transitions
  // Reduced motion is not zero motion: a short crossfade instead of moving the slide.
  function kindOf(to) {
    if (REDUCED) return 'fade';
    const k = to.dataset.transition || deck.dataset.transition || 'fade';
    return glKindOf(to) ? 'fade' : k;   // a shader transition that cannot run is a fade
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
        // The opening slide grows back to full size by the time the circle reaches its nearest
        // edge: a portal off-centre (a part of a 3D object) never shows the slide's edges inside
        // the circle.
        const edge = Math.min(cx, W - cx, cy, H - cy);
        const pe = Math.min(1, Math.max(0.15, (edge - r0) / Math.max(1, r1 - r0)));
        if (fwd) {
          outF = [
            { transformOrigin: at, transform: 'scale(1)', filter: 'blur(0)' },
            { transformOrigin: at, transform: `scale(${zoom.toFixed(2)})`, filter: 'blur(6px)' },
          ];
          inF = [
            { offset: 0, clipPath: `circle(${r0.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(0.6)' },
            { offset: pe, transformOrigin: at, transform: 'scale(1)' },
            { offset: 1, clipPath: `circle(${r1.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(1)' },
          ];
          to.style.zIndex = '2';
        } else {
          // Going back: the current slide shrinks into the portal of the previous one.
          outF = [
            { offset: 0, clipPath: `circle(${r1.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(1)' },
            { offset: 1 - pe, transformOrigin: at, transform: 'scale(1)' },
            { offset: 1, clipPath: `circle(${r0.toFixed(1)}px at ${at})`, transformOrigin: at, transform: 'scale(0.6)' },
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

  // ---------------------------------------------------------------- morph: the bridge element
  // data-morph="id" on one element of two slides: across that boundary the element IS the
  // transition. It leaves the old slide, flies (straight or in an arc) and becomes the element of
  // the new one, while the rest of the old slide leaves quickly and the rest of the new one enters
  // after it lands. Both looks travel together from box A to box B and blend in flight (the old
  // one fading out, the new one fading in), each scaled UNIFORMLY (text never stretches; text to
  // text follows the font-size ratio). What changes shape is interpolated on a "shell" around them:
  // border-radius, background-color, border, box-shadow, opacity, and the text color: a circle
  // becomes a card, a number becomes a bar. Going back (←) flies the same path in reverse.
  //   data-morph-curve="arco | arco-baixo | reto" [+ bend, e.g. "arco 0.4"]  path of the pair
  //   data-morph-duration="ms"   data-morph-delay="ms"                       per pair
  //   data-morph-gap="ms" (on the later slide or the deck)  stagger between pairs (default 70)
  //   data-morph-from="id"  (non-consecutive) this element comes back from [data-morph="id"] of
  //                         an earlier slide — the cover's object returning at the end — even when
  //                         the slide before is another one; going back (←) it flies home and fades.
  // Options are read on the element of the LATER slide (like data-transition). The element stays
  // alive in flight: it flies as a live copy with its computed styles, whose running CSS/WAAPI/SMIL
  // animations continue from the same instant, and whose canvases (a 3D scene included) are copied
  // every frame from the live source; the destination's infinite animations are put in phase with
  // the source, so it lands at the same angle it left. Reduced motion: a plain crossfade (no flight).
  // A pair inside a step that is not revealed at that moment does not fly. An animated ancestor of
  // the destination (data-anim on its card) shows at once: the element is the entrance.
  const MORPH_SEL = '[data-morph], [data-morph-from]';
  const morphKeys = (el) => [el.dataset.morph, el.dataset.morphFrom].filter(Boolean);
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function cubicBezier(x1, y1, x2, y2) {
    const cx = 3 * x1; const bx = 3 * (x2 - x1) - cx; const ax = 1 - cx - bx;
    const cy = 3 * y1; const by = 3 * (y2 - y1) - cy; const ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t;
    const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0; let hi = 1; let t = x;
      for (let i = 0; i < 10; i++) {
        const e = X(t) - x;
        if (Math.abs(e) < 1e-6) break;
        if (e > 0) hi = t; else lo = t;
        const d = dX(t);
        t = Math.abs(d) > 1e-6 ? t - e / d : (lo + hi) / 2;
        if (t <= lo || t >= hi) t = (lo + hi) / 2;
      }
      return ((ay * t + by) * t + cy) * t;
    };
  }
  const easeInOutFn = cubicBezier(0.65, 0, 0.35, 1);

  // Is el visible at step s of slide model m (not inside a step revealed later)?
  function shownAt(el, m, s) {
    for (let n = el.closest('[data-step]'); n && m.slide.contains(n); n = n.parentElement && n.parentElement.closest('[data-step]')) {
      if (m.groups.findIndex((els) => els.includes(n)) > s) return false;
    }
    return true;
  }
  // Where a data-morph-from element comes from: [data-morph="key"] on the nearest EARLIER slide
  // (the last place the audience saw it), else the first one after.
  function morphOrigin(key, exclude) {
    const at = slides.indexOf(exclude);
    const found = $$(`[data-morph="${CSS.escape(key)}"]`, deck)
      .filter((e) => !exclude.contains(e) && e.closest('.sx-slide') && !e.closest('[data-print-clone]'));
    const before = found.filter((e) => slides.indexOf(e.closest('.sx-slide')) < at);
    return before.length ? before[before.length - 1] : found[0] || null;
  }
  // Pairs between two slides: { src, dst, remote? }. dir < 0 = going back. fromAt/toAt = [model,
  // step] drop elements hidden at that moment (omitted by the shader planner: any pair counts).
  function morphPairs(from, to, dir = 1, fromAt = null, toAt = null) {
    const ok = (el, at) => !at || shownAt(el, at[0], at[1]);
    const fromEls = $$(MORPH_SEL, from).filter((e) => ok(e, fromAt));
    const used = new Set();
    const pairs = [];
    $$(MORPH_SEL, to).filter((e) => ok(e, toAt)).forEach((dst) => {
      const keys = morphKeys(dst);
      const free = fromEls.filter((e) => !used.has(e));
      const src = (dst.dataset.morph && free.find((e) => e.dataset.morph === dst.dataset.morph))
        || free.find((e) => morphKeys(e).some((k) => keys.includes(k)));
      if (src) { used.add(src); pairs.push({ src, dst }); return; }
      if (dir > 0 && dst.dataset.morphFrom) {
        const origin = morphOrigin(dst.dataset.morphFrom, to);
        if (origin) pairs.push({ src: origin, dst, remote: 'in' });
      }
    });
    if (dir < 0) {
      fromEls.forEach((src) => {
        if (used.has(src) || !src.dataset.morphFrom) return;
        const origin = morphOrigin(src.dataset.morphFrom, from);
        if (origin) pairs.push({ src, dst: origin, remote: 'out' });
      });
    }
    return pairs;
  }
  const hasMorph = (A, B) => morphPairs(A, B, 1).length + morphPairs(B, A, -1).length + morphPairs(B, A, 1).length + morphPairs(A, B, -1).length > 0;

  function deckBox(el) {
    const r = el.getBoundingClientRect();
    const d = deck.getBoundingClientRect();
    const k = screenScale();
    return { x: (r.left - d.left) / k, y: (r.top - d.top) / k, w: r.width / k, h: r.height / k };
  }
  const colorAlpha = (c) => {
    if (!c || c === 'transparent') return 0;
    const m = /^rgba?\(([^)]+)\)/.exec(c);
    if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; }
    const s = /\/\s*([\d.]+)(%?)\s*\)$/.exec(c);
    return s ? parseFloat(s[1]) / (s[2] ? 100 : 1) : 1;
  };
  function morphLook(el, box) {
    const cs = getComputedStyle(el);
    const px = (v, ref) => { const n = parseFloat(v) || 0; return /%$/.test(String(v).trim()) ? (n / 100) * ref : n; };
    const corner = (c) => {
      const [rx, ry = rx] = cs.getPropertyValue(`border-${c}-radius`).trim().split(/\s+/);
      return Math.min(px(rx, box.w), px(ry, box.h), Math.min(box.w, box.h) / 2);
    };
    const radius = ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(corner);
    const borderW = cs.borderTopStyle === 'none' ? 0 : parseFloat(cs.borderTopWidth) || 0;
    return {
      bg: cs.backgroundColor, color: cs.color, shadow: cs.boxShadow, opacity: Number(cs.opacity),
      radius, borderW, borderC: cs.borderTopColor, borderS: cs.borderTopStyle,
      clips: cs.overflowX !== 'visible' || cs.overflowY !== 'visible',
      fs: parseFloat(cs.fontSize) || 16, align: cs.textAlign,
      painted: colorAlpha(cs.backgroundColor) > 0.01 || borderW > 0 || (cs.boxShadow && cs.boxShadow !== 'none'),
    };
  }
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const textish = (el) => hasOwnText(el) && !el.querySelector('img, svg, canvas, video');
  const morphSig = (el) => `${el.localName}|${el.innerHTML.replace(/\s+(class|style|id|data-[\w-]+|aria-[\w-]+)="[^"]*"/g, '').replace(/\s+/g, ' ').trim()}`;

  // A live copy of el with its computed styles inlined (selectors of its slide do not reach the
  // overlay), ::before/::after as generated classes, canvases/videos as canvases to mirror.
  const MORPH_SKIP = /^(transition|will-change|cursor|pointer-events|user-select|-webkit-user|caret|scroll-|overscroll|touch-action|-webkit-tap|view-transition|content-visibility|contain-intrinsic|interactivity|field-sizing|speak|position-try|position-visibility|interest|app-region|-webkit-app-region)/;
  function morphStyle(cs, def, parent) {
    let s = '';
    for (let i = 0; i < cs.length; i++) {
      const p = cs[i];
      if (MORPH_SKIP.test(p)) continue;
      const v = cs.getPropertyValue(p);
      if (v === def.get(p) && (NO_INHERIT.test(p) || !parent || v === parent.getPropertyValue(p))) continue;
      if (!NO_INHERIT.test(p) && parent && v === parent.getPropertyValue(p)) continue;
      s += `${p}:${v};`;
    }
    return s;
  }
  function morphClone(el, ctx, rootParentCS) {
    let count = 0;
    const walk = (node, parentCS, isRoot) => {
      if (node.nodeType === 3) return document.createTextNode(node.data);
      if (node.nodeType !== 1 || ++count > 1500) return null;
      const tag = node.localName;
      if (/^(script|style|noscript|template)$/.test(tag) || (node.classList && node.classList.contains('sx-notes'))) return null;
      const cs = getComputedStyle(node);
      if (cs.display === 'none') return null;
      const html = (node.namespaceURI || XHTML) === XHTML;
      const media = html && (tag === 'canvas' || tag === 'video');
      let c;
      if (media) {
        c = document.createElement('canvas');
        c.width = (tag === 'video' ? node.videoWidth : node.width) || 2;
        c.height = (tag === 'video' ? node.videoHeight : node.height) || 2;
        ctx.media.push([node, c]);
      } else {
        c = node.cloneNode(false);
        [...c.attributes].forEach((a) => { if (/^(id|class|style|data-.*|aria-.*|tabindex|contenteditable|autoplay)$/i.test(a.name)) c.removeAttribute(a.name); });
      }
      let style = morphStyle(cs, defaultsFor(node), parentCS);
      if (media) style += `display:${cs.display === 'inline' ? 'inline-block' : cs.display};`;
      c.setAttribute('style', style);
      if (cs.animationName && cs.animationName !== 'none') c.style.animationPlayState = 'running';
      if (html && !media) {
        ['::before', '::after'].forEach((p) => {
          const ps = getComputedStyle(node, p);
          if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') return;
          const cls = `sx-mc${ctx.n++}`;
          c.classList.add(cls);
          ctx.css.push(`.${cls}${p}{${morphStyle(ps, defaultsFor(node, p), cs)}}`);
        });
      }
      ctx.map.push([node, c]);
      if (!media) for (const ch of node.childNodes) { const k = walk(ch, cs, false); if (k) c.appendChild(k); }
      if (isRoot) {
        Object.entries({ position: 'absolute', left: '0px', top: '0px', right: 'auto', bottom: 'auto', margin: '0px', opacity: '1', visibility: 'visible', float: 'none', 'z-index': 'auto' })
          .forEach(([k, v]) => c.style.setProperty(k, v));
      }
      return c;
    };
    return walk(el, rootParentCS, true);
  }
  // Infinite animations of a subtree, by path + name (to put two subtrees in phase).
  function loopAnims(root) {
    const out = [];
    const all = [root, ...root.querySelectorAll('*')];
    all.forEach((el, i) => {
      let list = [];
      try { list = el.getAnimations(); } catch (_) { list = []; }
      list.forEach((a) => {
        const name = a.animationName || a.id || '';
        const timing = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        if (!name || !timing || timing.iterations !== Infinity || a.currentTime == null) return;
        out.push({ key: `${i}|${name}`, name, a });
      });
    });
    return out;
  }
  function phaseLike(dstRoot, srcRoot) {
    const src = loopAnims(srcRoot);
    if (!src.length) return;
    loopAnims(dstRoot).forEach((d) => {
      const s = src.find((x) => x.key === d.key) || src.find((x) => x.name === d.name);
      if (s) { try { d.a.currentTime = s.a.currentTime; } catch (_) { /* segue */ } }
    });
  }
  // The copy continues every animation of the original from the same instant.
  function syncCopy(map) {
    map.forEach(([orig, copy]) => {
      let oa = [];
      try { oa = orig.getAnimations(); } catch (_) { oa = []; }
      const ca = copy.getAnimations();
      oa.forEach((a) => {
        try {
          if (typeof CSSTransition !== 'undefined' && a instanceof CSSTransition) return;
          if (typeof CSSAnimation !== 'undefined' && a instanceof CSSAnimation) {
            const c = ca.find((x) => x.animationName === a.animationName);
            if (c && a.currentTime != null) c.currentTime = a.currentTime;
          } else if (a.effect && a.effect.getKeyframes && !a.effect.pseudoElement && !/^(idle|finished)$/.test(a.playState)) {
            const n = copy.animate(a.effect.getKeyframes(), a.effect.getTiming());
            n.currentTime = a.currentTime;
            n.playbackRate = a.playbackRate;
          }
        } catch (_) { /* segue */ }
      });
      if (orig.localName === 'svg' && orig.getCurrentTime && copy.setCurrentTime && orig.querySelector('animate, animateTransform, animateMotion, set')) {
        try { copy.setCurrentTime(orig.getCurrentTime()); } catch (_) { /* segue */ }
      }
    });
  }
  function copyCanvas(src, dst) {
    try {
      const w = src.tagName === 'VIDEO' ? src.videoWidth : src.width;
      const h = src.tagName === 'VIDEO' ? src.videoHeight : src.height;
      if (!w || !h) return;
      if (dst.width !== w || dst.height !== h) { dst.width = w; dst.height = h; }
      const c2 = dst.getContext('2d');
      c2.clearRect(0, 0, w, h);
      c2.drawImage(src, 0, 0, w, h);
    } catch (_) { /* segue */ }
  }

  // Elements of a slide that are not the bridge (nor contain it): the "rest" that enters after it.
  function morphRest(slide, keep, withAnimated) {
    const out = [];
    const walk = (el) => {
      [...el.children].forEach((c) => {
        if (c.matches('.sx-notes, script, style, template, .sx-world-shot, .sx-world-qa, .sx-morph-layer')) return;
        if (keep.some((k) => c === k)) return;
        if (keep.some((k) => c.contains(k))) { walk(c); return; }
        if (!withAnimated && c.matches('[data-anim], [data-step], [data-count]')) return;
        if (getComputedStyle(c).display === 'none') return;
        out.push(c);
      });
    };
    walk(slide);
    return out;
  }

  // Runs the bridge flight; returns { total, enter } (ms: whole transition, entrance of the rest).
  function runMorph(from, to, dir, pairs, anims, cleanup) {
    const late = dir >= 0 ? to : from;
    const D = Number(late.dataset.transitionDuration || deck.dataset.transitionDuration || 1000);
    const gap = Number(late.dataset.morphGap ?? deck.dataset.morphGap ?? 70);
    const layer = document.createElement('div');
    layer.className = 'sx-morph-layer';
    layer.setAttribute('aria-hidden', 'true');
    deck.appendChild(layer);
    const layerCS = getComputedStyle(layer);
    const ctx = { css: [], n: 0, map: [], media: [] };
    const restoreStyle = new Map();
    const hideReal = (el) => {
      if (!restoreStyle.has(el)) restoreStyle.set(el, [el.style.getPropertyValue('opacity'), el.style.getPropertyPriority('opacity')]);
      el.style.setProperty('opacity', '0', 'important');
    };
    const showReal = (el) => {
      const r = restoreStyle.get(el);
      if (!r) return;
      restoreStyle.delete(el);
      if (r[0]) el.style.setProperty('opacity', r[0], r[1]); else el.style.removeProperty('opacity');
    };
    const hosts = [];
    let flightEnd = 0;
    // Measure everything first (one layout read), then build.
    const plan = pairs.map((pair, i) => {
      const { src, dst } = pair;
      const later = dir >= 0 ? dst : src;
      const other = dir >= 0 ? src : dst;
      const opt = (k) => later.dataset[k] ?? other.dataset[k];
      if (pair.remote !== 'out') {
        dst.dataset.morphActive = '1';
        showFinal(dst);
        // an animated ancestor (data-anim on the card) appears at once: the element is the entrance
        for (let n = dst.parentElement; n && n !== to; n = n.parentElement) {
          if (n.matches('[data-anim], [data-count]') && !n.closest('[data-step]:not(.sx-in)')) { n.dataset.morphActive = '1'; showFinal(n); hosts.push(n); }
        }
      }
      const a = deckBox(src);
      const b = deckBox(dst);
      return {
        pair, a, b, i,
        la: morphLook(src, a), lb: morphLook(dst, b),
        dur: Math.max(120, Number(opt('morphDuration') || D)),
        delay: Math.max(0, Number(opt('morphDelay') || 0)) + i * gap,
        curve: String(opt('morphCurve') || 'reto').trim().split(/\s+/),
        same: morphSig(src) === morphSig(dst),
        text: textish(src) && textish(dst),
        natA: { w: src.offsetWidth || a.w, h: src.offsetHeight || a.h },
        natB: { w: dst.offsetWidth || b.w, h: dst.offsetHeight || b.h },
      };
    });
    plan.forEach((p) => { if (p.pair.remote !== 'out') phaseLike(p.pair.dst, p.pair.src); });
    const css = document.createElement('style');
    layer.appendChild(css);
    plan.forEach((p) => {
      const { pair, a, b, la, lb, dur, delay } = p;
      const { src, dst, remote } = pair;
      flightEnd = Math.max(flightEnd, delay + dur);
      const container = la.painted || lb.painted;
      const clip = container && (la.clips || lb.clips || la.radius.some((r) => r > 0.5) || lb.radius.some((r) => r > 0.5));
      const shell = document.createElement('div');
      shell.className = 'sx-morph-shell';
      if (clip) shell.style.overflow = 'hidden';
      const mapA = ctx.map.length;
      const cA = morphClone(src, ctx, layerCS);
      const mapB = ctx.map.length;
      const cB = morphClone(dst, ctx, layerCS);
      if (!cA || !cB) { shell.remove(); return; }
      if (container) {
        [cA, cB].forEach((c) => {
          c.style.backgroundColor = 'transparent';
          c.style.boxShadow = 'none';
          c.style.borderColor = 'transparent';
          if (!c.style.backgroundImage || c.style.backgroundImage === 'none') c.style.borderRadius = '0px';   // an image keeps its shape
        });
      }
      const wrap = (c, nat) => {
        const w = document.createElement('div');
        w.className = 'sx-morph-content';
        w.style.width = `${nat.w}px`;
        w.style.height = `${nat.h}px`;
        w.appendChild(c);
        return w;
      };
      const wA = wrap(cA, p.natA);
      const wB = wrap(cB, p.natB);
      shell.append(wB, wA);
      layer.appendChild(shell);
      p.map = [ctx.map.slice(mapA, mapB), ctx.map.slice(mapB)];
      p.shell = shell; p.cA = cA; p.cB = cB; p.wA = wA; p.wB = wB; p.container = container;
      if (remote !== 'in') hideReal(src);
      if (remote !== 'out') hideReal(dst);
    });
    css.textContent = ctx.css.join('\n');
    // keep the copies alive: animations in phase, canvases mirrored
    plan.forEach((p) => { if (p.map) { syncCopy(p.map[0]); syncCopy(p.map[1]); } });
    const mirrors = [];
    ctx.media.forEach(([orig, copy]) => {
      const inst = orig.tagName === 'CANVAS' ? sceneInstances.find((s) => s.renderer && s.renderer.domElement === orig) : null;
      if (inst) {
        try { drawScene(inst); } catch (_) { /* segue */ }
        (inst.mirrors = inst.mirrors || new Set()).add(copy);
        cleanup.push(() => inst.mirrors.delete(copy));
      } else mirrors.push([orig, copy]);
      copyCanvas(orig, copy);
    });
    if (mirrors.length) {
      let raf = 0;
      const tick = () => { mirrors.forEach(([o, c]) => copyCanvas(o, c)); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      cleanup.push(() => cancelAnimationFrame(raf));
    }

    // the flights
    const N = 36;
    plan.forEach((p) => {
      if (!p.shell) return;
      const { a, b, la, lb, dur, delay, pair } = p;
      const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
      const cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      let ctl = null;
      const kind = p.curve[0];
      if (/^arco/.test(kind)) {
        const dx = cb.x - ca.x; const dy = cb.y - ca.y;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          let nx = dy / len; let ny = -dx / len;                   // a normal of the chord…
          const up = kind !== 'arco-baixo';
          if (Math.abs(ny) > 0.05 ? (ny > 0) === up : (nx > 0) === ((ca.x + cb.x) / 2 > W / 2)) { nx = -nx; ny = -ny; }   // …upward (or toward the centre)
          const bend = Number(p.curve[1]) || 0.3;
          ctl = { x: (ca.x + cb.x) / 2 + nx * len * bend, y: (ca.y + cb.y) / 2 + ny * len * bend };
        }
      }
      // uniform scale of the contents: font-size ratio (text) or fit (everything else)
      const k = Math.max(0.02, p.text ? lb.fs / la.fs : Math.min(b.w / Math.max(a.w, 1), b.h / Math.max(a.h, 1)));
      const ax = p.container ? 0.5 : (/^(left|start|-webkit-left|justify)$/.test(lb.align) ? 0 : /^(right|end|-webkit-right)$/.test(lb.align) ? 1 : 0.5);
      const ay = 0.5;
      const opA = (t) => {
        if (pair.remote === 'in') return sstep(0, 0.18, t) * (1 - sstep(0.32, 0.62, t));
        return p.same ? 1 - sstep(0.3, 0.9, t) : 1 - sstep(0.06, 0.42, t);
      };
      const opB = (t) => (p.same && pair.remote !== 'in' ? sstep(0, 0.22, t) : sstep(0.28, 0.68, t));
      const shellOp = (t, e) => lerp(la.opacity, lb.opacity, e)
        * (pair.remote === 'in' ? sstep(0, 0.18, t) : 1)
        * (pair.remote === 'out' ? 1 - sstep(0.55, 1, t) : 1);
      const geo = []; const fa = []; const fb = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const e = easeInOutFn(t);
        let cx; let cy;
        if (ctl) { const u = 1 - e; cx = u * u * ca.x + 2 * u * e * ctl.x + e * e * cb.x; cy = u * u * ca.y + 2 * u * e * ctl.y + e * e * cb.y; } else { cx = lerp(ca.x, cb.x, e); cy = lerp(ca.y, cb.y, e); }
        const w = lerp(a.w, b.w, e); const h = lerp(a.h, b.h, e);
        geo.push({ offset: t, left: `${(cx - w / 2).toFixed(2)}px`, top: `${(cy - h / 2).toFixed(2)}px`, width: `${w.toFixed(2)}px`, height: `${h.toFixed(2)}px`, opacity: shellOp(t, e).toFixed(4) });
        // contents follow the shell (a container fills it all the way); text follows the font ratio
        const sA = p.text ? Math.pow(k, e) : Math.min(w / Math.max(a.w, 1), h / Math.max(a.h, 1));
        const tf = (s) => `translate(${-ax * 100}%, ${-ay * 100}%) scale(${s.toFixed(5)})`;
        fa.push({ offset: t, transform: tf(sA), opacity: opA(t).toFixed(4) });
        fb.push({ offset: t, transform: tf(sA / k), opacity: opB(t).toFixed(4) });
      }
      const timing = { duration: dur, delay, easing: 'linear', fill: 'both' };
      [p.wA, p.wB].forEach((w) => { w.style.left = `${ax * 100}%`; w.style.top = `${ay * 100}%`; w.style.transformOrigin = `${ax * 100}% ${ay * 100}%`; });
      const flight = p.shell.animate(geo, timing);
      anims.push(flight, p.wA.animate(fa, timing), p.wB.animate(fb, timing));
      const look = { duration: dur, delay, easing: EASE.inOut, fill: 'both' };
      if (p.container) {
        const r = (l) => l.radius.map((x) => `${x.toFixed(1)}px`).join(' ');
        const sh = (l) => (l.shadow && l.shadow !== 'none' ? l.shadow : 'none');
        const bw = Math.max(la.borderW, lb.borderW);
        p.shell.style.borderStyle = bw ? (lb.borderS !== 'none' ? lb.borderS : la.borderS) : 'none';
        const A = { backgroundColor: la.bg, borderRadius: r(la), boxShadow: sh(la), borderWidth: `${la.borderW}px`, borderColor: la.borderW ? la.borderC : 'transparent' };
        const B = { backgroundColor: lb.bg, borderRadius: r(lb), boxShadow: sh(lb), borderWidth: `${lb.borderW}px`, borderColor: lb.borderW ? lb.borderC : 'transparent' };
        // a shape that only one side has (a number becoming a bar) is painted while the other
        // look is gone, not as a dim box behind it
        const frames = !la.painted ? [{ ...A, offset: 0 }, { ...A, offset: 0.12 }, { ...B, offset: 0.75 }, { ...B, offset: 1 }]
          : !lb.painted ? [{ ...A, offset: 0 }, { ...A, offset: 0.25 }, { ...B, offset: 0.88 }, { ...B, offset: 1 }] : [A, B];
        anims.push(p.shell.animate(frames, look));
      }
      if (la.color !== lb.color) [p.cA, p.cB].forEach((c) => anims.push(c.animate([{ color: la.color }, { color: lb.color }], look)));
      // landing: the real element takes over in the same frame the copy reaches its box
      flight.finished.then(() => {
        if (p.landed) return;
        p.landed = true;
        if (pair.remote !== 'out') showReal(pair.dst);
        p.shell.remove();
      }).catch(() => {});
    });

    // choreography: the old slide leaves at once, short; the new one's rest enters as it lands
    const outDur = Math.min(360, Math.max(180, D * 0.3));
    anims.push(from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: outDur, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'both' }));
    const enter = Math.max(0, flightEnd - Math.min(420, D * 0.4));
    const keep = pairs.filter((x) => x.remote !== 'out').map((x) => x.dst).concat(hosts);
    let at = enter;
    let g = 55;
    morphRest(to, keep, dir < 0).forEach((el, i) => {
      const move = dir >= 0 && getComputedStyle(el).translate === 'none';
      anims.push(el.animate(
        move ? [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 0 }, { opacity: 1 }],
        { duration: 520, delay: at, easing: EASE.out, fill: 'backwards' },
      ));
      if (i < 10) { at += g; g *= 0.85; }
    });
    cleanup.push(() => {
      layer.remove();
      [...restoreStyle.keys()].forEach(showReal);
      pairs.forEach(({ dst }) => { delete dst.dataset.morphActive; });
      hosts.forEach((n) => { delete n.dataset.morphActive; });
    });
    return { total: Math.max(flightEnd, at + 520), enter };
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

  // Returns the delay (ms) for the entrances of the new slide.
  function runTransition(fromIdx, toIdx, dir, fromStep = 0, toStep = 0) {
    const from = slides[fromIdx];
    const to = slides[toIdx];
    const pairs = REDUCED ? [] : morphPairs(from, to, dir, [model[fromIdx], fromStep], [model[toIdx], toStep]);
    const anims = [];
    const cleanup = [];
    let done = false;

    from.classList.add('sx-leaving');
    to.classList.add('sx-active');
    setWorldShown(from.hasAttribute('data-world') || to.hasAttribute('data-world'));

    const finish = () => {
      if (done) return;
      done = true;
      anims.forEach((a) => a.cancel());
      cleanup.forEach((f) => { try { f(); } catch (err) { console.error('[slidex] morph', err); } });
      setWorldShown(to.hasAttribute('data-world'));
      from.classList.remove('sx-leaving', 'sx-active');
      from.style.zIndex = '';
      to.style.zIndex = '';
      if (transition && transition.finish === finish) transition = null;
      glPlan();
    };

    let total = 0;
    let enter = 0;
    if (pairs.length) {
      from.style.zIndex = '1';
      ({ total, enter } = runMorph(from, to, dir, pairs, anims, cleanup));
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
      enter = total * 0.45;
    }

    transition = { finish };
    if (!total) finish();
    else Promise.all(anims.map((a) => a.finished)).then(finish).catch(() => {});
    return enter;
  }

  // ---------------------------------------------------------------- WebGL transitions (shaders)
  // data-transition="particulas|estilhacar|liquido|dobra|tunel|metamorfose|glitch|vidro" runs a
  // GLSL shader between two IMAGES of the slides, in a WebGL canvas over the stage:
  //   1. raster: each slide is cloned with its computed styles (no stylesheet is read: a deck
  //      opened from disk cannot read its own CSS files) into an SVG <foreignObject>, with fonts,
  //      images and canvases (3D included) embedded as data: URIs, and drawn at the screen's
  //      resolution (device pixels, up to 4096 px wide);
  //   2. pre-capture: while the presenter talks, the engine captures the slide on screen (its
  //      settled look: running entrances are read at their end), the next one (step 0) and the
  //      previous one (last step), so a click starts the shader at once;
  //   3. at the click the DOM switches to the new slide UNDER the canvas, the shader plays, and
  //      the canvas disappears on its last frame, which is the new slide itself (no jump).
  // The transition belongs to the boundary between two slides (defined on the later one, like the
  // CSS ones): going back plays it in reverse (the shards fly back together).
  // Falls back to the CSS fade, without ever blocking the click, when: reduced motion (fade),
  // ?print (nothing), no WebGL, a capture is not ready (hurried clicks), a slide uses the
  // persistent world (data-world: the world's camera is the transition) or morph, the jump is
  // not to a neighbour, or a slide cannot become an image: local file:// images, iframes and
  // tainted canvases cannot be read by a page opened from disk (the single HTML file made by
  // bundle.mjs embeds them, so there it works). Slidex.glStatus() says what happened.
  // Shaders: gl-transitions (MIT, authors in each header; THIRD_PARTY_NOTICES.md) + Slidex's own.
  const GLSL = {
    Disintegrate: `
// Author: gre
// License: MIT
// Description: The outgoing image crumbles into fine dust from one side, its grains blown away by the wind and fading out, revealing the incoming image underneath

// @range(0.0075, 0.03) Size of the dust grains, in frame heights
uniform float particleSize; // = 0.008
// @param Direction in which the wind blows the dust
uniform vec2 direction; // = vec2(1.0, -0.15)
// @range(0, 1) How far the dust flies and scatters before it fades out
uniform float spread; // = 0.75

// the grains a pixel looks back to, along the wind: every grain up to 16 cells away,
// one in 2 up to 32 cells, one in 4 up to 64 cells (only those stay visible that far,
// so the dust thins out as it flies): 35 candidates, without unrolling a long loop
const int NEAR = 17;
const int CANDIDATES = 35;
const float LIFE = 0.45;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return 2.0 * mix(mix(a, b, f.x), mix(c, d, f.x), f.y) - 1.0;
}

// the grains' sideways drift, in gusts along the wind, between -1 and 1: it depends only
// on where a grain comes from along the wind, so that a pixel knows which row to look in
float gust(float x) {
  float i = floor(x);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return 2.0 * mix(hash12(vec2(i, 7.0)), hash12(vec2(i + 1.0, 7.0)), f) - 1.0;
}

// when the grain at center (in cells) is released: downwind side first, along a ragged front
float release(vec2 center, float h, float halfLength, float s) {
  float front = 1.0 - (center.x + halfLength) / (2.0 * halfLength) + 0.14 * noise(center * s * 6.0) + 0.08 * (h - 0.5);
  return clamp((front + 0.12) / 1.24, 0.0, 1.0) * (1.0 - LIFE);
}

vec4 transition(vec2 uv) {
  vec2 d = length(direction) > 0.0 ? normalize(direction) : vec2(1.0, 0.0);
  vec2 n = vec2(-d.y, d.x);
  vec2 fp = (uv - 0.5) * vec2(ratio, 1.0);
  float s = particleSize;
  vec2 g = vec2(dot(fp, d), dot(fp, n)) / s;
  float halfLength = 0.5 * (ratio * abs(d.x) + abs(d.y)) / s;
  // the longest flight, in cells (at most 60, within the 64 cells looked back to)
  float reach = min(spread * 0.45 / s, 60.0);
  float px = floor(g.x);

  vec2 own = floor(g);
  vec4 under = progress > release(own + 0.5, hash12(own), halfLength, s) ? getToColor(uv) : getFromColor(uv);
  vec2 grainUV = vec2(0.5);
  float cover = 0.0;
  for (int i = 0; i < CANDIDATES; i++) {
    float fi = float(i);
    float cx = px - fi;
    if (i >= NEAR + 9) {
      cx = floor(px / 4.0) * 4.0 - 4.0 * (fi - float(NEAR + 9) + 8.0);
    } else if (i >= NEAR) {
      cx = floor(px / 2.0) * 2.0 - 2.0 * (fi - float(NEAR) + 8.0);
    }
    // how far the grain stays visible (in cells): further when its column is a multiple
    // of 2, and of 4, as far as the pixels look back to
    float visible = mod(cx, 4.0) < 0.5 ? 63.0 : mod(cx, 2.0) < 0.5 ? 31.0 : 15.0;
    float drift = 0.3 * gust(cx * s * 4.0);
    // the row the grain comes from: its sideways drift is known from its column and how
    // far it has flown to get here
    vec2 cell = vec2(cx, floor(g.y - drift * (g.x - cx - 0.5)));
    vec2 center = cell + 0.5;
    vec2 cuv = (center.x * d + center.y * n) * s / vec2(ratio, 1.0) + 0.5;
    if (cuv.x < 0.0 || cuv.x > 1.0 || cuv.y < 0.0 || cuv.y > 1.0) continue;
    float h = hash12(cell);
    float t = (progress - release(center, h, halfLength, s)) / LIFE;
    if (t <= 0.0 || t >= 1.0) continue;
    float r2 = fract(h * 13.7);
    float travel = reach * (0.4 + 0.6 * r2) * t * (0.2 + 0.8 * t);
    float crumble = smoothstep(0.0, 0.25, t);
    vec2 pos = center + vec2(travel + (fract(h * 71.1) - 0.5) * 0.3 * crumble, drift * travel);
    vec2 local = abs(g - pos);
    float size = mix(0.5, 0.3 * (1.0 - 0.5 * t) * (0.6 + 0.4 * h), crumble);
    float feather = 0.001 + 0.12 * crumble;
    float a = (1.0 - smoothstep(size - feather, size, max(local.x, local.y))) * (1.0 - smoothstep(0.15, 1.0, t))
      * (1.0 - smoothstep(0.6 * visible, visible, travel));
    if (a > cover) {
      cover = a;
      grainUV = cuv;
    }
  }
  return mix(under, getFromColor(grainUV), cover);
}
`,
    Shatter: `
// Author: lbl
// License: MIT
// Description: The outgoing image cracks like a pane of glass from an impact point, then its shards break loose from the impact outward, tumbling in 3D and falling away with gravity to reveal the incoming image behind

// @param Impact point where the cracks start, from (0, 0) at the bottom left to (1, 1) at the top right
uniform vec2 center; // = vec2(0.5, 0.5)
// @range(3, 8) Approximate number of rows of shards across the height of the frame
uniform float shards; // = 6.0
// @range(0.5, 3) Strength of the gravity: the shards fall faster, and break loose over a longer time
uniform float gravity; // = 1.0
// @param Random seed: another value gives other shards, tumbling another way
uniform float seed; // = 0.0

// distance from the camera to the pane, as a part of the frame's height
const float EYE = 2.5;
// how far the corners of the shards are moved from a regular grid, as a part of a cell
const float JITTER = 0.32;
// width of the anti-aliased edges, the crack lines and the bevels, as a part of the frame's height
const float EDGE = 0.0012;
const float CRACK_WIDTH = 0.0025;
const float BEVEL = 0.006;

vec3 hash32(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}

float cellSize() {
  return 1.0 / clamp(shards, 3.0, 8.0);
}

vec2 seedOffset() {
  return vec2(37.0, 17.0) * floor(seed);
}

vec2 corner(vec2 p) {
  return (p + JITTER * (2.0 * hash32(p + seedOffset()).xy - 1.0)) * cellSize();
}

// signed distance from q to the line a -> b, positive on its left
float side(vec2 q, vec2 a, vec2 b) {
  vec2 d = b - a;
  return (d.x * (q.y - a.y) - d.y * (q.x - a.x)) / length(d);
}

bool diagonalUp(vec2 c) {
  return hash32(c + seedOffset() + 0.5).z > 0.5;
}

// distance from q to the edges of the triangle p0 p1 p2 (counterclockwise), positive inside
float triangleDist(vec2 q, vec2 p0, vec2 p1, vec2 p2) {
  return min(min(side(q, p0, p1), side(q, p1, p2)), side(q, p2, p0));
}

// the shard that contains q on the unbroken pane: (its cell, its triangle, the distance from q to its nearest crack)
vec4 locate(vec2 q) {
  vec2 c = floor(q / cellSize());
  // the cells' sides are not straight: step to the neighbor cell when q is beyond one of them
  vec2 a, b, cc, d;
  for (int i = 0; i < 2; i++) {
    a = corner(c);
    b = corner(c + vec2(1.0, 0.0));
    cc = corner(c + 1.0);
    d = corner(c + vec2(0.0, 1.0));
    c.x += side(q, d, a) < 0.0 ? -1.0 : (side(q, b, cc) < 0.0 ? 1.0 : 0.0);
    a = corner(c);
    b = corner(c + vec2(1.0, 0.0));
    cc = corner(c + 1.0);
    d = corner(c + vec2(0.0, 1.0));
    c.y += side(q, a, b) < 0.0 ? -1.0 : (side(q, cc, d) < 0.0 ? 1.0 : 0.0);
  }
  a = corner(c);
  b = corner(c + vec2(1.0, 0.0));
  cc = corner(c + 1.0);
  d = corner(c + vec2(0.0, 1.0));
  bool up = diagonalUp(c);
  float d0 = up ? triangleDist(q, a, b, cc) : triangleDist(q, a, b, d);
  float d1 = up ? triangleDist(q, a, cc, d) : triangleDist(q, b, cc, d);
  return vec4(c, d1 > d0 ? 1.0 : 0.0, abs(max(d0, d1)));
}

// Rodrigues' rotation of v around the unit axis k
vec3 rotate(vec3 v, vec3 k, float angle) {
  float c = cos(angle), s = sin(angle);
  return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
}

vec2 impact() {
  return clamp(center, 0.0, 1.0) * vec2(ratio, 1.0);
}

float reach() {
  vec2 c = impact();
  return length(max(c, vec2(ratio, 1.0) - c));
}

float fallMargin() {
  return 0.1 + 1.5 * cellSize();
}

// the time a shard breaks loose: the nearer the impact the sooner, and late enough to fall out of the frame by the end
// (dn: its distance to the impact, as a part of the reach)
float releaseTime(vec2 mid, float dn, float h, float g, float margin) {
  float latest = max(0.98 - sqrt(2.0 * (mid.y + margin) / g), 0.04);
  return 0.04 + (latest - 0.04) * (0.8 * pow(dn, 0.8) + 0.2 * h);
}

float flash(vec2 q) {
  float f = sin(3.141592653589793 * clamp(progress / 0.12, 0.0, 1.0));
  vec2 d = q - impact();
  return 0.6 * f * exp(-dot(d, d) / (0.004 + 0.02 * progress));
}

vec4 transition(vec2 uv) {
  float s = cellSize();
  vec2 a = vec2(uv.x * ratio, uv.y);
  vec3 eye = vec3(0.5 * ratio, 0.5, -EYE);
  vec3 ray = vec3(a, 0.0) - eye;
  vec3 light = normalize(vec3(-0.35, 0.55, -1.0));
  vec3 halfway = normalize(light - normalize(ray));
  float g = 12.0 * clamp(gravity, 0.5, 3.0);
  vec2 imp = impact();
  float rch = reach();
  float margin = fallMargin();
  // the cracks run from the impact to the farthest corner, before the last shards break loose
  float crackTime = clamp(0.6 * (0.94 - sqrt(2.0 * (1.0 + margin) / g)), 0.05, 0.22);

  vec4 pane = vec4(0.0);
  float paneDepth = 1e9;
  vec4 here = locate(a);
  vec2 hc = here.xy;
  vec2 ha = corner(hc), hb = corner(hc + vec2(1.0, 0.0)), hcc = corner(hc + 1.0), hd = corner(hc + vec2(0.0, 1.0));
  bool hup = diagonalUp(hc);
  vec2 hcenter = here.z < 0.5 ? (hup ? ha + hb + hcc : ha + hb + hd) : (hup ? ha + hcc + hd : hb + hcc + hd);
  vec3 hh = hash32(hc + vec2(0.31, 0.57) * (here.z + 1.0) + seedOffset());
  hcenter /= 3.0;
  if (progress < releaseTime(hcenter, clamp(length(hcenter - imp) / rch, 0.0, 1.0), hh.x, g, margin)) {
    vec4 col = getFromColor(uv);
    float crack = clamp((progress - crackTime * length(a - imp) / rch) / 0.03, 0.0, 1.0);
    // cracked shards settle at slightly different angles (no change while flat: dot(n, light) = -light.z)
    vec3 n = rotate(vec3(0.0, 0.0, -1.0), normalize(vec3(hh.yz - 0.5, 0.0) + 1e-4), 0.06 * crack * (hh.x - 0.5));
    col.rgb *= 1.0 + 1.2 * (dot(n, light) + light.z);
    col.rgb += crack * 0.35 * pow(max(dot(n, halfway), 0.0), 400.0) * col.a;
    float line = crack * (1.0 - smoothstep(0.0, CRACK_WIDTH, here.w));
    col.rgb = mix(col.rgb, vec3(0.95, 0.98, 1.0) * col.a, 0.85 * line);
    pane = col;
    paneDepth = 1.0;
  }

  // the two nearest loose shards: depth along the ray, color, coverage
  float t1 = 1e9, t2 = 1e9;
  vec4 c1 = vec4(0.0), c2 = vec4(0.0);
  float a1 = 0.0, a2 = 0.0;
  float shadow = 0.0;

  // the shards that broke loose, searched in the cells around and above the pixel since they fall,
  // looking a bit toward the impact and the middle since they drift away and grow toward the camera
  vec2 look = a - 0.06 * progress * (a - imp) / rch - (a - eye.xy) * 0.06 * progress;
  vec2 g0 = floor(look / s) - 1.0;
  float rows = ceil(1.0 / s);
  for (int ri = 0; ri < 11; ri++) {
    float j = g0.y + float(ri);
    if (j > rows) break;
    if (j < -1.0) continue;
    for (int ci = 0; ci < 3; ci++) {
      vec2 c = vec2(g0.x + float(ci), j);
      vec2 ca = corner(c), cb = corner(c + vec2(1.0, 0.0)), ccc = corner(c + 1.0), cd = corner(c + vec2(0.0, 1.0));
      bool up = diagonalUp(c);
      for (int k = 0; k < 2; k++) {
        vec2 p0 = (k == 1 && !up) ? cb : ca;
        vec2 p1 = k == 0 ? cb : ccc;
        vec2 p2 = (k == 0 && up) ? ccc : cd;
        vec2 mid = (p0 + p1 + p2) / 3.0;
        vec3 h1 = hash32(c + vec2(0.31, 0.57) * float(k + 1) + seedOffset());
        vec2 away = mid - imp;
        float dist = length(away);
        float dn = clamp(dist / rch, 0.0, 1.0);
        float e = progress - releaseTime(mid, dn, h1.x, g, margin);
        if (e <= 0.0) continue;
        vec3 h2 = hash32(c + vec2(0.73, 0.19) * float(k + 1) + seedOffset());
        float near = 1.0 - dn;
        vec3 vel = vec3(away / max(dist, 1e-3) * (0.03 + 0.08 * h1.y) * (0.4 + near), -(0.05 + 0.2 * near * h1.z));
        vec3 pos = vec3(mid, 0.0) + vel * e - vec3(0.0, 0.5 * g * e * e, 0.0);
        if (pos.y + 1.5 * s < -0.05) continue;
        vec3 axis = normalize(vec3(h2.x - 0.5, h2.y - 0.5, 0.3 * (h2.z - 0.5)) + 1e-4);
        float angle = (3.0 + 5.0 * h2.z) * (h2.x < 0.5 ? -1.0 : 1.0) * e;
        vec3 n = rotate(vec3(0.0, 0.0, -1.0), axis, angle);
        float rel = smoothstep(0.0, 0.04, e);

        float den = dot(ray, n);
        float t = dot(pos - eye, n) / (abs(den) > 1e-4 ? den : 1e-4);
        vec2 q = mid + rotate(eye + t * ray - pos, axis, -angle).xy;
        float border = min(min(q.x, ratio - q.x), min(q.y, 1.0 - q.y));
        float inside = triangleDist(q, p0, p1, p2);
        float ed = min(inside, border);
        if (t > 0.0 && t < t2 && t < paneDepth && ed > 0.0) {
          vec3 nf = den > 0.0 ? -n : n;
          vec4 col = getFromColor(vec2(q.x / ratio, q.y));
          col.rgb *= mix(1.0, clamp(dot(nf, light) / -light.z, 0.45, 1.1), rel);
          float glint = max(dot(nf, halfway), 0.0);
          col.rgb += rel * 0.3 * pow(glint, 60.0) * col.a;
          float line = 0.85 * (1.0 - smoothstep(0.0, CRACK_WIDTH, inside)) * (1.0 - rel);
          float bevel = 0.8 * rel * (1.0 - smoothstep(0.0, BEVEL, ed)) * (0.3 + 0.7 * pow(glint, 6.0));
          col.rgb = mix(col.rgb, vec3(0.92, 0.97, 0.97) * col.a, max(line, bevel));
          float cover = mix(1.0, smoothstep(0.0, 2.0 * EDGE, ed), rel);
          if (t < t1) {
            t2 = t1; c2 = c1; a2 = a1;
            t1 = t; c1 = col; a1 = cover;
          } else {
            t2 = t; c2 = col; a2 = cover;
          }
        }

        float lden = dot(light, n);
        float ts = dot(pos - vec3(a, 0.0), n) / (abs(lden) > 1e-4 ? lden : 1e-4);
        vec2 qs = mid + rotate(vec3(a, 0.0) + ts * light - pos, axis, -angle).xy;
        float eds = min(triangleDist(qs, p0, p1, p2), min(min(qs.x, ratio - qs.x), min(qs.y, 1.0 - qs.y)));
        if (ts > 0.0 && eds > 0.0) {
          shadow = max(shadow, rel * smoothstep(0.0, 0.004 + 0.08 * ts, eds) * 0.45 * (1.0 - smoothstep(0.1, 0.9, ts)));
        }
      }
    }
  }

  // the incoming image behind, then the pane still in place, then the loose shards in front
  vec4 back = getToColor(uv);
  back.rgb *= 1.0 - shadow;
  pane.rgb *= 1.0 - shadow;
  if (paneDepth == 1.0) back = pane;
  vec4 color = c1 * a1 + c2 * min(a2, 1.0 - a1) + back * max(1.0 - a1 - a2, 0.0);
  color.rgb += flash(a) * color.a;
  return color;
}
`,
    WaterDrop: `
// Author: Paweł Płóciennik
// License: MIT
// Description: A drop falls into the image like into still water: round ripples spread out from where it hits, bending the image with glints on their slopes, the incoming image shows up inside the leading ripple, and the water calms down
// @range(10, 80) Frequency of the ripples: higher makes them closer together
uniform float amplitude; // = 30
// @range(0, 80) Speed of the ripples as they run outward through the spreading rings
uniform float speed; // = 30
// @param Where the drop falls, in texture coordinates
uniform vec2 center; // = vec2(0.5, 0.5)
// @range(0, 0.08) How far the ripples bend the image, in frame heights
uniform float refraction; // = 0.015
// @range(0, 1) Brightness of the glints on the ripples
uniform float highlight; // = 0.5

vec2 mirror(vec2 v) {
  return 1.0 - abs(1.0 - mod(v, 2.0));
}

// height of the water, from -1 to 1, at a distance s inside the front
float wave(float s, float k, float lambda, float t) {
  float env = smoothstep(-0.3 * lambda, 0.6 * lambda, s) * exp(-s / (3.5 * lambda));
  // the ripples run out through the train, faster than the train itself spreads
  return env * sin(k * s + speed * t);
}

vec4 transition(vec2 uv) {
  float k = 2.0 * max(amplitude, 1.0);
  float lambda = 6.2831853 / k;
  // measured in square pixels, so the ripples are round
  vec2 q = (uv - center) * vec2(ratio, 1.0);
  float r = length(q);
  vec2 dir = r > 0.0 ? q / r : vec2(0.0);
  vec2 far = max(center, 1.0 - center) * vec2(ratio, 1.0);
  float R = length(far);

  float edge = 0.35 * lambda;
  float soft = 0.1 * lambda;
  // the front spreads out, slowing down a little, from just before the drop hits until
  // its revealed area is past the farthest corner
  float t = progress;
  float e = mix(t, 1.0 - (1.0 - t) * (1.0 - t), 0.4);
  float front = mix(-0.3 * lambda, R + edge + soft + 0.01, e);
  float s = front - r;

  float calm = 1.0 - smoothstep(0.55, 1.0, t);
  calm *= calm;
  // slope of the water along the radius, normalized to at most about 1
  // (one-sided at the very center)
  float d = 0.02 * lambda;
  float r0 = max(r - d, 0.0);
  float slope = calm * (wave(front - r - d, k, lambda, t) - wave(front - r0, k, lambda, t)) / ((r + d - r0) * k);
  vec2 offset = dir * slope * refraction / vec2(ratio, 1.0);

  vec4 ca = getFromColor(mirror(uv - offset));
  vec4 cb = getToColor(mirror(uv - offset));
  float m = smoothstep(edge - soft, edge + soft, s);
  // mixed premultiplied, so transparent images do not bleed their color
  vec4 c = mix(vec4(ca.rgb * ca.a, ca.a), vec4(cb.rgb * cb.a, cb.a), m);

  float h = calm * wave(s, k, lambda, t);
  float lit = -dot(dir, normalize(vec2(-0.6, 0.8))) * slope;
  float glint = highlight * (0.2 * h + 0.6 * smoothstep(0.2, 0.9, lit) - 0.3 * smoothstep(0.2, 0.9, -lit));
  c.rgb = clamp(c.rgb + glint * c.a, 0.0, c.a);
  return c.a > 0.0 ? vec4(c.rgb / c.a, c.a) : vec4(0.0);
}
`,
    PaperFold: `
// Author: gre
// License: MIT
// Description: The outgoing image is a sheet of paper that folds in half in 3D along a vertical crease, then in half again along a horizontal one, its lit and shaded faces turning to show the back of the paper, and the small folded packet flies off the frame, leaving its shadow on the incoming image underneath

// @param Direction the folded packet flies off toward
uniform vec2 direction; // = vec2(1.0, 0.5)
// @range(0, 1) How much the sheet tilts and recedes while it folds, so that the folds are seen in 3D
uniform float tilt; // = 0.6
// @range(0, 1) How much the faces darken as they turn away from the light, and the shadows they cast
uniform float shading; // = 0.6
// @color Color of the back of the paper, through which the print faintly shows
uniform vec4 paper; // = vec4(0.95, 0.94, 0.9, 1.0)

const float PI = 3.141592653589793;
const float EDGE = 0.0015;
const float SHOW = 0.1;
const float CREASE = 0.02;
const vec3 LIGHT = vec3(-0.3995, 0.4494, 0.799);

vec4 front(vec2 st) {
  return getFromColor(st / vec2(ratio, 1.0));
}

vec4 back(vec2 st) {
  vec4 c = front(st);
  return vec4(mix(paper.rgb, c.rgb, SHOW), c.a * paper.a);
}

// the face of the packet's top layer: the image itself during the first fold, then the back
// of the right half, laid mirrored over the left half
vec4 topFace(vec2 st, bool second) {
  return second ? back(vec2(ratio - st.x, st.y)) : front(st);
}

// distance inside the rectangle [0, h] x [0, k] (negative outside)
float inside(vec2 p, float h, float k) {
  return min(min(p.x, h - p.x), min(p.y, k - p.y));
}

// The sheet in its own frame: a flat part [0, h] x [0, k] lying at z = 0 and a flap of the same
// size hinged on its edge x = h, turned toward the viewer so that it lies along 'along', with the
// normal n. During the second fold, x and y are swapped so that the crease is always along y.
// Where the ray o + t * v meets the flap's plane: (t, distance from the hinge, y), t < 0 if never.
vec3 hitFlap(vec3 o, vec3 v, float h, vec3 n, vec3 along) {
  float den = dot(n, v);
  if (abs(den) < 1e-5) return vec3(-1.0, 0.0, 0.0);
  vec3 hinge = vec3(h, 0.0, 0.0);
  float t = dot(n, hinge - o) / den;
  vec3 q = o + t * v;
  return vec3(t, dot(q - hinge, along), q.y);
}

// how much the point q is shaded, lit by l: by the flap, and by the flat part once it lifts
// above the incoming image
float shadowAt(vec3 q, vec3 l, float h, float k, vec3 n, vec3 along) {
  float sh = 0.0;
  if (q.z < -1e-4) {
    float soft = 0.004 - 0.4 * q.z;
    sh = smoothstep(-soft, soft, inside(q.xy - q.z / l.z * l.xy, h, k));
  }
  vec3 hit = hitFlap(q, l, h, n, along);
  if (hit.x > 0.0) {
    float height = hit.x * l.z;
    float soft = 0.004 + 0.3 * height;
    sh = max(sh, min(4.0 * n.x * n.x, 1.0) * smoothstep(-soft, soft, inside(hit.yz, h, k)) / (1.0 + 3.0 * height));
  }
  return sh;
}

// a vector of the frame into the frame of the sheet, turned by yaw (around y), pitch (around x)
// and spin (around z), each given as (cos, sin)
vec3 toSheet(vec3 v, vec2 yaw, vec2 pitch, vec2 spin) {
  v = vec3(yaw.x * v.x + yaw.y * v.z, v.y, yaw.x * v.z - yaw.y * v.x);
  v = vec3(v.x, pitch.x * v.y + pitch.y * v.z, pitch.x * v.z - pitch.y * v.y);
  return vec3(spin.x * v.x + spin.y * v.y, spin.x * v.y - spin.y * v.x, v.z);
}

vec4 transition(vec2 uv) {
  float w = ratio;
  float shade = clamp(shading, 0.0, 1.0);
  float s = 2.0 * smoothstep(0.0, 0.62, progress);
  bool second = s > 1.0;
  float x = second ? s - 1.0 : s;
  float a = PI * mix(x, x * x * (3.0 - 2.0 * x), 0.6);
  float f = clamp((progress - 0.5) / 0.47, 0.0, 1.0);

  float turn = clamp(tilt, 0.0, 1.0) * (smoothstep(0.0, 0.25, progress) - smoothstep(0.4, 0.8, progress));
  vec2 yaw = vec2(cos(0.45 * turn), sin(0.45 * turn));
  vec2 pitch = vec2(cos(0.55 * turn), -sin(0.55 * turn));
  float dist = 2.5 * max(w, 1.0);
  float recede = dist * 0.35 * turn;

  vec2 dir = length(direction) > 0.0 ? normalize(direction) : vec2(1.0, 0.0);
  // the point of the sheet held in the middle of the frame slides to the middle of the packet
  vec2 c = vec2(0.5 * w - 0.25 * w * min(s, 1.0), 0.5 - 0.25 * max(s - 1.0, 0.0));
  float reach = 0.5 * (abs(dir.x) * w + abs(dir.y)) + length(vec2(0.25 * w, 0.25)) + 0.4;
  float lift = 0.3 * smoothstep(0.0, 0.5, f);
  float turned = (dir.x < 0.0 ? 0.7 : -0.7) * f * f;
  vec2 spin = vec2(cos(turned), sin(turned));

  // the eye, the ray toward the point of the frame and the light, in the frame of the sheet,
  // where the sheet lies on the plane z = 0 and the incoming image on z = -lift
  vec3 center = vec3(vec2(0.5 * w, 0.5) + dir * reach * f * f, -recede);
  vec3 eye = vec3(0.5 * w, 0.5, dist);
  vec3 e = toSheet(eye - center, yaw, pitch, spin) + vec3(c, 0.0);
  vec3 d = toSheet(vec3(uv.x * w, uv.y, 0.0) - eye, yaw, pitch, spin);
  vec3 l = toSheet(LIGHT, yaw, pitch, spin);
  if (second) {
    e.xy = e.yx;
    d.xy = d.yx;
    l.xy = l.yx;
  }
  float h = second ? 0.5 : 0.5 * w;
  float k = second ? 0.5 * w : 1.0;
  float creased = sin(a);
  vec3 n = vec3(-creased, 0.0, cos(a));
  vec3 along = vec3(cos(a), 0.0, creased);

  vec4 col = getToColor(uv);
  if (d.z < 0.0) {
    vec3 g = e + d * (e.z + lift) / -d.z;
    col.rgb *= 1.0 - 0.7 * shade * (1.0 - f * f) * shadowAt(g, l, h, k, n, along);
  }

  float t = d.z < 0.0 ? e.z / -d.z : -1.0;
  vec3 p = e + t * d;
  float m = clamp(inside(p.xy, h, k) / (EDGE * t) + 1.0, 0.0, 1.0);
  if (t > 0.0 && m > 0.0) {
    vec4 img = topFace(second ? p.yx : p.xy, second);
    float sh = shadowAt(p, l, h, k, n, along);
    img.rgb *= (1.0 - 0.7 * shade * sh) * (1.0 - 0.5 * shade * creased * exp(-abs(h - p.x) / CREASE));
    col = mix(col, img, m);
  }

  vec3 hit = hitFlap(e, d, h, n, along);
  if (hit.x > 0.0) {
    float r = hit.y;
    // edges seen at a grazing angle are narrower on screen
    float dr = dot(along, normalize(d));
    float fore = sqrt(max(1.0 - dr * dr, 0.0025));
    float mf = clamp(min(min(r, h - r) * fore, min(hit.z, k - hit.z)) / (EDGE * hit.x) + 1.0, 0.0, 1.0);
    if (mf > 0.0) {
      bool up = dot(n, e - vec3(h, 0.0, 0.0)) > 0.0;
      vec2 st = vec2(h + r, hit.z);
      if (second) st = st.yx;
      vec4 img = up ? topFace(st, second) : back(st);
      // lit by the light, relative to the sheet lying flat
      float lit = dot(up ? n : -n, l) - l.z;
      img.rgb *= max(1.0 + 0.6 * shade * lit, 0.0) * (1.0 - 0.5 * shade * creased * exp(-abs(r) / CREASE));
      col = mix(col, img, mf);
    }
  }
  return col;
}
`,
    CrossZoom: `
// License: MIT
// Author: rectalogic
// Description: A crossfade through a strong zoom blur
// ported by gre from https://gist.github.com/rectalogic/b86b90161503a0023231

// Converted from https://github.com/rectalogic/rendermix-basic-effects/blob/master/assets/com/rendermix/CrossZoom/CrossZoom.frag
// Which is based on https://github.com/evanw/glfx.js/blob/master/src/filters/blur/zoomblur.js
// With additional easing functions from https://github.com/rectalogic/rendermix-basic-effects/blob/master/assets/com/rendermix/Easing/Easing.glsllib

// Modified for Slidex: the zoom centre is a parameter (center), fixed during the transition
// (the original drifts it from x = 0.25 to 0.75).
// @param Zoom centre, from (0, 0) at the bottom left to (1, 1) at the top right
uniform vec2 center; // = vec2(0.5, 0.5)
// @range(0, 1) Blur strength
uniform float strength; // = 0.4

const float PI = 3.141592653589793;

float Linear_ease(in float begin, in float change, in float duration, in float time) {
    return change * time / duration + begin;
}

float Exponential_easeInOut(in float begin, in float change, in float duration, in float time) {
    if (time == 0.0)
        return begin;
    else if (time == duration)
        return begin + change;
    time = time / (duration / 2.0);
    if (time < 1.0)
        return change / 2.0 * pow(2.0, 10.0 * (time - 1.0)) + begin;
    return change / 2.0 * (-pow(2.0, -10.0 * (time - 1.0)) + 2.0) + begin;
}

float Sinusoidal_easeInOut(in float begin, in float change, in float duration, in float time) {
    return -change / 2.0 * (cos(PI * time / duration) - 1.0) + begin;
}

float rand (vec2 co) {
  return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
}

vec4 crossFade(in vec2 uv, in float dissolve) {
    return mix(getFromColor(uv), getToColor(uv), dissolve);
}

vec4 transition(vec2 uv) {
    vec2 texCoord = uv.xy / vec2(1.0).xy;

        float dissolve = Exponential_easeInOut(0.0, 1.0, 1.0, progress);

    // Mirrored sinusoidal loop. 0->strength then strength->0
    float strength = Sinusoidal_easeInOut(0.0, strength, 0.5, progress);

    vec4 color = vec4(0.0);
    float total = 0.0;
    vec2 toCenter = center - texCoord;

    /* randomize the lookup values to hide the fixed number of samples */
    float offset = rand(uv);

    for (float t = 0.0; t <= 40.0; t++) {
        float percent = (t + offset) / 40.0;
        float weight = 4.0 * (percent - percent * percent);
        color += crossFade(texCoord + toCenter * percent * strength, dissolve) * weight;
        total += weight;
    }
    return color / total;
}
`,
    GlitchBands: `
// Author: Yoni Maltsman @friendlyspinach
// License: MIT
// Description: A crossfade with glitchy horizontal bands and color shifts

// @param Horizontal amplitude of the glitch
uniform float ampx; // =1.0
// @param Vertical amplitude of the glitch
uniform float ampy; //=1.0

vec4 transition (vec2 uv) {
  vec4 from = getFromColor(uv);
  vec4 to = getToColor(uv);
  float r = from.r;
  float g = from.g;
  float b = from.b;
  float sphere = r*r + g*g + b*b - 1.0; //3 to 1
  float spiralX = cos(sphere - uv.x/(progress + .01));
  float spiralY = sin(sphere - uv.y/(progress+.01));
  vec2 st = uv;
  st.x = fract(ampx*st.x*spiralX); //1 to 2
  st.y = fract(ampy*st.y*spiralY);
  vec2 diff = uv - st;
  from = getFromColor(uv + progress*diff);
  return mix(from, to, progress);
}
`,
    FacetedGlass: `
// Author: gre
// License: MIT
// Description: The frame is seen through a pane of irregular cut-glass facets, each one showing its own shifted, zoomed and tilted view of the image, with bright beveled edges and thin dark seams; the facets turn to the incoming image one by one, then the glass flattens out and clears

// @range(2, 20) Number of facets across the height of the frame
uniform float facets; // = 5.0
// @range(0, 0.3) How far each facet shifts its view of the image at the peak
uniform float refraction; // = 0.1
// @range(0, 1) Strength of the highlights and shadows along the beveled edges, and of the glint as each facet turns
uniform float bevel; // = 0.6
// @color Color of the light caught by the bevels
uniform vec4 highlight; // = vec4(1.0, 0.98, 0.92, 1.0)
// @param Random seed: another value gives other facets, turning in another order
uniform float seed; // = 0.0

const float AA = 0.0015;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec2 mirror(vec2 v) {
  return 1.0 - abs(1.0 - mod(v, 2.0));
}

vec4 transition(vec2 uv) {
  float h = 1.0 - abs(2.0 * progress - 1.0);
  float amount = h * h * (3.0 - 2.0 * h);

  float n = max(facets, 1.0);
  vec2 aspect = vec2(ratio, 1.0);
  // measured in square pixels, so the facets are not stretched
  vec2 p = uv * aspect * n;
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 offset = vec2(17.31, 41.97) * seed;
  float bw = 0.18 * amount;

  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + 0.1 + 0.8 * hash22(i + g + offset) - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
      }
    }
  }

  // distance to the nearest facet edge, and the direction toward the edges, blended
  // between neighboring edges near the corners so the bevel lighting turns smoothly
  float edge = 8.0;
  vec2 normal = vec2(0.0);
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      vec2 g = mg + vec2(float(x), float(y));
      vec2 r = g + 0.1 + 0.8 * hash22(i + g + offset) - f;
      vec2 dr = r - mr;
      if (dot(dr, dr) > 0.00001) {
        vec2 dn = normalize(dr);
        float e = dot(0.5 * (mr + r), dn);
        edge = min(edge, e);
        float w = max(1.0 - e / bw, 0.0);
        normal += dn * w * w;
      }
    }
  }
  float nl = length(normal);
  normal = nl > 0.0 ? normal / nl : vec2(0.0);

  vec2 id = i + mg + offset;
  vec2 h1 = hash22(id + 31.7);
  vec2 h2 = hash22(id + 59.3);
  vec2 h3 = hash22(id + 97.1);
  float angle = 6.2831853 * h1.x;
  vec2 dir = vec2(cos(angle), sin(angle));
  vec2 shift = dir * (0.4 + 0.6 * h1.y) * refraction;
  float zoom = (h2.x - 0.5) * 6.0 * refraction;
  float tilt = (h2.y - 0.5) * 2.0 * refraction;

  vec2 q = -mr / n;
  vec2 view = -q * zoom + vec2(-q.y, q.x) * sin(tilt) + q * (cos(tilt) - 1.0);

  float bv = 1.0 - smoothstep(0.0, bw, edge);
  bv *= bv;
  vec2 bend = normal * bv * 0.4 * refraction;

  float start = 0.15 + 0.5 * h3.x;
  float m = smoothstep(start, start + 0.2, progress);
  vec2 d = amount * (view + bend);
  vec2 s = amount * shift;
  vec4 ca = getFromColor(mirror(uv + (s + d) / aspect));
  vec4 cb = getToColor(mirror(uv + (d - s) / aspect));
  // mixed premultiplied, so transparent images do not bleed their color
  vec4 c = mix(vec4(ca.rgb * ca.a, ca.a), vec4(cb.rgb * cb.a, cb.a), m);

  vec2 light = normalize(vec2(-0.6, 0.8));
  vec2 slope = dir * (0.4 + 0.6 * h1.y);
  float facetLight = 0.12 * amount * dot(slope, light);
  float lit = dot(normal, light);
  float k = clamp(bevel, 0.0, 1.0);
  float glow = k * bv * max(lit, 0.0) * 1.1 * amount;
  float shade = k * bv * max(-lit, 0.0) * 0.6 * amount;
  float turn = sin(3.14159265 * m);
  glow += k * 0.15 * amount * turn * turn;
  float seam = 0.6 * amount * (1.0 - smoothstep(0.0, 2.0 * AA, edge / n - 0.5 * AA));

  c.rgb *= (1.0 + facetLight) * (1.0 - shade) * (1.0 - seam);
  c.rgb += highlight.rgb * highlight.a * glow * c.a;
  return c.a > 0.0 ? vec4(clamp(c.rgb / c.a, 0.0, 1.0), c.a) : vec4(0.0);
}
`,
    Metamorfose: `
// Author: Slidex (inspired by DisplacementMap, Travis Fischer, MIT)
// License: MIT
// Description: Displacement by a fractal noise map (made in the shader, no texture): the outgoing
// image is pushed along the map and turns into the incoming one in organic patches, each place
// at its own moment, with a faint seam of light where the change is happening

// @range(0, 0.3) How far the map pushes the images, in frame heights
uniform float strength; // = 0.09
// @range(1, 8) Size of the patches: higher makes smaller patches
uniform float scale; // = 2.6
// @range(0.05, 0.4) Softness of the front between the two images
uniform float softness; // = 0.16
// @range(0, 0.5) Brightness of the seam where the change is happening
uniform float seam; // = 0.12

float mmHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float mmNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mmHash(i), mmHash(i + vec2(1.0, 0.0)), f.x),
             mix(mmHash(i + vec2(0.0, 1.0)), mmHash(i + 1.0), f.x), f.y);
}

float mmFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * mmNoise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

vec4 transition(vec2 uv) {
  vec2 q = (uv - 0.5) * vec2(ratio, 1.0) * scale;
  // when this place changes (0 = first, 1 = last), spread over the whole transition
  float n = clamp((mmFbm(q) - 0.22) * 1.8, 0.0, 1.0);
  // the displacement map: a smooth direction field
  vec2 flow = vec2(mmFbm(q + vec2(5.2, 1.3)), mmFbm(q + vec2(1.7, 9.2))) * 2.0 - 1.0;
  float w = softness;
  float a = mix(-w, 1.0 + w, progress);
  float m = smoothstep(n - w, n + w, a);
  // the outgoing image is pushed harder as its moment nears, the incoming one settles after it
  float env = sin(3.14159265 * progress);
  float pf = smoothstep(n - 3.0 * w, n + w, a) * env;
  float pt = (1.0 - smoothstep(n - w, n + 3.0 * w, a)) * env;
  vec2 k = strength / vec2(ratio, 1.0);
  vec4 cf = getFromColor(clamp(uv + flow * k * pf, 0.0, 1.0));
  vec4 ct = getToColor(clamp(uv - flow * k * pt, 0.0, 1.0));
  vec4 c = mix(cf, ct, m);
  c.rgb += seam * 4.0 * m * (1.0 - m) * env;
  return c;
}
`,
  };
  const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
  // point: 'center' takes the shader's centre from the [data-portal] element (impact, drop, zoom).
  const GL_KINDS = {
    particulas: { shader: 'Disintegrate', duration: 1900, params: { particleSize: 0.0055, spread: 0.85 } },
    estilhacar: { shader: 'Shatter', duration: 1900, point: 'center', params: { shards: 6, gravity: 1.1 } },
    liquido: { shader: 'WaterDrop', duration: 1800, point: 'center', params: { refraction: 0.02, highlight: 0.45 } },
    dobra: { shader: 'PaperFold', duration: 1600, ease: easeInOutSine },
    tunel: { shader: 'CrossZoom', duration: 1200, point: 'center', params: { strength: 0.4 } },
    metamorfose: { shader: 'Metamorfose', duration: 1600, ease: easeInOutSine },
    glitch: { shader: 'GlitchBands', duration: 900 },
    vidro: { shader: 'FacetedGlass', duration: 1700, params: { facets: 5, refraction: 0.08 } },
  };
  const XHTML = 'http://www.w3.org/1999/xhtml';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const glx = {
    ok: null, canvas: null, gl: null, quad: null, progs: new Map(), cache: new Map(),
    epoch: 0, active: null, busyCapture: false, planned: false, log: [], warned: new Set(), maxSize: 4096,
  };

  function glKindOf(slide) {
    const k = slide && (slide.dataset.transition || deck.dataset.transition);
    return k && Object.prototype.hasOwnProperty.call(GL_KINDS, k) ? k : null;
  }
  const glUsed = () => !PRINT && !REDUCED && slides.some((s) => glKindOf(s));

  function glInit() {
    if (glx.ok !== null) return glx.ok;
    glx.ok = false;
    if (PRINT || REDUCED) return false;
    try {
      const c = document.createElement('canvas');
      c.className = 'sx-gl-stage';
      c.setAttribute('aria-hidden', 'true');
      const gl = c.getContext('webgl', {
        alpha: false, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance',
      });
      if (!gl) { glNote('sem WebGL: as transições de shader viram fade'); return false; }
      deck.appendChild(c);
      glx.canvas = c;
      glx.gl = gl;
      const dims = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
      glx.maxSize = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE), dims ? dims[0] : 4096);
      glSetup();
      c.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        if (glx.active) glx.active.finish();
        glx.ok = false;
        glx.cache.clear();
        glx.progs.clear();
      });
      c.addEventListener('webglcontextrestored', () => { glSetup(); glx.ok = true; glPlan(); });
      glx.ok = true;
    } catch (err) {
      glNote(`WebGL indisponível (${err.message || err}): as transições de shader viram fade`);
      glx.ok = false;
    }
    return glx.ok;
  }

  function glSetup() {
    const gl = glx.gl;
    glx.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, glx.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  function glNote(msg) {
    if (glx.warned.has(msg)) return;
    glx.warned.add(msg);
    console.warn(`[slidex] ${msg}`);
  }

  // "vec2(1.0, -0.15)" → [1, -0.15]; "0.5" → 0.5; "true" → 1
  function glslValue(s) {
    const nums = String(s).replace(/\/\/.*$/, '').replace(/^\s*[biu]?vec\d/, '').match(/-?\d*\.?\d+(e-?\d+)?/gi);
    if (/^\s*true/.test(s)) return 1;
    if (/^\s*false/.test(s)) return 0;
    if (!nums) return 0;
    return /^\s*[biu]?vec/.test(s) ? nums.map(Number) : Number(nums[0]);
  }

  function glProgram(name) {
    if (glx.progs.has(name)) return glx.progs.get(name);
    const gl = glx.gl;
    const src = GLSL[name];
    const vs = 'attribute vec2 sxPos;\nvarying vec2 vUv;\nvoid main() { vUv = sxPos * 0.5 + 0.5; gl_Position = vec4(sxPos, 0.0, 1.0); }';
    const fs = `precision highp float;\nvarying vec2 vUv;\nuniform sampler2D sxFrom;\nuniform sampler2D sxTo;\nuniform float progress;\nuniform float ratio;\nvec4 getFromColor(vec2 uv) { return texture2D(sxFrom, uv); }\nvec4 getToColor(vec2 uv) { return texture2D(sxTo, uv); }\n${src}\nvoid main() { gl_FragColor = transition(vUv); }`;
    const compile = (type, text) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, text);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    let prog = null;
    try {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, 'sxPos');
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const uniforms = {};
      src.replace(/uniform\s+(float|int|bool|vec2|vec3|vec4)\s+(\w+)\s*;\s*\/\/\s*=\s*([^\n]+)/g, (m, type, n, val) => {
        uniforms[n] = { type, value: glslValue(val), loc: gl.getUniformLocation(p, n) };
        return m;
      });
      prog = {
        p, uniforms,
        from: gl.getUniformLocation(p, 'sxFrom'), to: gl.getUniformLocation(p, 'sxTo'),
        progress: gl.getUniformLocation(p, 'progress'), ratio: gl.getUniformLocation(p, 'ratio'),
      };
    } catch (err) {
      glNote(`shader ${name} não compilou: ${String(err.message || err).split('\n')[0]}`);
    }
    glx.progs.set(name, prog);
    return prog;
  }

  function glUniform(gl, u, v) {
    if (!u.loc) return;
    if (u.type === 'float') gl.uniform1f(u.loc, Number(v));
    else if (u.type === 'int' || u.type === 'bool') gl.uniform1i(u.loc, Number(v));
    else if (u.type === 'vec2') gl.uniform2fv(u.loc, v);
    else if (u.type === 'vec3') gl.uniform3fv(u.loc, v);
    else if (u.type === 'vec4') gl.uniform4fv(u.loc, v);
  }

  // Device pixels of the stage (the capture and the canvas use the same size).
  function glSize() {
    const k = screenScale() * (window.devicePixelRatio || 1);
    const w = Math.max(320, Math.min(glx.maxSize, Math.round(W * k)));
    return [w, Math.round(w * H / W)];
  }

  // ------------------------------------------------ raster: a slide → an image (SVG foreignObject)
  const escText = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escAttr = (s) => escText(s).replace(/"/g, '&quot;');
  // Computed properties that never change how a still image looks (or that the clone sets itself).
  const SKIP_PROP = /^(--|animation|transition|will-change|cursor|pointer-events|user-select|-webkit-user|caret|scroll-|overscroll|touch-action|-webkit-tap|view-transition|content-visibility|contain-intrinsic|interactivity|field-sizing|speak|position-try|position-visibility|timeline|scroll-timeline|view-timeline|interest|app-region|-webkit-app-region)/;
  // Properties that do not inherit: compared with the tag's default only (the rest is also
  // compared with the parent, so an inherited value that returns to the default is written).
  const NO_INHERIT = /^(margin|padding|border-(?!collapse|spacing)|width|height|min-|max-|inset|top|right|bottom|left|grid|flex|align|justify|place|order|gap|row-gap|column-gap|background|mask|transform|translate|rotate|scale|perspective|backface|position|z-index|display|float|clear|overflow(?!-wrap)|opacity|filter|backdrop|box-|outline|offset|clip-path|object-|aspect|contain|container|column|break|page|isolation|mix-blend|vertical-align|content|counter|block-size|inline-size|shape-(outside|margin|image)|x$|y$|cx$|cy$|r$|rx$|ry$|d$|stop-|flood-|lighting-|baseline-|alignment-baseline|vector-effect|table-layout|unicode-bidi|resize|appearance|text-decoration|text-overflow|text-box|zoom|anchor|reading|-webkit-(box|mask|appearance|border-image|column|line-clamp|perspective|transform|backface))/;
  const VOID_TAG = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
  const XML_NAME = /^[A-Za-z_][\w.-]*(:[A-Za-z_][\w.-]*)?$/;
  let sandbox = null;
  const defaultStyles = new Map();

  function sandboxDoc() {
    if (sandbox && sandbox.isConnected && sandbox.contentDocument && sandbox.contentDocument.body) return sandbox.contentDocument;
    sandbox = document.createElement('iframe');
    sandbox.className = 'sx-gl-sandbox';
    sandbox.setAttribute('aria-hidden', 'true');
    sandbox.tabIndex = -1;
    sandbox.style.cssText = 'position:fixed;left:-20px;top:-20px;width:10px;height:10px;border:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(sandbox);
    const d = sandbox.contentDocument;
    d.open();
    d.write('<!doctype html><html><head><style>.sxp::before,.sxp::after{content:""}</style></head><body><svg xmlns="http://www.w3.org/2000/svg"></svg></body></html>');
    d.close();
    return d;
  }

  // Computed style of a fresh element of the same tag (or of its ::before) in an empty document.
  function defaultsFor(el, pseudo) {
    const key = `${el.namespaceURI}|${el.localName}|${pseudo || ''}`;
    let d = defaultStyles.get(key);
    if (d) return d;
    const doc = sandboxDoc();
    const svg = el.namespaceURI === SVGNS;
    const probe = doc.createElementNS(el.namespaceURI || XHTML, pseudo ? 'span' : el.localName);
    if (pseudo) probe.setAttribute('class', 'sxp');
    (svg && !pseudo ? doc.querySelector('svg') : doc.body).appendChild(probe);
    const cs = doc.defaultView.getComputedStyle(probe, pseudo || null);
    d = new Map();
    for (let i = 0; i < cs.length; i++) d.set(cs[i], cs.getPropertyValue(cs[i]));
    probe.remove();
    defaultStyles.set(key, d);
    return d;
  }

  const URL_IN = /url\("([^"]+)"\)/g;
  function styleText(cs, def, parent, force, ctx) {
    let s = '';
    for (let i = 0; i < cs.length; i++) {
      const p = cs[i];
      if (SKIP_PROP.test(p) || (force && p in force)) continue;
      const v = cs.getPropertyValue(p);
      if (v === def.get(p) && (NO_INHERIT.test(p) || !parent || v === parent.getPropertyValue(p))) continue;
      if (v.includes('url(')) {
        for (const m of v.matchAll(URL_IN)) if (!/^(#|data:)/.test(m[1])) ctx.urls.add(m[1]);
      }
      s += `${p}:${v};`;
    }
    if (force) for (const k of Object.keys(force)) s += `${k}:${force[k]};`;
    return s;
  }

  function addFamilies(ctx, cs) {
    cs.fontFamily.split(',').forEach((f) => ctx.fams.add(f.trim().replace(/^["']|["']$/g, '').toLowerCase()));
  }

  // The slide root of the clone is shown flat, whatever the live slide is doing.
  const ROOT_FORCE = {
    visibility: 'visible', 'clip-path': 'none', opacity: '1', transform: 'none', filter: 'none',
    translate: 'none', rotate: 'none', scale: 'none', position: 'absolute', left: '0px', top: '0px',
    'z-index': 'auto', 'mask-image': 'none',
  };

  // A canvas/video is copied NOW (WebGL scenes are drawn first, so their buffer is valid) and
  // becomes an <img> whose data: URI is filled in later (toBlob encodes off the main thread).
  function snapshotMedia(el, ctx) {
    const inst = el.tagName === 'CANVAS' ? sceneInstances.find((i) => i.renderer && i.renderer.domElement === el) : null;
    if (inst) { try { drawScene(inst); } catch (_) { /* segue */ } }
    const w = el.tagName === 'VIDEO' ? el.videoWidth : el.width;
    const h = el.tagName === 'VIDEO' ? el.videoHeight : el.height;
    if (!w || !h || (el.tagName === 'VIDEO' && el.readyState < 2)) {
      if (el.tagName === 'VIDEO' && el.poster) { ctx.urls.add(el.poster); return el.poster; }
      return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }
    const copy = document.createElement('canvas');
    copy.width = w;
    copy.height = h;
    const c2 = copy.getContext('2d');
    try {
      c2.drawImage(el, 0, 0, w, h);
      c2.getImageData(0, 0, 1, 1);   // throws when the source is cross-origin (tainted)
    } catch (_) {
      ctx.missing.push(el.tagName === 'VIDEO' ? 'vídeo de outra origem (file://)' : 'canvas com imagem de outra origem');
      return '';
    }
    const token = `sx-media-${ctx.media.length}-${Math.random().toString(36).slice(2)}`;
    ctx.media.push({ token, copy });
    return token;
  }

  function serialize(node, parentCS, ctx, root) {
    if (node.nodeType === 3) return escText(node.data);
    if (node.nodeType !== 1) return '';
    const tag = node.localName;
    const ns = node.namespaceURI || XHTML;
    const html = ns === XHTML;
    if (/^(script|style|noscript|template|link|meta|title)$/i.test(tag)) return '';
    if (node.classList.contains('sx-notes') || node.classList.contains('sx-world-qa')) return '';
    const cs = getComputedStyle(node);
    if (html && cs.display === 'none') return '';
    if (html && /^(iframe|object|embed|portal)$/.test(tag)) { ctx.missing.push(`<${tag}>`); return ''; }
    const media = html && (tag === 'canvas' || tag === 'video');
    const outTag = media ? 'img' : tag;
    let attrs = '';
    if (!parentCS || (node.parentNode && node.parentNode.namespaceURI !== ns)) {
      if (!html) attrs += ` xmlns="${ns}"${ns === SVGNS ? ' xmlns:xlink="http://www.w3.org/1999/xlink"' : ''}`;
    }
    if (media) {
      attrs += ` src="${escAttr(snapshotMedia(node, ctx))}"`;
    } else {
      for (const a of node.attributes) {
        const n = a.name;
        if (!XML_NAME.test(n) || /^(style|class|srcset|sizes|loading|decoding|fetchpriority|contenteditable|tabindex|xmlns(:.*)?)$/i.test(n) || /^(on|data-|aria-)/i.test(n)) continue;
        let v = a.value;
        if (html && tag === 'img' && n === 'src') {
          v = node.currentSrc || node.src;
          if (!/^data:/.test(v)) ctx.urls.add(v);
        } else if (!html && tag === 'image' && /(^|:)href$/.test(n)) {
          v = new URL(v, document.baseURI).href;
          if (!/^data:/.test(v)) ctx.urls.add(v);
        }
        attrs += ` ${n}="${escAttr(v)}"`;
      }
      if (html && /^(input|textarea|select)$/.test(tag) && node.value != null && tag !== 'select') attrs += ` value="${escAttr(String(node.value))}"`;
    }
    let style = styleText(cs, defaultsFor(node), parentCS, root ? ROOT_FORCE : null, ctx);
    if (media) style += 'display:' + (cs.display === 'inline' ? 'inline-block' : cs.display) + ';';
    // ::before / ::after become rules of a generated class.
    let cls = '';
    if (html) {
      ['::before', '::after'].forEach((p) => {
        const ps = getComputedStyle(node, p);
        if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') return;
        if (!cls) cls = `sxc${ctx.n++}`;
        ctx.css.push(`.${cls}${p}{${styleText(ps, defaultsFor(node, p), cs, null, ctx)}}`);
        if (ps.content !== '""') addFamilies(ctx, ps);
      });
    }
    if ([...node.childNodes].some((c) => c.nodeType === 3 && c.data.trim())) addFamilies(ctx, cs);
    const open = `<${outTag}${attrs}${cls ? ` class="${cls}"` : ''} style="${escAttr(style)}"`;
    if (media || (html && VOID_TAG.test(tag))) return `${open}/>`;
    let inner = '';
    for (const c of node.childNodes) inner += serialize(c, cs, ctx, false);
    if (html && tag === 'textarea') inner = escText(node.value || '');
    return `${open}>${inner}</${outTag}>`;
  }

  // Running entrances/transitions of a slide are read at (just before) their end, synchronously,
  // then put back: the capture is the settled slide, and nothing is painted in between.
  function settleForCapture(slide) {
    const undo = [];
    let anims = [];
    try { anims = slide.getAnimations({ subtree: true }); } catch (_) { anims = []; }
    anims.forEach((a) => {
      try {
        const t = a.effect && a.effect.getComputedTiming();
        const ct = a.currentTime;
        if (!t || !Number.isFinite(t.endTime) || t.endTime <= 0 || ct == null || ct >= t.endTime - 1) return;
        a.currentTime = t.endTime - 0.5;
        undo.push(() => { try { a.currentTime = ct; } catch (_) { /* segue */ } });
      } catch (_) { /* segue */ }
    });
    $$('[data-count].sx-in', slide).forEach((el) => {
      const before = el.textContent;
      const target = Number(el.dataset.count ?? parseFloat(before.replace(/[^\d.-]/g, '')));
      if (!Number.isFinite(target)) return;
      el.textContent = formatCount(el, target);
      undo.push(() => { el.textContent = before; });
    });
    return () => undo.reverse().forEach((f) => f());
  }

  const urlData = new Map();   // url → Promise<data: URI | null>
  function dataUrlOf(u) {
    if (/^data:/.test(u)) return Promise.resolve(u);
    // A page opened from disk cannot read file:// (fetch would only log an error).
    if (!/^(https?|blob):/i.test(u)) return Promise.resolve(null);
    if (!urlData.has(u)) {
      urlData.set(u, fetch(u).then((r) => (r.ok ? r.blob() : null)).then((b) => b && blobToData(b)).catch(() => null));
    }
    return urlData.get(u);
  }
  const blobToData = (b) => new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => resolve(null);
    r.readAsDataURL(b);
  });

  // @font-face rules the slide needs, with their files as data: URIs.
  // Readable stylesheets (inline <style>, the single HTML file, http) give their rules. A deck
  // opened from disk cannot read its own CSS files, nor the theme's @import of Google Fonts in
  // them; the page's FontFace objects still say which families, styles, weights and subsets it
  // loaded, so the same Google Fonts CSS is asked again (CORS) and only those subsets are kept.
  const normFam = (f) => String(f).trim().replace(/^["']|["']$/g, '').toLowerCase();
  const normRange = (r) => String(r || 'U+0-10FFFF').toUpperCase().replace(/\s|U\+/g, '').split(',')
    .map((x) => x.split('-').map((h) => parseInt(h.replace(/\?/g, '0'), 16).toString(16)).join('-')).join(',');
  let fontFaces = null;
  function collectFaces() {
    if (fontFaces) return fontFaces;
    fontFaces = (async () => {
      const blocks = [];
      const seen = new Set();
      const fromText = (text, base) => (text.match(/@font-face\s*\{[^}]*\}/g) || []).forEach((css) => blocks.push({ css, base }));
      const fetchCss = async (href) => {
        if (!href || seen.has(href) || !/^https?:/i.test(href)) return;
        seen.add(href);
        try { const r = await fetch(href); if (r.ok) fromText(await r.text(), href); } catch (_) { /* sem rede */ }
      };
      const walk = async (sheet, base) => {
        let rules;
        try { rules = sheet.cssRules; } catch (_) { await fetchCss(sheet.href); return; }
        if (sheet.href) seen.add(sheet.href);
        const here = sheet.href || base;
        for (const r of rules) {
          if (r.type === 3) {   // @import
            let ok = false;
            try { ok = Boolean(r.styleSheet && r.styleSheet.cssRules); } catch (_) { ok = false; }
            if (ok) await walk(r.styleSheet, here); else await fetchCss(new URL(r.href, here).href);
          } else if (r.type === 5) blocks.push({ css: r.cssText, base: here });   // @font-face
          else if (r.cssRules) await walk({ cssRules: r.cssRules, href: null }, here);
        }
      };
      for (const sheet of Array.from(document.styleSheets)) await walk(sheet, document.baseURI);
      const famOf = (css) => normFam((css.match(/font-family\s*:\s*([^;]+)/) || [])[1] || '');
      // Loaded web fonts that no readable rule explains: ask Google Fonts for the same faces.
      const loaded = [];
      if (document.fonts) document.fonts.forEach((f) => { if (f.status === 'loaded') loaded.push(f); });
      const known = new Set(blocks.map((b) => famOf(b.css)));
      const missing = new Map();
      loaded.forEach((f) => {
        const fam = normFam(f.family);
        if (known.has(fam)) return;
        if (!missing.has(fam)) missing.set(fam, { name: f.family.replace(/^["']|["']$/g, ''), tuples: new Set() });
        const w = String(f.weight).trim().split(/\s+/).join('..');
        missing.get(fam).tuples.add(`${f.style === 'italic' ? 1 : 0},${w}`);
      });
      for (const { name, tuples } of missing.values()) {
        const list = [...tuples].sort((x, y) => (x.split(',')[0] - y.split(',')[0]) || (parseFloat(x.split(',')[1]) - parseFloat(y.split(',')[1])));
        const ital = list.some((t) => t.startsWith('1,'));
        const spec = ital ? `ital,wght@${list.join(';')}` : `wght@${list.map((t) => t.split(',')[1]).join(';')}`;
        await fetchCss(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:${spec}&display=swap`);
      }
      // Only the subsets (unicode-range) the page itself loaded.
      const loadedKeys = new Set(loaded.map((f) => `${normFam(f.family)}|${f.style}|${normRange(f.unicodeRange)}`));
      const faces = [];
      blocks.forEach(({ css, base }) => {
        const family = famOf(css);
        if (!family) return;
        const urls = [];
        css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => { urls.push(/^data:/.test(u) ? u : new URL(u, base).href); return m; });
        if (!urls.length) return;
        if (!urls.some((u) => /^data:/.test(u))) {
          const style = /font-style\s*:\s*italic/.test(css) ? 'italic' : 'normal';
          const range = (css.match(/unicode-range\s*:\s*([^;}]+)/) || [])[1];
          if (!loadedKeys.has(`${family}|${style}|${normRange(range)}`)) return;
        }
        faces.push({ family, css, urls });
      });
      return faces;
    })();
    return fontFaces;
  }

  // The src descriptor of an @font-face block (its data: URIs hold ';' and ',': scan, do not split).
  function replaceSrc(css, by) {
    const m = /(^|[;{\s])src\s*:/.exec(css);
    if (!m) return css;
    const start = m.index + m[1].length;
    let i = start + m[0].length - m[1].length;
    let depth = 0;
    let q = '';
    for (; i < css.length; i++) {
      const c = css[i];
      if (q) { if (c === q) q = ''; continue; }
      if (c === '"' || c === "'") q = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (depth === 0 && (c === ';' || c === '}')) break;
    }
    return css.slice(0, start) + by + css.slice(i);
  }

  async function fontCssFor(families, again = false) {
    const faces = (await collectFaces()).filter((f) => families.has(f.family));
    const out = [];
    const have = new Set();
    for (const f of faces) {
      let d = null;
      for (const u of f.urls) { d = await dataUrlOf(u); if (d) break; }
      if (!d) continue;
      // One source, embedded (the image cannot load anything from outside).
      out.push(replaceSrc(f.css, `src: url("${d}")`));
      have.add(f.family);
    }
    // A web font the page shows but the image cannot get would change the text's metrics.
    const live = new Set();
    if (document.fonts) document.fonts.forEach((f) => { if (f.status === 'loaded') live.add(normFam(f.family)); });
    const lost = [...families].filter((f) => live.has(f) && !have.has(f));
    // The page may have loaded another subset since the faces were collected: once more, fresh.
    if (lost.length && !again) { fontFaces = null; return fontCssFor(families, true); }
    return { css: out.join('\n'), lost };
  }

  // Draws slide m at step s into a canvas of w×h device pixels. live = it is on screen now.
  async function rasterSlide(m, s, live, w, h) {
    const slide = m.slide;
    const ctx = { css: [], fams: new Set(), urls: new Set(), media: [], missing: [], n: 0 };
    let body = '';
    const shown = slide.classList.contains('sx-active');
    if (!live) {
      setSlideState(m, s, false);
      applyStepEffects(m, s, true, false);
    }
    if (!shown) slide.classList.add('sx-active');   // styles that depend on .sx-active (removed below, same task)
    const restore = settleForCapture(slide);
    try {
      body = serialize(slide, null, ctx, true);
    } finally {
      restore();
      if (!shown) slide.classList.remove('sx-active');
    }
    if (ctx.missing.length) return { fail: ctx.missing[0] };
    for (const u of ctx.urls) {
      const d = await dataUrlOf(u);
      if (!d) return { fail: `imagem que a página não pode ler (${u.split('/').pop().slice(0, 60)})` };
      body = body.split(escText(u)).join(d);
    }
    for (const md of ctx.media) {
      const blob = await new Promise((r) => md.copy.toBlob(r, 'image/png'));
      const d = blob && await blobToData(blob);
      if (!d) return { fail: 'canvas não pôde ser copiado' };
      body = body.split(md.token).join(d);
    }
    const fonts = await fontCssFor(ctx.fams);
    if (fonts.lost.length) return { fail: `fonte que a página não pode ler (${fonts.lost[0]})` };
    const deckCs = getComputedStyle(deck);
    const css = escText(`${fonts.css}\n${ctx.css.join('\n')}`);
    const svg = `<svg xmlns="${SVGNS}" width="${w}" height="${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">`
      + `<div xmlns="${XHTML}" style="position:relative;overflow:hidden;width:${W}px;height:${H}px;zoom:${w / W};background:${escAttr(deckCs.backgroundColor)};perspective:${escAttr(deckCs.perspective)}">`
      + `<style>${css}</style>${body}</div></foreignObject></svg>`;
    const img = new Image();
    img.decoding = 'sync';
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    try { await img.decode(); } catch (_) { return { fail: 'o navegador não desenhou a imagem do slide' }; }
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const c2 = out.getContext('2d');
    // The image's own document lays the text out (and loads its embedded fonts) on the first
    // draw: draw, give it a moment, draw again.
    c2.drawImage(img, 0, 0, w, h);
    await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 120 }) : r()));
    c2.clearRect(0, 0, w, h);
    c2.drawImage(img, 0, 0, w, h);
    return { canvas: out };
  }

  // ------------------------------------------------ pre-capture
  // What the next navigation may need: the slide on screen (as it is), the next one at step 0
  // and the previous one at its last step — only across boundaries that use a shader.
  function glEligible(a, b) {
    const A = slides[a];
    const B = slides[b];
    return Boolean(A && B) && !A.hasAttribute('data-world') && !B.hasAttribute('data-world') && !hasMorph(A, B);
  }
  function glNeeds() {
    if (current < 0) return [];
    const fwd = current + 1 < slides.length && glKindOf(slides[current + 1]) && glEligible(current, current + 1);
    const back = current > 0 && glKindOf(slides[current]) && glEligible(current - 1, current);
    const list = [];
    if (fwd || back) list.push({ idx: current, step, live: true });
    if (fwd) list.push({ idx: current + 1, step: 0, live: false });
    if (back) list.push({ idx: current - 1, step: model[current - 1].steps, live: false });
    return list;
  }
  const capKey = (idx, s) => `${idx}:${s}`;
  function freshEntry(idx, s) {
    const e = glx.cache.get(capKey(idx, s));
    const [w] = glSize();
    return e && e.tex && e.epoch === glx.epoch && e.w === w ? e : null;
  }

  function glPlan() {
    if (glx.planned || PRINT || REDUCED || !glUsed()) return;
    glx.planned = true;
    const run = () => { glx.planned = false; glCaptureNext(); };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 250 }); else Promise.resolve().then(run);
  }

  async function glCaptureNext() {
    if (glx.busyCapture || !glInit()) return;
    // Never while a transition plays (the leaving slide is still on screen) or the deck is busy
    // opening; the end of the transition plans again.
    if (transition || glx.active) return;
    const needs = glNeeds();
    const keep = new Set(needs.map((n) => capKey(n.idx, n.step)));
    glx.cache.forEach((e, k) => {
      if (!keep.has(k)) { if (e.tex) glx.gl.deleteTexture(e.tex); glx.cache.delete(k); }
    });
    const job = needs.find((n) => {
      if (freshEntry(n.idx, n.step)) return false;
      const e = glx.cache.get(capKey(n.idx, n.step));
      return !(e && e.fail && e.epoch === glx.epoch);
    });
    if (!job) return;
    // Compile the shaders these boundaries use before the click (no hitch on the first one).
    [current, current + 1].forEach((i) => { const k = glKindOf(slides[i]); if (k) glProgram(GL_KINDS[k].shader); });
    glx.busyCapture = true;
    const epoch = glx.epoch;
    const at = current;
    const atStep = step;
    const [w, h] = glSize();
    let res;
    const t0 = performance.now();
    try {
      res = await rasterSlide(model[job.idx], job.step, job.live, w, h);
    } catch (err) {
      res = { fail: String(err && err.message || err) };
    }
    glx.busyCapture = false;
    // The presenter moved on while it was drawing: a capture of the slide on screen is only
    // good for the state it was taken in.
    if (epoch !== glx.epoch || (job.live && (at !== current || atStep !== step))) { glPlan(); return; }
    const key = capKey(job.idx, job.step);
    if (res.fail) {
      glx.cache.set(key, { epoch, fail: res.fail, w });
      glNote(`slide ${job.idx + 1}: a transição de shader vira fade — ${res.fail}. No HTML único (bundle.mjs) ou servido por http isso não acontece.`);
    } else {
      const gl = glx.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, res.canvas);
      res.canvas.width = 0;   // the texture keeps the pixels
      const old = glx.cache.get(key);
      if (old && old.tex) gl.deleteTexture(old.tex);
      glx.cache.set(key, { epoch, tex, w, h, ms: Math.round(performance.now() - t0) });
    }
    glPlan();
  }

  function glInvalidate() {
    glx.epoch++;
    fontFaces = null;
    glPlan();
  }

  // ------------------------------------------------ the transition itself
  // Where the shader's centre goes (impact, drop, zoom): the [data-portal] of the slide that
  // leaves (in the forward sense), else of the one that arrives; none = the centre of the stage.
  function glPoint(a, b) {
    const el = a.querySelector('[data-portal]') || b.querySelector('[data-portal]');
    if (!el) return null;
    // A hidden slide is still laid out (visibility + clip-path): its rects are valid.
    const dr = deck.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const k = screenScale();
    const x = (r.left + r.width / 2 - dr.left) / k;
    const y = (r.top + r.height / 2 - dr.top) / k;
    return [Math.min(1, Math.max(0, x / W)), Math.min(1, Math.max(0, 1 - y / H))];
  }

  function glDraw(run) {
    const gl = glx.gl;
    const t = Math.min(1, Math.max(0, run.t));
    const e = run.ease ? run.ease(run.reverse ? 1 - t : t) : (run.reverse ? 1 - t : t);
    run.dirty = false;
    gl.viewport(0, 0, glx.canvas.width, glx.canvas.height);
    gl.useProgram(run.prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, glx.quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, run.texA);
    gl.uniform1i(run.prog.from, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, run.texB);
    gl.uniform1i(run.prog.to, 1);
    gl.uniform1f(run.prog.progress, e);
    gl.uniform1f(run.prog.ratio, W / H);
    Object.entries(run.prog.uniforms).forEach(([n, u]) => glUniform(gl, u, n in run.params ? run.params[n] : u.value));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // Starts the shader transition from slide fromIdx (at fromStep) to toIdx (at the current step),
  // or returns 0 (nothing changed: the caller runs the CSS transition).
  function glTransition(fromIdx, toIdx, dir, fromStep) {
    if (PRINT || REDUCED || Math.abs(toIdx - fromIdx) !== 1) return 0;
    const from = slides[fromIdx];
    const to = slides[toIdx];
    const boundary = dir >= 0 ? to : from;   // the later slide owns the boundary
    const kind = glKindOf(boundary);
    if (!kind) return 0;
    const say = (mode, reason) => { glx.log.push({ from: fromIdx + 1, to: toIdx + 1, kind, mode, reason }); if (glx.log.length > 50) glx.log.shift(); };
    if (!glInit()) { say('fade', 'sem WebGL'); return 0; }
    if (!glEligible(fromIdx, toIdx)) { say('css', 'mundo 3D ou morph neste par'); return 0; }
    const def = GL_KINDS[kind];
    const prog = glProgram(def.shader);
    const a = freshEntry(fromIdx, fromStep);
    const b = freshEntry(toIdx, step);
    if (!prog || !a || !b) {
      const failed = [glx.cache.get(capKey(fromIdx, fromStep)), glx.cache.get(capKey(toIdx, step))].find((e) => e && e.fail);
      say('fade', !prog ? 'shader não compilou' : failed ? failed.fail : 'imagem do slide ainda não pronta (clique apressado)');
      glPlan();
      return 0;
    }
    const dur = Number(boundary.dataset.transitionDuration || def.duration);
    const params = { ...(def.params || {}) };
    if (def.point) {
      const pt = dir >= 0 ? glPoint(from, to) : glPoint(to, from);
      if (pt) params[def.point] = pt;
    }
    // Earlier slide = "from" of the shader: going back plays it in reverse.
    const run = {
      prog, params, ease: def.ease, reverse: dir < 0, t: 0, dur, t0: performance.now(), raf: 0, dirty: false,
      texA: dir >= 0 ? a.tex : b.tex, texB: dir >= 0 ? b.tex : a.tex,
    };
    const [w, h] = [a.w, a.h];
    if (glx.canvas.width !== w || glx.canvas.height !== h) { glx.canvas.width = w; glx.canvas.height = h; }
    glDraw(run);
    // Moving content (3D, canvas, video) keeps moving while its image stands still: the canvas
    // fades in over the live old slide and fades out over the live new one (a few frames), so
    // neither end jumps. Without it, the switch is immediate.
    const moving = (el) => Boolean(el.querySelector('canvas, video'));
    const fadeIn = moving(from) ? Math.min(160, dur * 0.1) : 0;
    const fadeOut = moving(to) ? Math.min(200, dur * 0.12) : 0;
    let switched = false;
    // From the switch on, the DOM is the new slide under the canvas: finishing early is clean.
    const switchDom = () => {
      if (switched) return;
      switched = true;
      setSlideState(model[toIdx], step, false);
      from.classList.remove('sx-active', 'sx-leaving');
      to.classList.add('sx-active');
      setWorldShown(false);
    };
    glx.canvas.style.opacity = fadeIn ? '0' : '';
    glx.canvas.classList.add('is-on');
    if (!fadeIn) switchDom();
    else from.classList.add('sx-leaving');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(run.raf);
      switchDom();
      glx.canvas.classList.remove('is-on');
      glx.canvas.style.opacity = '';
      if (glx.active === run) glx.active = null;
      if (transition && transition.finish === finish) transition = null;
      glPlan();
    };
    run.finish = finish;
    const tick = (now) => {
      if (done) return;
      const ms = (Number(now) || performance.now()) - run.t0;
      run.t = Math.min(1, Math.max(0, ms / dur));
      if (run.t >= 1) { finish(); return; }
      let o = 1;
      if (fadeIn && ms < fadeIn) o = ms / fadeIn; else switchDom();
      if (fadeOut && dur - ms < fadeOut) o = Math.max(0, (dur - ms) / fadeOut);
      glx.canvas.style.opacity = o < 1 ? o.toFixed(3) : '';
      if (qaLazy()) run.dirty = true; else glDraw(run);
      run.raf = requestAnimationFrame(tick);
    };
    run.raf = requestAnimationFrame(tick);
    glx.active = run;
    transition = { finish };
    busy(dur);
    say('gl', '');
    return dur;
  }

  if (!PRINT && !REDUCED && glUsed()) {
    let resizeTimer = 0;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(glInvalidate, 250); });
    if (document.fonts) document.fonts.addEventListener('loadingdone', glInvalidate);
    deck.addEventListener('load', (e) => { if (e.target && e.target.tagName === 'IMG') glInvalidate(); }, true);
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
    const prevStep = step;
    const dir = prev < 0 ? 1 : Math.sign(index - prev);
    current = index;
    step = Math.min(stepTo, model[index].steps);

    const m = model[index];
    if (prev >= 0) $$('video', slides[prev]).forEach((v) => { cancelAnimationFrame(v._sxRaf); v.pause(); });
    applyStepEffects(m, step, true, false);
    let delay = 0;
    let shader = false;
    if (prev >= 0 && !instant && !isOpening && glTransition(prev, index, dir, prevStep)) {
      // A shader transition brings the whole slide (its step as captured): no entrance on top.
      shader = true;
    } else if (prev >= 0 && !instant && !isOpening) {
      // Hide everything that will animate before the slide becomes visible.
      m.groups.forEach((els) => els.forEach(hide));
      delay = runTransition(prev, index, dir, prevStep, step);
    } else {
      slides.forEach((s, i) => s.classList.toggle('sx-active', i === index));
      slides.forEach((s) => s.classList.remove('sx-leaving'));
      setWorldShown(m.slide.hasAttribute('data-world'));
    }
    const animate = !instant && step === 0 && !shader;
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
    glPlan();
    document.dispatchEvent(new CustomEvent('slidex:change', { detail: { index, step } }));
  }

  // R (or a click on [data-repetir]): the teacher repeats the demonstration of the current step.
  // Step > 0: back to the previous step instantly, then this step plays again (entrances, tracks,
  // scenes). Step 0: the slide's entrance plays again and its scenes hear step 0 again (their
  // onStep gets a third argument { replay: true }; global scenes get replay: true in onSlide; the
  // per-slide onEnter runs again). Decks can also listen to the 'slidex:repetir' event.
  let replaying = false;
  function replay() {
    if (current < 0 || overview) return;
    const m = model[current];
    finishTransition();
    resetBusy();
    opening = null;
    const s = step;
    if (s > 0) {
      (m.groups[s] || []).forEach(hide);
      step = s - 1;
      applyStepEffects(m, step, true);
      step = s;
      playGroup(m, step, 0);
      applyStepEffects(m, step, false);
    } else {
      m.groups.forEach((els) => els.forEach(hide));
      sceneInstances.forEach((inst) => { if (inst.slide === m.slide) inst.step = -1; if (inst.global) inst.key = ''; });
      setSlideState(m, 0, !REDUCED, 0);
      replaying = true;
      try { applyStepEffects(m, 0, REDUCED); onEnterSlide(m, REDUCED); } finally { replaying = false; }
    }
    updateUI();
    document.dispatchEvent(new CustomEvent('slidex:repetir', { detail: { index: current, step } }));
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
      glPlan();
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
      glPlan();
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
          <dt>R</dt><dd>Repetir a demonstração</dd>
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
      case 'r': case 'R': e.preventDefault(); replay(); break;
      case '?': help.hidden = !help.hidden; break;
      default: break;
    }
  });

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-repetir]');
    if (b) { e.preventDefault(); e.stopPropagation(); replay(); }
  }, true);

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
    replay,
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
    // Shader transitions (QA): which exist, whether WebGL runs, which slide images are ready and
    // what each recent change of slide did ({ from, to, kind, mode: 'gl' | 'fade' | 'css', reason }).
    transitions: Object.keys(GL_KINDS),
    // QA: the image a shader transition would use for slide i (0-based) at step s, as a data: URI
    // (or { fail }), at the stage's device resolution; compare it with a screenshot of the slide.
    glSnapshot: async (i, s = 0) => {
      const m = model[i];
      if (!m || PRINT) return { fail: 'sem slide' };
      const [w, h] = glSize();
      const r = await rasterSlide(m, s, i === current && s === step, w, h);
      if (r.fail) return r;
      return { url: r.canvas.toDataURL('image/png') };
    },
    glStatus: () => ({
      webgl: glx.ok,
      active: Boolean(glx.active),
      ready: [...glx.cache].filter(([, e]) => e.tex && e.epoch === glx.epoch).map(([k]) => k),
      // ms each ready image took (slide:step → ms; the engine makes them while the slide is shown)
      timing: Object.fromEntries([...glx.cache].filter(([, e]) => e.tex).map(([k, e]) => [k, e.ms])),
      size: glx.ok ? glSize() : null,
      failed: [...glx.cache].filter(([, e]) => e.fail).map(([k, e]) => `${k} ${e.fail}`),
      log: glx.log.slice(),
    }),
  };
})();
