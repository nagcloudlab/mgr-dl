/* ===========================================================
   Chapter 25 — Gradient descent variants        (Part 4 · How a neuron learns · DEEP_DIVE)
   Same model, same 20 noisy sales (Stage 2, scaled), same start (0, 0), same η = 0.05, 20 epochs.
   Only the batch size changes: B = 20 (batch), B = 5 (mini-batch), B = 1 (stochastic).
   Numbers: NN.ex.p04.ch25 (NN.part04.runGD). Scaled units: x = size ÷ 10, y = price ÷ 10.
   =========================================================== */
(function () {
  const S = NN.scalar, Gr = NN.gradient, P = NN.part04, P4E = NN.ex.p04, E = P4E.ch25, P4 = window.P4;
  const FIT = E.fit, V = {}; E.variants.forEach((v) => { V[v.key] = v; });
  const COL = { batch: 'input', mini: 'pred', sgd: 'grad' };
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const N = E.X.length;

  Deck.chapter({ id: 'c25', part: 4, num: 25, title: 'Gradient descent variants', complete: true });

  /* contour map of the scaled MSE in (w, b) with the least-squares minimum */
  const LEVELS = [0.16, 0.25, 0.5, 2, 8];
  const map = (svg, box, o = {}) => {
    const G = Plot.graph(svg, { x: [-0.2, 2.6], y: [-0.4, 1.6], box, xticks: [0, 1, 2], yticks: [0, 0.5, 1, 1.5], xlabel: 'weight w', ylabel: 'bias b', fs: o.fs || 24 });
    LEVELS.forEach((lv) => {
      const pts = P.contour(E.X, E.Y, lv, 240);
      Plot.el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p.w).toFixed(1)},${G.sy(p.b).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: Plot.C.loss[0], 'stroke-width': 1.8, opacity: 0.45 }, G.plot);
    });
    Plot.el('path', { d: `M${G.sx(FIT.w) - 9},${G.sy(FIT.b)} L${G.sx(FIT.w) + 9},${G.sy(FIT.b)} M${G.sx(FIT.w)},${G.sy(FIT.b) - 9} L${G.sx(FIT.w)},${G.sy(FIT.b) + 9}`, stroke: Plot.C.navy[0], 'stroke-width': 3 }, G.over);
    P4.dot(G, E.start.w, E.start.b, Plot.C.navy[0], 8, G.over);
    P4.text(G.over, G.sx(E.start.w) + 14, G.sy(E.start.b) + 30, 'start (0, 0)', { anchor: 'start', fs: 22 });
    P4.text(G.over, G.sx(FIT.w) + 14, G.sy(FIT.b) + 34, 'best line', { anchor: 'start', fs: 22 });
    return G;
  };
  const path = (G, rows, key, parent, o = {}) => {
    const c = Plot.C[COL[key]][0];
    Plot.el('path', { d: rows.map((r, i) => `${i ? 'L' : 'M'}${G.sx(r.w).toFixed(1)},${G.sy(r.b).toFixed(1)}`).join(''), fill: 'none', stroke: c, 'stroke-width': o.w || 2.5, 'stroke-linejoin': 'round', opacity: o.op || 1 }, parent || G.plot);
    if (o.dots) rows.forEach((r, i) => i && P4.dot(G, r.w, r.b, c, 4.5, parent || G.plot));
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 25, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Gradient descent variants', questionStep: 1,
    question: 'One update per pass over all 20 sales, or one per sale? Which reaches a good line sooner — and why does one of them wobble?',
    spec: {
      id: 'c25-01', objective: 'Pose the chapter question: how does the batch size change the behaviour of gradient descent?',
      notes: {
        prereq: 'Chapter 24: batch size B, steps per epoch ⌈n / B⌉. Chapter 21: the update rule.',
        explain: 'A deep-dive chapter: three named variants of the same algorithm, compared fairly on the same data.',
        ask: '"Would you rather take 1 careful step or 20 hasty steps per pass?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Three variants', d: 'batch (B = n), stochastic (B = 1), mini-batch', c: 'input' },
      { h: 'Data and gradient', d: 'which samples feed each update', c: 'grad' },
      { h: 'Update frequency and noise', d: 'more steps, noisier steps', c: 'pred' },
      { h: 'Trade-offs', d: 'when each one is used', c: 'weight' },
    ],
    footnote: 'Outcome: you can compare batch, stochastic and mini-batch gradient descent on the same model and data.',
    spec: {
      id: 'c25-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The fair race.' },
    },
  }));

  /* 3 ─ fair race set-up */
  Deck.slide({
    id: 'c25-03', type: 'problem-statement', scene: 'Experiment', title: 'A fair race: only the batch size changes',
    subtitle: 'Units scaled: size in 1,000 sq. ft., price in ₹10 lakh.',
    objective: 'Set up a controlled comparison of three gradient-descent variants.',
    concepts: ['Data selection and gradient computation'],
    html: `
    <div style="margin-top:30px">${T.compose({
      terms: [
        { lbl: 'sales', val: String(N), c: 'x' },
        { lbl: 'start (w, b)', val: `(${E.start.w}, ${E.start.b})`, c: 'w' },
        { lbl: 'learning rate η', val: S.fmt(E.lr), c: 'z' },
        { lbl: 'epochs', val: String(E.epochs), c: 'z' },
      ],
      ops: ['', '', ''],
    })}</div>
    <div class="row" style="gap:50px;justify-content:center;margin-top:40px;font-size:34px">
      ${E.variants.map((v, i) => `<div data-step="${i + 1}" class="b c-${COL[v.key]}">${v.name}: B = ${v.B}</div>`).join('')}
    </div>
    <div class="statement" data-step="4" style="margin-top:36px">Same model ŷ = wx + b, same loss (MSE).</div>`,
    notes: {
      objective: 'Control every variable except B.',
      explain: 'The 20 noisy Stage 2 sales, divided by 10 (x in 1,000 sq. ft., y in ₹10 lakh). Scaling keeps one learning rate, 0.05, stable for all three variants — Chapter 23 showed how the safe η depends on the data scale.',
      math: `Least-squares answer for these scaled data (NN.part04.lsFit): w* ≈ ${f4(FIT.w)}, b* ≈ ${f4(FIT.b)}, minimum MSE ≈ ${f4(FIT.loss)}. In original units that is price ≈ ${f2(FIT.w)} × size + ${f2(FIT.b * 10)}.`,
      ask: 'Why is the minimum MSE not 0? (The sales are noisy: no line passes through all of them.)',
      next: 'Variant 1: batch.',
    },
  });

  /* 4 ─ batch GD (Layout B) */
  const BAT = V.batch, MIN = V.mini, SGD = V.sgd;
  Deck.slide({
    id: 'c25-04', type: 'graph-exploration', title: 'Batch gradient descent: B = all 20',
    subtitle: 'Map of the MSE over (w, b): each red ring joins equal loss; the cross is the lowest point.',
    objective: 'Describe batch gradient descent: one exact gradient and one update per epoch.',
    concepts: ['Batch gradient descent', 'Data selection and gradient computation', 'Update frequency'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Average the gradient over <b>all ${N}</b> sales.</p>
        <p class="lead" data-step="1"><b class="c-input">1 update</b> per epoch: ${BAT.rows.length - 1} in total.</p>
        <div class="statement" data-step="2" style="margin-top:26px">A smooth path, but few steps.</div>
      </div>
    </div>`,
    mount(body) {
      const G = map(body.querySelector('svg'), [110, 20, 610, 420]);
      path(G, BAT.rows, 'batch', null, { dots: true, w: 3 });
    },
    notes: {
      objective: 'The variant used so far.',
      explain: 'Every update uses the exact gradient of the MSE over all 20 sales (Chapter 20). Twenty epochs give only twenty updates; the path heads smoothly down the valley.',
      math: `Epoch 1: loss ${f3(BAT.atEpoch(1).loss)}; epoch 20: ${f4(BAT.atEpoch(20).loss)} (minimum ${f4(FIT.loss)}). None of the ${BAT.rows.length - 1} updates raised the loss (${BAT.ups}).`,
      ask: 'What does one update cost here? (20 sample gradients.)',
      next: 'Variant 2: one sale at a time.',
    },
  });

  /* 5 ─ SGD */
  Deck.slide({
    id: 'c25-05', type: 'graph-exploration', title: 'Stochastic gradient descent: B = 1',
    objective: 'Describe stochastic gradient descent: one sample, one noisy update.',
    concepts: ['Stochastic gradient descent', 'Data selection and gradient computation', 'Update frequency'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Gradient of <b>one</b> randomly chosen sale.</p>
        <p class="lead" data-step="1"><b class="c-grad">${SGD.steps} updates</b> per epoch: ${SGD.rows.length - 1} in total.</p>
        <div class="statement" data-step="2" style="margin-top:26px">Fast start, then a jittery dance near the minimum.</div>
      </div>
    </div>`,
    mount(body) {
      const G = map(body.querySelector('svg'), [110, 20, 610, 420]);
      path(G, SGD.rows, 'sgd', null, { w: 2 });
    },
    notes: {
      objective: '"Stochastic" = random.',
      explain: 'Each update uses the gradient of a single, shuffled sale. Within the first epoch the path is already near the valley floor, but it never settles: each sale pulls the line towards itself.',
      math: `Epoch 1: loss ${f3(SGD.atEpoch(1).loss)} (batch: ${f3(BAT.atEpoch(1).loss)}). Epoch 20: ${f4(SGD.atEpoch(20).loss)} — worse than batch (${f4(BAT.atEpoch(20).loss)}). ${SGD.ups} of the ${SGD.rows.length - 1} updates (${Math.round(100 * SGD.ups / (SGD.rows.length - 1))}%) RAISED the full-data loss.`,
      ask: 'Why can a step go uphill for the full loss? (It is downhill only for that one sale\'s loss.)',
      next: 'Variant 3: the compromise.',
    },
  });

  /* 6 ─ mini-batch */
  Deck.slide({
    id: 'c25-06', type: 'graph-exploration', title: 'Mini-batch gradient descent: B = 5',
    objective: 'Describe mini-batch gradient descent as a compromise between batch and stochastic.',
    concepts: ['Mini-batch gradient descent', 'Data selection and gradient computation', 'Update frequency'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Average the gradient over <b>${MIN.B}</b> shuffled sales.</p>
        <p class="lead" data-step="1"><b class="c-pred">${MIN.steps} updates</b> per epoch: ${MIN.rows.length - 1} in total.</p>
        <div class="statement" data-step="2" style="margin-top:26px">More steps than batch, less noise than stochastic.</div>
      </div>
    </div>`,
    mount(body) {
      const G = map(body.querySelector('svg'), [110, 20, 610, 420]);
      path(G, MIN.rows, 'mini', null, { w: 2.5 });
    },
    notes: {
      objective: 'What practitioners actually use.',
      explain: 'Batches of 5 shuffled sales: 4 updates per epoch. The path wobbles less than SGD because each gradient averages 5 samples.',
      math: `Epoch 1: loss ${f3(MIN.atEpoch(1).loss)}. Epoch 20: ${f4(MIN.atEpoch(20).loss)}. ${MIN.ups} of ${MIN.rows.length - 1} updates raised the full-data loss. Typical real batch sizes: 32–512, chosen to fill the GPU.`,
      ask: 'Which value of B makes mini-batch equal to batch? To SGD? (B = n; B = 1.)',
      next: 'Where does the noise come from?',
    },
  });

  /* 7 ─ noise: sample gradients vs batch gradient (Layout B) */
  const SG = E.sampleGrads, FG = E.fullGrad;
  Deck.slide({
    id: 'c25-07', type: 'graph-exploration', title: 'Where the noise comes from',
    subtitle: 'At the start (0, 0): the gradient from each sale, and their average.',
    objective: 'Explain that a single-sample gradient is a noisy estimate whose average is the batch gradient.',
    concepts: ['Data selection and gradient computation', 'Convergence behaviour'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each <span class="c-grad b">dot</span>: one sale’s \\((\\cg{\\partial \\ell/\\partial w}, \\cg{\\partial \\ell/\\partial b})\\).</p>
        <p class="lead" data-step="1">Their average is the <b class="c-input">batch gradient</b> (${f2(FG.dw)}, ${f2(FG.db)}).</p>
        <div class="statement" data-step="2" style="margin-top:26px">Stochastic uses one dot; batch uses the average.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-45, 5], y: [-16, 2], box: [110, 20, 610, 420], xticks: [-40, -30, -20, -10, 0], yticks: [-15, -10, -5, 0], xlabel: '∂ℓ/∂w', ylabel: '∂ℓ/∂b', fs: 24 });
      SG.forEach((g) => P4.dot(G, g.dw, g.db, Plot.C.grad[0], 7, G.over, true));
      const avg = Plot.el('g', {}, G.over);
      P4.dot(G, FG.dw, FG.db, Plot.C.input[0], 12, avg);
      P4.text(avg, G.sx(FG.dw) - 18, G.sy(FG.db) - 20, 'average', { anchor: 'end', fill: Plot.C.input[2], fs: 24 });
      ctx.onStep((s) => { avg.style.opacity = ctx.print || s >= 1 ? 1 : 0; });
    },
    notes: {
      objective: 'Noise = disagreement between samples.',
      explain: 'At (0, 0) every sale says "increase w and b" (all dots are negative), but by very different amounts: ∂ℓ/∂w ranges from about −40 to −1. The batch gradient is exactly their mean.',
      math: `Per-sample gradient at (w, b) = (0, 0): ∂ℓ/∂w = 2(0 − y)x, ∂ℓ/∂b = 2(0 − y). Mean over the 20 sales = (${f4(FG.dw)}, ${f4(FG.db)}) = NN.gradient.linear(0, 0, X, Y). A random single-sample gradient is an unbiased estimate of this mean; averaging B samples divides its variance by about B.`,
      why: 'Near the minimum the average gradient is almost 0 but individual samples still disagree, so SGD keeps moving: that is the jitter of slide 5.',
      ask: 'Mini-batch with B = 5: whose average does it use? (Five dots.)',
      next: 'Race the three, loss against epochs.',
    },
  });

  /* 8 ─ loss against epoch (three curves) */
  Deck.slide({
    id: 'c25-08', type: 'graph-exploration', title: 'Loss against epochs',
    subtitle: 'Full-data MSE after every update; the dashed line is the best possible line’s MSE.',
    objective: 'Compare the convergence behaviour of the three variants over epochs.',
    concepts: ['Convergence behaviour', 'Update frequency'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 1000 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead"><b class="c-grad">Stochastic</b> is lowest after 1 epoch.</p>
        <p class="lead" data-step="1"><b class="c-input">Batch</b> is smoothest but slowest at first.</p>
        <p class="lead" data-step="2"><b class="c-pred">Mini-batch</b> ends lowest here.</p>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 20], y: [0, 0.6], box: [110, 20, 860, 420], xticks: [0, 5, 10, 15, 20], yticks: [0, 0.2, 0.4, 0.6], xlabel: 'epoch', ylabel: 'MSE', fs: 24 });
      P4.seg(G, 0, FIT.loss, 20, FIT.loss, Plot.C.navy[0], { w: 2, dash: '8 6' });
      Plot.legend(svg, 560, 40, [{ kind: 'line', color: Plot.C.input[0], label: 'batch' }, { kind: 'line', color: Plot.C.pred[0], label: 'mini-batch' }, { kind: 'line', color: Plot.C.grad[0], label: 'stochastic' }], 22);
      ['sgd', 'mini', 'batch'].forEach((k) => {
        const v = V[k], c = Plot.C[COL[k]][0];
        Plot.el('path', { d: v.rows.map((r, i) => `${i ? 'L' : 'M'}${G.sx(i / v.steps).toFixed(1)},${G.sy(Math.min(r.loss, 5)).toFixed(1)}`).join(''), fill: 'none', stroke: c, 'stroke-width': k === 'sgd' ? 1.8 : 3, 'stroke-linejoin': 'round' }, G.plot);
      });
    },
    notes: {
      objective: 'Same budget of data, different behaviour.',
      explain: 'x-axis: epochs, so all three have looked at the same number of samples at each x. Curves start far above the chart (loss 21 at (0, 0)) and drop in.',
      math: `Loss after epoch 1 — batch ${f3(BAT.atEpoch(1).loss)}, mini ${f3(MIN.atEpoch(1).loss)}, SGD ${f3(SGD.atEpoch(1).loss)}. After epoch 20 — batch ${f4(BAT.atEpoch(20).loss)}, mini ${f4(MIN.atEpoch(20).loss)}, SGD ${f4(SGD.atEpoch(20).loss)}. Minimum ${f4(FIT.loss)}. With a fixed η, SGD hovers above the minimum (a "noise floor"); shrinking η over time (Chapter 61) lets it settle.`,
      mistakes: 'Comparing variants per UPDATE instead of per epoch: SGD makes 20× more updates, each 20× cheaper.',
      ask: 'Which would you pick with 10 million sales and one minute of compute? (Mini-batch — many cheap, fairly reliable steps.)',
      next: 'Try other batch sizes yourself.',
    },
  });

  /* 9 ─ variant race (Layout D) */
  Deck.slide({
    id: 'c25-09', type: 'interactive-calculator', tag: 'Try it', title: 'Batch-size experiment',
    subtitle: 'Pick B, η and a shuffle seed; watch the path and count the updates.',
    objective: 'Experiment with batch size, learning rate and shuffling to see their effect on the path.',
    concepts: ['Batch gradient descent', 'Stochastic gradient descent', 'Mini-batch gradient descent', 'Update frequency', 'Convergence behaviour'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.05"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <table class="data compact out" style="width:100%;margin-top:6px"></table>
        <div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const G = map(body.querySelector('svg'), [110, 20, 610, 420]), lay = G.layer(G.plot), out = body.querySelector('.out');
      UI.controls(body.querySelector('.calc'), [
        { key: 'B', name: 'Batch size', hint: `1–${N}`, min: 1, max: N, step: 1, value: MIN.B, color: 'input', decimals: 0 },
        { key: 'eta', name: 'Learning rate', hint: 'η', min: 0.005, max: 0.1, step: 0.005, value: E.lr, color: 'op', decimals: 3 },
        { key: 'seed', name: 'Shuffle seed', hint: '1–50', min: 1, max: 50, step: 1, value: E.seed, color: 'weight', decimals: 0 },
      ], ctx, ({ B, eta, seed }) => {
        B = Math.round(B); seed = Math.round(seed);
        const rows = P.runGD({ X: E.X, Y: E.Y, w: E.start.w, b: E.start.b, lr: eta, batchSize: B, epochs: E.epochs, seed });
        const key = B === N ? 'batch' : B === 1 ? 'sgd' : 'mini', last = rows[rows.length - 1];
        const ups = rows.slice(1).filter((r, i) => r.loss > rows[i].loss).length;
        lay.innerHTML = ''; path(G, rows, key, lay, { w: B === 1 ? 2 : 2.5 });
        out.innerHTML = `<tr><td>variant</td><td class="b c-${COL[key]}">${{ batch: 'batch', mini: 'mini-batch', sgd: 'stochastic' }[key]}</td></tr>
          <tr><td>updates (${E.epochs} epochs)</td><td class="b">${rows.length - 1}</td></tr>
          <tr><td>updates that raised the MSE</td><td class="b c-loss">${ups}</td></tr>
          <tr><td>final MSE</td><td class="b c-loss">${Math.abs(last.loss) < 1e6 ? f4(last.loss) : last.loss.toExponential(2)}</td></tr>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Explore the trade-off directly (NN.part04.runGD on every change).',
      explain: 'The path is drawn on the contour map; the cross is the least-squares minimum. "Updates that raised L" counts steps after which the full-data MSE went up — a direct measure of noise.',
      experiments: [
        `B = 20 (batch): ${BAT.rows.length - 1} updates, smooth, 0 raised the loss.`,
        `B = 5 (default): ${MIN.rows.length - 1} updates, ${MIN.ups} raised the loss, final ≈ ${f4(MIN.atEpoch(20).loss)}.`,
        `B = 1 (SGD): ${SGD.rows.length - 1} updates, ${SGD.ups} raised the loss, final ≈ ${f4(SGD.atEpoch(20).loss)}.`,
        'B = 1 with η = 0.01: much calmer near the minimum — smaller steps, smaller jitter.',
        'Change the seed with B = 1: a different random dance, similar final region.',
        'B = 20 with η = 0.01: smooth but far from the minimum after 20 epochs (too few, too small steps).',
      ],
      ask: 'Which knob reduces SGD\'s jitter, apart from B? (A smaller η.)',
      next: 'Summarise the trade-offs.',
    },
  });

  /* 10 ─ comparison table */
  Deck.slide(T.compare({
    title: 'Three variants side by side',
    cols: ['', 'Batch', 'Mini-batch', 'Stochastic'],
    rows: [
      ['samples per update', `all n (${N})`, `B (${MIN.B})`, '1'],
      ['updates per epoch', '1', `⌈n / B⌉ (${MIN.steps})`, `n (${SGD.steps})`],
      ['gradient', 'exact', 'average of B', 'one sample'],
      ['path', 'smooth', 'slightly noisy', 'very noisy'],
      ['memory per step', 'all data', 'B samples', 'one sample'],
    ],
    reveal: true,
    statement: 'Mini-batch is the everyday default: frequent, fairly reliable steps.<style>[data-id="c25-10"] table.data th { text-align: left; }</style>',
    spec: {
      id: 'c25-10', objective: 'Compare data selection, update frequency and noise across the three variants.',
      concepts: ['Data selection and gradient computation', 'Update frequency', 'Advantages and limitations'],
      notes: {
        objective: 'The whole chapter in a table.',
        explain: 'One row per click. Batch is mini-batch with B = n; SGD is mini-batch with B = 1 — one algorithm, one knob.',
        math: 'Every variant processes n sample-gradients per epoch; they differ in how many updates those gradients are split into.',
        next: 'Advantages and limitations.',
      },
    },
  }));

  /* 11 ─ advantages and limitations */
  Deck.slide(T.compare({
    title: 'Advantages and limitations',
    cols: ['', 'Strength', 'Weakness'],
    rows: [
      ['<b class="c-input">Batch</b>', 'exact gradient, steady progress', 'few updates; whole dataset per step'],
      ['<b class="c-pred">Mini-batch</b>', 'many cheap steps; suits graphics chips (GPUs)', 'one more setting (B) to choose'],
      ['<b class="c-grad">Stochastic</b>', 'fastest start; tiny memory', 'jitters; needs a shrinking η to settle'],
    ],
    reveal: true,
    statement: 'Noise is not only a cost: it can shake training out of poor flat regions (Part 9).<style>[data-id="c25-11"] table.data th { text-align: left; }</style>',
    spec: {
      id: 'c25-11', objective: 'State the main advantages and limitations of each variant.',
      concepts: ['Advantages and limitations', 'Convergence behaviour'],
      notes: {
        objective: 'When to use which.',
        explain: 'Batch: small datasets that fit in memory. SGD: streaming data, one example at a time. Mini-batch: almost everything else, including all modern deep learning.',
        why: 'On the bumpy loss surfaces of deep networks (Part 9), a little gradient noise can help escape flat or sharp regions — one reason mini-batch training generalises well. That is a preview, not proved here.',
        mistakes: 'Calling every optimiser "SGD": libraries often name their mini-batch optimiser SGD.',
        next: 'A tempting belief.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does every SGD step go downhill?',
    myth: 'Each stochastic step lowers the loss, just in smaller bites.',
    fact: `Each step lowers <b>one sale’s</b> loss. In our run, ${SGD.ups} of ${SGD.rows.length - 1} steps (${Math.round(100 * SGD.ups / (SGD.rows.length - 1))}%) <b>raised</b> the full-data loss.`,
    why: 'Only on average does SGD go downhill. That is why its loss curve is jagged and why we judge it by the trend over epochs.',
    spec: {
      id: 'c25-12', objective: 'Correct the belief that every stochastic update reduces the overall loss.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2). The counts come from the same runs as slides 4–8.',
        math: `Updates that raised the full-data MSE: batch ${BAT.ups}/${BAT.rows.length - 1}, mini-batch ${MIN.ups}/${MIN.rows.length - 1}, SGD ${SGD.ups}/${SGD.rows.length - 1}.`,
        mistakes: 'Stopping SGD training the first time the loss goes up.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  Deck.slide(T.check({
    question: `${N} sales, ${E.epochs} epochs. How many updates for B = 1, B = 5 and B = ${N}? Name each variant.`,
    work: `\\(\\lceil n/B \\rceil \\times E\\;\\text{ for each } B\\)`,
    answer: `<div class="math-md" style="line-height:1.7">\\(B = 1: ${SGD.steps} \\times ${E.epochs} = \\cg{${SGD.rows.length - 1}}\\)<br>\\(B = 5: ${MIN.steps} \\times ${E.epochs} = \\cy{${MIN.rows.length - 1}}\\)<br>\\(B = ${N}: 1 \\times ${E.epochs} = \\cx{${BAT.rows.length - 1}}\\)</div><div class="small" style="margin-top:8px">Stochastic, mini-batch, batch.</div>`,
    spec: {
      id: 'c25-13', objective: 'Identify a variant from its batch size and count its updates.',
      notes: {
        expect: '400 (stochastic), 80 (mini-batch), 20 (batch).',
        mistakes: 'Thinking B = 5 is "stochastic" because it is random: any B < n with shuffling is mini-batch.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['all sales for every step', 'batch gradient descent', '\\(B = n\\)', 'c-input', 'this chapter'],
      ['one sale per step', 'stochastic gradient descent (SGD)', '\\(B = 1\\)', 'c-grad', 'this chapter'],
      ['a handful per step', 'mini-batch gradient descent', '\\(1 < B < n\\)', 'c-pred', 'this chapter'],
      ['the jitter of the path', 'gradient noise', '\\(\\text{bigger } B \\Rightarrow \\text{less noise}\\)', '', 'this chapter'],
      ['loss going down on average', 'convergence on average', '', '', 'Part 9'],
    ],
    spec: {
      id: 'c25-14', objective: 'Map the story to the names of gradient-descent variants.',
      notes: { explain: 'One row per click. More precisely, the variance of a mini-batch gradient is roughly proportional to 1/B (exact for sampling with replacement). Statisticians call "convergence on average" convergence in expectation.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 25 in four takeaways',
    lines: [
      { h: 'One algorithm, one setting', d: 'B = n batch · B = 1 stochastic · in between mini-batch', c: 'input' },
      { h: 'Data per update', d: 'exact gradient vs a noisy estimate of it', c: 'grad' },
      { h: 'More updates, more noise', d: `20 / 80 / 400 updates; ${SGD.ups} SGD steps went uphill`, c: 'pred' },
      { h: 'Mini-batch is the default', d: 'cheap, frequent, fairly reliable steps', c: 'weight' },
    ],
    next: { num: 26, title: 'Why activation functions exist', text: 'Ravi’s neuron can only draw straight lines. Part 5 asks what happens when the pattern bends.' },
    spec: {
      id: 'c25-15', objective: 'Consolidate Part 4 and preview Chapter 26.',
      notes: {
        explain: 'Four takeaways, matching the objectives. This closes Part 4: the neuron can now learn its own w and b.',
        ask: '"Explain in one sentence why SGD wobbles." (Each step follows one sale\'s gradient, which disagrees with the average.)',
        next: 'Chapter 26 (Part 5): why activation functions exist — learning straight lines is not enough.',
      },
    },
  }));
})();
