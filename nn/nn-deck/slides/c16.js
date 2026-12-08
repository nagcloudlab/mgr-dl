/* ===========================================================
   Chapter 16 — Finding better parameters     (Part 3 · CORE)
   Story: MSE scores a guess. Ravi now SEARCHES: change w or b, recalculate the loss, keep the change if
   the loss fell. By hand, then on a grid — which works for 2 parameters and collapses for 101.
   That cost motivates a smarter direction-finder: the slope (Part 4).
   Numbers: NN.ex.p03.ch16. Maths: NN.part03.loss / grid / linspace / searchCost. Graph helpers: window.P03.
   =========================================================== */
(function () {
  const E = NN.ex.p03.ch16, S = NN.scalar, P3 = NN.part03, H = NN.data.houses5, P03 = window.P03;
  const X = H.X, Y = H.Y, f = P03.f, GR = E.grid, OK = E.oneKnob;
  const mse = (w, b) => P3.loss(w, b, X, Y, 'mse');
  // light heat colour for a loss value (log scale), always readable with navy text
  // dots on the grid explorer: a strong single-hue scale (log of MSE), pale pink → dark red
  const dotHeat = (L, max) => { const t = Math.sqrt(Math.min(1, L / max)); const c = (a, b) => Math.round(a + (b - a) * t); return `rgb(${c(254, 153)},${c(242, 27)},${c(242, 27)})`; };
  const heat = (L) => { const t = Math.min(1, Math.log10(1 + L) / Math.log10(1 + 1300)); const c = (a, b) => Math.round(a + (b - a) * t); return `rgb(${c(255, 244)},${c(255, 178)},${c(255, 178)})`; };

  Deck.chapter({ id: 'c16', part: 3, num: 16, title: 'Finding better parameters', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 16, part: 3, partTitle: 'Measuring mistakes', chapterTitle: 'Finding better parameters', questionStep: 1,
    question: `Ravi’s neuron scores MSE = ${f(E.start.mse)}. He can change two numbers, w and b. How does he find the setting with the lowest loss?`,
    spec: {
      id: 'c16-01', objective: 'Turn the loss into a target: search for parameters that make it smaller.',
      notes: {
        prereq: 'Chapter 15: MSE as one score per parameter setting. Chapter 13: w and b are the learnable parameters.',
        explain: 'Learning = searching for parameters with low loss. Today: the simplest searches — try and compare, then a systematic grid — and why they cannot scale.',
        ask: '"If you had to tune a radio with two knobs and no labels, how would you do it?"',
        expect: 'Turn one knob a little, listen, keep it if better. That is exactly today’s first method.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Change, recalculate, compare', d: 'keep a change only if the loss falls', c: 'loss' },
      { h: 'Search by hand', d: `from ${f(E.start.mse)} down to 0`, c: 'weight' },
      { h: 'Grid search', d: 'try every combination on a grid', c: 'input' },
      { h: 'Why it cannot scale', d: 'tries multiply with every new parameter', c: 'grad' },
    ],
    footnote: 'Loss throughout: MSE on Ravi’s five sales (mean reduction).',
    spec: { id: 'c16-02', objective: 'State the chapter outcomes.', notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The starting point.' } },
  }));

  /* 3 ─ problem (Layout B) */
  Deck.slide({
    id: 'c16-03', type: 'problem-statement', title: 'Two numbers, one score to push down',
    subtitle: `Start: w = ${f(E.start.w)}, b = ${f(E.start.b)}. The line is far below every sale.`,
    objective: 'Frame learning as searching the parameters for a lower loss.',
    concepts: ['searching for better parameters'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">MSE</div><div class="c-loss" style="font-size:110px;font-weight:800;line-height:1">${f(E.start.mse)}</div>
        <p class="lead" data-step="1" style="margin-top:30px">Change w or b? Which way? How far?</p>
        <div class="statement" data-step="2" style="margin-top:24px">Every answer must be checked against the loss.</div>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420]);
      P03.legend(svg, 110, 16);
      P03.fit(G, X, Y).update(E.start.w, E.start.b);
    },
    notes: {
      objective: 'Pose the search problem.',
      explain: 'The neuron is fixed except for w and b. The data are fixed. The only thing we can do is choose new (w, b) and recompute the loss.',
      why: 'This is the whole of “learning” for this neuron: find (w, b) with the lowest MSE.',
      ask: 'From the picture: should w go up or down? (Up: the line is too flat.)',
      next: 'One try.',
    },
  });

  /* 4 ─ one try (Layout A) */
  Deck.slide(T.concept({
    title: 'One try: double the weight',
    hero: T.compose({
      terms: [
        { lbl: `MSE at w = ${f(E.start.w)}, b = ${f(E.start.b)}`, val: f(E.start.mse), c: 'l' },
        { lbl: `MSE at w = ${f(E.step1.w)}, b = ${f(E.step1.b)}`, val: f(E.step1.mse), c: 'l', step: 1 },
      ], ops: ['→'],
      name: 'Lower loss: keep the change', capStep: 2,
    }),
    takeaway: 'Change w or b, recalculate the loss, keep the change only if the loss fell.', takeawayStep: 3,
    spec: {
      id: 'c16-04', objective: 'Evaluate one parameter change by recomputing the loss.',
      concepts: ['change parameters and recalculate the loss'],
      notes: {
        objective: 'The basic move of every search.',
        explain: `w = 2, b = 0 predicts 10, 20, 30, 40, 50: every residual is +10, so MSE = 100. Down from ${f(E.start.mse)}: keep it.`,
        math: 'MSE(2, 0) = (10² × 5)/5 = 100.',
        ask: 'What is still wrong with w = 2, b = 0? (All residuals +10: a pure bias problem.)',
        next: 'The loop behind every search.',
      },
    },
  }));

  /* 5 ─ the search loop (architecture) */
  Deck.slide({
    id: 'c16-05', type: 'architecture-diagram', title: 'The search loop',
    objective: 'Describe searching as a loop: propose, predict, score, compare, keep or discard.',
    concepts: ['change parameters and recalculate the loss', 'searching for better parameters'],
    html: `<svg viewBox="0 0 1440 430" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:16px">Each lap means predicting every house again.</div>`,
    mount(body) {
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'p', x: 160, y: 120, w: 260, h: 110, label: 'Propose', sub: 'new w, b', color: 'weight' },
          { id: 'y', x: 520, y: 120, w: 260, h: 110, label: 'Predict', sub: 'ŷ for every house', color: 'pred' },
          { id: 'l', x: 880, y: 120, w: 260, h: 110, label: 'Score', sub: 'MSE', color: 'loss' },
          { id: 'c', x: 1240, y: 120, w: 260, h: 110, label: 'Compare', sub: 'lower than best?', color: 'op', step: 1 },
          { id: 'k', x: 700, y: 340, w: 320, h: 100, label: 'Keep or discard', sub: 'remember the best', color: 'grad', step: 1 },
        ],
        edges: [
          { from: 'p', to: 'y' }, { from: 'y', to: 'l' }, { from: 'l', to: 'c', step: 1 },
          { from: 'c', to: 'k', step: 1, d: 'M1240,175 C1240,340 1050,340 863,340' },
          { from: 'k', to: 'p', step: 1, d: 'M540,340 C160,340 160,300 160,178' },
        ],
      });
    },
    notes: {
      objective: 'Name the loop.',
      explain: 'Propose (w, b); predict all five prices; compute MSE; compare with the best so far (step 1); keep or discard and propose again. Step 2: one lap = one pass over the data.',
      why: 'Gradient descent (Part 4) keeps this loop but replaces “propose at random” with “move downhill”.',
      ask: 'With a million houses, which box is expensive? (Predict + Score: one pass over a million rows per lap.)',
      next: 'Ravi’s laps, written down.',
    },
  });

  /* 6 ─ table of tries (Layout B) */
  Deck.slide({
    id: 'c16-06', type: 'numerical-example', title: 'Ravi’s tries, one lap at a time',
    objective: 'Follow a hand search through a table of tries, including a try that makes the loss worse.',
    concepts: ['searching for better parameters', 'manual parameter search'],
    html: `${P03.thStyle('c16-06')}
    <div class="row" style="gap:60px;align-items:center">
      <table class="data col" style="font-size:30px"><tr><th>Try</th><th>w</th><th>b</th><th>MSE</th><th style="text-align:left">Decision</th></tr>
        ${E.tries.map((t, i) => {
          const best = Math.min(...E.tries.slice(0, i).map((u) => u.mse)), better = i === 0 || t.mse < best;
          return `<tr ${i ? `data-step="${i}"` : ''}><td>${i + 1}</td><td class="c-weight">${f(t.w)}</td><td class="c-bias">${f(t.b)}</td><td class="c-loss b">${f(t.mse)}</td><td style="text-align:left">${i === 0 ? 'start' : better ? '✓ keep' : '✗ worse — discard'}</td></tr>`;
        }).join('')}</table>
      <div class="col">
        <p class="lead" data-step="3">w = 3 helped; w = 2.5 helped more.</p>
        <p class="lead" data-step="4">Try 5 scored 25 &gt; 18.75: discarded.</p>
        <div class="statement" data-step="5" style="margin-top:24px">Found MSE 0 — after ${E.tries.length} tries and some luck.</div>
      </div></div>`,
    notes: {
      objective: 'A realistic hand search: progress, overshoot, setbacks.',
      explain: `Tries: ${E.tries.map((t) => `(${f(t.w)}, ${f(t.b)}) → ${f(t.mse)}`).join('; ')}. Try 5 is worse than try 4 (25 > 18.75), so it would be discarded — but from there Ravi tries b = 10 and hits 0.`,
      why: 'Without a sense of direction, each try is a guess. Some help, some hurt.',
      math: 'MSE(3, 0) = 75; MSE(2.5, 0) = 18.75; MSE(2, 5) = 25; MSE(2, 10) = 0.',
      mistakes: 'Thinking the last try must be the best. Always keep the best-so-far.',
      ask: 'Ravi knew the answer was (2, 10). Without knowing, when should he stop?',
      next: 'Your turn.',
    },
  });

  /* 7 ─ manual search interactive (graph left, one card right) */
  Deck.slide({
    id: 'c16-07', type: 'interactive-calculator', tag: 'Try it', title: 'Search by hand',
    subtitle: 'Move w and b. Press “Record try” to log it. Beat the best so far.',
    objective: 'Search for low-loss parameters by hand while tracking the best try.',
    concepts: ['manual parameter search', 'change parameters and recalculate the loss'],
    html: `<style>[data-id="c16-07"] input[type=range]{margin:6px 0}[data-id="c16-07"] .hist td{padding:4px 10px}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.2"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:10px">
          <div class="row" style="gap:40px;align-items:flex-end">
            <div><div class="label">MSE now</div><div class="c-loss now" style="font-size:64px;font-weight:800;line-height:1.05"></div></div>
            <div><div class="label">Best so far</div><div class="best" style="font-size:40px;font-weight:700;color:var(--navy)">—</div></div>
          </div>
          <table class="data compact hist small" style="width:100%;margin-top:8px"></table>
          <div class="row" style="gap:16px;margin-top:8px"><button class="btn primary rec no-print">Record try</button><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
        </div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 450]);
      P03.legend(svg, 110, 16);
      const fit = P03.fit(G, X, Y);
      const st = ctx.state; st.log = st.log || [];
      let cur = null;
      const draw = () => {
        const best = st.log.length ? st.log.reduce((a, t) => (t.L < a.L ? t : a)) : null;
        body.querySelector('.best').textContent = best ? `${f(best.L)} at (${f(best.w)}, ${f(best.b)})` : '—';
        body.querySelector('.hist').innerHTML = st.log.length ? '<tr><th>#</th><th>w</th><th>b</th><th>MSE</th></tr>' + st.log.slice(-4).map((t) => `<tr><td>${t.n}</td><td>${f(t.w)}</td><td>${f(t.b)}</td><td class="c-loss b">${f(t.L)}${best === t ? ' ★' : ''}</td></tr>`).join('') : '';
      };
      const ctl = UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.1, value: E.calc.w, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -20, max: 40, step: 1, value: E.calc.b, color: 'bias' },
      ], ctx, ({ w, b }, key) => {
        const e = fit.update(w, b); cur = { w, b, L: e.mse };
        body.querySelector('.now').textContent = f(e.mse);
        if (key === null && st.resetting) { st.log = []; st.resetting = false; }
        draw();
      });
      ctx.on(body.querySelector('.rec'), 'click', () => { st.log.push(Object.assign({ n: st.log.length + 1 }, cur)); draw(); });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.resetting = true; ctl.reset(); });
    },
    notes: {
      objective: 'Experience hand search.',
      explain: 'Each slider move is one lap of the loop: predict, score. “Record try” logs it; ★ marks the best so far. Values from NN.part03.loss (MSE, mean reduction).',
      experiments: [`Start: ${f(E.start.mse)}.`, 'Raise w alone to 2.5: 18.75. Can b help from there?', 'Set w = 2 first, then raise b: 100 → 25 → 0.', 'Try w = 2.2, b = 6: small loss, but not 0 — close is not exact.', 'Count your recorded tries. Compare with a neighbour.'],
      ask: 'What strategy did you use? Did you ever make the loss worse on purpose?',
      next: 'A systematic alternative: the grid.',
    },
  });

  /* 8 ─ grid search table (heat table) */
  Deck.slide({
    id: 'c16-08', type: 'numerical-example', title: 'Grid search: try every combination',
    subtitle: `${GR.ws.length} values of w × ${GR.bs.length} values of b = ${GR.evaluations} tries, one MSE each. Rows: w; columns: b.`,
    objective: 'Perform grid search over two parameters and read off the best cell.',
    concepts: ['grid search'],
    html: `<style>[data-id="c16-08"] .heat td,[data-id="c16-08"] .heat th{font-size:28px;padding:10px 16px;text-align:center}[data-id="c16-08"] .heat th{text-transform:none;letter-spacing:0}[data-id="c16-08"] .heat td.bestc{outline:4px solid ${Plot.C.pred[0]};outline-offset:-4px;font-weight:800}</style>
    <div class="row" style="gap:50px;align-items:center">
      <table class="data heat"><tr><th><span class="c-weight">w</span> ↓ <span class="c-bias">b</span> →</th>${GR.bs.map((b) => `<th class="c-bias">${f(b)}</th>`).join('')}</tr>
        ${GR.ws.map((w, i) => `<tr><th class="c-weight">${f(w)}</th>${GR.bs.map((b, j) => `<td style="background:${heat(GR.values[i][j])}" class="${i === GR.best.i && j === GR.best.j ? 'bestc' : ''}">${f(GR.values[i][j])}</td>`).join('')}</tr>`).join('')}</table>
      <div class="col">
        <p class="lead" data-step="1">Darker = larger MSE.</p>
        <p class="lead" data-step="2">Lowest cell: <b>w = ${f(GR.best.w)}, b = ${f(GR.best.b)}</b>, MSE <b class="c-loss">${f(GR.best.loss)}</b>.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Systematic, guaranteed to find the best <i>grid point</i>.</div>
      </div></div>`,
    notes: {
      objective: 'Grid search by table.',
      explain: `Every cell is one MSE computation. The pale valley runs diagonally: when w is too big, a smaller b compensates. Best cell (${f(GR.best.w)}, ${f(GR.best.b)}) with MSE ${f(GR.best.loss)}.`,
      why: 'Grid search needs no cleverness — only patience. It is still used for a few hyperparameters (Chapter 13).',
      math: 'Evaluations = (number of w values) × (number of b values) = 5 × 6 = 30.',
      mistakes: 'Believing the grid finds the true minimum. It only finds the best point ON the grid; here the minimum happens to lie on it.',
      ask: 'Which row has the smallest values? Why does the valley slope? (Larger w needs smaller b.)',
      next: 'Your grid.',
    },
  });

  /* 9 ─ grid search interactive */
  const GC = E.gridCalc;
  Deck.slide({
    id: 'c16-09', type: 'interactive-calculator', tag: 'Try it', title: 'Grid search explorer',
    subtitle: `Each dot is one try of (w, b). Pale = small error, dark red = large error.`,
    objective: 'Explore how grid resolution changes the cost and the best loss found.',
    concepts: ['grid search', 'cost of search'],
    html: `<style>[data-id="c16-09"] input[type=range]{margin:6px 0}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.2"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px">
          <div class="label">Tries</div><div class="ev" style="font-size:48px;font-weight:800;color:var(--navy)"></div>
          <div class="label" style="margin-top:10px">Best grid point</div><div class="bp lead b"></div>
          <div class="label" style="margin-top:10px">Best MSE</div><div class="c-loss bl" style="font-size:64px;font-weight:800;line-height:1.05"></div>
          <div class="row"><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
        </div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [GC.range.w[0] - 0.4, GC.range.w[1] + 0.4], y: [GC.range.b[0] - 6, GC.range.b[1] + 6], box: [110, 30, 720, 470], xticks: [0, 1, 2, 3, 4], yticks: [-20, -10, 0, 10, 20, 30, 40], xlabel: 'weight w', ylabel: 'bias b', fs: 22 });
      const dots = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'k', name: 'Values to try for w and for b', min: 2, max: 12, step: 1, value: GC.k, color: 'input' },
      ], ctx, ({ k }) => {
        const ws = P3.linspace(GC.range.w[0], GC.range.w[1], k), bs = P3.linspace(GC.range.b[0], GC.range.b[1], k);
        const g = P3.grid(ws, bs, X, Y);
        dots.innerHTML = '';
        const r = Math.max(8, Math.min(22, 180 / k));
        const mx = Math.max(...g.values.flat());
        ws.forEach((w, i) => bs.forEach((b, j) => Plot.el('circle', { cx: G.sx(w), cy: G.sy(b), r, fill: dotHeat(g.values[i][j], mx), stroke: '#C9CDD3', 'stroke-width': 1.5 }, dots)));
        Plot.el('circle', { cx: G.sx(g.best.w), cy: G.sy(g.best.b), r: r + 6, fill: 'none', stroke: Plot.C.pred[0], 'stroke-width': 4 }, dots);
        body.querySelector('.ev').textContent = `${k} × ${k} = ${g.evaluations} tries`;
        body.querySelector('.bp').textContent = `w = ${f(g.best.w)}, b = ${f(g.best.b)}`;
        body.querySelector('.bl').textContent = f(g.best.loss);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Resolution versus cost.',
      explain: 'The control sets how many values are tried for w and, separately, for b (k values each, spread evenly over w 0…4 and b −20…40). Every w is paired with every b, so there are k × k tries. Each dot is one try: its colour is the MSE (pale = small, dark red = large); the green ring is the best try. Grid values from NN.part03.linspace, losses from NN.part03.grid.',
      experiments: ['k = 5: the grid contains (2, 10) — best MSE 0 with 25 tries.', 'k = 4: (2, 10) is not on the grid; best MSE is larger.', 'k = 6, 7, 8: the best loss does not always improve — it depends on where the grid points fall.', 'k = 12: 144 tries for 2 parameters.'],
      math: 'Tries = k × k = k² for 2 parameters (k values each).',
      ask: 'How many tries for 100 values each? (10 000.) For 3 parameters at 100 values each? (1 000 000.)',
      next: 'What happens with more parameters.',
    },
  });

  /* 10 ─ cost of grid search (Layout C) */
  const CO = E.cost;
  Deck.slide({
    id: 'c16-10', type: 'step-calculation', title: 'Grid search explodes with parameters',
    subtitle: `Try ${CO[0].k} values for each number. Every extra number multiplies the tries by ${CO[0].k}.`,
    objective: 'Compute how the number of grid tries grows with the number of parameters and see why grid search fails for many.',
    concepts: ['cost of search', 'curse of dimensionality'],
    html: `${P03.thStyle('c16-10')}
    <div class="row" style="gap:60px;align-items:center">
      <table class="data col" style="font-size:32px"><tr><th style="text-align:left">Numbers to find (parameters)</th><th>Tries</th></tr>
        ${CO.map((c, i) => `<tr data-step="${i + 1}"><td style="text-align:left">${c.p}${c.p === 2 ? ' (Ravi: w, b)' : c.p === 101 ? ' (100 features, Ch 13)' : ''}</td><td class="b">${c.p > 6 ? `10<sup>${c.p}</sup>` : f(c.n)}</td></tr>`).join('')}</table>
      <div class="col">
        <div class="statement" data-step="${CO.length + 1}">10<sup>101</sup> is more than the atoms in the universe.</div>
        <p class="lead" data-step="${CO.length + 2}" style="margin-top:30px">We need a way to know <b>which direction</b> lowers the loss.</p>
      </div></div>`,
    notes: {
      objective: 'The curse of dimensionality, in one table.',
      explain: 'Each extra parameter multiplies the number of grid points by k. Ravi’s 100-feature neuron from Chapter 13 has 101 parameters: 10¹⁰¹ evaluations at only 10 values each.',
      why: 'Real networks have millions to billions of parameters. Search must use information about direction — the slope of the loss (Chapters 18–21).',
      math: 'Evaluations = kᵖ (NN.part03.searchCost). 10¹, 10², 10³, 10⁴, 10¹⁰¹.',
      ask: 'At a billion evaluations per second, how long is 10¹⁰¹? (About 10⁸⁴ years.)',
      next: 'A tempting shortcut: one knob at a time.',
    },
  });

  /* 11 ─ misconception: one knob at a time */
  Deck.slide(T.misconception({
    title: 'Can Ravi tune w first, then b?',
    myth: `Find the best w (with b = ${f(OK.b)}), then the best b. Done.`,
    fact: `Best w (b = 0): ${f(OK.w)}, MSE ${f(OK.afterW)}. Then no b on the grid does better. Stuck at ${f(OK.afterB)} — the minimum is at (2,&nbsp;10).`,
    why: 'w and b interact: a smaller w needs a bigger b. Good searches move both at once.',
    spec: {
      id: 'c16-11', objective: 'Recognise that tuning parameters one at a time can get stuck when they interact.',
      concepts: ['searching for better parameters'],
      notes: {
        explain: `Step 1: with b = 0, trying w ∈ {1, 1.5, …, 3.5} gives the best w = ${f(OK.w)} (MSE ${f(OK.afterW)}). Then with w = ${f(OK.w)}, trying b ∈ {−10, −5, 0, 5, 10, 15}: b = 5 gives exactly ${f(E.oneKnobPair.mse)} too (a tie), nothing lower. The search stalls far from (2, 10).`,
        why: 'The valley of the loss runs diagonally (seen on the grid). Moving along one axis at a time zig-zags or stops. Chapter 17 shows this valley as a picture.',
        math: `MSE(2.5, 0) = MSE(2.5, 5) = ${f(OK.afterW)}; MSE(2, 10) = 0.`,
        ask: 'Which direction should Ravi move from (2.5, 0)? (w down and b up together.)',
        next: 'Check.',
      },
    },
  }));

  /* 12 ─ check */
  const CK = E.check;
  Deck.slide(T.check({
    question: `<div style="font-size:28px;font-weight:500;margin-bottom:10px">Ravi’s five sales:</div>
      <table class="data compact" style="font-size:28px;margin-bottom:26px"><tr><th style="text-align:left">Size (100 sq. ft.)</th>${X.map((x) => `<td class="c-input">${f(x)}</td>`).join('')}</tr>
        <tr><th style="text-align:left">Price (₹ lakh)</th>${Y.map((y) => `<td>${f(y)}</td>`).join('')}</tr></table>
      Which try gives the lowest MSE?`,
    options: CK.map((c) => `w = ${f(c.w)}, b = ${f(c.b)}`), correct: CK.reduce((bi, c, i) => (c.e.mse < CK[bi].e.mse ? i : bi), 0),
    prompt: 'Predict each price with ŷ = w × size + b, find each miss y − ŷ, square, then average.',
    answer: `<div class="ck16" style="font-size:28px;line-height:1.55">${CK.map((c, i) => `<div style="margin:6px 0"><b>${String.fromCharCode(65 + i)}</b> misses \\(${c.e.r.join(',\\ ')}\\)<br>\\(\\text{MSE} = ${c.e.sse} \\div ${c.e.r.length} = \\cl{${c.e.mse}}\\)</div>`).join('')}
      <div style="margin-top:14px;font-weight:700">${String.fromCharCode(65 + CK.reduce((bi, c, i) => (c.e.mse < CK[bi].e.mse ? i : bi), 0))} is best: right slope, just a little low.</div></div>`,
    spec: {
      id: 'c16-12', objective: 'Compare parameter settings by computing their MSE.',
      notes: {
        action: 'Ninety seconds, pairs.',
        expect: 'A 100, B 75, C 25.',
        mistakes: 'Choosing B because “3 is closer to the slope”: compute, do not guess.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 13 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['change w or b and re-score', 'evaluate the loss', '\\(\\cl{L}(\\cw{w}, \\cb{b})\\)', 'c-loss', 'this chapter'],
      ['keep it if better', 'best so far', '', 'c-loss', 'this chapter'],
      ['try every combination', 'grid search', '\\(5 \\times 6 = 30\\)', 'c-input', 'this chapter'],
      ['how many tries: ×10 per extra parameter', 'search cost', '\\(10^{101}\\)', '', 'this chapter'],
      ['the lowest point', 'minimum', '', 'c-loss', 'Chapter 17'],
      ['which way is downhill', 'slope / gradient', '', 'c-grad', 'Chapters 18–20'],
    ],
    spec: { id: 'c16-13', objective: 'Map story words to search terms and symbols.', notes: { explain: 'One row per click. The last two rows preview Chapters 17–20.', next: 'Summary.' } },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 16 in four takeaways',
    lines: [
      { h: 'Change, re-score, compare', d: `${f(E.start.mse)} → ${f(E.step1.mse)}: keep it`, c: 'loss' },
      { h: 'Hand search works, slowly', d: `${E.tries.length} tries to reach MSE 0`, c: 'weight' },
      { h: 'Grid search is systematic', d: `${GR.evaluations} tries, best (${f(GR.best.w)}, ${f(GR.best.b)})`, c: 'input' },
      { h: 'It cannot scale', d: '10 values each: 10¹⁰¹ tries for 101 parameters', c: 'grad' },
    ],
    next: { num: 17, title: 'Loss landscape', text: 'Draw every (w, b) and its loss at once: a bowl with its lowest point at (2, 10).' },
    spec: {
      id: 'c16-14', objective: 'Consolidate the chapter and preview Chapter 17.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"If you could see the loss for every (w, b) at once, what shape would it be?"',
        next: 'Chapter 17: the loss landscape.',
      },
    },
  }));
})();
