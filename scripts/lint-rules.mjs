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
  // Text as the audience reads it: an odometer by its value (aria-label), not the 0–9 tape.
  const readText = (el) => {
    if (!el.querySelector || !el.querySelector('.sx-roll, [aria-hidden="true"]')) return el.textContent || '';
    const c = el.cloneNode(true);
    c.querySelectorAll('.sx-roll').forEach((r) => { r.textContent = r.getAttribute('aria-label') || ''; });
    c.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return c.textContent || '';
  };
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter((c) => c && c !== 'sx-in').slice(0, 2).join('.') : '';
    const t = readText(el).trim().replace(/\s+/g, ' ').slice(0, 44);
    return `<${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}>${t ? ` “${t}”` : ''}`;
  };
  // Intentional exceptions: <html data-lint-ignore="marquee radial-halo"> or on a slide.
  const ignoreList = (el) => new Set(((el && el.dataset.lintIgnore) || '').split(/\s+/).filter(Boolean));
  const deckIgnore = ignoreList(document.documentElement);
  const add = (i, rule, category, level, msg) => {
    if (deckIgnore.has(rule) || ignoreList(slides[i]).has(rule)) return;
    if (!out[i].some((x) => x.rule === rule && x.msg === msg)) out[i].push({ level, rule, category, type: rule, msg });
  };
  const effOpacity = (el) => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= Number(getComputedStyle(n).opacity); return o; };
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
    // a step page of data-print="passos" repeats its slide: deck-wide counts skip it
    const isCopy = slide.hasAttribute('data-print-clone');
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
        if (!autor && !isCopy) emDashes += (text.match(/—/g) || []).length;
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
      // the casing of the author's own title (an all-caps original) is identity, not a slip: info
      if (cs.textTransform === 'uppercase' && w > 8) add(i, 'all-caps-body', 'quality', el.closest('[data-autor]') ? 'info' : 'warn', `texto longo em caixa alta: ${label(el)}${el.closest('[data-autor]') ? ' — é do autor (data-autor); se o original é todo em caixa alta, mantenha só em títulos curtos' : ''}`);

      // leading & measure for body text
      const lh = cs.lineHeight === 'normal' ? size * 1.2 : parseFloat(cs.lineHeight);
      const r = el.getBoundingClientRect();
      const rows = lines(el);
      // Display labels/headings (≥ 28 px, weight ≥ 600) read fine tighter than running text.
      // uppercase labels (menu-like, condensed) read like display type too
      const displayish = size >= 28 && (Number(cs.fontWeight) >= 600 || cs.textTransform === 'uppercase');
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

      // text painted under something opaque: 5 points on every line of the element's own text
      // (a 2-line title whose 2nd line runs under a card is caught, not only its first word).
      if (r.width > 4 && r.height > 4 && !el.closest('.sx-hero-type') && effOpacity(el) > 0.1) {
        const rowsR = [];
        Array.from(el.childNodes).filter((n) => n.nodeType === 3 && n.textContent.trim()).forEach((n) => {
          const rg = document.createRange(); rg.selectNodeContents(n);
          Array.from(rg.getClientRects()).filter((q) => q.width > 2 && q.height > 2).forEach((q) => {
            const row = rowsR.find((x) => Math.abs(x.top - q.top) < q.height * 0.5);
            if (row) { row.left = Math.min(row.left, q.left); row.right = Math.max(row.right, q.right); } else rowsR.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right });
          });
        });
        rowsR.sort((p, q) => p.top - q.top);
        const covered = [];
        // Text that ignores the pointer (labels over a 3D scene) is hit-tested for this pass only.
        const pe = el.style.pointerEvents;
        if (cs.pointerEvents === 'none') el.style.pointerEvents = 'auto';
        rowsR.forEach((row, li) => {
          let hits = 0; let by = null;
          // 5 points across, at the middle and at the baseline of the line (a card that cuts
          // only the bottom of the letters, or the descenders, is still a cut).
          [0.5, 0.74, 0.88].forEach((v) => [0.08, 0.3, 0.5, 0.7, 0.92].forEach((f) => {
            const cy = row.top + (row.bottom - row.top) * v;
            if (cy < 0 || cy > window.innerHeight) return;
            const stack = document.elementsFromPoint(row.left + (row.right - row.left) * f, cy);
            for (const top of stack) {
              if (top === el || el.contains(top) || top.contains(el)) break;      // reached the text: nothing opaque above
              if (!slide.contains(top) || top.closest('.sx-tiles, .sx-carousel, .sx-notes')) continue;
              const tcs = getComputedStyle(top);
              if (tcs.visibility === 'hidden' || Number(tcs.opacity) < 0.5) continue;
              if (rgba(tcs.backgroundColor)[3] > 0.9 || top.matches('img, video, canvas')) { hits++; by = by || top; break; }
            }
          }));
          if (hits >= 2) covered.push({ li, hits, by });
        });
        el.style.pointerEvents = pe;
        if (covered.length) {
          const c = covered[0];
          const which = rowsR.length > 1 ? ` (linha ${covered.map((x) => x.li + 1).join(', ')} de ${rowsR.length}${rowsR.length > 1 && isHeading(el, cs) ? ': o título quebrou e a linha de baixo entrou sob o elemento — encurte, solte o max-width ou desça o conteúdo' : ''})` : '';
          add(i, 'text-occlusion', 'quality', 'warn', `texto coberto por ${label(c.by)}: ${label(el)}${which}`);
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

    // data-print-step="k" prints step k: what enters after k never reaches the PDF. Fine for a
    // build that ends in a summary; text of the author hidden that way is lost content.
    if (!slide.hasAttribute('data-print-clone') && slide.hasAttribute('data-print-step') && !slide.hasAttribute('data-print')) {
      const lost = [...slide.querySelectorAll('.sx-print-hidden')].filter((h) => !h.closest('.sx-notes') && words((h.textContent || '').trim()) >= 1);
      const autor = lost.filter((h) => h.closest('[data-autor]') || h.querySelector('[data-autor]'));
      const show = (h) => `“${(h.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50)}”`;
      if (autor.length) add(i, 'print-step-hides-text', 'quality', 'warn', `data-print-step="${slide.dataset.printStep}" esconde no PDF texto do autor (data-autor) dos passos seguintes: ${autor.slice(0, 2).map(show).join('; ')} — imprima o último passo, use data-print="passos" (uma página por passo) ou leve a frase para o passo impresso`);
      else if (lost.length) add(i, 'print-step-hides-text', 'quality', 'info', `data-print-step="${slide.dataset.printStep}" deixa fora do PDF: ${lost.slice(0, 2).map(show).join('; ')} — confira se é de propósito`);
    }

    // Raster shown bigger than it is: px on the 1920×1080 slide ÷ natural px, as object-fit
    // scales it. Blurred on the projector and in the PDF.
    slide.querySelectorAll('img').forEach((im) => {
      if (im.matches('.sx-world-shot, .sx-world-qa') || im.closest('.sx-notes, [data-lint-ignore~="image-upscale"]') || !im.naturalWidth || !im.complete) return;
      const src = im.currentSrc || im.src || '';
      if (/\.svg(\?|#|$)|^data:image\/svg/i.test(src)) return;
      const ics = getComputedStyle(im);
      if (ics.display === 'none' || ics.visibility === 'hidden' || effOpacity(im) < 0.1) return;
      const rr = im.getBoundingClientRect();
      const sx0 = sr.width ? 1920 / sr.width : 1;                     // slide px (print may scale the page)
      const w = rr.width * sx0; const h = rr.height * sx0;
      if (w < 48 || h < 48) return;
      const fx = w / im.naturalWidth; const fy = h / im.naturalHeight;
      const fit = ics.objectFit;
      const k = fit === 'cover' ? Math.max(fx, fy) : fit === 'contain' || fit === 'scale-down' ? Math.min(fx, fy) : fit === 'none' ? 1 : Math.max(fx, fy);
      const nm = decodeURIComponent(src.split(/[?#]/)[0].split('/').pop() || '').slice(0, 40) || 'imagem embutida';
      const msg = `imagem ampliada ${k.toFixed(1).replace('.', ',')}× além do original: “${nm}” (${im.naturalWidth}×${im.naturalHeight} px exibida em ${Math.round(w)}×${Math.round(h)} no slide de 1920×1080)`;
      if (k > 1.5) add(i, 'image-upscale', 'quality', 'warn', `${msg} — fica borrada no projetor e no PDF: peça o original em alta, ou exiba menor (≤ 1,2×)`);
      else if (k > 1.2) add(i, 'image-upscale', 'quality', 'info', `${msg} — confira a nitidez na tela grande`);
    });

    // SVG text cut by its own viewport: an <svg> clips at its box ("fim da obturação" with
    // text-anchor="end" near x=0 shows as "1 de obturação"). The HTML clip checks do not see it.
    slide.querySelectorAll('svg text').forEach((t) => {
      if (t.closest('defs, symbol, marker, pattern, clipPath, mask, .sx-notes, [data-clip-ok]') || !(t.textContent || '').trim()) return;
      const tcs = getComputedStyle(t);
      if (tcs.display === 'none' || tcs.visibility === 'hidden' || effOpacity(t) < 0.1) return;
      const tr = t.getBoundingClientRect();
      if (tr.width < 2 || tr.height < 2) return;
      const svgEl = t.ownerSVGElement;
      // the outermost clipping viewport (nested <svg> clip too)
      for (let s = svgEl; s; s = s.parentElement && s.parentElement.closest('svg')) {
        if (getComputedStyle(s).overflow === 'visible') continue;
        const vr = s.getBoundingClientRect();
        const cut = Math.max(vr.left - tr.left, tr.right - vr.right, vr.top - tr.top, tr.bottom - vr.bottom);
        if (cut > Math.max(2, 0.12 * Math.min(tr.height, parseFloat(tcs.fontSize) * (t.getScreenCTM() ? Math.hypot(t.getScreenCTM().a, t.getScreenCTM().b) : 1)))) {
          const sl = s.getAttribute('aria-label') || s.getAttribute('class') || '';
          add(i, 'svg-text-clipped', 'quality', 'error', `texto do SVG cortado pela borda do próprio svg (${Math.round(cut)} px de fora): <text> “${t.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}” em <svg${sl ? ` “${sl.slice(0, 36)}”` : ''}> — mova o texto, mude o text-anchor, alargue o viewBox ou ponha overflow: visible no svg (se cabe no slide)`);
          break;
        }
      }
    });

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
    if (lead && !isCopy && /(^|\.\s)(Não|Nem|Sem|Nada de|Not|No)\b[^.]{0,40}\.\s+[^.]{1,40}\.$/i.test(readText(lead).trim())) aphorisms++;
  });

  // deck-level
  const used = Array.from(fontsSeen.keys());
  const bad = used.filter((f) => OVERUSED.includes(f));
  const pushDeck = (x) => { if (!deckIgnore.has(x.rule)) deck.push(x); };
  if (bad.length) pushDeck({ level: 'warn', rule: 'overused-font', category: 'slop', msg: `fonte batida: ${bad.map((f) => fontsSeen.get(f)).join(', ')} — escolha uma face com personalidade` });
  const families = used.filter((f) => !/mono|math|katex|ui-|system/.test(f));
  if (families.length > 3) pushDeck({ level: 'warn', rule: 'too-many-families', category: 'quality', msg: `${families.length} famílias tipográficas (${families.join(', ')}) — use no máximo 2 + mono` });
  const originals = slides.filter((s) => !s.hasAttribute('data-print-clone'));
  const bgs = originals.map((s) => hsl(rgba(getComputedStyle(s).backgroundColor)));
  const cream = bgs.filter(([h, s, l]) => h >= 28 && h <= 60 && s >= 0.15 && l >= 0.86 && l <= 0.97).length;
  if (cream >= Math.max(2, originals.length / 3)) pushDeck({ level: 'warn', rule: 'cream-palette', category: 'slop', msg: `${cream} slides com fundo creme/bege — o “tom de bom gosto” padrão de IA` });
  if (emDashes >= 8) pushDeck({ level: 'info', rule: 'em-dash-overuse', category: 'slop', msg: `${emDashes} travessões (—) no texto visível fora de [data-autor] — cadência de IA; troque por ponto, vírgula ou dois-pontos (texto do autor: marque data-autor)` });
  if (aphorisms >= 3) pushDeck({ level: 'info', rule: 'aphoristic-cadence', category: 'slop', msg: `${aphorisms} títulos no molde “Não é X. É Y.” — varie a construção` });
  const chapterless = originals.length >= 12 && !document.querySelector('[data-chapter]');
  if (chapterless) pushDeck({ level: 'info', rule: 'wayfinding', category: 'quality', msg: `${originals.length} slides sem capítulos — marque aberturas de seção com data-chapter` });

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
    let txt = el.textContent || '';
    if (el.querySelector('.sx-roll, [aria-hidden="true"]')) {
      const c = el.cloneNode(true);
      c.querySelectorAll('.sx-roll').forEach((r) => { r.textContent = r.getAttribute('aria-label') || ''; });
      c.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      txt = c.textContent || '';
    }
    const t = txt.trim().replace(/\s+/g, ' ').slice(0, 44);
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
    // 1. Text over the 3D object / object cut at the slide edge (persistent world). The printed
    // still (img.sx-world-shot) and, when the engine stages them, one hidden QA still per step
    // (img.sx-world-qa[data-step="k"]) and per extreme pose of the live camera (data-pose): roots
    // cut at step 0–3, or a title the object only reaches while orbiting, are caught too. At step
    // k only text revealed by then (step groups ≤ k) counts.
    const shot = slide.querySelector('img.sx-world-shot');
    if (shot && shot.complete && shot.naturalWidth) {
      const stills = [{ img: shot, k: null, pose: null }];
      slide.querySelectorAll('img.sx-world-qa').forEach((q) => {
        if (q.complete && q.naturalWidth) stills.push({ img: q, k: Number(q.dataset.step), pose: q.dataset.pose || null });
      });
      // step group of an element, as the engine numbers them (explicit numbers, then loose ones)
      const stepEls = [...slide.querySelectorAll('[data-step]:not(.sx-world-qa)')];
      const explicit = stepEls.map((e) => e.dataset.step).filter((v) => v !== '' && !isNaN(Number(v)));
      let auto = explicit.length ? Math.max(...explicit.map(Number)) : 0;
      const order = new Map();
      stepEls.forEach((e) => { const v = e.dataset.step; order.set(e, v !== '' && !isNaN(Number(v)) ? Number(v) : ++auto); });
      const nums = [...new Set(order.values())].sort((x, y) => x - y);
      const groupOf = (el) => { const h = el.closest('[data-step]'); return h && slide.contains(h) ? nums.indexOf(order.get(h)) + 1 : 0; };
      const where = (st) => (st.k === null ? 'na tomada impressa' : st.pose ? `ao vivo, no passo ${st.k} com a câmera no extremo do giro (${st.pose})` : `no passo ${st.k}`);

      const sr = slide.getBoundingClientRect();
      const fx = W / sr.width; const fy = H / sr.height;
      const texts = Array.from(slide.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, blockquote, .sx-display, .sx-title, .sx-kicker, .sx-stat, span, strong, em, small, a, label, dt, dd'))
        .filter((el) => !el.closest('.sx-notes, svg, [aria-hidden="true"], [data-on-world]'))
        .filter((el) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()))
        .map((el) => {
          const cs = getComputedStyle(el);
          if (Number(cs.opacity) < 0.05 || opaqueBg(el, slide)) return null;
          // hidden only because the PDF prints an earlier step: still shown live at later steps
          const printHidden = !!el.closest('.sx-print-hidden');
          if (cs.visibility === 'hidden' && !printHidden) return null;
          const range = document.createRange(); range.selectNodeContents(el);
          return { el, g: groupOf(el), printHidden, rects: Array.from(range.getClientRects()) };
        }).filter(Boolean);
      // pictures in HTML over the object (a logo the orbit passes under) count like text
      slide.querySelectorAll('img:not(.sx-world-shot):not(.sx-world-qa)').forEach((im) => {
        if (im.closest('.sx-notes, [data-on-world], [aria-hidden="true"]')) return;
        const cs = getComputedStyle(im);
        if (cs.display === 'none' || Number(cs.opacity) < 0.05) return;
        const printHidden = !!im.closest('.sx-print-hidden');
        if (cs.visibility === 'hidden' && !printHidden) return;
        const r = im.getBoundingClientRect();
        if (r.width * r.height < 400 || r.width * r.height > 0.5 * sr.width * sr.height) return;   // backgrounds
        texts.push({ el: im, g: groupOf(im), printHidden, rects: [r], img: true });
      });
      const occl = new Map();     // el → [{ where, pct }]
      const edgeHits = [];

      stills.forEach((st) => {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(st.img._qaMask || st.img, 0, 0, W, H);   // mask without userData.fundo objects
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

        texts.forEach((t) => {
          if (st.k === null ? t.printHidden : t.g > st.k) return;
          let hit = 0; let area = 0;
          t.rects.forEach((r) => {
            const x0 = Math.max(0, Math.floor((r.left - sr.left) * fx)); const x1 = Math.min(W, Math.ceil((r.right - sr.left) * fx));
            const y0 = Math.max(0, Math.floor((r.top - sr.top) * fy)); const y1 = Math.min(H, Math.ceil((r.bottom - sr.top) * fy));
            for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { area++; hit += mask[y * W + x]; }
          });
          if (area > 20 && hit / area > 0.1) {
            if (!occl.has(t.el)) occl.set(t.el, []);
            occl.get(t.el).push({ where: where(st), pct: Math.round((hit / area) * 100), printed: st.k === null });
          }
        });

        // Object touching an edge: a run of object pixels on the border that is not the whole
        // edge (a floor/backdrop spanning the edge is intentional).
        const edges = {
          topo: (t) => mask[t], base: (t) => mask[(H - 1) * W + t],
          esquerda: (t) => mask[t * W], direita: (t) => mask[t * W + W - 1],
        };
        // A cell on the edge counts when the object continues 3 cells inward (crosses the
        // edge, not an antialiased fringe): thin parts (roots, blades 2–6 px) count too.
        const inward = { topo: (t) => mask[3 * W + t], base: (t) => mask[(H - 4) * W + t], esquerda: (t) => mask[t * W + 3], direita: (t) => mask[t * W + W - 4] };
        const touched = []; const fr = {};
        Object.entries(edges).forEach(([name, at]) => {
          const len = name === 'topo' || name === 'base' ? W : H;
          let on = 0;
          for (let t = 0; t < len; t++) on += at(t) && inward[name](t) ? 1 : 0;
          const frac = on / len;
          if (on >= 3 && frac < 0.85) { touched.push(`${name} ${Math.max(1, Math.round(frac * 100))}%`); fr[name] = frac; }
        });
        let cover = 0; for (let p = 0; p < W * H; p++) cover += mask[p];
        cover /= W * H;
        if (touched.length) {
          // A close-up (object fills the frame, or bleeds on 2+ sides) or a floor at the base
          // (wide) is framing; an object mostly in frame that loses one side is an accident (the
          // crown cut at the top, the roots cut at the base of a wide shot).
          // Only thin parts crossing (< 4% of the edge): a shaft leaving the frame is normal, a cut
          // root or blade is not — reported as info, the eye decides.
          const thin = Object.values(fr).every((f) => f < 0.04);
          const accident = !thin && touched.length === 1 && cover < 0.35 && (!('base' in fr) || fr.base < 0.25);
          edgeHits.push({ st, accident, thin, touched, cover });
        }
      });

      occl.forEach((list, el) => {
        const ws = list.map((x) => x.where);
        const worst = Math.max(...list.map((x) => x.pct));
        const isImg = el.tagName === 'IMG';
        add(i, 'world-occlusion', 'warn', `${isImg ? 'imagem' : 'texto'} sobre o objeto 3D (${worst}% da ${isImg ? 'imagem' : 'linha'}) ${ws.length > 3 ? `${ws.slice(0, 3).join('; ')} e em mais ${ws.length - 3}` : ws.join('; ')}: ${isImg ? `<img> “${decodeURIComponent((el.currentSrc || el.src || '').split(/[?#]/)[0].split('/').pop()).slice(0, 40)}”` : label(el)} — afaste com o shift da tomada (ou dessa etapa), mude a coluna, ou ponha o texto numa placa (fundo opaco)`);
      });
      // one message per verdict (accident / framing), with the stills where it happens
      [true, false].forEach((acc) => {
        const hs = edgeHits.filter((h) => h.accident === acc);
        if (!hs.length) return;
        const h0 = hs.find((h) => h.st.k === null) || hs[0];
        const ws = hs.map((h) => where(h.st));
        const why = acc ? 'parece cortado sem querer — afaste a câmera ou aumente o shift'
          : hs.every((h) => h.thin) ? 'só uma parte fina cruza a borda: haste de instrumento saindo do quadro é normal; raiz, lâmina ou ponta cortada não — confira nos quadros'
            : 'enquadramento fechado; confira se o corte é intencional';
        add(i, 'world-edge', acc ? 'warn' : 'info', `objeto 3D toca a borda (${h0.touched.join(', ')}; ocupa ${Math.round(h0.cover * 100)}% do quadro) na tomada "${slide.dataset.shot || '?'}", ${ws.length > 3 ? `${ws.slice(0, 3).join('; ')} e em mais ${ws.length - 3}` : ws.join('; ')}: ${why} (isenção: data-lint-ignore="world-edge")`);
      });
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
  // Pages that data-print="passos" adds (one per step) are copies of one slide, not slides.
  const live = slides.map((s, i) => i).filter((i) => !slides[i].hasAttribute('data-print-clone'));
  const heavy = slides.map((s) => {
    const why = [];
    const own = s.querySelector(heavySel);
    if (own) why.push(own.matches('canvas') ? 'canvas' : own.tagName === 'VIDEO' ? 'vídeo' : (own.className && typeof own.className === 'string' ? own.className.split(' ')[0] : '') || [...own.attributes].map((a) => a.name).find((n) => n.startsWith('data-')) || own.tagName.toLowerCase());
    if (/portal|cube/.test(s.dataset.transition || '')) why.push(`transição ${s.dataset.transition}`);
    if (s.hasAttribute('data-world') && s.querySelector('[data-step]:not(.sx-world-qa)')) why.push('mundo 3D com passos');
    return why;
  });
  let section = 0; let start = 0; const sections = [];
  live.forEach((i, n) => {
    const s = slides[i];
    if (n && (s.hasAttribute('data-chapter') || s.classList.contains('sx-bg-accent'))) { section++; start = i; }
    (sections[section] = sections[section] || { start, list: [] }).list.push(i);
  });
  sections.forEach((sec) => {
    const wow = sec.list.filter((i) => heavy[i].length);
    if (wow.length > 1 && wow.length > Math.ceil(sec.list.length / 3)) {
      add(wow[0], 'cinematic-density', 'info', `seção com ${wow.length} slides "uau" em ${sec.list.length} (slides ${wow.map((i) => i + 1).join(', ')}): um por seção; entre eles, slides limpos`);
    }
  });
  let run = [];
  live.forEach((i) => {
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
//
// - <use> is expanded: a temporary clone of what it references is put in its place (same parent,
//   class and style, so the CSS transform of the use applies), sampled, and removed at the end.
// - A point within ~1.5 px of B's edge (plus half of B's stroke) counts as inside: shapes that
//   share an edge (iso icon faces, an error band under the cavity floor) are not "leaving".
// - Leaving B is accepted only when A CROSSES B's outline transversally at one END of A, and that
//   end lies past an end of B's box (a needle or file entering through the crown, a file or
//   canal going past the apex/foramen). A shape that runs along the wall and comes out sideways
//   (the canal perforating the root near the apex), or an instrument tip out in a gap of B (the
//   bur in the furcation), is the error.
// - A filled internal shape that REACHES the outline (wall ≈ 0) on a compact stretch is an
//   opening (access cavity, preparation reaching the surface): not a channel hugging the wall.
//   A long thin channel that touches the outline along its side is a strip perforation.
export function lintGeometry() {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  const out = slides.map(() => []);
  const NS = 'http://www.w3.org/2000/svg';
  const dbg = window.__sxGeoDebug ? (window.__sxGeoDebug = []) : null;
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
  const r0 = (v) => Math.round(v * 10) / 10;

  // ---- <use>: clone in place
  const clones = [];
  const fromUse = new WeakMap();
  const expandUses = (svg) => {
    svg.querySelectorAll('use').forEach((u) => {
      if (u.closest('defs, clipPath, mask, marker, pattern, symbol, [data-lint-ignore~="svg-geometry"]')) return;
      const href = u.getAttribute('href') || u.getAttribute('xlink:href') || '';
      const ref = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
      if (!ref || ref.contains(u) || ref.querySelector('use')) return;
      const outer = document.createElementNS(NS, 'g');
      for (const a of [...u.attributes]) if (!/^(href|xlink:href|x|y|width|height|id)$/.test(a.name)) outer.setAttribute(a.name, a.value);
      const inner = document.createElementNS(NS, 'g');
      let tf = `translate(${parseFloat(u.getAttribute('x')) || 0} ${parseFloat(u.getAttribute('y')) || 0})`;
      const isSym = ref.tagName.toLowerCase() === 'symbol';
      const vb = isSym && ref.viewBox && ref.viewBox.baseVal;
      const w = parseFloat(u.getAttribute('width')); const h = parseFloat(u.getAttribute('height'));
      if (vb && vb.width && vb.height && w && h) tf += ` scale(${Math.min(w / vb.width, h / vb.height)}) translate(${-vb.x} ${-vb.y})`;
      inner.setAttribute('transform', tf);
      (isSym ? [...ref.childNodes] : [ref]).forEach((k) => {
        const c = k.cloneNode(true);
        if (c.nodeType === 1) { c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); }
        inner.appendChild(c);
      });
      outer.appendChild(inner);
      outer.setAttribute('data-sx-use-clone', '');
      outer.setAttribute('aria-hidden', 'true');
      u.after(outer);
      clones.push(outer);
      const who = `use${href}${u.getAttribute('class') ? '.' + u.getAttribute('class').trim().split(/\s+/).join('.') : ''}`;
      inner.querySelectorAll('*').forEach((n) => fromUse.set(n, who));
    });
  };

  // Which element: tag#id.classes, start of "d" (or position), the group or <use> it comes from.
  const describe = (e) => {
    const tag = e.tagName.toLowerCase();
    const cls = (e.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean);
    let s = `<${tag}${e.id ? '#' + e.id : ''}${cls.length ? '.' + cls.join('.') : ''}`;
    const d = e.getAttribute('d');
    const at = (n) => e.getAttribute(n);
    if (d) s += ` d="${d.trim().replace(/\s+/g, ' ').slice(0, 24)}…"`;
    else if (tag === 'rect') s += ` x=${at('x') || 0} y=${at('y') || 0} ${at('width')}×${at('height')}`;
    else if (tag === 'circle' || tag === 'ellipse') s += ` cx=${at('cx') || 0} cy=${at('cy') || 0}`;
    else if (tag === 'line') s += ` ${at('x1')},${at('y1')}→${at('x2')},${at('y2')}`;
    else if (at('points')) s += ` points="${at('points').trim().slice(0, 22)}…"`;
    const via = fromUse.get(e);
    if (via) s += ` de <${via}>`;
    else {
      const g = e.parentElement && e.parentElement.closest('g[class], g[id]');
      if (g) s += ` em g${g.id ? '#' + g.id : ''}${g.getAttribute('class') ? '.' + g.getAttribute('class').trim().split(/\s+/)[0] : ''}`;
    }
    return s + '>';
  };
  const svgName = (svg) => {
    const cls = (svg.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean)[0];
    const lab = (svg.getAttribute('aria-label') || '').trim().slice(0, 32);
    return `<svg${svg.id ? '#' + svg.id : ''}${cls ? '.' + cls : ''}${lab ? ` “${lab}${(svg.getAttribute('aria-label') || '').length > 32 ? '…' : ''}”` : ''}>`;
  };

  // ---- shapes from an SVG (screen px)
  const svgShapes = (svg) => {
    const els = [...svg.querySelectorAll('path, rect, circle, ellipse, polygon, polyline, line')]
      .filter((e) => !e.closest('defs, clipPath, mask, marker, pattern, symbol, [data-lint-ignore~="svg-geometry"]') && typeof e.isPointInFill === 'function' && shown(e, svg));
    if (els.length < 2 || els.length > 250) return [];
    const pt = svg.createSVGPoint();
    const where = svgName(svg);
    return els.map((e) => {
      const cs = getComputedStyle(e);
      let L = 0; try { L = e.getTotalLength(); } catch (_) { L = 0; }
      const M = e.getScreenCTM(); if (!M || !L) return null;
      let inv; try { inv = M.inverse(); } catch (_) { return null; }        // scaled to 0 (collapsed state)
      const pts = [];
      for (let k = 0; k < 160; k++) { const q = e.getPointAtLength((L * k) / 160); pts.push([M.a * q.x + M.c * q.y + M.e, M.b * q.x + M.d * q.y + M.f]); }
      const tag = e.tagName.toLowerCase();
      const d = e.getAttribute('d') || '';
      let ub = null; try { const b = e.getBBox(); ub = `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}×${Math.round(b.height)}`; } catch (_) { /* */ }
      const scale = Math.hypot(M.a, M.b);
      return {
        name: describe(e), where, ubox: ub,
        opening: !!e.closest('[data-geo~="abertura"]'),
        key: d ? `${d}|${M.a},${M.e},${M.f}` : null,
        rect: tag === 'rect',
        closed: !['line', 'polyline'].includes(tag) && (!d || /z\s*$/i.test(d.trim())),
        filled: cs.fill !== 'none' && Number(cs.fillOpacity) * Number(cs.opacity) > 0.2 && !['line', 'polyline'].includes(tag),
        stroked: cs.stroke !== 'none' && Number(cs.strokeOpacity) > 0.2,
        sw: (parseFloat(cs.strokeWidth) || 0) * scale,
        pts, bb: bboxOf(pts),
        inFill: (x, y) => { pt.x = inv.a * x + inv.c * y + inv.e; pt.y = inv.b * x + inv.d * y + inv.f; return e.isPointInFill(pt); },
      };
    }).filter(Boolean);
  };

  // ---- shapes from a canvas (recorded fills/strokes of the last frame; screen px)
  const helperSvg = document.createElementNS(NS, 'svg');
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
    recs.forEach((rec) => {
      if (rec.alpha < 0.2) return;
      let path; const pts = [];
      if (rec.d) {
        path = new Path2D(rec.d);
        const el = document.createElementNS(NS, 'path');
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
            const a0 = toCss(rec.m, p0[0], p0[1]); const a1 = toCss(rec.m, p1[0], p1[1]);
            const nn = Math.min(40, Math.max(4, Math.ceil(Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / 4)));
            for (let t = 0; t < nn; t++) pts.push([a0[0] + ((a1[0] - a0[0]) * t) / nn, a0[1] + ((a1[1] - a0[1]) * t) / nn]);
          }
          if (!u.closed && u.pts.length) pts.push(toCss(rec.m, u.pts[u.pts.length - 1][0], u.pts[u.pts.length - 1][1]));
        });
        if (pts.length < 2) return;
      }
      const m = rec.m;
      const bb = bboxOf(pts);
      shapes.push({
        name: `<canvas#${cv.id || '?'} ${rec.kind === 'fill' ? 'forma' : 'traço'} ${rec.style}${rec.d ? ` Path2D "${rec.d.slice(0, 18)}…"` : ''} perto de ${Math.round((bb.x + bb.width / 2 - r.left) / f)},${Math.round((bb.y + bb.height / 2 - r.top) / fy)} px do canvas>`,
        where: `<canvas${cv.id ? '#' + cv.id : ''}>`, ubox: null,
        key: rec.d ? `${rec.d}|${m.join(',')}` : null,
        rect: !rec.d && rec.subs.length === 1 && rec.subs[0].pts.length === 4 && rec.subs[0].closed,
        closed: rec.kind === 'fill' || (rec.d ? /z\s*$/i.test(rec.d.trim()) : rec.subs.every((u) => u.closed)),
        filled: rec.kind === 'fill',
        stroked: rec.kind === 'stroke',
        sw: (rec.lw || 1) * Math.hypot(m[0], m[1]) * f,
        clipped: rec.clipped,
        pts, bb,
        inFill: (x, y) => { off.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); return off.isPointInPath(path, (x - r.left) / f, (y - r.top) / fy, 'nonzero'); },
      });
    });
    // A Path2D stroked and also filled is one shape (the glow around the pulp): keep the fill.
    const filledKeys = new Set(shapes.filter((x) => x.filled && x.key).map((x) => x.key));
    return shapes.filter((x) => x.filled || !x.key || !filledKeys.has(x.key));
  };

  // ---- measurements
  // Main axis (PCA of the outline), length along it, and thickness (2·area/perimeter of a filled
  // outline — the mean width of a strip, true for curved canals too; the stroke for a line).
  const axisOf = (A) => {
    if (A.ax) return A.ax;
    const P = A.pts; const n = P.length;
    let mx = 0; let my = 0; P.forEach(([x, y]) => { mx += x; my += y; }); mx /= n; my /= n;
    let sxx = 0; let syy = 0; let sxy = 0;
    P.forEach(([x, y]) => { const dx = x - mx; const dy = y - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy); const ux = Math.cos(th); const uy = Math.sin(th);
    const t = P.map(([x, y]) => (x - mx) * ux + (y - my) * uy);
    const s = P.map(([x, y]) => -(x - mx) * uy + (y - my) * ux);
    const T0 = Math.min(...t); const T1 = Math.max(...t); const L = Math.max(1, T1 - T0);
    const W = Math.max(1, Math.max(...s) - Math.min(...s));
    let thick = Math.max(1, A.sw || 1);
    if (A.closed && (A.filled || !A.stroked || A.sw < 0.2 * W)) {
      const steps = P.map((p, k) => Math.hypot(P[(k + 1) % n][0] - p[0], P[(k + 1) % n][1] - p[1]));
      const med = steps.slice().sort((a, b) => a - b)[n >> 1] || 1;
      let area = 0; let per = 0;
      P.forEach((p, k) => { if (steps[k] > 6 * med + 2) return; const q = P[(k + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; per += steps[k]; });
      if (per) thick = Math.max(1, Math.min(W, Math.abs(area) / per));   // |Σ| = 2·área
    }
    A.ax = { mx, my, ux, uy, t, T0, T1, L, W, thick, elong: L / thick };
    return A.ax;
  };
  // inside, on the edge (within tol of B's fill), or out
  const near = (B, x, y) => {
    const tol = 1.5 + (B.stroked ? B.sw / 2 : 0);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; if (B.inFill(x + tol * Math.cos(a), y + tol * Math.sin(a))) return true; }
    return false;
  };
  const runsOf = (mask, closed) => {
    const runs = []; let cur = null;
    mask.forEach((o, k) => { if (o) { if (!cur) { cur = []; runs.push(cur); } cur.push(k); } else cur = null; });
    if (closed && runs.length > 1 && mask[0] && mask[mask.length - 1]) { const last = runs.pop(); runs[0] = last.concat(runs[0]); }
    return runs;
  };
  // One stretch of A outside B: accepted only when A crosses B's outline transversally at one end
  // of A (no part of A still inside B "behind" the crossing) and that end is past an end of B's box.
  const judgeRun = (A, B, run, inside) => {
    const ax = axisOf(A);
    const ts = run.map((k) => ax.t[k]);
    const a0 = Math.min(...ts); const a1 = Math.max(...ts);
    const endTol = 0.1 * ax.L;
    const atLow = a0 - ax.T0 <= endTol; const atHigh = ax.T1 - a1 <= endTol;
    let cx = 0; let cy = 0; run.forEach((k) => { cx += A.pts[k][0]; cy += A.pts[k][1]; }); cx /= run.length; cy /= run.length;
    const b = B.bb; const m = 0.04 * Math.max(b.width, b.height);
    const pastEnd = cx < b.x + m || cx > b.x + b.width - m || cy < b.y + m || cy > b.y + b.height - m;
    let behind = -1;
    let transversal = false;
    if (ax.elong >= 3 && atLow !== atHigh) {
      const mg = Math.max(1.5 * ax.thick, 0.06 * ax.L);
      behind = 0;
      ax.t.forEach((t, k) => { if (inside[k] && (atLow ? t < a1 - mg : t > a0 + mg)) behind++; });
      transversal = behind <= 0.2 * run.length;
    }
    // An unfilled compact outline whose outside part is past an end of B's box opens through B's
    // end face (the dashed outline of an access cavity, closed above the crown). Anything else
    // must cross: a filled blob bulging out of the crown (caries drawn outside) is the error.
    return { ok: pastEnd && (transversal || (!A.filled && ax.elong < 3)), atEnd: atLow || atHigh, transversal, pastEnd, behind, n: run.length };
  };

  // ---- the checks, the same for both
  // A path made of several closed pieces (two wedges, one per side) is judged piece by piece
  // when it is the inner shape A; as the container B it stays whole (holes keep working).
  const partsOf = (S, idx) => {
    const P = S.pts; const n = P.length;
    if (n < 6) return [Object.assign(S, { src: idx })];
    const steps = P.map((p, k) => (k ? Math.hypot(p[0] - P[k - 1][0], p[1] - P[k - 1][1]) : 0));
    const med = steps.slice(1).sort((a, b) => a - b)[n >> 1] || 1;
    const cuts = [0]; steps.forEach((d, k) => { if (k && d > 4 * med + 2) cuts.push(k); });
    if (cuts.length < 2) return [Object.assign(S, { src: idx })];
    cuts.push(n);
    const parts = [];
    for (let c = 0; c < cuts.length - 1; c++) {
      const pts = P.slice(cuts[c], cuts[c + 1]);
      if (pts.length >= 3) parts.push(Object.assign({}, S, { pts, bb: bboxOf(pts), ax: null, key: null, src: idx, name: `${S.name} (parte ${c + 1} de ${cuts.length - 1})` }));
    }
    return parts.length > 1 ? parts : [Object.assign(S, { src: idx })];
  };
  const check = (i, shapes) => {
    let pairs = 0;
    const cands = shapes.flatMap((S, k) => partsOf(S, k));
    for (let bi = 0; bi < shapes.length && pairs < 80; bi++) {
      const B = shapes[bi];
      // Panels and backgrounds (rectangles) are layout, not anatomy: things sit on their edges.
      if (!B.filled || B.rect) continue;
      const b = B.bb; const bArea = b.width * b.height;
      if (Math.max(b.width, b.height) < 40) continue;                         // icons, dots
      for (let ai = 0; ai < cands.length && pairs < 80; ai++) {
        const A = cands[ai];
        if (A.src <= bi || (A.key && A.key === B.key) || A.opening) continue;
        const a = A.bb;
        const ix = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
        const iy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
        const aArea = Math.max(1, a.width) * Math.max(1, a.height);
        const boxIn = (ix * iy) / aArea;
        const contained = boxIn >= 0.85 && aArea <= 0.6 * bArea;               // A drawn inside B
        // An instrument (long and thin) can pass through B: judged by where it crosses.
        const instr = !contained && boxIn >= 0.3 && aArea <= 0.6 * bArea && axisOf(A).elong >= 6 && axisOf(A).L > 0.25 * Math.max(b.width, b.height);
        if (!contained && !instr) continue;
        pairs++;
        const state = A.pts.map(([x, y]) => (B.inFill(x, y) ? 2 : near(B, x, y) ? 1 : 0));
        const inside = state.map((v) => v > 0);
        const nOut = state.filter((v) => v === 0).length;
        const nIn = state.filter((v) => v === 2).length;
        const fr = 1 - nOut / A.pts.length;          // inside or on the edge
        const frIn = nIn / A.pts.length;              // strictly inside: is A meant to be inside B?
        // Small marks sitting ON an edge (dose dots on a ring, pins) are meant to straddle it.
        const tiny = Math.max(a.width, a.height) < 0.1 * Math.max(b.width, b.height);
        const runs = nOut ? runsOf(inside.map((v) => !v), A.closed).filter((r) => r.length >= 2) : [];
        const judged = runs.map((r) => judgeRun(A, B, r, inside));
        const bad = judged.filter((j) => !j.ok);
        if (dbg) dbg.push({ slide: i + 1, A: A.name, B: B.name, contained, instr, fr: r0(fr), nIn, nOut, ax: { L: r0(axisOf(A).L), thick: r0(axisOf(A).thick), elong: r0(axisOf(A).elong) }, judged });
        const loc = `${A.ubox ? ` (caixa ${A.ubox} no viewBox)` : ''} em ${A.where}`;
        if (contained && frIn >= 0.6 && fr < 0.97 && !tiny && !A.clipped && bad.length) {
          const side = bad.some((j) => j.atEnd && !j.transversal) ? 'pelo lado (atravessa a parede ao longo do trecho)' : bad.some((j) => !j.pastEnd) ? 'para dentro da caixa de B (um vão, a furca, a parede)' : 'pelo lado';
          add(i, 'svg-geometry', 'warn', `${A.name} sai de ${B.name} em ${Math.round((1 - fr) * 100)}% do contorno, ${side}${loc}: o que está dentro tem de ficar dentro (entrar por uma ponta, como instrumento pela coroa ou lima além do ápice, é aceito)`);
          continue;
        }
        if (instr && !tiny && nIn >= Math.max(8, 0.06 * A.pts.length) && bad.some((j) => !j.pastEnd && j.n >= Math.max(4, 0.1 * A.pts.length))) {
          add(i, 'svg-geometry', 'warn', `${A.name} atravessa ${B.name}: sai para um vão ou parede dentro da caixa de B (ex.: broca/lima passando da câmara para a furca)${loc} — um instrumento entra por uma ponta e para dentro`);
          continue;
        }
        if (!contained || fr < 0.97 || !A.filled) continue;
        // Channels: elongated A scanned ACROSS its main axis, B measured on both sides.
        const ax = axisOf(A);
        if (ax.L / ax.W < 2.5 && ax.elong < 4) continue;
        const px = -ax.uy; const py = ax.ux;
        const R = Math.hypot(b.width, b.height) / 2 + Math.hypot(ax.mx - (b.x + b.width / 2), ax.my - (b.y + b.height / 2)) + 4;
        const step = Math.max(0.5, (2 * R) / 480);
        const tolW = 1.5 + (B.stroked ? B.sw / 2 : 0) + step;
        const thin = []; const touch = [];
        for (let sIdx = 1; sIdx < 14; sIdx++) {
          const tt = ax.T0 + (ax.L * sIdx) / 14;
          const cx0 = ax.mx + ax.ux * tt; const cy0 = ax.my + ax.uy * tt;
          const rr = []; let prev = null;
          for (let s = -R; s <= R; s += step) {
            const x = cx0 + px * s; const y = cy0 + py * s;
            const lab = A.inFill(x, y) ? 'A' : B.inFill(x, y) ? 'B' : '.';
            if (lab !== prev) { rr.push({ lab, len: 0 }); prev = lab; }
            rr[rr.length - 1].len += step;
          }
          for (let k = 1; k < rr.length - 1; k++) {
            if (rr[k].lab !== 'A') continue;
            const wall = (j, dir) => {
              // B then outside: the wall; outside right away (or a hairline of B): touching
              if (rr[j].lab === '.') return 0;
              if (rr[j].lab === 'B') return rr[j].len <= tolW && rr[j + dir] && rr[j + dir].lab === '.' ? 0 : rr[j].len;
              return null;
            };
            const w1 = wall(k - 1, -1); const w2 = wall(k + 1, 1);
            if (w1 === null || w2 === null) continue;
            const lo2 = Math.min(w1, w2); const hi2 = Math.max(w1, w2);
            if (!hi2) continue;
            if (lo2 === 0) touch.push({ sIdx, hi2, aw: rr[k].len });
            else if (lo2 < Math.max(0.015 * Math.max(b.width, b.height), 0.3 * rr[k].len) && hi2 > 5 * lo2) thin.push({ sIdx, lo2, hi2 });
          }
        }
        if (dbg) dbg.push({ slide: i + 1, A: A.name, B: B.name, channel: true, LW: r0(ax.L / ax.W), elong: r0(ax.elong), thick: r0(ax.thick), thin: thin.map((x) => [x.sIdx, r0(x.lo2), r0(x.hi2)]), touch: touch.map((x) => [x.sIdx, r0(x.hi2), r0(x.aw)]) });
        const touchSt = new Set(touch.map((x) => x.sIdx));
        if (thin.length >= 2) {
          const w = thin.sort((x, y) => x.lo2 - y.lo2)[0];
          add(i, 'svg-geometry', 'warn', `${A.name} encostado na parede de ${B.name}: ${w.lo2.toFixed(1)} px de um lado × ${w.hi2.toFixed(0)} px do outro (${thin.length} cortes)${loc}. Um canal/estrutura interna segue o eixo do contorno — derive-o do contorno externo`);
        } else if (touchSt.size + thin.length >= 2 && touchSt.size >= 1 && ax.elong >= 12) {
          // A long thin channel touching the outline along its side, with most of its length
          // inside: a strip perforation. A wide or compact shape reaching the outline is an opening.
          add(i, 'svg-geometry', 'warn', `${A.name} encosta no contorno de ${B.name} pelo lado (parede 0 px em ${touchSt.size} de 13 cortes)${loc}: um canal fino que toca a superfície é perfuração. Se é uma abertura de propósito (cavidade de acesso, preparo), marque data-geo="abertura"`);
        }
      }
    }
  };

  try {
    slides.forEach((slide, i) => {
      slide.scrollIntoView({ block: 'start' });
      // A drawing that cannot be measured is skipped, never a crash of the whole QA.
      slide.querySelectorAll('svg').forEach((svg) => {
        try {
          if (svg.closest('.sx-notes') || svg.parentElement.closest('svg') || !shown(svg, slide)) return;
          const r = svg.getBoundingClientRect();
          if (r.width < 64 && r.height < 64) return;                         // icons
          expandUses(svg);
          check(i, svgShapes(svg));
        } catch (_) { /* skip */ }
      });
      slide.querySelectorAll('canvas').forEach((cv) => { try { if (!cv.closest('.sx-world, [data-lint-ignore~="svg-geometry"]') && shown(cv, slide)) check(i, canvasShapes(cv)); } catch (_) { /* skip */ } });
    });
  } finally {
    clones.forEach((c) => c.remove());
    helperSvg.remove();
  }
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

// ---------------------------------------------------------------- print-only layout
// The PDF is laid out with print media (@media print rules, @page). layoutProbe() measures, per
// slide, how much of each picture/drawing/text box is visible (cut by the slide or by a clipping
// container) and which text boxes clip their text. The snapshot runs it with screen and with print
// media and reports what is cut only in print; export-pdf runs it right before printing.
// Self-contained (runs inside page.evaluate).
export function layoutProbe() {
  const slides = Array.from(document.querySelectorAll('.sx-slide'));
  return slides.map((slide) => {
    const sr = slide.getBoundingClientRect();
    const res = {};
    const els = Array.from(slide.querySelectorAll('img, video, canvas, svg, picture, h1, h2, h3, h4, p, li, figcaption, blockquote, .sx-title, .sx-display, .sx-stat'));
    els.forEach((el, k) => {
      if (el.closest('.sx-notes, [data-bleed], [data-depth], .sx-tiles, .sx-world-qa, .sx-world-shot, [aria-hidden="true"]') || el.parentElement.closest('svg')) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return;
      let r = el.getBoundingClientRect();
      if (!/^(IMG|VIDEO|CANVAS|PICTURE|svg|SVG)$/.test(el.tagName)) {
        // text: the lines themselves, not the box (a centered title in a box wider than the slide)
        const rg = document.createRange(); rg.selectNodeContents(el);
        const q = Array.from(rg.getClientRects()).filter((x) => x.width > 1 && x.height > 1);
        if (!q.length) return;
        const L = Math.min(...q.map((x) => x.left)); const T = Math.min(...q.map((x) => x.top));
        r = { left: L, top: T, right: Math.max(...q.map((x) => x.right)), bottom: Math.max(...q.map((x) => x.bottom)) };
        r.width = r.right - r.left; r.height = r.bottom - r.top;
      }
      if (r.width < 8 || r.height < 8) return;
      let x0 = Math.max(r.left, sr.left); let y0 = Math.max(r.top, sr.top); let x1 = Math.min(r.right, sr.right); let y1 = Math.min(r.bottom, sr.bottom);
      for (let p = el.parentElement; p && p !== slide; p = p.parentElement) {
        const pc = getComputedStyle(p);
        if (pc.overflow === 'visible' && pc.overflowX === 'visible' && pc.overflowY === 'visible' && pc.clipPath === 'none') continue;
        const q = p.getBoundingClientRect();
        x0 = Math.max(x0, q.left); y0 = Math.max(y0, q.top); x1 = Math.min(x1, q.right); y1 = Math.min(y1, q.bottom);
      }
      const vis = Math.max(0, x1 - x0) * Math.max(0, y1 - y0) / (r.width * r.height);
      const txt = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim());
      const clip = txt && cs.overflow !== 'visible' && (el.scrollWidth > el.clientWidth + 3 || el.scrollHeight > el.clientHeight + 3);
      const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
      const src = el.tagName === 'IMG' ? ` “${decodeURIComponent((el.currentSrc || el.src || '').split(/[?#]/)[0].split('/').pop()).slice(0, 40)}”` : '';
      const t = !src && (el.textContent || '').trim() ? ` “${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}”` : '';
      res[k] = { label: `<${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}>${src || t}`, vis: Math.round(vis * 1000) / 1000, w: Math.round(r.width), h: Math.round(r.height), clip };
    });
    return res;
  });
}

// Compares two layoutProbe() results (screen, print): what is cut only in print.
export function printOnlyCuts(screen, print) {
  return print.map((slide, i) => {
    const out = [];
    Object.entries(slide).forEach(([k, p]) => {
      const s = (screen[i] || {})[k];
      if (!s) return;
      if (p.vis < 0.97 && p.vis < s.vis - 0.03) out.push(`${p.label} aparece ${Math.round(p.vis * 100)}% no PDF (na tela ${Math.round(s.vis * 100)}%; ${s.w}×${s.h} na tela, ${p.w}×${p.h} na impressão)`);
      else if (p.clip && !s.clip) out.push(`${p.label} tem o texto cortado só no PDF`);
    });
    return out;
  });
}
