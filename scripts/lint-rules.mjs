// Slidex design lint: "AI-slop" tells and typographic quality checks on the RENDERED deck.
//
// Rule ids and intent follow the anti-pattern catalogue of Impeccable
// (https://github.com/pbakaus/impeccable, Apache-2.0, © Paul Bakaus), adapted to slides
// and re-implemented here from scratch against the live DOM. See THIRD_PARTY_NOTICES.md.
//
// lintDeck() runs inside the page (Playwright page.evaluate) on a deck opened with ?print.
// It must stay self-contained: no imports, no closures over module scope.

export function lintDeck() {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  const out = slides.map(() => []);
  const deck = [];

  // ---------------------------------------------------------------- helpers
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    return [h, s, l];
  };
  const colorsIn = (s) => (s.match(/(rgba?|hsla?|oklab|oklch|lab|lch|color)\([^()]*(\([^()]*\)[^()]*)*\)|#[0-9a-f]{3,8}\b/gi) || []);
  const visible = (el, cs) => cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05;
  const ownText = (el) => Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
  const words = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length;
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter((c) => c && c !== 'sx-in').slice(0, 2).join('.') : '';
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44);
    return `<${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}>${t ? ` “${t}”` : ''}`;
  };
  // Intentional exceptions: <html data-lint-ignore="marquee radial-halo"> or on a slide.
  const ignoreList = (el) => new Set(((el && el.dataset.lintIgnore) || '').split(/\s+/).filter(Boolean));
  const deckIgnore = ignoreList(document.documentElement);
  const add = (i, rule, category, level, msg) => {
    if (deckIgnore.has(rule) || ignoreList(slides[i]).has(rule)) return;
    if (!out[i].some((x) => x.rule === rule && x.msg === msg)) out[i].push({ level, rule, category, type: rule, msg });
  };
  const isHeading = (el, cs) => el.matches('h1, h2, h3, .sx-display, .sx-title, .sx-h3, .sx-term, .sx-quote') || parseFloat(cs.fontSize) >= 60;
  const lines = (el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1);
    const rows = [];
    rects.forEach((r) => {
      const row = rows.find((x) => Math.abs(x.top - r.top) < r.height * 0.5);
      if (row) { row.left = Math.min(row.left, r.left); row.right = Math.max(row.right, r.right); } else rows.push({ top: r.top, left: r.left, right: r.right });
    });
    return rows.sort((a, b) => a.top - b.top).map((r) => r.right - r.left);
  };

  const OVERUSED = ['inter', 'roboto', 'fraunces', 'geist', 'plus jakarta sans', 'space grotesk'];
  const SERIF_DISPLAY = /fraunces|recoleta|playfair|newsreader|dm serif|instrument serif|cormorant|libre caslon/i;
  const BUZZ = /\b(revolucion[áa]ri[oa]s?|disruptiv[oa]s?|inovador(es|as)?|de ponta|state[- ]of[- ]the[- ]art|next[- ]generation|world[- ]class|cutting[- ]edge|game[- ]changer|enterprise[- ]grade|best[- ]in[- ]class|industry[- ]leading|mission[- ]critical|future[- ]proof|potencializ\w+|alavanc\w+|sinergia|turbin\w+|empoder\w+|supercharge|streamline|empower|seamless(ly)?|solu[çc][ãa]o completa|l[íi]der de mercado|sem precedentes)\b/gi;
  const fontsSeen = new Map();
  let emDashes = 0;
  let aphorisms = 0;

  slides.forEach((slide, i) => {
    slide.scrollIntoView({ block: 'start' });
    const sr = slide.getBoundingClientRect();
    const scs = getComputedStyle(slide);
    const els = Array.from(slide.querySelectorAll('*')).filter((el) => !el.closest('.sx-notes, svg, .katex, [aria-hidden="true"]'));
    let maxHeading = 0;
    let bodySize = 0;
    const cards = [];

    els.forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none') return;
      // content left hidden at rest (PDF/final state should show everything)
      if (Number(cs.opacity) < 0.05 && cs.visibility !== 'hidden' && words(ownText(el)) >= 2 && !el.closest('.sx-tiles')) {
        add(i, 'content-hidden-at-rest', 'quality', 'warn', `texto invisível no estado final: ${label(el)}`);
      }
      if (!visible(el, cs)) return;
      const text = ownText(el);
      const size = parseFloat(cs.fontSize);

      // fonts actually used for visible text
      if (text) {
        const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
        fontsSeen.set(fam.toLowerCase(), fam);
        if (isHeading(el, cs)) maxHeading = Math.max(maxHeading, size);
        else if (words(text) >= 6) bodySize = Math.max(bodySize, size);
        // Text the author wrote (data-autor on it or on an ancestor) is not "AI cadence":
        // the slop signals become info instead of pushing the agent to rewrite the author.
        const autor = !!el.closest('[data-autor]');
        if (!autor) emDashes += (text.match(/—/g) || []).length;
        const buzz = text.match(BUZZ);
        if (buzz) add(i, 'marketing-buzzword', 'slop', autor ? 'info' : 'warn', autor ? `“${buzz[0]}” é do autor (data-autor): mantido` : `jargão genérico (“${buzz[0]}”): diga o que a coisa faz, com número ou exemplo — se a palavra é do autor, marque data-autor`);
      }

      // gradient-text
      if ((cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') && rgba(cs.color)[3] < 0.1) {
        add(i, 'gradient-text', 'slop', 'warn', `texto em gradiente: ${label(el)} — use cor sólida; ênfase vem de peso e tamanho`);
      }

      // side-tab / border-accent: thick colored border on one side only
      const bw = ['Left', 'Right', 'Top', 'Bottom'].map((s) => parseFloat(cs[`border${s}Width`]) || 0);
      const sideIdx = [0, 1].find((k) => bw[k] >= 3 && bw[1 - k] < 1 && bw[2] < 1 && bw[3] < 1);
      if (sideIdx !== undefined) {
        const c = rgba(cs[`border${sideIdx === 0 ? 'Left' : 'Right'}Color`]);
        if (c[3] > 0.3 && hsl(c)[1] > 0.25) add(i, 'side-tab', 'slop', 'warn', `borda lateral colorida grossa: ${label(el)} — remova ou use um filete de 1px`);
      }

      // dark-glow: zero-offset colored shadow halo
      if (cs.boxShadow && cs.boxShadow !== 'none') {
        cs.boxShadow.split(/,(?![^(]*\))/).forEach((sh) => {
          const nums = (sh.replace(/(rgba?|oklab|oklch|color)\([^)]*\)/g, '').match(/-?\d+(\.\d+)?px/g) || []).map(parseFloat);
          const col = colorsIn(sh)[0];
          if (!col || sh.includes('inset')) return;
          const c = rgba(col);
          const [x = 0, y = 0, blur = 0] = nums;
          if (Math.abs(x) < 1 && Math.abs(y) < 1 && blur >= 12 && c[3] > 0.15 && hsl(c)[1] > 0.4) {
            add(i, 'dark-glow', 'slop', 'warn', `brilho colorido sem deslocamento: ${label(el)} — sombra precisa de direção, ou tire`);
          }
        });
      }

      // purple/violet gradients and radial halos
      const bg = cs.backgroundImage;
      if (bg && bg !== 'none' && bg.includes('gradient') && !el.matches('.sx-bar, .sx-col, .sx-mark')) {
        const hues = colorsIn(bg).map(rgba).filter((c) => c[3] > 0.2).map(hsl).filter(([, s]) => s > 0.35);
        if (hues.some(([h]) => h >= 255 && h <= 300) && /linear|radial|conic/.test(bg)) {
          add(i, 'ai-color-palette', 'slop', 'warn', `gradiente roxo/violeta: ${label(el)} — a paleta-padrão de IA; escolha cores do tema`);
        }
        if (/radial-gradient/.test(bg) && /transparent|rgba\([^)]*,\s*0\)/.test(bg) && hues.length && hsl(rgba(scs.backgroundColor))[2] < 0.25) {
          add(i, 'radial-halo', 'slop', 'info', `halo radial colorido em fundo escuro: ${label(el)} — use só com motivo (ex.: fonte de luz real na cena)`);
        }
      }

      // pulsing / infinite decorative motion on tiny elements
      // subtree:true also returns ::before/::after animations; keep only this element's own.
      el.getAnimations({ subtree: true }).filter((a) => a.effect && a.effect.target === el).forEach((a) => {
        const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
        if (t.iterations === Infinity) {
          const r = el.getBoundingClientRect();
          if (r.width <= 60 && r.height <= 60) add(i, 'pulsing-dot', 'slop', 'info', `pulso infinito em elemento pequeno: ${label(el)} — reserve para dado realmente ao vivo (sx-pin.is-live)`);
        }
      });

      if (!text) return;
      const ls = parseFloat(cs.letterSpacing) || 0;
      const w = words(text);

      // kicker-above-heading
      const next = el.nextElementSibling;
      if (next && w <= 8 && (cs.textTransform === 'uppercase' || ls / size >= 0.08)) {
        const ncs = getComputedStyle(next);
        if (visible(next, ncs) && isHeading(next, ncs) && parseFloat(ncs.fontSize) >= size * 2) {
          if (!el.closest('[data-autor]')) add(i, 'kicker-above-heading', 'slop', 'warn', `rótulo acima do título: ${label(el)} — apague e deixe o título falar; para orientação use data-chapter`);
        }
      }

      // italic serif display
      if (size >= 100 && cs.fontStyle === 'italic' && (SERIF_DISPLAY.test(cs.fontFamily) || /serif/i.test(cs.fontFamily) && !/sans/i.test(cs.fontFamily))) {
        add(i, 'italic-serif-display', 'slop', 'warn', `título display em serifa itálica: ${label(el)} — use romano`);
      }

      // tracking
      if (ls / size < -0.046) add(i, 'extreme-negative-tracking', 'quality', 'warn', `tracking ${(ls / size).toFixed(3)}em aperta demais: ${label(el)} (piso −0,045em)`);
      if (ls / size > 0.05 && w > 6) add(i, 'wide-tracking', 'quality', 'warn', `tracking largo em texto corrido: ${label(el)}`);
      if (cs.textTransform === 'uppercase' && w > 8) add(i, 'all-caps-body', 'quality', 'warn', `texto longo em caixa alta: ${label(el)}`);

      // leading & measure for body text
      const lh = cs.lineHeight === 'normal' ? size * 1.2 : parseFloat(cs.lineHeight);
      const r = el.getBoundingClientRect();
      const rows = lines(el);
      // Display labels/headings (≥ 28 px, weight ≥ 600) read fine tighter than running text.
      const displayish = size >= 28 && Number(cs.fontWeight) >= 600;
      const minLead = displayish ? 1.12 : 1.25;
      if (size < 48 && rows.length >= 2 && lh / size < minLead) add(i, 'tight-leading', 'quality', 'warn', `entrelinha ${(lh / size).toFixed(2)} apertada: ${label(el)} (use ≥ ${displayish ? '1,15 em rótulo/título' : '1,35'})`);
      if (size < 48 && rows.length >= 2 && r.width / (size * 0.5) > 85) add(i, 'line-length', 'quality', 'info', `linha com ~${Math.round(r.width / (size * 0.5))} caracteres: ${label(el)} — limite a ~60–75`);
      if (cs.textAlign === 'justify' && rows.length >= 2) add(i, 'justified-text', 'quality', 'warn', `texto justificado: ${label(el)} — alinhe à esquerda`);

      // heading balance / stragglers
      if (rows.length >= 2) {
        const last = rows[rows.length - 1];
        const prev = rows[rows.length - 2];
        if (isHeading(el, cs) && last < prev * 0.4) add(i, 'unbalanced-heading', 'quality', 'info', `título com última linha curta: ${label(el)} — reescreva ou quebre de propósito`);
        else if (!isHeading(el, cs) && w > 8 && last < size * 3 && words(text.split(/\s+/).slice(-1)[0]) === 1 && last < prev * 0.2) {
          add(i, 'straggler', 'quality', 'info', `palavra sozinha na última linha: ${label(el)}`);
        }
      }

      // oversized display headline
      if (size >= 120 && w > 6 && rows.length >= 3) add(i, 'oversized-h1', 'slop', 'warn', `frase longa em tamanho display (${rows.length} linhas): ${label(el)} — encurte ou reduza para sx-title`);

      // gray text on a saturated surface
      const fg = rgba(cs.color);
      let node = el;
      let surface = null;
      while (node && node !== document.documentElement) {
        const ncs = getComputedStyle(node);
        const c = rgba(ncs.backgroundColor);
        if (c[3] > 0.85) { surface = c; break; }
        node = node.parentElement;
      }
      if (surface && hsl(surface)[1] > 0.35 && hsl(surface)[2] > 0.15 && hsl(surface)[2] < 0.85) {
        const [, s, l] = hsl(fg);
        if (s < 0.08 && l > 0.25 && l < 0.75) add(i, 'gray-on-color', 'quality', 'warn', `texto cinza sobre cor: ${label(el)} — derive o tom da superfície ou use quase branco`);
      }

      // cramped padding inside a filled/bordered box
      if (el.matches('.sx-card, .sx-callout, .sx-option, .sx-pill, .sx-box-label, .sx-pin-label, .sx-ba-tag')) {
        const pad = Math.min(parseFloat(cs.paddingLeft), parseFloat(cs.paddingTop));
        if (pad < Math.max(8, size * 0.35)) add(i, 'cramped-padding', 'quality', 'warn', `texto encostado na borda: ${label(el)}`);
      }

      // text painted under something opaque
      const cx = r.left + Math.min(r.width / 2, 40);
      const cy = r.top + r.height / 2;
      if (r.width > 4 && r.height > 4 && cy > 0 && cy < window.innerHeight && !el.closest('.sx-hero-type')) {
        const top = document.elementFromPoint(cx, cy);
        if (top && top !== el && !el.contains(top) && !top.contains(el)) {
          const tcs = getComputedStyle(top);
          const opaque = rgba(tcs.backgroundColor)[3] > 0.9 || top.matches('img, video, canvas');
          if (opaque && slide.contains(top) && !top.closest('.sx-tiles, .sx-carousel')) add(i, 'text-occlusion', 'quality', 'warn', `texto coberto por ${label(top)}: ${label(el)}`);
        }
      }
    });

    // chapter mark colliding with the content (content taller than the slide pushes the title up)
    const chap = slide.querySelector(':scope > .sx-chapter');
    if (chap) {
      const c = chap.getBoundingClientRect();
      const hit = [...slide.querySelectorAll('h1, h2, h3, p, li, .sx-title, .sx-display, svg, img')].find((el) => {
        if (chap.contains(el) || el.closest('.sx-notes, [data-bleed], .sx-world-shot')) return false;
        const r = el.getBoundingClientRect();
        const s = slide.getBoundingClientRect();
        if (r.width * r.height > 0.4 * s.width * s.height) return false;   // fundo/imagem de tela cheia
        return r.width > 0 && r.left < c.right - 2 && r.right > c.left + 2 && r.top < c.bottom - 2 && r.bottom > c.top + 2;
      });
      if (hit) {
        // Two different causes: content taller than the slide (it pushed the title up), or the
        // slide's own top padding was reduced and the title climbed into the mark.
        const s = slide.getBoundingClientRect();
        const overflow = [...slide.children].some((k) => !k.matches('.sx-notes, .sx-chapter, .sx-world-shot, [data-bleed]') && k.getBoundingClientRect().bottom > s.bottom + 2);
        add(i, 'chapter-collision', 'quality', 'error', overflow
          ? `marca de capítulo em cima de ${label(hit)} — o conteúdo não cabe na altura do slide: corte, divida ou reduza`
          : `marca de capítulo em cima de ${label(hit)} — o conteúdo cabe, mas começa alto demais: aumente o padding-top do slide (≥ ~110 px) ou alinhe o conteúdo mais abaixo`);
      }
    }

    // nested cards
    slide.querySelectorAll('.sx-card .sx-card, .sx-callout .sx-card, .sx-card .sx-callout').forEach((el) => {
      add(i, 'nested-cards', 'slop', 'warn', `card dentro de card: ${label(el)} — achate com espaço e tipografia`);
    });

    // icon tile above heading, repeated
    const tiles = Array.from(slide.querySelectorAll('.sx-icon')).filter((ic) => {
      const nx = ic.nextElementSibling;
      return nx && isHeading(nx, getComputedStyle(nx));
    });
    if (tiles.length >= 3) add(i, 'icon-tile-stack', 'slop', 'warn', `${tiles.length} cards com ícone em quadradinho acima do título — o template de IA; tente ícone ao lado, número ou sem ícone`);

    // repeated identical cards as page structure
    const grid = slide.querySelector('.sx-grid-3, .sx-grid-4');
    if (grid && grid.querySelectorAll(':scope > .sx-card').length >= 3 && tiles.length >= 3) {
      add(i, 'card-grid', 'slop', 'info', 'grade de cards iguais como estrutura do slide — considere passos, comparação ou diagrama');
    }

    // numbered labels
    const nums = els.filter((el) => /^0\d$/.test(ownText(el)) && parseFloat(getComputedStyle(el).fontSize) < 40);
    if (nums.length >= 3) add(i, 'numbered-section-labels', 'slop', 'info', `${nums.length} rótulos 01/02/03 — só mantenha se a sequência informa algo`);

    // decorative backgrounds
    if (slide.classList.contains('sx-bg-grid')) add(i, 'codex-grid-background', 'slop', 'info', 'grade decorativa de fundo — use só em superfície de medida, mapa ou planta');
    if (slide.classList.contains('sx-bg-aurora') || slide.classList.contains('sx-bg-glow')) add(i, 'radial-halo', 'slop', 'info', 'fundo de brilho/aurora — justifique (abertura/encerramento) ou use fundo sólido');
    if (slide.querySelector('.sx-marquee')) add(i, 'marquee', 'slop', 'info', 'letreiro correndo — esconde metade do conteúdo; use só para dado que muda ou faixa de especificações');

    // flat hierarchy
    if (maxHeading && bodySize && maxHeading / bodySize < 1.25) {
      add(i, 'flat-type-hierarchy', 'slop', 'warn', `hierarquia plana: título ${Math.round(maxHeading)}px vs corpo ${Math.round(bodySize)}px (< 1,25×)`);
    }

    // aphoristic cadence: "Não é X. É Y." / "X. Sem Y."
    const lead = slide.querySelector('.sx-display, .sx-title, .sx-lead');
    if (lead && /(^|\.\s)(Não|Nem|Sem|Nada de|Not|No)\b[^.]{0,40}\.\s+[^.]{1,40}\.$/i.test(lead.textContent.trim())) aphorisms++;
  });

  // deck-level
  const used = Array.from(fontsSeen.keys());
  const bad = used.filter((f) => OVERUSED.includes(f));
  const pushDeck = (x) => { if (!deckIgnore.has(x.rule)) deck.push(x); };
  if (bad.length) pushDeck({ level: 'warn', rule: 'overused-font', category: 'slop', msg: `fonte batida: ${bad.map((f) => fontsSeen.get(f)).join(', ')} — escolha uma face com personalidade` });
  const families = used.filter((f) => !/mono|math|katex|ui-|system/.test(f));
  if (families.length > 3) pushDeck({ level: 'warn', rule: 'too-many-families', category: 'quality', msg: `${families.length} famílias tipográficas (${families.join(', ')}) — use no máximo 2 + mono` });
  const bgs = slides.map((s) => hsl(rgba(getComputedStyle(s).backgroundColor)));
  const cream = bgs.filter(([h, s, l]) => h >= 28 && h <= 60 && s >= 0.15 && l >= 0.86 && l <= 0.97).length;
  if (cream >= Math.max(2, slides.length / 3)) pushDeck({ level: 'warn', rule: 'cream-palette', category: 'slop', msg: `${cream} slides com fundo creme/bege — o “tom de bom gosto” padrão de IA` });
  if (emDashes >= 8) pushDeck({ level: 'info', rule: 'em-dash-overuse', category: 'slop', msg: `${emDashes} travessões (—) no texto visível fora de [data-autor] — cadência de IA; troque por ponto, vírgula ou dois-pontos (texto do autor: marque data-autor)` });
  if (aphorisms >= 3) pushDeck({ level: 'info', rule: 'aphoristic-cadence', category: 'slop', msg: `${aphorisms} títulos no molde “Não é X. É Y.” — varie a construção` });
  const chapterless = slides.length >= 12 && !document.querySelector('[data-chapter]');
  if (chapterless) pushDeck({ level: 'info', rule: 'wayfinding', category: 'quality', msg: `${slides.length} slides sem capítulos — marque aberturas de seção com data-chapter` });

  window.scrollTo(0, 0);
  return { slides: out, deck };
}

// ---------------------------------------------------------------- 3D / canvas / density
// The DOM lint above is blind to what is DRAWN: the persistent 3D world and canvas
// simulations. lintPixels() looks at the pixels of the world still that ?print stages on each
// data-world slide (img.sx-world-shot) and at the text that simulations draw on canvases
// (recorded by CANVAS_TEXT_RECORDER, installed before the deck's scripts run).
// Self-contained like lintDeck (runs inside page.evaluate).
export function lintPixels() {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  const out = slides.map(() => []);
  const deck = [];
  const ignoreList = (el) => new Set(((el && el.dataset.lintIgnore) || '').split(/\s+/).filter(Boolean));
  const deckIgnore = ignoreList(document.documentElement);
  const add = (i, rule, level, msg) => {
    if (deckIgnore.has(rule) || ignoreList(slides[i]).has(rule)) return;
    if (!out[i].some((x) => x.msg === msg)) out[i].push({ level, rule, category: 'quality', type: rule, msg });
  };
  const label = (el) => {
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44);
    return `<${el.tagName.toLowerCase()}>${t ? ` “${t}”` : ''}`;
  };
  const W = 480; const H = 270;   // analysis grid: 1 cell = 4×4 px of the 1920×1080 slide
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const opaqueBg = (el, slide) => {
    for (let n = el; n && n !== slide; n = n.parentElement) {
      const cs = getComputedStyle(n);
      const m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor);
      const a = m ? (m[1].split(',')[3] !== undefined ? Number(m[1].split(',')[3]) : 1) : 0;
      if (a > 0.75 || (cs.backgroundImage && cs.backgroundImage !== 'none') || /blur/.test(cs.backdropFilter || '')) return true;
    }
    return false;
  };

  slides.forEach((slide, i) => {
    // 1. Text over the 3D object / object cut at the slide edge (persistent world).
    const shot = slide.querySelector('img.sx-world-shot');
    if (shot && shot.complete && shot.naturalWidth) {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(shot._qaMask || shot, 0, 0, W, H);   // mask without userData.fundo objects
      const d = ctx.getImageData(0, 0, W, H).data;
      let opaque = 0;
      for (let k = 3; k < d.length; k += 4) if (d[k] > 242) opaque++;
      const mask = new Uint8Array(W * H);
      if (opaque > W * H * 0.97) {
        // The scene paints its own background: object = differs from the border's median color.
        const border = [];
        for (let x = 0; x < W; x += 4) { border.push(x * 4, ((H - 1) * W + x) * 4); }
        const med = [0, 1, 2].map((c) => { const v = border.map((o) => d[o + c]).sort((a, b) => a - b); return v[v.length >> 1]; });
        for (let p = 0; p < W * H; p++) {
          const o = p * 4;
          mask[p] = Math.abs(d[o] - med[0]) + Math.abs(d[o + 1] - med[1]) + Math.abs(d[o + 2] - med[2]) > 60 ? 1 : 0;
        }
      } else for (let p = 0; p < W * H; p++) mask[p] = d[p * 4 + 3] > 90 ? 1 : 0;

      const sr = slide.getBoundingClientRect();
      const fx = W / sr.width; const fy = H / sr.height;
      Array.from(slide.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, blockquote, .sx-display, .sx-title, .sx-kicker, .sx-stat, span, strong, em, small, a, label, dt, dd'))
        .filter((el) => !el.closest('.sx-notes, svg, [aria-hidden="true"], [data-on-world]'))
        .filter((el) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()))
        .forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || Number(cs.opacity) < 0.05 || opaqueBg(el, slide)) return;
          const range = document.createRange(); range.selectNodeContents(el);
          let hit = 0; let area = 0;
          Array.from(range.getClientRects()).forEach((r) => {
            const x0 = Math.max(0, Math.floor((r.left - sr.left) * fx)); const x1 = Math.min(W, Math.ceil((r.right - sr.left) * fx));
            const y0 = Math.max(0, Math.floor((r.top - sr.top) * fy)); const y1 = Math.min(H, Math.ceil((r.bottom - sr.top) * fy));
            for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { area++; hit += mask[y * W + x]; }
          });
          if (area > 20 && hit / area > 0.1) {
            add(i, 'world-occlusion', 'warn', `texto sobre o objeto 3D (${Math.round((hit / area) * 100)}% da linha): ${label(el)} — afaste com o shift da tomada, mude a coluna, ou ponha o texto numa placa (fundo opaco)`);
          }
        });

      // Object touching an edge: a run of object pixels on the border that is not the whole
      // edge (a floor/backdrop spanning the edge is intentional).
      const edges = {
        topo: (t) => mask[t], base: (t) => mask[(H - 1) * W + t],
        esquerda: (t) => mask[t * W], direita: (t) => mask[t * W + W - 1],
      };
      const touched = [];
      Object.entries(edges).forEach(([name, at]) => {
        const len = name === 'topo' || name === 'base' ? W : H;
        let on = 0;
        for (let t = 0; t < len; t++) on += at(t);
        const frac = on / len;
        if (frac > 0.04 && frac < 0.85) touched.push(`${name} ${Math.round(frac * 100)}%`);
      });
      let cover = 0; for (let p = 0; p < W * H; p++) cover += mask[p];
      cover /= W * H;
      if (touched.length) {
        // A close-up (object fills the frame, or bleeds on 2+ sides) or a floor at the base is
        // framing; an object mostly in frame that loses one side is an accident (the crown cut
        // at the top in a wide shot).
        const accident = touched.length === 1 && !touched[0].startsWith('base') && cover < 0.35;
        add(i, 'world-edge', accident ? 'warn' : 'info', `objeto 3D toca a borda (${touched.join(', ')}; ocupa ${Math.round(cover * 100)}% do quadro) na tomada "${slide.dataset.shot || '?'}": ${accident ? 'parece cortado sem querer — afaste a câmera ou aumente o shift' : 'enquadramento fechado; confira se o corte é intencional'} (isenção: data-lint-ignore="world-edge")`);
      }
    }

    // 2. Text drawn on canvases (simulations): size in slide pixels.
    (window.__sxCanvasText || []).forEach((rec) => {
      if (!slide.contains(rec.canvas)) return;
      const r = rec.canvas.getBoundingClientRect();
      if (!r.width || !rec.canvas.width) return;
      const px = rec.size * rec.scale * (r.width / rec.canvas.width);
      if (px < 20) add(i, 'canvas-tiny-text', 'warn', `texto desenhado no canvas com ${px.toFixed(1)} px (mín. 20): “${rec.text.slice(0, 40)}” — aumente, ou ponha o rótulo em HTML sobre o canvas (o lint mede contraste só no HTML)`);
    });
  });

  // 3. Cinematic density: "uau" slides per section, and heavy slides in a row.
  const heavySel = '[data-scene], canvas, .sx-parallax, [data-scrub], .sx-hero-type, .sx-before-after, .sx-swap, [data-anim="tiles"], [data-camera], video[data-chapters], .sx-carousel';
  const heavy = slides.map((s) => {
    const why = [];
    const own = s.querySelector(heavySel);
    if (own) why.push(own.matches('canvas') ? 'canvas' : own.tagName === 'VIDEO' ? 'vídeo' : (own.className && typeof own.className === 'string' ? own.className.split(' ')[0] : '') || [...own.attributes].map((a) => a.name).find((n) => n.startsWith('data-')) || own.tagName.toLowerCase());
    if (/portal|cube/.test(s.dataset.transition || '')) why.push(`transição ${s.dataset.transition}`);
    if (s.hasAttribute('data-world') && s.querySelector('[data-step]')) why.push('mundo 3D com passos');
    return why;
  });
  let section = 0; let start = 0; const sections = [];
  slides.forEach((s, i) => {
    if (i && (s.hasAttribute('data-chapter') || s.classList.contains('sx-bg-accent'))) { section++; start = i; }
    (sections[section] = sections[section] || { start, list: [] }).list.push(i);
  });
  sections.forEach((sec) => {
    const wow = sec.list.filter((i) => heavy[i].length);
    if (wow.length > 1 && wow.length > Math.ceil(sec.list.length / 3)) {
      add(wow[0], 'cinematic-density', 'info', `seção com ${wow.length} slides "uau" em ${sec.list.length} (slides ${wow.map((i) => i + 1).join(', ')}): um por seção; entre eles, slides limpos`);
    }
  });
  let run = [];
  slides.forEach((s, i) => {
    if (heavy[i].length) run.push(i); else run = [];
    if (run.length === 3 || run.length === 4) add(i, 'cinematic-density', run.length === 4 ? 'warn' : 'info', `${run.length} slides pesados seguidos (${run.map((k) => `${k + 1}: ${heavy[k].join(' + ')}`).join(' · ')}): dê um respiro entre eles`);
  });
  return { slides: out, deck };
}

// Installed with page.addInitScript before the deck loads: records text drawn on 2D canvases.
export const CANVAS_TEXT_RECORDER = `(() => {
  const rec = window.__sxCanvasText = [];
  const seen = new Set();
  const P = CanvasRenderingContext2D.prototype;
  ['fillText', 'strokeText'].forEach((fn) => {
    const orig = P[fn];
    P[fn] = function (text, ...rest) {
      try {
        const m = /(\\d+(?:\\.\\d+)?)px/.exec(this.font || '');
        const t = this.getTransform ? this.getTransform() : { a: 1, b: 0 };
        const key = (this.canvas.__sxId = this.canvas.__sxId || Math.random()) + '|' + text + '|' + this.font;
        if (m && !seen.has(key) && rec.length < 2000) { seen.add(key); rec.push({ canvas: this.canvas, text: String(text), size: Number(m[1]), scale: Math.hypot(t.a, t.b) }); }
      } catch (e) {}
      return orig.call(this, text, ...rest);
    };
  });

  // Geometry drawn on canvases (fills and strokes), for the svg-geometry lint: Path2D built
  // from SVG path strings keep their "d"; beginPath/moveTo/lineTo/curves/arcs are shadowed as
  // sampled polylines. A full-canvas clearRect starts the list again (one record per frame).
  const geo = window.__sxCanvasGeo = new Map();
  const O = window.Path2D;
  if (O) {
    window.Path2D = class extends O {
      constructor(a) { super(a); if (typeof a === 'string') this.__d = a; else if (a && a.__d) this.__d = a.__d; }
    };
  }
  const sh = (c) => (c.__sh = c.__sh || { subs: [], cur: null });
  const last = (c) => { const h = sh(c); return h.cur && h.cur.pts.length ? h.cur.pts[h.cur.pts.length - 1] : null; };
  const start = (c, x, y) => { const h = sh(c); h.cur = { pts: [[x, y]], closed: false }; h.subs.push(h.cur); };
  const push = (c, x, y) => { const h = sh(c); if (!h.cur) start(c, x, y); else h.cur.pts.push([x, y]); };
  const wrap = (fn, impl) => { const orig = P[fn]; if (!orig) return; P[fn] = function (...a) { try { impl(this, ...a); } catch (e) {} return orig.apply(this, a); }; };
  wrap('beginPath', (c) => { c.__sh = { subs: [], cur: null }; });
  wrap('moveTo', (c, x, y) => start(c, x, y));
  wrap('lineTo', (c, x, y) => push(c, x, y));
  wrap('closePath', (c) => { const h = sh(c); if (h.cur) h.cur.closed = true; });
  wrap('quadraticCurveTo', (c, cx, cy, x, y) => { const p0 = last(c) || [cx, cy]; for (let t = 1; t <= 8; t++) { const u = t / 8; const v = 1 - u; push(c, v * v * p0[0] + 2 * v * u * cx + u * u * x, v * v * p0[1] + 2 * v * u * cy + u * u * y); } });
  wrap('bezierCurveTo', (c, c1x, c1y, c2x, c2y, x, y) => { const p0 = last(c) || [c1x, c1y]; for (let t = 1; t <= 10; t++) { const u = t / 10; const v = 1 - u; push(c, v * v * v * p0[0] + 3 * v * v * u * c1x + 3 * v * u * u * c2x + u * u * u * x, v * v * v * p0[1] + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * y); } });
  const arcPts = (c, x, y, rx, ry, rot, a0, a1, ccw) => {
    let span = a1 - a0;
    if (!ccw && span < 0) span += Math.PI * 2; if (ccw && span > 0) span -= Math.PI * 2;
    if (Math.abs(a1 - a0) >= Math.PI * 2) span = ccw ? -Math.PI * 2 : Math.PI * 2;
    const n = 24; const cr = Math.cos(rot || 0); const sr = Math.sin(rot || 0);
    for (let k = 0; k <= n; k++) { const t = a0 + (span * k) / n; const ex = rx * Math.cos(t); const ey = ry * Math.sin(t); push(c, x + ex * cr - ey * sr, y + ex * sr + ey * cr); }
  };
  wrap('arc', (c, x, y, r, a0, a1, ccw) => arcPts(c, x, y, r, r, 0, a0, a1, ccw));
  wrap('ellipse', (c, x, y, rx, ry, rot, a0, a1, ccw) => arcPts(c, x, y, rx, ry, rot, a0, a1, ccw));
  const rectPts = (c, x, y, w, h) => { start(c, x, y); push(c, x + w, y); push(c, x + w, y + h); push(c, x, y + h); sh(c).cur.closed = true; sh(c).cur = null; };
  wrap('rect', rectPts);
  wrap('roundRect', rectPts);
  const alphaOf = (style) => { if (typeof style !== 'string') return 1; const m = /rgba?\(([^)]+)\)/.exec(style); if (!m) return 1; const v = m[1].split(/[ ,/]+/).filter(Boolean); return v.length > 3 ? parseFloat(v[3]) : 1; };
  const record = (c, kind, arg) => {
    const list = geo.get(c.canvas) || []; if (list.length > 3000) return;
    const t = c.getTransform(); const m = [t.a, t.b, t.c, t.d, t.e, t.f];
    const alpha = c.globalAlpha * alphaOf(kind === 'fill' ? c.fillStyle : c.strokeStyle);
    const st = kind === 'fill' ? c.fillStyle : c.strokeStyle;
    const item = { kind, m, alpha, lw: c.lineWidth, style: typeof st === 'string' ? st : 'gradiente', clipped: !!c.__clip };
    if (arg && O && arg instanceof O) { if (!arg.__d) return; item.d = arg.__d; } else item.subs = sh(c).subs.map((u) => ({ pts: u.pts.slice(), closed: u.closed }));
    list.push(item); geo.set(c.canvas, list);
  };
  // Clipping: what is drawn under ctx.clip() cannot leave the clip, so it is not checked for
  // "leaving" its container (a caries lesion clipped to the tooth outline is right).
  wrap('save', (c) => { (c.__clipStack = c.__clipStack || []).push(c.__clip || 0); });
  wrap('restore', (c) => { c.__clip = (c.__clipStack && c.__clipStack.length) ? c.__clipStack.pop() : 0; });
  wrap('clip', (c) => { c.__clip = (c.__clip || 0) + 1; });
  wrap('fill', (c, a) => record(c, 'fill', a));
  wrap('stroke', (c, a) => record(c, 'stroke', a));
  wrap('clearRect', (c, x, y, w, h) => { if (x <= 0 && y <= 0 && x + w >= c.canvas.width && y + h >= c.canvas.height) geo.set(c.canvas, []); });
})();`;

// ---------------------------------------------------------------- geometry inside drawings
// A shape drawn INSIDE another (canal in the root, instrument in the canal, pupil in the eye)
// must stay inside and, when it is a channel, not hug one wall. The DOM lint sees boxes, not
// geometry; this samples the SVG with isPointInFill. Runs on ?print (final state of each page).
export function lintGeometry() {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  const out = slides.map(() => []);
  const ign = (el) => new Set(((el && el.dataset.lintIgnore) || '').split(/\s+/).filter(Boolean));
  const deckIgnore = ign(document.documentElement);
  const add = (i, rule, level, msg) => {
    if (deckIgnore.has(rule) || ign(slides[i]).has(rule)) return;
    if (!out[i].some((x) => x.msg === msg)) out[i].push({ level, rule, category: 'quality', type: rule, msg });
  };
  const shown = (el, stop) => {
    for (let n = el; n && n !== stop; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) return false;
    }
    return true;
  };
  const bboxOf = (pts) => {
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  };

  // ---- shapes from an SVG (screen px)
  const svgShapes = (svg) => {
    const els = [...svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line')]
      .filter((e) => !e.closest('defs, clipPath, mask, marker, pattern, symbol, [data-lint-ignore~="svg-geometry"]') && typeof e.isPointInFill === 'function' && shown(e, svg));
    if (els.length < 2 || els.length > 250) return [];
    const pt = svg.createSVGPoint();
    return els.map((e) => {
      const cs = getComputedStyle(e);
      let L = 0; try { L = e.getTotalLength(); } catch (_) { L = 0; }
      const M = e.getScreenCTM(); if (!M || !L) return null;
      let inv; try { inv = M.inverse(); } catch (_) { return null; }        // scaled to 0 (collapsed state)
      const pts = [];
      for (let k = 0; k < 160; k++) { const q = e.getPointAtLength((L * k) / 160); pts.push([M.a * q.x + M.c * q.y + M.e, M.b * q.x + M.d * q.y + M.f]); }
      const g = e.closest('g[class], g[id]');
      const own = e.getAttribute('class') || e.id || '';
      return {
        name: `<${e.tagName.toLowerCase()}${own ? '.' + own.split(/\s+/)[0] : ''}${g && g !== e ? ` em g.${(g.getAttribute('class') || g.id).split(/\s+/)[0]}` : ''}>`,
        key: e.getAttribute('d') ? `${e.getAttribute('d')}|${M.a},${M.e},${M.f}` : null,
        rect: e.tagName === 'rect',
        filled: cs.fill !== 'none' && Number(cs.fillOpacity) * Number(cs.opacity) > 0.2 && !['line', 'polyline'].includes(e.tagName),
        pts, bb: bboxOf(pts),
        inFill: (x, y) => { pt.x = inv.a * x + inv.c * y + inv.e; pt.y = inv.b * x + inv.d * y + inv.f; return e.isPointInFill(pt); },
      };
    }).filter(Boolean);
  };

  // ---- shapes from a canvas (recorded fills/strokes of the last frame; screen px)
  const helperSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  helperSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(helperSvg);
  const off = document.createElement('canvas').getContext('2d');
  const canvasShapes = (cv) => {
    const recs = (window.__sxCanvasGeo && window.__sxCanvasGeo.get(cv)) || [];
    if (recs.length < 2) return [];
    const r = cv.getBoundingClientRect(); if (!r.width || !cv.width) return [];
    const f = r.width / cv.width; const fy = r.height / cv.height;
    const toCss = (m, x, y) => [r.left + (m[0] * x + m[2] * y + m[4]) * f, r.top + (m[1] * x + m[3] * y + m[5]) * fy];
    const shapes = [];
    recs.forEach((rec, idx) => {
      if (rec.alpha < 0.2) return;
      let path; let pts = [];
      if (rec.d) {
        path = new Path2D(rec.d);
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        el.setAttribute('d', rec.d); helperSvg.appendChild(el);
        const L = el.getTotalLength();
        for (let k = 0; k < 160; k++) { const q = el.getPointAtLength((L * k) / 160); pts.push(toCss(rec.m, q.x, q.y)); }
        el.remove();
      } else {
        path = new Path2D();
        rec.subs.forEach((u) => { u.pts.forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y))); if (u.closed) path.closePath(); });
        rec.subs.forEach((u) => {
          for (let k = 0; k < u.pts.length - 1 + (u.closed ? 1 : 0); k++) {
            const p0 = u.pts[k]; const p1 = u.pts[(k + 1) % u.pts.length];
            for (let t = 0; t < 4; t++) pts.push(toCss(rec.m, p0[0] + ((p1[0] - p0[0]) * t) / 4, p0[1] + ((p1[1] - p0[1]) * t) / 4));
          }
        });
        if (pts.length < 2) return;
      }
      const m = rec.m;
      shapes.push({
        name: `<canvas#${cv.id || '?'} ${rec.kind === 'fill' ? 'forma' : 'traço'} ${rec.style}${rec.d ? ` Path2D "${rec.d.slice(0, 18)}…"` : ''} perto de ${Math.round((bboxOf(pts).x + bboxOf(pts).width / 2 - r.left) / f)},${Math.round((bboxOf(pts).y + bboxOf(pts).height / 2 - r.top) / fy)} px do canvas>`,
        key: rec.d ? `${rec.d}|${m.join(',')}` : null,
        rect: !rec.d && rec.subs.length === 1 && rec.subs[0].pts.length === 4 && rec.subs[0].closed,
        filled: rec.kind === 'fill',
        clipped: rec.clipped,
        pts, bb: bboxOf(pts),
        inFill: (x, y) => { off.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); return off.isPointInPath(path, (x - r.left) / f, (y - r.top) / fy, 'nonzero'); },
      });
    });
    // A Path2D stroked and also filled is one shape (the glow around the pulp): keep the fill.
    const filledKeys = new Set(shapes.filter((x) => x.filled && x.key).map((x) => x.key));
    return shapes.filter((x) => x.filled || !x.key || !filledKeys.has(x.key));
  };

  // ---- the checks, the same for both
  const check = (i, shapes) => {
    let pairs = 0;
    for (let bi = 0; bi < shapes.length && pairs < 60; bi++) {
      const B = shapes[bi];
      // Panels and backgrounds (rectangles) are layout, not anatomy: things sit on their edges.
      if (!B.filled || B.rect) continue;
      const b = B.bb; const bArea = b.width * b.height;
      for (let ai = bi + 1; ai < shapes.length && pairs < 60; ai++) {
        const A = shapes[ai];
        if (A.key && A.key === B.key) continue;
        const a = A.bb;
        const ix = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
        const iy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
        const aArea = Math.max(1, a.width) * Math.max(1, a.height);
        if ((ix * iy) / aArea < 0.85 || aArea > 0.6 * bArea) continue;     // A is not meant to be inside B
        pairs++;
        let inside = 0; const outPts = [];
        A.pts.forEach(([x, y]) => { if (B.inFill(x, y)) inside++; else outPts.push([x, y]); });
        const fr = inside / A.pts.length;
        // Small marks sitting ON an edge (dose dots on a ring, pins) are meant to straddle it.
        const tiny = Math.max(a.width, a.height) < 0.1 * Math.max(b.width, b.height);
        // An instrument that ENTERS from outside (needle, file handle above the crown) is right:
        // elongated A whose outside part lies beyond B's box. Leaving sideways, into a gap
        // between B's parts (the furcation) or into the wall around it is the error.
        const elongA = Math.max(a.width, a.height) / Math.max(1, Math.min(a.width, a.height)) >= 3;
        // Each stretch of A outside B is judged on its own: past an END of B's box (entering
        // from above, going beyond the apex on purpose) is fine for an elongated A; a stretch
        // whose middle is inside B's box left B sideways or into a gap — the error.
        let entering = false;
        if (elongA && outPts.length) {
          const runs = []; let cur = null;
          A.pts.forEach((q, k) => {
            const outq = !B.inFill(q[0], q[1]);
            if (outq) { if (!cur) { cur = []; runs.push(cur); } cur.push(q); } else cur = null;
          });
          const m = 0.04 * Math.max(b.width, b.height);
          entering = runs.every((run) => {
            const cx = run.reduce((t, q) => t + q[0], 0) / run.length; const cy = run.reduce((t, q) => t + q[1], 0) / run.length;
            return cx < b.x + m || cx > b.x + b.width - m || cy < b.y + m || cy > b.y + b.height - m;
          });
        }
        if (fr >= 0.6 && fr < 0.97 && !tiny && !entering && !A.clipped) {
          add(i, 'svg-geometry', 'warn', `${A.name} sai de ${B.name} em ${Math.round((1 - fr) * 100)}% do contorno: o que está dentro tem de ficar dentro`);
          continue;
        }
        // Channels only: elongated, scanned ACROSS the long axis. A compact shape touching the
        // edge (an access cavity opening to the surface) is not a channel.
        const elong = Math.max(a.width, a.height) / Math.max(1, Math.min(a.width, a.height));
        if (fr >= 0.97 && A.filled && elong >= 2.5) {
          const horizontal = a.height > a.width;
          const thin = [];
          for (let sIdx = 1; sIdx < 14; sIdx++) {
            const along = horizontal ? a.y + (a.height * sIdx) / 14 : a.x + (a.width * sIdx) / 14;
            const lo = horizontal ? b.x - 2 : b.y - 2; const hi = horizontal ? b.x + b.width + 2 : b.y + b.height + 2;
            const step = Math.max(0.5, (hi - lo) / 320);
            const runs = []; let prev = null;
            for (let t = lo; t <= hi; t += step) {
              const x = horizontal ? t : along; const y = horizontal ? along : t;
              const lab = A.inFill(x, y) ? 'A' : B.inFill(x, y) ? 'B' : '.';
              if (lab !== prev) { runs.push({ lab, len: 0 }); prev = lab; }
              runs[runs.length - 1].len += step;
            }
            for (let k = 1; k < runs.length - 1; k++) {
              if (runs[k].lab !== 'A' || runs[k - 1].lab !== 'B' || runs[k + 1].lab !== 'B') continue;
              const w1 = runs[k - 1].len; const w2 = runs[k + 1].len;
              const lo2 = Math.min(w1, w2); const hi2 = Math.max(w1, w2);
              const extent = horizontal ? b.width : b.height;
              if (lo2 < 0.015 * extent && hi2 > 5 * Math.max(lo2, 0.5)) thin.push({ lo2, hi2 });
            }
          }
          if (thin.length >= 2) {
            const w = thin.sort((x, y) => x.lo2 - y.lo2)[0];
            add(i, 'svg-geometry', 'warn', `${A.name} encostado na parede de ${B.name}: ${w.lo2.toFixed(1)} px de um lado × ${w.hi2.toFixed(0)} px do outro (${thin.length} cortes). Um canal/estrutura interna segue o eixo do contorno — derive-o do contorno externo`);
          }
        }
      }
    }
  };

  slides.forEach((slide, i) => {
    slide.scrollIntoView({ block: 'start' });
    // A drawing that cannot be measured is skipped, never a crash of the whole QA.
    slide.querySelectorAll('svg').forEach((svg) => { try { if (!svg.closest('.sx-notes') && shown(svg, slide)) check(i, svgShapes(svg)); } catch (_) { /* skip */ } });
    slide.querySelectorAll('canvas').forEach((cv) => { try { if (!cv.closest('.sx-world, [data-lint-ignore~="svg-geometry"]') && shown(cv, slide)) check(i, canvasShapes(cv)); } catch (_) { /* skip */ } });
  });
  helperSvg.remove();
  return { slides: out };
}

// Live pass (no ?print): drawings of DIFFERENT steps that overlap in the final state — e.g. a
// step-5 clock drawn over the step-1 needle reads as one object. Runs in page.evaluate (async).
export async function lintStepOverlap() {
  const res = [];
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = () => document.getAnimations().forEach((a) => { try { if (a.effect.getTiming().iterations !== Infinity) a.finish(); } catch (_) { /* */ } });
  for (let i = 0; i < Slidex.count; i++) {
    const slide = Slidex.slides[i];
    if (!slide.querySelector('[data-step]') || !slide.querySelector('svg')) continue;
    if ((slide.dataset.lintIgnore || '').includes('step-overlap')) continue;
    const els = [...slide.querySelectorAll('svg path, svg rect, svg circle, svg ellipse, svg polygon, svg polyline, svg line, svg text, svg image')]
      .filter((e) => !e.closest('defs, clipPath, mask, marker, pattern, symbol'));
    const vis = (e) => {
      for (let n = e; n && n !== slide; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.15) return false;
      }
      return true;
    };
    Slidex.goto(i, { stepTo: 999, instant: true });
    const K = Slidex.step;
    const first = new Map();
    for (let k = 0; k <= K; k++) {
      Slidex.goto(i, { stepTo: k, instant: true });
      settle(); await frame(); settle();
      els.forEach((e) => { if (!first.has(e) && vis(e)) first.set(e, k); });
    }
    settle(); await frame();
    const fin = els.filter((e) => vis(e) && first.has(e)).map((e) => ({ e, k: first.get(e), r: e.getBoundingClientRect() }))
      .filter((x) => x.r.width * x.r.height > 4);
    const svgArea = Math.max(...[...slide.querySelectorAll('svg')].map((s) => { const r = s.getBoundingClientRect(); return r.width * r.height; }));
    const hits = [];
    for (let p = 0; p < fin.length; p++) for (let q = p + 1; q < fin.length; q++) {
      const A = fin[p]; const B = fin[q];
      // Step 0 is the scene; later steps may cut into it on purpose (an access cavity in the
      // tooth). Collisions between two ADDED drawings are the suspicious ones.
      if (A.k === B.k || !A.k || !B.k || A.e.closest('g') === B.e.closest('g')) continue;
      const aA = A.r.width * A.r.height; const aB = B.r.width * B.r.height;
      if (Math.max(aA, aB) > 0.35 * svgArea) continue;                        // background, container
      const ix = Math.max(0, Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left));
      const iy = Math.max(0, Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top));
      const inter = ix * iy; const small = Math.min(aA, aB);
      if (inter / small < 0.2 || inter / small > 0.9) continue;               // apart, or one inside the other
      hits.push(`${A.e.tagName}${A.e.closest('g[class]') ? '.' + A.e.closest('g[class]').getAttribute('class').split(' ')[0] : ''} (passo ${A.k}) × ${B.e.tagName}${B.e.closest('g[class]') ? '.' + B.e.closest('g[class]').getAttribute('class').split(' ')[0] : ''} (passo ${B.k})`);
    }
    if (hits.length) res.push({ index: i, msg: `desenhos de passos diferentes se sobrepõem no estado final: ${[...new Set(hits)].slice(0, 3).join('; ')} — no fim do slide (e no PDF) eles viram um objeto só; afaste, ou esconda o anterior quando o novo entra` });
    Slidex.goto(i, { instant: true });
  }
  return res;
}
