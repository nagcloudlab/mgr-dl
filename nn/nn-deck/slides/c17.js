/* ===========================================================
   Chapter 17 — Loss landscape                (Part 3 · EXPERIMENT)
   Story: the grid of Chapter 16 was a few samples of something continuous: the loss L(w, b) at EVERY
   setting. Slices are parabolas; the whole thing is a bowl with its lowest point at (2, 10). With noisy
   data (case-study stage 2) the bowl's floor sits above zero. Searching = walking downhill on it.
   Numbers: NN.ex.p03.ch17. Maths: NN.part03.loss / bowl / contour / neighbourSearch / bumpy / saddle.
   =========================================================== */
(function () {
  const E = NN.ex.p03.ch17, S = NN.scalar, P3 = NN.part03, H = NN.data.houses5, P03 = window.P03;
  const X = H.X, Y = H.Y, f = P03.f, B = E.bowl, V = E.view, N = E.noisy, W = E.walk;
  const L1 = (w, b) => P3.loss(w, b, X, Y, 'mse');
  const C = Plot.C;
  const LEVEL_COL = ['#C81E1E', '#D9534F', '#E58A87', '#F0BDBB'];

  /** contour plot on a (w, b) graph: exact ellipses from NN.part03.contour */
  function contourPlot(svg, bowl, levels, o = {}) {
    const G = Plot.graph(svg, { x: V.w, y: V.b, box: o.box || [110, 30, 720, 470], xticks: [0, 1, 2, 3, 4], yticks: [-20, -10, 0, 10, 20, 30, 40], xlabel: 'weight w', ylabel: 'bias b', fs: 22 });
    const gC = G.layer(), gL = G.layer(G.over);
    const draw = (bw, lv) => {
      gC.innerHTML = ''; gL.innerHTML = '';
      lv.forEach((level, i) => {
        const pts = P3.contour(bw, level, 240);
        if (!pts.length) return;
        Plot.el('path', { d: pts.map(([w, b], k) => `${k ? 'L' : 'M'}${G.sx(w).toFixed(1)},${G.sy(b).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: LEVEL_COL[i % 4], 'stroke-width': 3 }, gC);
        if (o.labels !== false) {
          // label where the ellipse crosses the vertical line w = bowl.w (upper crossing), if inside the view
          // label at the ring's upper-right extreme (perpendicular to the valley), if inside the view
          // (rings that leave the view are labelled at their most upper-right VISIBLE point, so every ring gets its value)
          const vis = pts.filter((p) => G.inside(p[0], p[1]) && G.sx(p[0]) < G.L + G.W - 70 && G.sx(p[0]) > G.L + 30 && G.sy(p[1]) > G.T + 30 && G.sy(p[1]) < G.T + G.H - 30);
          const top = vis.length ? vis.reduce((a, p) => (G.sx(p[0]) - G.sy(p[1]) > G.sx(a[0]) - G.sy(a[1]) ? p : a)) : null;
          if (top) Plot.el('text', { x: G.sx(top[0]) + 8, y: G.sy(top[1]) - 8, 'font-size': 22, 'font-weight': 700, fill: C.loss[2], stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', text: f(level) }, gL);
        }
      });
      Plot.el('path', { d: star(G.sx(bw.w), G.sy(bw.b), 14), fill: C.pred[0] }, gL);
    };
    return { G, draw };
  }
  const star = (cx, cy, r) => Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; return `${k ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';

  Deck.chapter({ id: 'c17', part: 3, num: 17, title: 'Loss landscape', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 17, part: 3, partTitle: 'Measuring mistakes', chapterTitle: 'Loss landscape', questionStep: 1,
    question: 'Ravi’s grid scored 30 settings. What if he could see the loss of EVERY setting of w and b at once — what shape would it make?',
    spec: {
      id: 'c17-01', objective: 'Introduce the loss as a function over the parameters, drawn as a landscape.',
      notes: {
        prereq: 'Chapter 15: MSE. Chapter 16: grid search, the diagonal valley in the table, the one-knob trap.',
        explain: 'The grid table was a coarse map. Today we draw the full map: the loss landscape. Height = loss; position = (w, b).',
        ask: '"In the grid table, small values ran along a diagonal. What would that look like as a map?"',
        expect: 'A valley; a bowl; a pit. All good intuitions.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Loss as a function of parameters', d: 'L(w, b): data fixed, w and b vary', c: 'loss' },
      { h: 'Slices and surface', d: 'curves over w or b; a bowl over both', c: 'weight' },
      { h: 'Contours and the minimum', d: 'rings of equal loss around (2, 10)', c: 'pred' },
      { h: 'Real landscapes', d: 'noise lifts the floor; some have traps', c: 'grad' },
    ],
    footnote: 'Loss: MSE on Ravi’s five sales unless stated. Stage 2: 20 noisy sales.',
    spec: { id: 'c17-02', objective: 'State the chapter outcomes.', notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The definition.' } },
  }));

  /* 3 ─ the loss as a function (formula) */
  Deck.slide(T.formula({
    title: 'The loss is a function of the parameters',
    tex: '\\cl{L}(\\cw{w},\\cb{b}) = \\frac{1}{n}\\sum_{i=1}^{n}\\big(\\ct{y_i} - (\\cw{w}\\,\\cx{x_i} + \\cb{b})\\big)^2',
    legend: [
      { tex: '\\cx{x_i},\\ \\ct{y_i}', meaning: 'the data: fixed, the same five sales throughout' },
      { tex: '\\cw{w},\\ \\cb{b}', meaning: 'the inputs of this function: every choice gives one loss' },
      { tex: '\\cl{L}', meaning: `the output: one height, e.g. \\(L(1, 0) = ${f(L1(1, 0))}\\), \\(L(2, 10) = ${f(L1(2, 10))}\\)` },
      { tex: '(\\cw{w},\\cb{b},\\cl{L})', meaning: 'one point of the landscape: position (w, b), height L' },
    ],
    reveal: true,
    spec: {
      id: 'c17-03', objective: 'Read MSE as a function whose inputs are the parameters, not the data.',
      concepts: ['loss as a function of parameters', 'loss landscape'],
      notes: {
        objective: 'Switch viewpoint: from “data in, prediction out” to “parameters in, loss out”.',
        explain: 'Same formula as Chapter 15, read differently: the data are constants; w and b are the variables. Every (w, b) has a height L.',
        why: 'Training only changes w and b, so the only map that matters for training is this one.',
        math: 'For a linear neuron and MSE, L is a quadratic in (w, b): L = L* + A(w − w*)² + 2B(w − w*)(b − b*) + (b − b*)², with A = mean x² = 275, B = mean x = 15 here.',
        ask: 'How many inputs does this function have? (Two: w and b.) How many outputs? (One.)',
        next: 'First slice: hold b, vary w.',
      },
    },
  }));

  /* 4 ─ loss vs w (Layout B) */
  const WC = E.wCurve, W0 = E.wCurve0;
  Deck.slide({
    id: 'c17-04', type: 'graph-exploration', title: 'Slice 1: loss against w, with b held fixed',
    subtitle: `Hold b = ${f(WC.b)}. Every w gives one loss: a U-shaped curve.`,
    objective: 'Plot the loss against one parameter with the other fixed and read off its minimum.',
    concepts: ['loss vs w curve', 'minimum'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cl{L}(\\cw{w}, ${f(WC.b)}) = 275\\,(\\cw{w} - 2)^2\\)</div>
        <p class="lead" style="margin-top:20px">${WC.marks.map((m) => `w = ${f(m.w)} → <b class="c-loss">${f(m.L)}</b>`).join('<br>')}</p>
        <p class="lead" data-step="1" style="margin-top:20px"><span style="color:${C.neutral[0]}">Dashed</span>: b = 0. Lowest at w ≈ ${f(W0.best)}, L ≈ ${f(W0.bestLoss)}.</p>
        <div class="statement" data-step="2" style="margin-top:20px">Change b and the whole curve moves.</div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: WC.range, y: [0, 1200], box: [120, 40, 700, 430], xticks: [0, 1, 2, 3, 4], yticks: [0, 300, 600, 900, 1200], xlabel: 'weight w', ylabel: 'loss L (MSE)', fs: 22 });
      G.curve((w) => L1(w, WC.b), { stroke: C.loss[0] });
      WC.marks.forEach((m) => {
        Plot.el('circle', { cx: G.sx(m.w), cy: G.sy(m.L), r: 9, fill: C.loss[0] }, G.plot);
        Plot.el('text', { x: G.sx(m.w) + (m.w < 2 ? -16 : m.w > 2 ? 16 : 0), y: G.sy(m.L) - (m.w === 2 ? 22 : 10), 'text-anchor': m.w < 2 ? 'end' : m.w > 2 ? 'start' : 'middle', 'font-size': 24, 'font-weight': 700, fill: C.loss[2], text: f(m.L) }, G.over);
      });
      const g0 = G.layer();
      G.curve((w) => L1(w, W0.b), { stroke: C.neutral[0], 'stroke-dasharray': '10 8', 'stroke-width': 3 }, g0);
      Plot.el('circle', { cx: G.sx(W0.best), cy: G.sy(W0.bestLoss), r: 8, fill: C.neutral[0] }, g0);
      Plot.legend(svg, 140, 18, [{ label: `solid: b = ${f(WC.b)}`, color: C.loss[0] }], 22);
      const lg0 = Plot.legend(svg, 400, 18, [{ label: `dashed: b = ${f(W0.b)}`, color: C.neutral[0], dash: '10 8' }], 22);
      ctx.onStep((s) => { g0.style.opacity = s >= 1 ? 1 : 0; lg0.style.opacity = s >= 1 ? 1 : 0; });
    },
    notes: {
      objective: 'A 1-D slice of the landscape.',
      explain: `With b = 10 fixed, L(w) = 275(w − 2)²: zero at w = 2, rising symmetrically (275 at w = 1 and w = 3). Step 1: with b = 0 the curve is a different parabola, lowest at w = 3500/1375 ≈ ${f(W0.best)} with L ≈ ${f(W0.bestLoss)} — not zero.`,
      why: 'Each fixed b gives its own curve with its own best w. This is why one-knob search (Chapter 16) gets stuck: it finds the best w for the CURRENT b only.',
      math: `With b fixed at 0: best w = Σxᵢyᵢ / Σxᵢ² = 3500 / 1375 ≈ ${f(W0.best)}.`,
      ask: 'Is the curve symmetric around w = 2? (Yes: a parabola.)',
      next: 'The other slice.',
    },
  });

  /* 5 ─ loss vs b (Layout B, separate graph) */
  const BC = E.bCurve;
  Deck.slide({
    id: 'c17-05', type: 'graph-exploration', title: 'Slice 2: loss against b, with w held fixed',
    subtitle: `Hold w = ${f(BC.w)}. Again a U: lowest at b = 10.`,
    objective: 'Plot the loss against the bias with the weight fixed.',
    concepts: ['loss vs b curve', 'minimum'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cl{L}(${f(BC.w)}, \\cb{b}) = (10 - \\cb{b})^2\\)</div>
        <p class="lead" style="margin-top:20px">${BC.marks.map((m) => `b = ${f(m.b)} → <b class="c-loss">${f(m.L)}</b>`).join('<br>')}</p>
        <div class="statement" data-step="1" style="margin-top:20px">Two slices, two parabolas. Together: a bowl.</div>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: BC.range, y: [0, 1000], box: [120, 40, 700, 430], xticks: [-20, -10, 0, 10, 20, 30, 40], yticks: [0, 250, 500, 750, 1000], xlabel: 'bias b', ylabel: 'loss L (MSE)', fs: 22 });
      G.curve((b) => L1(BC.w, b), { stroke: C.loss[0] });
      BC.marks.forEach((m) => {
        Plot.el('circle', { cx: G.sx(m.b), cy: G.sy(m.L), r: 9, fill: C.loss[0] }, G.plot);
        Plot.el('text', { x: G.sx(m.b) + 14, y: G.sy(m.L) - 12, 'font-size': 24, 'font-weight': 700, fill: C.loss[2], text: f(m.L) }, G.over);
      });
    },
    notes: {
      objective: 'The b-slice.',
      explain: 'With w = 2 every residual equals 10 − b, so MSE = (10 − b)². Same U shape, much wider: b has a gentler effect than w because x multiplies w (sizes up to 25).',
      math: 'Curvature along w: A = mean x² = 275; along b: C = 1. That ratio is why the bowl is a long, thin valley.',
      ask: 'Which knob is more sensitive, w or b? (w: a change of 1 in w moves the loss far more.)',
      next: 'Explore slices yourself.',
    },
  });

  /* 6 ─ 1-D slice explorer (graph left, single card right) */
  Deck.slide({
    id: 'c17-06', type: 'interactive-calculator', tag: 'Try it', title: 'Slice explorer',
    subtitle: 'Move w along the curve. Change b to swap to a different slice.',
    objective: 'Explore how the loss-versus-w curve depends on the fixed bias.',
    concepts: ['loss vs w curve', 'loss as a function of parameters'],
    html: `<style>[data-id="c17-06"] input[type=range]{margin:6px 0}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.2"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px">
          <div class="label">Loss</div><div class="c-loss lv" style="font-size:72px;font-weight:800;line-height:1.05"></div>
          <div class="small bw" style="margin-top:8px"></div>
          <div class="row"><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
        </div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 4], y: [0, 1500], box: [160, 40, 660, 460], xticks: [0, 1, 2, 3, 4], yticks: [0, 500, 1000, 1500], xlabel: 'weight w', ylabel: 'loss L (MSE)', fs: 22 });
      const path = G.curve(() => 0, { stroke: C.loss[0] }), dot = Plot.el('circle', { r: 11, fill: C.loss[0], stroke: '#fff', 'stroke-width': 3 }, G.plot), off = G.layer(G.over);
      const low = Plot.el('circle', { r: 8, fill: C.pred[0] }, G.plot);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.05, value: E.calc.w, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span> (fixed for the slice)', min: -20, max: 40, step: 1, value: E.calc.b, color: 'bias' },
      ], ctx, ({ w, b }) => {
        path.setAttribute('d', G.fnPath((u) => L1(u, b)));
        const L = L1(w, b);
        dot.setAttribute('cx', G.sx(w)); dot.setAttribute('cy', G.sy(Math.min(L, 1500)));
        off.innerHTML = ''; if (L > 1500) Plot.offscreen(G, w, L, off);
        // lowest point of this slice: dL/dw = 0 → w = (mean xy − b·mean x) / mean x²
        const n = X.length, mxy = X.reduce((s, x, i) => s + x * Y[i], 0) / n, mx = B.B, mxx = B.A, wb = (mxy - b * mx) / mxx;
        low.setAttribute('cx', G.sx(wb)); low.setAttribute('cy', G.sy(L1(wb, b)));
        body.querySelector('.lv').textContent = f(L);
        body.querySelector('.bw').innerHTML = `Lowest point of this slice (green): w ≈ <b>${f(wb)}</b>, L ≈ <b>${f(L1(wb, b))}</b>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Slices depend on the other parameter.',
      explain: 'The red dot is (w, L(w, b)). The green dot marks the lowest point of the current slice. Losses from NN.part03.loss.',
      experiments: ['b = 0: slice lowest ≈ 18.18 at w ≈ 2.55.', 'b = 10: the slice touches 0 at w = 2.', 'b = 30: best w drops to ≈ 0.91 — a bigger bias needs a smaller weight.', 'Watch the green dot as b changes: it traces the valley floor.'],
      math: `Lowest point of a slice: w = (mean xy − b·mean x) / mean x² = (${f(X.reduce((s, x, i) => s + x * Y[i], 0) / X.length)} − 15b) / 275.`,
      ask: 'Only one slice reaches L = 0. Which? (b = 10.)',
      next: 'Both knobs at once: the surface.',
    },
  });

  /* 7 ─ 3-D surface (wireframe) */
  Deck.slide({
    id: 'c17-07', type: 'graph-exploration', title: 'Both parameters at once: the loss surface',
    subtitle: 'Position on the floor = (w, b). Height = loss. Heights above 2500 are cut off to fit.',
    objective: 'Visualise the loss over two parameters as a bowl-shaped surface.',
    concepts: ['loss surface', 'loss landscape', 'global minimum'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.6"><svg viewBox="0 0 1000 600" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Every slice is one line drawn on this surface.</p>
        <p class="lead" data-step="1">The lowest point: <b class="c-pred">w = 2, b = 10, L = 0</b>.</p>
        <div class="statement" data-step="2" style="margin-top:20px">Learning means getting to the bottom of the bowl.</div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), CAP = 2500;
      const pr = (w, b, L) => { const u = (w - V.w[0]) / (V.w[1] - V.w[0]), v = (b - V.b[0]) / (V.b[1] - V.b[0]); return [160 + u * 560 + v * 260, 520 - v * 170 + u * 40 - Math.min(L, CAP) / CAP * 330]; };
      const g = Plot.el('g', {}, svg), K = 16;
      const line = (pts, attrs) => Plot.el('path', Object.assign({ d: pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''), fill: 'none' }, attrs), g);
      // floor
      line([pr(0, -20, 0), pr(4, -20, 0), pr(4, 40, 0), pr(0, 40, 0), pr(0, -20, 0)], { stroke: '#C9CDD3', 'stroke-width': 2 });
      for (let i = 0; i <= K; i++) {
        const w = V.w[0] + (V.w[1] - V.w[0]) * i / K, b = V.b[0] + (V.b[1] - V.b[0]) * i / K;
        line(Array.from({ length: 61 }, (_, k) => { const bb = V.b[0] + (V.b[1] - V.b[0]) * k / 60; return pr(w, bb, L1(w, bb)); }), { stroke: C.loss[0], 'stroke-width': 1.6, opacity: 0.75 });
        line(Array.from({ length: 61 }, (_, k) => { const ww = V.w[0] + (V.w[1] - V.w[0]) * k / 60; return pr(ww, b, L1(ww, b)); }), { stroke: C.weight[0], 'stroke-width': 1.4, opacity: 0.45 });
      }
      const mk = Plot.el('g', {}, svg);
      const [mx, my] = pr(B.w, B.b, 0);
      Plot.el('path', { d: star(mx, my, 16), fill: C.pred[0], stroke: '#fff', 'stroke-width': 2 }, mk);
      Plot.el('text', { x: mx + 20, y: my + 34, 'font-size': 24, 'font-weight': 700, fill: C.pred[2], stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke', text: 'minimum (2, 10)' }, mk);
      ctx.onStep((s) => mk.style.opacity = s >= 1 ? 1 : 0);
      // axis labels
      const [ax, ay] = pr(2, -20, 0), [bx, by] = pr(4, 10, 0);
      Plot.el('text', { x: ax - 10, y: ay + 40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: C.weight[2], text: 'weight w →' }, svg);
      Plot.el('text', { x: bx + 18, y: by + 30, 'font-size': 24, 'font-weight': 600, fill: C.bias[2], text: 'bias b →' }, svg);
      Plot.el('text', { x: 60, y: 120, 'font-size': 24, 'font-weight': 600, fill: C.loss[2], text: '↑ loss L' }, svg);
    },
    notes: {
      objective: 'The whole landscape in one picture.',
      explain: 'Red lines: slices at fixed w (loss against b). Purple lines: slices at fixed b (loss against w). They weave a bowl. Step 1: the bottom is (2, 10) with L = 0.',
      why: 'For a linear neuron with MSE the surface is always a bowl (convex): one bottom, no traps. Training is “roll to the bottom”.',
      math: 'Projection is only a drawing aid; heights above 2500 are flattened at the rim.',
      mistakes: 'Reading the surface’s floor axes as house size and price. They are w and b.',
      ask: 'Why is the bowl long and narrow? (Loss is much more sensitive to w than to b: 275 vs 1.)',
      next: 'A flatter way to draw it: contours.',
    },
  });

  /* 8 ─ contour plot */
  Deck.slide({
    id: 'c17-08', type: 'graph-exploration', title: 'Contours: the bowl seen from above',
    subtitle: 'Each ring joins settings with the same loss, like height lines on a map.',
    objective: 'Read a contour plot of the loss over (w, b) and locate its minimum.',
    concepts: ['contour plot', 'global minimum'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Rings: L = ${E.levels.map(f).join(', ')}.</p>
        <p class="lead" data-step="1">Ravi’s start (1, 0): L = <b class="c-loss">${f(L1(1, 0))}</b>, outside every ring.</p>
        <p class="lead" data-step="2">Narrow, tilted rings: the diagonal valley from the grid.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Downhill = toward the star at (2, 10).</div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const cp = contourPlot(svg, B, E.levels);
      cp.draw(B, E.levels);
      const s = Plot.el('g', {}, cp.G.over);
      Plot.el('circle', { cx: cp.G.sx(1), cy: cp.G.sy(0), r: 10, fill: C.weight[0] }, s);
      Plot.el('text', { x: cp.G.sx(1) - 14, y: cp.G.sy(0) + 34, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.weight[2], text: 'start' }, s);
      ctx.onStep((k) => s.style.opacity = k >= 1 ? 1 : 0);
    },
    notes: {
      objective: 'Contours as a map.',
      explain: `Rings at L = ${E.levels.join(', ')}: each is exact (NN.part03.contour solves the quadratic). Every ring carries its loss value. The green star is the minimum (2, 10), L = 0. Rings close together = steep ground; far apart = gentle. Step 1: the start (1, 0) has L = 675.`,
      why: 'Contour plots show 2-parameter landscapes without 3-D drawing. Close rings = steep; far apart = gentle.',
      math: 'Each ring is an ellipse: 275(w − 2)² + 30(w − 2)(b − 10) + (b − 10)² = level.',
      mistakes: 'Thinking the rings are data points or decision boundaries. They are equal-loss lines in parameter space.',
      ask: 'Is (2, 0) inside or outside the 100 ring? (On it: L(2, 0) = 100.)',
      next: 'Explore the landscape: click anywhere.',
    },
  });

  /* 9 ─ landscape explorer (main interactive) */
  Deck.slide({
    id: 'c17-09', type: 'interactive-calculator', tag: 'Try it', title: 'Loss landscape explorer',
    subtitle: 'Purple dot = your (w, b). Click the map or move the sliders; the small graph shows that line.',
    objective: 'Connect a point in parameter space to its line on the data and its loss; compare clean and noisy data.',
    concepts: ['loss landscape', 'global minimum', 'contour plot'],
    html: `<style>[data-id="c17-09"] input[type=range]{margin:4px 0}[data-id="c17-09"] .seg .btn.on{background:var(--navy);color:#fff}</style>
    <div class="row" style="gap:36px">
      <div style="flex:1.15"><svg class="map" viewBox="0 0 860 600" style="width:100%;cursor:crosshair"></svg></div>
      <div class="col">
        <div class="row seg no-print" style="gap:12px;margin-bottom:8px"><button class="btn s1 on">5 clean sales</button><button class="btn s2">20 noisy sales</button></div>
        <div class="calc io-in"></div>
        <div class="io-out row" style="margin-top:8px;gap:20px;align-items:center">
          <div><div class="label">Loss</div><div class="c-loss lv" style="font-size:60px;font-weight:800;line-height:1.05"></div><div class="small mn"></div></div>
          <svg class="mini" viewBox="0 0 420 300" style="width:52%"></svg>
        </div>
        <div class="row"><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const st = ctx.state; st.stage = st.stage || 1;
      const map = body.querySelector('.map'), mini = body.querySelector('.mini');
      const cp = contourPlot(map, B, E.levels);
      const pt = Plot.el('circle', { r: 11, fill: C.weight[0], stroke: '#fff', 'stroke-width': 3 }, cp.G.over);
      let fit = null, Gm = null;
      const data = () => (st.stage === 1 ? { X, Y, bowl: B } : { X: N.X, Y: N.Y, bowl: N.bowl });
      const build = () => {
        const d = data();
        cp.draw(d.bowl, E.levels.map((l) => l + d.bowl.min));
        mini.innerHTML = '';
        Gm = Plot.graph(mini, { x: [0, 30], y: [0, 80], box: [76, 14, 344, 220], xticks: [0, 10, 20, 30], yticks: [0, 40, 80], xlabel: 'size', ylabel: 'price', fs: 20 });
        fit = P03.fit(Gm, d.X, d.Y, { r: 6 });
        body.querySelector('.s1').classList.toggle('on', st.stage === 1); body.querySelector('.s2').classList.toggle('on', st.stage === 2);
      };
      build();
      const ctl = UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.05, value: E.calc.w, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -20, max: 40, step: 0.5, value: E.calc.b, color: 'bias' },
      ], ctx, ({ w, b }) => {
        const d = data(), L = P3.loss(w, b, d.X, d.Y, 'mse');
        pt.setAttribute('cx', cp.G.sx(w)); pt.setAttribute('cy', cp.G.sy(b));
        fit.update(w, b);
        body.querySelector('.lv').textContent = f(L);
        body.querySelector('.mn').innerHTML = `Minimum: <b>${f(d.bowl.min)}</b> at (${f(d.bowl.w)}, ${f(d.bowl.b)})`;
      }, { resetButton: body.querySelector('.reset') });
      ctx.on(map, 'click', (e) => {
        const p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
        const q = p.matrixTransform(map.getScreenCTM().inverse()), G = cp.G;
        const w = V.w[0] + (q.x - G.L) / G.W * (V.w[1] - V.w[0]), b = V.b[0] + (G.T + G.H - q.y) / G.H * (V.b[1] - V.b[0]);
        if (w < V.w[0] || w > V.w[1] || b < V.b[0] || b > V.b[1]) return;
        ctl.set('w', Math.round(w * 20) / 20); ctl.set('b', Math.round(b * 2) / 2);
      });
      const setStage = (s) => { st.stage = s; build(); ctl.set('w', ctl.values().w); };
      ctx.on(body.querySelector('.s1'), 'click', () => setStage(1));
      ctx.on(body.querySelector('.s2'), 'click', () => setStage(2));
    },
    notes: {
      objective: 'Parameter space ↔ data space ↔ loss, live.',
      explain: 'Left: the contour map (rings at the minimum + 25, 100, 400, 1600). The purple dot is your (w, b). Right: the same (w, b) as a line through the data, and its loss. Toggle to 20 noisy sales (case-study stage 2).',
      experiments: ['Click the star (2, 10) on clean data: L = 0, the line passes through every sale.', `Switch to noisy data: the star moves to (${f(N.ls.w)}, ${f(N.ls.b)}) and the minimum is ${f(N.ls.loss)}, not 0.`, `On noisy data set w = 2, b = 10 (the rule that generated the data): L ≈ ${f(N.truthLoss)} — higher than the minimum.`, 'Click along the long axis of the rings: the loss changes slowly. Across them: fast.'],
      math: `Noisy minimum by least squares: w ≈ ${f(N.ls.w)}, b ≈ ${f(N.ls.b)}, L* ≈ ${f(N.ls.loss)} over n = ${N.n}.`,
      ask: 'Why is the true rule NOT at the bottom for noisy data? (The best fit to these 20 sales also fits some of their noise.)',
      next: 'Bowl floors: zero or not.',
    },
  });

  /* 10 ─ global minimum: clean vs noisy (comparison) */
  Deck.slide(T.compare({
    title: 'The global minimum: lowest loss of all',
    cols: ['<style>[data-id="c17-10"] table.data th{text-align:left;text-transform:none;letter-spacing:0;font-size:26px}</style>', '5 clean sales', `${N.n} noisy sales (stage 2)`],
    rows: [
      ['Lowest point (w, b)', `(${f(B.w)}, ${f(B.b)})`, `(${f(N.ls.w)}, ${f(N.ls.b)})`],
      ['Lowest loss', `<b class="c-loss">${f(B.min)}</b>`, `<b class="c-loss">≈ ${f(N.ls.loss)}</b>`],
      ['Loss of the rule that made the data, (2, 10)', `${f(L1(2, 10))}`, `≈ ${f(N.truthLoss)}`],
      ['Shape', 'one bowl, one bottom', 'one bowl, one bottom'],
    ],
    reveal: true,
    statement: 'With real data the bottom of the bowl is above zero.',
    spec: {
      id: 'c17-10', objective: 'Define the global minimum and see that noisy data give a minimum loss above zero.',
      concepts: ['global minimum', 'noisy data minimum'],
      notes: {
        explain: 'Global minimum = the lowest loss over all (w, b). For clean synthetic data it is 0 at (2, 10). For noisy data it is about 13.85 at (2.17, 5.86): no line passes through all 20 sales.',
        why: 'Never expect training loss 0 on real data. A loss of 0 on real data usually means overfitting (Part 10).',
        math: `L* = ${f(N.ls.loss)} < L(2, 10) = ${f(N.truthLoss)}: the least-squares line fits these particular 20 sales better than the generating rule does.`,
        ask: 'If Ravi collected 2000 noisy sales, where would the minimum be? (Close to (2, 10); L* close to the noise variance, about 16.)',
        next: 'Not every landscape is a bowl.',
      },
    },
  }));

  /* 11 ─ other shapes: local minimum, plateau, saddle (illustrative) */
  const BU = E.bumpy;
  Deck.slide({
    id: 'c17-11', type: 'graph-exploration', title: 'Not every landscape is a bowl',
    subtitle: 'Made-up curves, not Ravi’s data. Deep networks have landscapes like these.',
    objective: 'Recognise local minima, plateaus and saddle points as hazards of non-bowl landscapes.',
    concepts: ['local minimum', 'plateau', 'saddle point', 'global minimum'],
    html: `<div class="row" style="gap:40px">
      <div class="col"><div class="lead b" style="text-align:center">Valleys, a hilltop and a plateau</div><svg class="ga" viewBox="0 0 760 470" style="width:100%"></svg></div>
      <div class="col" data-step="1"><div class="lead b" style="text-align:center">A saddle: valley one way, hill the other</div><svg class="gs" viewBox="0 0 760 470" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:6px">Flat ground is not always the bottom.</div>`,
    mount(body) {
      const G = Plot.graph(body.querySelector('.ga'), { x: BU.range, y: [0, 7], box: [110, 30, 620, 360], xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 2, 4, 6], xlabel: 'value of one parameter', ylabel: 'error (loss)', fs: 22 });
      G.curve(P3.bumpy, { stroke: C.loss[0] });
      const lab = (x, t, col, dy) => { Plot.el('circle', { cx: G.sx(x), cy: G.sy(P3.bumpy(x)), r: 9, fill: col }, G.plot); Plot.el('text', { x: G.sx(x), y: G.sy(P3.bumpy(x)) + dy, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: col, text: t }, G.over); };
      lab(BU.global, 'global min', C.pred[0], 36); lab(BU.local, 'local min', C.grad[0], 36);
      Plot.el('line', { x1: G.sx(BU.flat[0]), x2: G.sx(BU.flat[1]), y1: G.sy(6.45), y2: G.sy(6.45), stroke: C.neutral[0], 'stroke-width': 3 }, G.over);
      Plot.el('text', { x: G.sx((BU.flat[0] + BU.flat[1]) / 2) - 20, y: G.sy(6.45) - 12, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.neutral[2], text: 'plateau' }, G.over);
      // the flat hilltop between the two valleys: also zero slope, but a maximum
      let hx = BU.global; for (let x = BU.global; x <= BU.local; x += 0.01) if (P3.bumpy(x) > P3.bumpy(hx)) hx = x;
      Plot.el('circle', { cx: G.sx(hx), cy: G.sy(P3.bumpy(hx)), r: 9, fill: C.neutral[0] }, G.plot);
      Plot.el('text', { x: G.sx(hx), y: G.sy(P3.bumpy(hx)) + 40, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.neutral[2], text: 'hilltop' }, G.over);
      const S2 = Plot.graph(body.querySelector('.gs'), { x: [-2, 2], y: [0, 8], box: [110, 30, 620, 360], xticks: [-2, -1, 0, 1, 2], yticks: [0, 2, 4, 6, 8], xlabel: 'distance moved from the dot', ylabel: 'error (loss)', fs: 22 });
      S2.curve((u) => 4 + P3.saddle(u, 0), { stroke: C.loss[0] });
      S2.curve((v) => 4 + P3.saddle(0, v), { stroke: C.weight[0], 'stroke-dasharray': '10 7' });
      Plot.el('circle', { cx: S2.sx(0), cy: S2.sy(4), r: 9, fill: C.navy[0] }, S2.plot);
      Plot.legend(body.querySelector('.gs'), 250, 60, [{ label: 'one direction', color: C.loss[0] }, { label: 'the other direction', color: C.weight[0], dash: '10 7' }], 22);
    },
    notes: {
      objective: 'Name the hazards before meeting them in Part 4 and Part 9.',
      explain: 'Left (illustrative function, NN.part03.bumpy): a global minimum near 2, a shallower local minimum near 7 where a downhill walker can get stuck, and a plateau beyond 9 where the ground is almost flat. The grey hilltop between the valleys (near 4.5) is also flat (slope 0), but it is a maximum. Right (s = 4 + u² − v², raised by 4 so the error stays positive; u and v are two parameters): from the dot, moving one way (u) the error rises — a valley; moving the other way (v) it falls — a hill. The dot is a saddle point: flat, but not a minimum.',
      why: 'Ravi’s linear neuron with MSE has a perfect bowl, so none of this happens to him. Networks with hidden layers and nonlinear activations (Parts 5–6) do have such landscapes.',
      math: `bumpy(w) = 6 − 4e^(−(w−2)²/0.8) − 2.5e^(−(w−7)²/1.2). saddle(u, v) = u² − v² (drawn as 4 + u² − v²).`,
      mistakes: 'Thinking “the slope is zero” means “we are at the bottom”. It can also be a hilltop, a saddle or a plateau.',
      ask: 'A walker starts at 8 and always steps downhill. Where does it stop? (The local minimum near 7.)',
      next: 'Watch a simple downhill walker on Ravi’s bowl.',
    },
  });

  /* 12 ─ neighbour-search walk (player) */
  Deck.slide({
    id: 'c17-12', type: 'interactive-calculator', tag: 'Try it', title: 'Walking downhill by trying neighbours',
    subtitle: 'Try 4 nearby settings (w or b one step up or down); move to the lowest; if none is lower, halve the step.',
    objective: 'Follow a step-by-step downhill search on the contour map and count its loss evaluations.',
    concepts: ['loss landscape', 'searching for better parameters'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.2"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="io-out">
          <div class="label">Operation</div><div class="lead op" style="min-height:96px"></div>
          <div class="row" style="gap:40px;margin-top:8px">
            <div><div class="label">Loss</div><div class="c-loss lv" style="font-size:60px;font-weight:800;line-height:1.05"></div></div>
            <div><div class="label">Loss calculations</div><div class="ev" style="font-size:44px;font-weight:800;color:var(--navy)"></div></div>
          </div>
        </div>
        <div class="pl" style="margin-top:14px"></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const cp = contourPlot(svg, B, E.levels);
      cp.draw(B, E.levels);
      const path = Plot.el('path', { fill: 'none', stroke: C.weight[0], 'stroke-width': 3 }, cp.G.over);
      const dot = Plot.el('circle', { r: 10, fill: C.weight[0], stroke: '#fff', 'stroke-width': 3 }, cp.G.over);
      UI.player(body.querySelector('.pl'), W.length - 1, (k) => {
        const pts = W.slice(0, k + 1).filter((o) => o.kind !== 'halve');
        path.setAttribute('d', pts.map((o, i) => `${i ? 'L' : 'M'}${cp.G.sx(o.w).toFixed(1)},${cp.G.sy(o.b).toFixed(1)}`).join(''));
        const o = W[k];
        dot.setAttribute('cx', cp.G.sx(o.w)); dot.setAttribute('cy', cp.G.sy(o.b));
        body.querySelector('.op').innerHTML = o.kind === 'start' ? `Start at (${f(o.w)}, ${f(o.b)}). Steps: w ± ${f(o.dw)}, b ± ${f(o.db)}.`
          : o.kind === 'move' ? `Move to (${f(o.w)}, ${f(o.b)}).` : `No neighbour is lower: halve steps to w ± ${f(o.dw)}, b ± ${f(o.db)}.`;
        body.querySelector('.lv').textContent = f(o.loss);
        body.querySelector('.ev').textContent = o.evaluations;
      }, ctx);
    },
    notes: {
      objective: 'A downhill search you can follow by hand — and its cost.',
      explain: `Start (1, 0), L = 675, steps (0.5, 5). Each operation evaluates the four neighbours (w ± dw, b ± db) and moves to the lowest if it beats the current loss; otherwise it halves the steps. It stops when L < 1: after ${W.length - 1} operations at (${f(W[W.length - 1].w)}, ${f(W[W.length - 1].b)}), L ≈ ${f(W[W.length - 1].loss)}, using ${W[W.length - 1].evaluations} loss evaluations.`,
      why: 'It works on a bowl, but it zig-zags along the narrow valley and needs ~2p evaluations per step for p parameters. The slope will tell us the downhill direction directly, from one calculation (Chapters 18–21).',
      math: 'First moves: (1.5, 0) 318.75, (2, 0) 100, (2.5, 0) 18.75, then halving; computed by NN.part03.neighbourSearch.',
      ask: 'Why does the path zig-zag near the end? (The valley is diagonal; the walker can only move along w or b.)',
      next: 'A classic confusion about these pictures.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Are these graphs of Ravi’s houses?',
    myth: 'The landscape’s axes are house size and price, like the scatter plot.',
    fact: 'Its axes are the <b>parameters</b> w and b; height is the loss. One point here is one whole line there.',
    why: 'Data space: points are houses. Parameter space: points are models. The explorer showed both side by side.',
    spec: {
      id: 'c17-13', objective: 'Distinguish parameter space (landscape) from data space (scatter plot).',
      notes: {
        explain: 'Belief, fact (step 1), consequence (step 2).',
        ask: 'What does the star at (2, 10) look like in data space? (The line price = 2 × size + 10.)',
        next: 'Check.',
      },
    },
  }));

  /* 14 ─ check */
  const CK = E.check;
  Deck.slide(T.check({
    question: `Ravi’s five sales. Find the height of the landscape (the MSE) at w = ${f(CK.w)}, b = ${f(CK.b)}.<br><br><span class="lead">Hint: every one of his sales has price exactly 2 × size + 10.</span>`,
    answer: `<div class="math-sm" style="line-height:1.9">\\(\\cy{\\hat y} = 2x + ${f(CK.b)}, \\quad \\ct{y} = 2x + 10\\)<br>every residual \\(\\cl{r} = 10 - ${f(CK.b)} = ${f(10 - CK.b)}\\)<br>\\(\\cl{L} = \\dfrac{5 \\times ${f(10 - CK.b)}^2}{5} = ${f(10 - CK.b)}^2 = \\cl{${f(CK.L)}}\\)</div>`,
    spec: {
      id: 'c17-14', objective: 'Compute one height of the loss landscape.',
      notes: {
        action: 'One minute.',
        expect: `${f(CK.L)} — on the b-slice through w = 2, exactly (10 − b)².`,
        mistakes: 'Computing all five predictions the long way is fine but slow: spot that every residual is the same.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the map of every guess', 'loss landscape (surface)', '\\(\\cl{L}(\\cw{w}, \\cb{b})\\)', 'c-loss', 'this chapter'],
      ['height lines on the map', 'contours', '\\(\\cl{L} = 25, 100, \\dots\\)', 'c-loss', 'this chapter'],
      ['the very bottom', 'global minimum', '\\((2, 10)\\), \\(\\cl{L} = 0\\)', 'c-pred', 'this chapter'],
      ['a lower spot that is not the lowest', 'local minimum', '', 'c-grad', 'this chapter'],
      ['flat ground / a mountain pass', 'plateau / saddle point', '', '', 'this chapter'],
      ['how steep, which way', 'slope', '', 'c-grad', 'Chapter 18'],
    ],
    spec: { id: 'c17-15', objective: 'Map story words to landscape terms and symbols.', notes: { explain: 'One row per click. The last row is next chapter.', next: 'Summary.' } },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 17 in four takeaways',
    lines: [
      { h: 'Loss = L(w, b)', d: 'data fixed, parameters vary', c: 'loss' },
      { h: 'Slices are parabolas', d: '275(w − 2)² and (10 − b)²', c: 'weight' },
      { h: 'A bowl with one bottom', d: `lowest loss: clean 0 · noisy ≈ ${f(N.ls.loss)}`, c: 'pred' },
      { h: 'Walking downhill works', d: `but ${W[W.length - 1].evaluations} loss calculations, zig-zagging`, c: 'grad' },
    ],
    next: { num: 18, title: 'Slope', text: 'How steep is the bowl where Ravi stands, and which way is down? One number answers both.' },
    spec: {
      id: 'c17-16', objective: 'Consolidate Part 3 and preview Part 4.',
      notes: {
        explain: 'Reveal the four takeaways. Part 3 complete: residuals → loss → search → landscape.',
        ask: '"Standing at (1, 0) on the bowl, how could you know which way is downhill without trying neighbours?"',
        expect: 'Feel the slope under your feet. That is Chapter 18.',
        next: 'Chapter 18: slope.',
      },
    },
  }));
})();
