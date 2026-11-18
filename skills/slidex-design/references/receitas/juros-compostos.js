// Receita Slidex (exemplo de calibração fora das aulas de odontologia). Leia receitas.md antes de adaptar.
// CONTEÚDO DO EXEMPLO — não copie: capital, taxa e prazo (R$ 1.000 a 10% ao ano) são números de
//   exemplo; num deck real eles vêm do material, e só eles. A TÉCNICA está no bloco abaixo.
// Juros compostos — colunas do saldo ano a ano (capital · juros simples · juros sobre juros) num canvas 2D.
// O que explica é a ESCALA: enquanto as colunas sobem, o eixo y reescala (a câmera recua) e as
// colunas antigas encolhem; a reta tracejada dos juros simples achata e a faixa laranja domina.
//
// TÉCNICA
// · Estado contínuo, não quadros: st = { ano (fracionário), xs (anos que cabem no eixo x) } define
//   tudo; draw() é uma função pura dele. ALVOS[k] = o estado COMPLETO do passo k (todas as
//   propriedades, não só as que o passo k mexe). Cada propriedade anda numa janela do passo
//   (QUANDO): xs em 0–450 ms (o eixo x abre espaço para os novos anos), ano em 300–1450 ms (varre
//   do que está na tela ao novo; a coluna n cresce enquanto ano vai de n−1 a n, uma depois da outra,
//   e o topo do eixo y = composto(ano) × 1,16: a coluna mais nova sempre "bate no teto").
// · APRESSADO (clique no meio de um passo): o passo novo parte do que está NA TELA (de = cópia de st,
//   talvez a meio caminho) e leva TODAS as propriedades ao alvo completo dele. Nada fica congelado
//   pela metade, nada salta. O defeito que isto evita: um go() que anima só as propriedades do passo
//   novo deixa as do passo anterior paradas onde o clique as pegou (rodelas no meio do voo) e elas
//   saltam no passo seguinte. Teste com frames.mjs … --gap 300.
// · Uma instância por canvas (querySelectorAll('.jc-cv'), sem id): com data-print="passos" o engine
//   copia o slide uma vez por passo e cada cópia desenha o seu passo (slide.dataset.step em ?print).
// · Curvas sem rebote: easeInOutCubic na varredura e no eixo x (dinheiro não quica).
// · Rótulos em HTML sobre o canvas (eixos, total), movidos por transform: o lint mede contraste,
//   a fonte é a do tema e não há texto desenhado no canvas (nada abaixo de 20 px).
// · Grade que troca de densidade sem saltar: cada valor (múltiplo de 1.000) pertence ao maior nível
//   que o divide (1k, 5k, 10k); a opacidade vem do espaçamento em px desse nível na escala atual.
//   Cada nível tem de dividir o seguinte: com 2k no meio, 2-4-5-6-8 mil apareciam juntos, irregulares.
// · Cores lidas das variáveis CSS do painel (--jc-capital, --jc-simples, --jc-composto, --jc-grade, --jc-reta):
//   o tema muda o canvas sem tocar no JS.
// · Resolução S = min(2, devicePixelRatio × escala do palco): nítido no projetor 4K, leve no notebook.
//   Recalcula no resize.
// · Passo detectado por MutationObserver em data-step (síncrono com o clique, depois do reset do
//   busy) + Slidex.busy(1500) ao começar a varredura (orçamento de passo de rotina ≤ 1500 ms): motion-frames e frames … :fim leem a duração.
//   Passo que não move o canvas: Slidex.busy(0) (também é declaração). Canvas que corre sempre
//   (ampulheta, partículas): data-loop="o que o movimento mostra" no canvas, não busy.
// · ?print, movimento reduzido, voltar um passo, ou chegar ao slide já num passo → estado assentado
//   do passo (sem animação), com os mesmos valores.
//
// ARMADILHAS
// · Tracejado na cor da faixa que ele delimita (azul sobre azul) some: use a cor do texto (--jc-reta).
// · Escala que acompanha com atraso (damp) deixa a coluna nova vazar pelo topo; aqui o topo é função
//   direta de `ano`, nunca menor que a coluna mais alta.
// · Mínimo de escala (3.000) de propósito: de 0 a 10 anos a câmera fica parada e a "reta" aparece;
//   se a escala seguisse desde o ano 0, o primeiro clique já pareceria curvo… e a lição se perde.
// · Arredonde cada parcela e confira que a soma bate com o total mostrado (1.000 + 3.000 + 13.449 = 17.449).
// · Coluna nova entrando com o eixo x ainda estreito fica fora do painel: abra o x antes (fase A).
(() => {
  // Uma instância por canvas: as cópias de data-print="passos" (sem id) também desenham.
  document.querySelectorAll('canvas.jc-cv').forEach(montar);

function montar(cv) {
  const box = cv.parentElement;
  const slide = cv.closest('.sx-slide');
  const ctx = cv.getContext('2d');
  const PRINT = document.documentElement.classList.contains('sx-print');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- exemplo (números ilustrativos)
  const C0 = 1000; const TAXA = 0.10;
  const ANOS = [0, 10, 20, 30];                         // ano mostrado em cada passo
  const composto = (n) => C0 * (1 + TAXA) ** n;
  const simples = (n) => C0 * (1 + TAXA * n);
  const brl = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');

  // ---------------------------------------------------------------- geometria (px do painel)
  const W = box.offsetWidth || 1080; const H = box.offsetHeight || 700;
  const P = { l: 128, r: 40, t: 64, b: 72 };
  const PW = W - P.l - P.r; const PH = H - P.t - P.b;
  const topo = (ano) => Math.max(3000, composto(ano) * 1.16);
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  let S = 1;
  function resize() {
    const r = box.getBoundingClientRect();
    const palco = r.width && box.offsetWidth ? r.width / box.offsetWidth : 1;
    S = Math.min(2, Math.max(0.5, (window.devicePixelRatio || 1) * palco));
    cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  }

  // ---------------------------------------------------------------- rótulos HTML
  const el = (cls, txt) => { const e = document.createElement('span'); e.className = cls; e.textContent = txt; box.appendChild(e); return e; };
  const ticks = [];
  for (let v = 0; v <= 20000; v += 1000) ticks.push({ v, e: el('jc-tick', v ? `R$ ${v / 1000} mil` : 'R$ 0') });
  const xl = [0, 10, 20, 30].map((n) => ({ n, e: el('jc-x', n ? String(n) : 'ano 0') }));
  const total = el('jc-total', brl(C0));
  const out = Object.fromEntries([...slide.querySelectorAll('[data-jc]')].map((e) => [e.dataset.jc, e]));
  const anoN = slide.querySelector('.jc-ano-n'); const anoU = slide.querySelector('.jc-ano-u');
  // opacidade ~0 → visibility: hidden + aria-hidden (lint, contagem de palavras e leitor de tela
  // não contam rótulo apagado como texto; os visíveis continuam com contraste medido)
  const put = (e, x, y, a = 1) => {
    e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; e.style.opacity = a.toFixed(3);
    const off = a < 0.02; e.style.visibility = off ? 'hidden' : '';
    if (off) e.setAttribute('aria-hidden', 'true'); else e.removeAttribute('aria-hidden');
  };
  const setText = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };

  // ---------------------------------------------------------------- estado
  // Alvo COMPLETO de cada passo e a janela (ms) em que cada propriedade anda dentro do passo.
  const ALVOS = ANOS.map((a) => ({ ano: a, xs: Math.max(10, a) }));
  const QUANDO = { xs: [0, 450], ano: [300, 1450] };    // abrir o eixo x · varrer os anos
  const DUR = 1450;
  const st = { ...ALVOS[0] };                           // o que está na tela
  let anim = null;                                      // { k, de, para, t0 }
  let passoAtual = 0;
  const cor = (name, fb) => getComputedStyle(box).getPropertyValue(name).trim() || fb;

  function draw() {
    const C = { cap: cor('--jc-capital', '#5d6b86'), simp: cor('--jc-simples', '#3d8bff'), jj: cor('--jc-composto', '#ffb020'), grade: cor('--jc-grade', '#a1a1a6'), reta: cor('--jc-reta', '#f5f5f7') };
    const { ano, xs } = st;
    const ky = PH / topo(ano);
    const Y = (v) => P.t + PH - v * ky;
    const sw = PW / (xs + 1);
    const X = (n) => P.l + (n + 0.5) * sw;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // grade: opacidade pelo espaçamento do nível de cada valor
    ctx.lineWidth = 1;
    ticks.forEach((t) => {
      const nivel = [10000, 5000, 1000].find((L) => t.v % L === 0) || 10000;
      const y = Y(t.v);
      const a = t.v === 0 ? 1 : clamp((nivel * ky - 40) / 30) * (y >= P.t - 6 ? 1 : 0);
      put(t.e, P.l - 116, y - 10, a);
      if (a <= 0 || t.v === 0) return;
      ctx.globalAlpha = 0.22 * a; ctx.strokeStyle = C.grade;
      ctx.beginPath(); ctx.moveTo(P.l, Math.round(y) + 0.5); ctx.lineTo(W - P.r, Math.round(y) + 0.5); ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // colunas: capital · juros simples · juros sobre juros
    const bw = Math.min(64, sw * 0.7);
    let ultimo = 0;
    for (let n = 0; n <= Math.ceil(ano); n++) {
      const g = n === 0 ? 1 : ease(clamp(ano - (n - 1)));
      if (g <= 0) continue;
      if (g >= 1) ultimo = n;
      const partes = [[C0, C.cap], [TAXA * C0 * n, C.simp], [composto(n) - simples(n), C.jj]];
      let base = 0;
      const x = X(n) - bw / 2;
      partes.forEach(([v, c], i) => {
        const h = v * g * ky;
        if (h <= 0.2) return;
        const y = Y(base + v * g);
        ctx.fillStyle = c;
        const top = i === 2 || (i === 1 && partes[2][0] * g * ky < 0.2);
        ctx.beginPath();
        if (top) ctx.roundRect(x, y, bw, h, [Math.min(6, bw / 3), Math.min(6, bw / 3), 0, 0]); else ctx.rect(x, y, bw, h);
        ctx.fill();
        base += v * g;
      });
    }

    // a reta dos juros simples (capital + i·n), tracejada sobre as colunas
    ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = C.reta;
    ctx.beginPath(); ctx.moveTo(X(0), Y(simples(0))); ctx.lineTo(X(ano), Y(simples(ano))); ctx.stroke();
    ctx.setLineDash([]);

    // eixo base
    ctx.globalAlpha = 0.5; ctx.strokeStyle = C.grade; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(P.l, P.t + PH + 1); ctx.lineTo(W - P.r, P.t + PH + 1); ctx.stroke();
    ctx.globalAlpha = 1;

    // rótulos do eixo x e total sobre a última coluna completa
    xl.forEach((l) => put(l.e, X(l.n) - (l.n ? 12 : 30), P.t + PH + 22, l.n <= ano + 0.01 ? 1 : 0));
    const vt = composto(ultimo);
    setText(total, brl(vt));
    const tw = total.offsetWidth || 120;
    put(total, clamp(X(ultimo) - tw / 2, 8, W - tw - 8), Math.max(8, Y(vt) - 52));

    // leitura ao lado (valores do último ano completo)
    setText(anoN, String(ultimo)); setText(anoU, ultimo === 1 ? 'ano' : 'anos');
    setText(out.capital, brl(C0));
    setText(out.simples, brl(TAXA * C0 * ultimo));
    setText(out.jj, brl(composto(ultimo) - simples(ultimo)));
    setText(out.total, brl(composto(ultimo)));
  }

  // ---------------------------------------------------------------- passos
  const live = () => slide.classList.contains('sx-active') || slide.classList.contains('sx-leaving');
  const ULTIMO = ALVOS.length - 1;
  function settle(k) { anim = null; passoAtual = k; Object.assign(st, ALVOS[k]); draw(); }
  function go(k, instant) {
    k = clamp(k, 0, ULTIMO);
    if (k === passoAtual && !instant) return;           // o engine regrava data-step com o mesmo valor
    const avancou = k === passoAtual + 1;
    passoAtual = k;
    // Salto, voltar, PDF, reduzido: o estado assentado do passo, sem animação.
    if (instant || PRINT || REDUCED || !avancou) { settle(k); return; }
    // Apressado: parte do que está NA TELA (talvez no meio do passo anterior) e leva TODAS as
    // propriedades ao alvo completo do passo k.
    anim = { k, de: { ...st }, para: ALVOS[k], t0: performance.now() };
    // Duração declarada para o QA: o canvas é invisível para getAnimations().
    if (window.Slidex && Slidex.busy) Slidex.busy(DUR + 50);
  }
  const passo = () => Number(slide.dataset.step || 0);
  new MutationObserver(() => go(passo(), !live())).observe(slide, { attributes: true, attributeFilter: ['data-step'] });

  function frame(now) {
    requestAnimationFrame(frame);
    if (!anim || !live()) return;
    const t = now - anim.t0;
    if (t >= DUR) { settle(anim.k); return; }
    Object.entries(QUANDO).forEach(([prop, [a, b]]) => {
      st[prop] = anim.de[prop] + (anim.para[prop] - anim.de[prop]) * ease(clamp((t - a) / (b - a)));
    });
    draw();
  }

  resize();
  addEventListener('resize', () => { resize(); draw(); });
  // ?print: o engine já pôs data-step = o passo impresso (o último, data-print-step, ou o da cópia).
  if (PRINT) settle(clamp(Number(slide.dataset.step ?? ULTIMO), 0, ULTIMO));
  else { settle(clamp(passo(), 0, ULTIMO)); requestAnimationFrame(frame); }
}
})();
