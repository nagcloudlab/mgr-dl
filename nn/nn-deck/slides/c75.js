/* ===========================================================
   Chapter 75 — Diagnosing learning problems   (Part 10 · EXPERIMENT)
   Story: Ravi's colleagues bring him broken training runs. He reads each loss curve like a symptom,
   names the cause and prescribes a remedy.
   Every curve is a real run computed by the library (NN.ex.p10b.ch75, NN.part10b.gdLinear / gdNetwork,
   NN.network, and the Chapter 73 run for overfitting).
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part10b, X = NN.ex.p10b.ch75, U = window.U10b, H5 = NN.data.houses5;
  const C = () => X.curves(), EPN = X.epochs, EP = Array.from({ length: EPN + 1 }, (_, e) => e);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = (k) => '10' + String(k).split('').map((c) => SUP[c]).join('');
  const LOSS = Plot.C.loss[0], TRAIN = Plot.C.op[0];

  /** loss-per-epoch chart with a logarithmic loss axis (each gridline is ×100) */
  const logGraph = (svg, box, yr, o) => {
    o = o || {};
    const G = Plot.graph(svg, { x: [0, o.epochs || EPN], y: yr, box, xticks: o.xticks || [0, 10, 20, 30, 40, 50, 60], yticks: [], xlabel: 'epoch', fs: o.fs || 24 });
    for (let k = Math.ceil(yr[0]); k <= yr[1]; k += o.every || 2) {
      Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(k), y2: G.sy(k), stroke: '#EEF0F3', 'stroke-width': 1.5 }, G.plot.parentNode.querySelector('.graph'));
      Plot.el('text', { x: G.L - 12, y: G.sy(k) + 8, 'text-anchor': 'end', 'font-size': o.fs || 24, fill: Plot.MUTED, text: pow10(k) }, svg);
    }
    Plot.el('text', { x: G.L - 76, y: G.T + G.H / 2, 'text-anchor': 'middle', 'font-size': (o.fs || 24) + 2, 'font-weight': 600, fill: Plot.INK, transform: `rotate(-90 ${G.L - 76} ${G.T + G.H / 2})`, text: o.ylabel || 'MSE (log scale)' }, svg);
    G.logPath = (losses, attrs, parent) => U.path(G, losses.map((_, e) => e), losses.map((v) => Math.log10(Math.max(v, 1e-300))), attrs, parent);
    return G;
  };
  /** ordinary linear-axis loss chart */
  const linGraph = (svg, box, yr, yt, o) => Plot.graph(svg, Object.assign({ x: [0, EPN], y: yr, box, xticks: [0, 10, 20, 30, 40, 50, 60], yticks: yt, xlabel: 'epoch', ylabel: 'MSE', fs: 24 }, o || {}));
  const tag = (svg, x, y, text, color, step) => Plot.el('text', Object.assign({ x, y, 'font-size': 24, 'font-weight': 700, fill: color, text }, step ? { 'data-step': step } : {}), svg);

  /** a symptom slide: chart left, symptom → cause → remedy right */
  const symptom = (o) => ({
    id: o.id, type: 'graph-exploration', title: o.title, subtitle: o.subtitle, objective: o.objective, concepts: o.concepts,
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 900 560" style="width:100%"></svg></div>
      <div class="col">
        <div><div class="label c-loss">Symptom</div><p class="lead" style="margin:0">${o.sym}</p></div>
        <div data-step="1" style="margin-top:26px"><div class="label">Cause</div><p class="lead" style="margin:0">${o.cause}</p></div>
        <div data-step="2" style="margin-top:26px"><div class="label c-pred">Remedy</div><p class="lead" style="margin:0">${o.cure}</p></div>
      </div>
    </div>`,
    mount: o.mount, notes: o.notes,
  });

  Deck.chapter({ id: 'c75', part: 10, num: 75, title: 'Diagnosing learning problems', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 75, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Diagnosing learning problems', questionStep: 1,
    question: 'Ravi’s colleagues bring him training runs that went wrong. Can he tell what is broken just by looking at the loss curve?',
    spec: {
      id: 'c75-01', objective: 'Pose the chapter question: what do loss curves reveal about why training fails?',
      notes: {
        prereq: 'Learning rate (Ch 23), activations and their derivatives (Ch 29–32), gradient flow (Ch 54), initialization (Ch 58), feature scaling (Ch 59), output layers (Ch 67), learning curves (Ch 73).',
        explain: 'This chapter is a clinic. Every curve is a real run computed by the course library on Ravi’s data. For each we read the symptom, name the cause and prescribe a remedy.',
        ask: '"When a doctor sees a fever, does she immediately prescribe surgery?"',
        expect: 'No: check the common, cheap causes first. Same here — learning rate and data before architecture.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Read the symptom', d: 'explodes, stalls, flat, gap', c: 'loss' },
      { h: 'Name the cause', d: 'rate, scaling, dead units, output, capacity', c: 'grad' },
      { h: 'Prescribe the remedy', d: 'one change at a time', c: 'pred' },
      { h: 'Check cheap causes first', d: 'before adding layers', c: 'weight' },
    ],
    footnote: 'All curves: real runs on Ravi’s five sales and on the case-study stages.',
    spec: {
      id: 'c75-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four skills; the summary table on slide 13 is the take-home tool.', next: 'Four patients.' },
    },
  }));

  /* 3 ─ problem: four curves */
  Deck.slide({
    id: 'c75-03', type: 'problem-statement', scene: 'Scene 1', title: 'Four training runs, four different illnesses',
    subtitle: 'Each chart: loss (up) against epoch (across). In D, dashed = training, solid = validation. What would you check first?',
    objective: 'Notice that failed training runs leave distinct shapes in their loss curves.',
    concepts: ['Learning rate too high or too low', 'Dead neurons', 'Underfitting and overfitting'],
    html: `
    <div class="row" style="gap:24px;flex-wrap:wrap">
      ${['A', 'B', 'C', 'D'].map((k, i) => `<div style="flex:0 0 calc(50% - 12px)" ${i ? `data-step="${i}"` : ''}><svg class="s${i}" viewBox="0 0 700 262" style="width:100%"></svg></div>`).join('')}
    </div>`,
    mount(body) {
      const c = C(), r73 = NN.ex.p10b.ch73.run();
      const mini = (i, name) => { const svg = body.querySelector('.s' + i); Plot.el('text', { x: 100, y: 26, 'font-size': 26, 'font-weight': 700, fill: Plot.C.navy[0], text: name }, svg); return svg; };
      const box = [100, 40, 560, 172], ax = { fs: 22, xlabel: null, ylabel: null };
      let G = Plot.graph(mini(0, 'A  loss grows'), Object.assign({ x: [0, EPN], y: [0, 120000], box, xticks: [0, 30, 60], yticks: [0, 60000, 120000] }, ax));
      U.path(G, EP.slice(0, c.tooHigh.length), c.tooHigh, { stroke: LOSS });
      G = Plot.graph(mini(1, 'B  stalls above zero'), Object.assign({ x: [0, EPN], y: [0, 400], box, xticks: [0, 30, 60], yticks: [0, 200, 400] }, ax));
      U.path(G, EP, c.good, { stroke: LOSS });
      G = Plot.graph(mini(2, 'C  flat almost at once'), Object.assign({ x: [0, EPN], y: [0, 20], box, xticks: [0, 30, 60], yticks: [0, 10, 20] }, ax));
      U.path(G, EP, c.dead, { stroke: LOSS });
      G = Plot.graph(mini(3, 'D  the curves part ways'), Object.assign({ x: [0, 500], y: [0, 60], box, xticks: [0, 250, 500], yticks: [0, 30, 60] }, ax));
      U.path(G, r73.train.map((_, e) => e), r73.train, { stroke: TRAIN, 'stroke-dasharray': '9 6' }); U.path(G, r73.val.map((_, e) => e), r73.val, { stroke: LOSS });
    },
    notes: {
      objective: 'Show that shapes differ before explaining them.',
      explain: 'Reveal one curve per click. A: the loss explodes. B: it drops, then crawls far above zero. C: it drops a little and freezes. D: training loss (dashed) falls while validation loss (solid) turns upward — Chapter 73’s run. Ask for guesses before the rest of the chapter.',
      math: 'A, B, C: MSE of a model on Ravi’s five sales (A and B: one linear neuron trained by gradient descent; C: a small ReLU network). D: 1-16-1 tanh network on stage 7.',
      ask: 'Which curve looks healthiest? (None of them is a healthy run — D is the most common situation and the easiest to fix.)',
      next: 'A method for every case.',
    },
  });

  /* 4 ─ method */
  Deck.slide({
    id: 'c75-04', type: 'architecture-diagram', title: 'Symptom → cause → remedy',
    objective: 'Adopt a systematic diagnostic procedure: observe the curve, name a cause, change one thing, re-check.',
    concepts: ['Learning rate too high or too low', 'Underfitting and overfitting'],
    html: `<svg viewBox="0 0 1420 420" style="width:100%"></svg>
      <div class="statement" data-step="4" style="margin-top:20px">Change one thing at a time, then look at the curve again.</div>`,
    mount(body) {
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 's', x: 180, y: 150, w: 290, h: 120, label: 'Symptom', sub: 'shape of the loss curve', color: 'loss', step: 0, fs: 32, sfs: 24 },
          { id: 'c', x: 560, y: 150, w: 290, h: 120, label: 'Cause', sub: 'what produces it', color: 'grad', step: 1, fs: 32, sfs: 24 },
          { id: 'r', x: 940, y: 150, w: 290, h: 120, label: 'Remedy', sub: 'one change', color: 'pred', step: 2, fs: 32, sfs: 24 },
          { id: 'k', x: 1270, y: 150, w: 260, h: 120, label: 'Re-train', sub: 'same start', color: 'op', step: 3, fs: 32, sfs: 24 },
        ],
        edges: [
          { from: 's', to: 'c', step: 1 }, { from: 'c', to: 'r', step: 2 }, { from: 'r', to: 'k', step: 3 },
          { from: 'k', to: 's', step: 3, d: 'M1270,212 C1270,380 180,380 180,212', label: 'compare curves', lx: 725, ly: 360, animate: true, dur: 3 },
        ],
      });
    },
    notes: {
      objective: 'A procedure, not a list of tricks.',
      explain: 'Symptom: what the curve does. Cause: the mechanism (a step too large, a gradient that is zero, …). Remedy: the smallest change that addresses that cause. Re-train from the same starting weights (same random seed), so the only difference between the two curves is your change. The moving dot marks the loop.',
      why: 'Changing several things at once makes it impossible to know which one helped.',
      next: 'Patient A.',
    },
  });

  /* 5 ─ symptom: explodes */
  Deck.slide(symptom({
    id: 'c75-05', title: 'Loss grows instead of shrinking',
    subtitle: 'One linear neuron on Ravi’s five sales; raw sizes 5–25. Log scale: each gridline is 100× the one below.',
    objective: 'Diagnose a diverging loss as a learning rate above the stability limit.',
    concepts: ['Learning rate too high or too low'],
    sym: `With η = ${X.rates.tooHigh} the loss climbs every epoch.`,
    cause: `Each step overshoots the minimum and lands further away. η = ${X.rates.good} is still stable.`,
    cure: 'Lower η. Scale the features. Clip gradients for rare spikes.',
    mount(body) {
      const svg = body.querySelector('svg'), c = C();
      const G = logGraph(svg, [120, 56, 740, 410], [0, 6]);
      U.legend(svg, 130, 22, [{ kind: 'line', color: LOSS, label: `η = ${X.rates.tooHigh}` }, { kind: 'dash', color: TRAIN, label: `η = ${X.rates.good}` }]);
      G.logPath(c.tooHigh, { stroke: LOSS });
      G.logPath(c.good, { stroke: TRAIN, 'stroke-dasharray': '9 6' });
      tag(svg, G.sx(c.tooHigh.length - 1) - 10, G.sy(Math.log10(c.tooHigh[c.tooHigh.length - 1])) - 16, `${S.fmt(c.tooHigh[c.tooHigh.length - 1] / 1000, 0)} thousand`, LOSS).setAttribute('text-anchor', 'end');
    },
    notes: {
      objective: 'The most common failure and the easiest to recognise.',
      explain: 'Full-batch gradient descent on ŷ = wx + b, MSE, starting at w = b = 0 (loss 1,800). With η = 0.0037 the loss grows by about 8 % per epoch and passes 100,000 by epoch 51 (we stop the run there). With η = 0.0035 it falls. The vertical axis is logarithmic: each gridline is 100 times the one below.',
      why: 'Gradient descent is stable only if η is below 2 divided by the largest curvature of the loss. With raw sizes the curvature in the w direction is 2 × mean(x²) ≈ 550, so the limit is about 2/552 ≈ 0.0036 — exactly between our two rates (Chapter 23).',
      math: 'Curvature (second derivative) of MSE with respect to w: (2/n) Σ xᵢ² = 2 × 275 = 550, plus a small coupling with b. Stability: η < 2/λ_max.',
      mistakes: 'Training longer, hoping it settles. A diverging run never settles; also watch for loss turning into NaN (not a number) after overflow.',
      ask: 'What does the remedy "scale the features" have to do with the learning rate? (Next slide.)',
      next: 'Patient B.',
    },
  }));

  /* 6 ─ symptom: stalls (poor scaling) */
  Deck.slide(symptom({
    id: 'c75-06', title: 'Loss falls, then crawls far above zero',
    subtitle: 'Same neuron and data. Raw size versus standardized size.',
    objective: 'Diagnose a slow, stalling loss caused by badly scaled features, and see standardization fix it.',
    concepts: ['Poor feature scaling', 'Learning rate too high or too low'],
    sym: `Raw sizes, even at the largest stable η: still ${S.fmt(C().good[EPN], 1)} after ${EPN} epochs.`,
    cause: 'Size (5–25) and the bias input (1) are on very different scales: w needs a tiny η, b a big one.',
    cure: `Standardize: (x − ${S.fmt(X.scaled.mean, 0)}) / ${S.fmt(X.scaled.std, 2)}. Then η = ${X.scaled.lr} gets below 0.05 in 6 epochs.`,
    mount(body) {
      const svg = body.querySelector('svg'), c = C();
      const G = logGraph(svg, [120, 56, 740, 410], [-4, 4]);
      U.legend(svg, 130, 22, [{ kind: 'line', color: LOSS, label: `raw, η = ${X.rates.good}` }, { kind: 'dash', color: Plot.C.pred[0], label: `standardized, η = ${X.scaled.lr}` }]);
      G.logPath(c.good, { stroke: LOSS });
      G.logPath(c.scaled, { stroke: Plot.C.pred[0], 'stroke-dasharray': '9 6' });
      const off = Plot.el('text', { x: G.sx(9), y: G.T + G.H - 14, 'font-size': 22, 'font-weight': 600, fill: Plot.C.pred[2], text: '↓ below 10⁻⁴ from epoch 8' }, G.over);
      void off;
    },
    notes: {
      objective: 'Recognise ill-conditioning in a curve.',
      explain: 'Red: raw sizes with η = 0.0035, the largest stable rate. The loss drops quickly (w adjusts) and then creeps: after 60 epochs MSE ≈ 15.5, far from the 0 that is possible here (the data are exactly 2x + 10). Green: the same neuron on standardized size, η = 0.3: 1800 → 288 → 46 → 7.4 → … below 0.01 by epoch 7.',
      why: 'The loss surface is a long narrow valley when one input is much larger than another: a step size safe for the steep direction (w) is far too small for the shallow one (b). Standardizing makes the valley round, so one η suits both (Chapter 59).',
      math: 'Standardized size x′ = (x − 15)/√50 ≈ (x − 15)/7.07 (population standard deviation of 5, 10, 15, 20, 25). With x′, the curvature is 2 in both directions, and any η < 1 is stable.',
      mistakes: 'Scaling with the mean and spread of all data including the test set (leakage). Use training statistics only.',
      next: 'Try both knobs yourself.',
    },
  }));

  /* 7 ─ experiment: learning-rate clinic */
  Deck.slide({
    id: 'c75-07', type: 'interactive-calculator', tag: 'Try it', title: 'Learning-rate clinic',
    subtitle: 'One linear neuron, Ravi’s five sales, 60 epochs of gradient descent.',
    objective: 'Explore how the learning rate and feature scaling together decide whether training diverges, crawls or converges.',
    concepts: ['Learning rate too high or too low', 'Poor feature scaling'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.3"><svg viewBox="0 0 900 590" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:16px 24px">
          <div class="calc"></div>
          <div class="math-sm eta" style="margin:2px 0 10px"></div>
          <div class="readout"><div class="label">MSE after ${EPN} epochs (lakh²)</div><div class="v fin" style="font-size:46px;color:var(--loss)"></div></div>
          <div class="readout" style="margin-top:6px"><div class="label">Diagnosis</div><div class="dx b" style="font-size:30px;color:var(--navy)"></div></div>
          <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = logGraph(svg, [120, 40, 740, 460], [-4, 6]);
      const line = Plot.el('path', { fill: 'none', stroke: LOSS, 'stroke-width': 4 }, G.plot);
      const ind = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'k', name: 'Learning rate η: power of 10', min: -4, max: 0, step: 0.05, value: -2.5, color: 'grad', decimals: 2 },
        { key: 's', name: 'Standardize size?', hint: '0 = raw, 1 = standardized', min: 0, max: 1, step: 1, value: 0, color: 'input', decimals: 0 },
      ], ctx, ({ k, s }) => {
        const eta = 10 ** k, run = s >= 0.5 ? X.linScaled(eta) : X.lin(eta), L = run.loss, fin = L[L.length - 1];
        line.setAttribute('d', G.logPath(L, {}, G.layer()).getAttribute('d'));
        G.plot.querySelectorAll('g:empty').forEach((g) => g.remove());
        [...G.plot.querySelectorAll('g > path')].forEach((p) => { if (p !== line) p.parentNode.remove(); });
        ind.innerHTML = '';
        if (run.diverged) Plot.el('text', { x: G.sx(L.length - 1) + 10, y: G.T + 26, 'font-size': 22, 'font-weight': 700, fill: LOSS, text: `exploded at epoch ${L.length - 1}` }, ind);
        Deck.tex(body.querySelector('.eta'), `\\eta = 10^{${S.fmt(k, 2)}} \\approx ${S.fmt(eta, eta < 0.01 ? 5 : 3)}`);
        body.querySelector('.fin').textContent = run.diverged ? '> 100 000' : fin < 0.01 ? '< 0.01' : S.fmt(fin, 1);
        body.querySelector('.dx').textContent = run.diverged ? 'too high: diverges' : fin < 0.01 ? 'converged' : Math.abs(fin - L[L.length - 2]) < 1e-6 && fin > 1 ? 'stuck: oscillating at the edge' : s < 0.5 && fin > 10 ? 'crawling: scale the feature' : 'still falling: too low';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Find the stable region by experiment, then move it by scaling.',
      explain: 'The first control sets the power k in η = 10ᵏ (a log scale). The second control switches between raw and standardized size. The curve is a real 60-epoch run (NN.part10b.gdLinear); the axis is logarithmic.',
      experiments: [
        'Raw, k = −2.5 (η ≈ 0.0032): stable but crawling — ≈ 15.4 after 60 epochs.',
        'Raw, k = −2.4 (η ≈ 0.004): explodes.',
        'Raw, k = −4: barely moves (too low).',
        'Standardized, k = −2.5: now far too low for the new scale (≈ 841).',
        'Standardized, k = −1 (η = 0.1): below 10⁻⁸ — converged.',
        'Standardized, k = 0 (η = 1): stuck at 1,800 — w and b jump back and forth across the minimum forever.',
      ],
      why: 'The best learning rate depends on the scale of the features: scaling first makes the learning-rate search easy and stable.',
      next: 'Patient C: a loss that freezes.',
    },
  });

  /* 8 ─ symptom: dead ReLUs */
  const DD = X.dead;
  Deck.slide(symptom({
    id: 'c75-08', title: 'Loss freezes at “predict the average”',
    subtitle: 'Size → 2 hidden ReLU neurons → price (in ₹10 lakh). The hidden weights and biases start negative.',
    objective: 'Diagnose dead ReLU units: a loss that settles at the variance of the targets because no hidden neuron is ever active.',
    concepts: ['Dead neurons', 'Poor initialization'],
    sym: `Loss settles at ${S.fmt(C().dead[EPN], 2)} — the spread of the prices — and never moves.`,
    cause: 'Every hidden z is negative for every house: ReLU outputs 0 and passes back 0 gradient.',
    cure: 'Better initialization, small positive biases, or leaky ReLU; a lower η to avoid killing units.',
    mount(body) {
      const svg = body.querySelector('svg'), c = C();
      const G = linGraph(svg, [110, 56, 750, 410], [0, 20], [0, 5, 10, 15, 20], { ylabel: 'MSE (₹10 lakh)²' });
      U.legend(svg, 120, 22, [{ kind: 'line', color: LOSS, label: 'training MSE' }, { kind: 'dash', color: Plot.C.target[0], label: 'loss of always predicting the average price' }]);
      U.path(G, EP, c.dead, { stroke: LOSS });
      G.line(0, NN.statistics.variance(DD.Y.map((r) => r[0])), { stroke: Plot.C.target[0], 'stroke-width': 2.5, 'stroke-dasharray': '9 6' });
    },
    notes: {
      objective: 'The silent failure: no error message, just a stuck loss.',
      explain: 'Inputs: size in thousands of sq. ft. (0.5 … 2.5); targets: price in ₹10 lakh (2 … 6). Hidden weights (−1, −2), biases (−1, −0.5): for every house z₁ = −x − 1 < 0 and z₂ = −2x − 0.5 < 0, so both ReLUs output 0. The output layer then sees only its bias c, which learns the average price 4; the loss settles at the variance of the prices, 2.0 (dashed line).',
      why: 'ReLU’s slope is 0 for z < 0 (we use 0 at z = 0 by convention; the derivative is undefined there). A neuron whose z is negative for every training sample gets zero gradient on all its weights and can never recover: it is "dead".',
      math: 'Variance of the targets (2, 3, 4, 5, 6) = 2. MSE of the constant prediction ȳ equals that variance — the "predict the average" floor.',
      mistakes: 'Blaming the data. A constant prediction equal to the mean is the fingerprint of an output that ignores its inputs.',
      next: 'Check the zero gradient with the chain rule.',
    },
  }));

  /* 9 ─ why the gradient is zero (Layout C) */
  Deck.slide(T.derive({
    title: 'Why a dead ReLU never learns',
    intro: `House 1: \\(\\cx{x} = ${S.fmt(DD.X[0][0], 2)}\\), first hidden neuron \\(\\cw{w} = ${S.fmt(DD.net.layers[0].W[0][0])}\\), \\(\\cb{b} = ${S.fmt(DD.net.layers[0].b[0])}\\).`,
    rows: [
      { lhs: 'z', rhs: `\\cw{w}\\cx{x} + \\cb{b} = (${S.fmt(DD.net.layers[0].W[0][0])})(${S.fmt(DD.X[0][0], 2)}) + (${S.fmt(DD.net.layers[0].b[0])}) = ${S.fmt(DD.net.layers[0].W[0][0] * DD.X[0][0] + DD.net.layers[0].b[0], 2)}`, why: 'negative' },
      { lhs: '\\ca{\\text{ReLU}\'(z)}', rhs: '0', why: 'flat part of ReLU (z < 0)' },
      { lhs: '\\cg{\\dfrac{\\partial L}{\\partial \\cw{w}}}', rhs: '\\cg{\\dfrac{\\partial L}{\\partial a}} \\cdot \\ca{\\text{ReLU}\'(z)} \\cdot \\cx{x}', why: 'chain rule (Ch 50)' },
      { lhs: '', rhs: '\\cg{\\dfrac{\\partial L}{\\partial a}} \\cdot 0 \\cdot \\cx{x} = \\cg{0}', why: 'for every house' },
    ],
    result: 'Zero gradient → zero update → the neuron stays dead.',
    spec: {
      id: 'c75-09', objective: 'Show with the chain rule that a ReLU neuron inactive on all samples receives zero gradient.',
      concepts: ['Dead neurons', 'Vanishing and exploding gradients'],
      notes: {
        explain: 'z = (−1)(0.5) + (−1) = −1.5 < 0. Every house has x > 0, so z is negative for all of them. The local derivative ReLU′(z) = 0 multiplies everything upstream, so ∂L/∂w = 0 and ∂L/∂b = 0 summed over the batch. The test suite confirms that NN.network.backward returns exactly 0 for all hidden-layer gradients here.',
        math: 'a = ReLU(z); ∂L/∂w = (∂L/∂a)(∂a/∂z)(∂z/∂w) = (∂L/∂a)·ReLU′(z)·x.',
        ask: 'Would leaky ReLU (slope 0.01 for z < 0) fix this? (Yes: the gradient is small but not zero, so the neuron can come back.)',
        next: 'Patient D: an output that cannot reach the targets.',
      },
    },
  }));

  /* 10 ─ symptom: wrong output activation */
  Deck.slide(symptom({
    id: 'c75-10', title: 'Loss stuck high: the output cannot reach the answer',
    subtitle: 'A neuron with a sigmoid output, asked to predict prices of 2–6 (₹10 lakh).',
    objective: 'Diagnose a wrong output activation: a sigmoid output cannot exceed 1, so a regression loss cannot fall.',
    concepts: ['Wrong output activation or loss'],
    sym: `Loss falls from ${S.fmt(C().sigmoid[0], 1)} to about ${S.fmt(C().sigmoid[EPN], 1)} and stays there.`,
    cause: 'σ(z) < 1 always, but every target is 2 or more. No weights can fix that.',
    cure: 'For prices: identity output with MSE. Sigmoid with cross-entropy only for yes/no targets.',
    mount(body) {
      const svg = body.querySelector('svg'), c = C();
      const G = linGraph(svg, [110, 56, 750, 410], [0, 20], [0, 5, 10, 15, 20], { ylabel: 'MSE (₹10 lakh)²' });
      U.legend(svg, 120, 22, [{ kind: 'line', color: LOSS, label: 'sigmoid output' }, { kind: 'dash', color: Plot.C.pred[0], label: 'best possible with σ < 1' }]);
      U.path(G, EP, c.sigmoid, { stroke: LOSS });
      const floor = NN.loss.mse(X.sigmoidOut.Y.map((r) => r[0]), X.sigmoidOut.Y.map(() => 1));
      G.line(0, floor, { stroke: Plot.C.pred[0], 'stroke-width': 2.5, 'stroke-dasharray': '9 6' });
    },
    notes: {
      objective: 'A mismatch between the output layer and the task.',
      explain: 'Same five houses (targets 2 … 6 in ₹10 lakh). The output is σ(wx + b), always between 0 and 1. Even the best possible prediction — 1 for every house, the dashed line — has MSE = ((2−1)² + … + (6−1)²)/5 = 11. The run settles just above it.',
      why: 'The output activation sets the range of possible predictions. Regression targets need an unbounded (identity) output; probabilities need σ or softmax with cross-entropy (Chapter 67).',
      math: 'Floor: MSE(y, 1) = (1 + 4 + 9 + 16 + 25)/5 = 11. Also, near σ = 1 the slope σ′ is tiny, so the gradient vanishes as the neuron saturates — the run slows to a crawl as well.',
      mistakes: 'Normalising targets to 0–1 would hide the problem for training but must be undone exactly at prediction time; simpler to use identity.',
      next: 'Gradients that fade through depth.',
    },
  }));

  /* 11 ─ vanishing gradients (Layout B) */
  const VN = X.vanish;
  Deck.slide({
    id: 'c75-11', type: 'numerical-example', title: 'Vanishing gradients: many small factors',
    subtitle: 'The best case for a sigmoid chain: every layer at its steepest point, σ′(0) = 0.25, weights 1.',
    objective: 'Compute how the product of activation derivatives shrinks with depth, explaining vanishing gradients in early layers.',
    concepts: ['Vanishing and exploding gradients'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <table class="data" style="flex:1;font-size:32px"><tr><th style="text-align:left">Layers</th><th>Product of slopes (0.25 × 0.25 × …)</th></tr>
        ${VN.layers.map((L, i) => `<tr ${i ? `data-step="${Math.min(i, 3)}"` : ''}><td style="text-align:left">${L}</td><td class="c-grad b">${VN.products[i] < 1e-3 ? VN.products[i].toExponential(1).replace('e-', ' × 10⁻').replace(/(\d+)$/, (d) => d.split('').map((c) => SUP[c]).join('')) : S.fmt(VN.products[i], 6)}</td></tr>`).join('')}
      </table>
      <div class="col">
        <div class="math-md">\\(\\cg{\\dfrac{\\partial L}{\\partial a_1}} \\propto \\prod_{l} \\ca{\\sigma'(z_l)}\\,\\cw{w_l}\\)</div>
        <p class="note" style="margin-top:6px">\\(\\prod_l\\) = multiply one factor per layer; \\(\\propto\\) = grows and shrinks with.</p>
        <p class="lead" data-step="3" style="margin-top:30px">Ten layers: the first layer gets about one millionth of the signal.</p>
        <div class="statement" data-step="4" style="margin-top:20px">Early layers stop learning. With factors above 1, gradients explode instead.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Connect Chapter 54 (gradient flow) to a training symptom.',
      explain: 'Backpropagation multiplies one local derivative per layer (Chapter 54). The sigmoid’s slope is at most 0.25 (at z = 0). With weights of 1, ten layers give 0.25¹⁰ ≈ 9.5 × 10⁻⁷; twenty give ≈ 9.1 × 10⁻¹³. Symptom on the curve: loss falls very slowly while the last layers learn and the first barely change; per-layer gradient norms differ by orders of magnitude.',
      math: '∂L/∂a₁ = (∂L/∂a_L) Πₗ σ′(zₗ) wₗ for a chain of one neuron per layer. If |σ′ w| > 1 at every layer, the product grows instead: exploding gradients (Chapter 62 clips them).',
      why: 'Remedies: ReLU-family activations (slope 1 for z > 0), careful initialization (Chapter 58) that keeps each factor near 1, normalization layers (Chapter 60), and — in very deep networks — skip (residual) connections that add a path with slope 1.',
      next: 'Patients E and F: capacity.',
    },
  });

  /* 12 ─ under- and overfitting from curves */
  Deck.slide({
    id: 'c75-12', type: 'graph-exploration', title: 'Under- and overfitting on the curves',
    subtitle: 'Left: a straight line fitted to curved data (case-study stage 4). Right: the Chapter 73 network.',
    objective: 'Distinguish underfitting (both losses high and flat) from overfitting (a growing gap) using training and validation curves.',
    concepts: ['Underfitting and overfitting'],
    html: `
    <div class="row" style="gap:30px">
      <div class="col"><svg class="a" viewBox="0 0 700 470" style="width:100%"></svg>
        <p class="lead" style="margin:6px 0 0"><b>Underfitting:</b> both high, both flat.<br><span class="c-pred">More capacity or features.</span></p></div>
      <div class="col" data-step="1"><svg class="b" viewBox="0 0 700 470" style="width:100%"></svg>
        <p class="lead" style="margin:6px 0 0"><b>Overfitting:</b> the gap grows.<br><span class="c-pred">Regularize, stop early, more data.</span></p></div>
    </div>`,
    mount(body) {
      const u = X.underfit.run(), r73 = NN.ex.p10b.ch73.run();
      const a = body.querySelector('.a');
      let G = Plot.graph(a, { x: [0, EPN], y: [0, 300], box: [120, 56, 540, 320], xticks: [0, 20, 40, 60], yticks: [0, 100, 200, 300], xlabel: 'epoch', ylabel: 'MSE (lakh²)', fs: 24 });
      U.legend(a, 110, 22, [{ kind: 'dash', color: TRAIN, label: 'training' }, { kind: 'line', color: LOSS, label: 'validation' }]);
      U.path(G, EP, u.train, { stroke: TRAIN, 'stroke-dasharray': '9 6' }); U.path(G, EP, u.val, { stroke: LOSS });
      tag(a, G.sx(30), G.sy(u.val[EPN]) - 14, `validation ${S.fmt(u.val[EPN], 0)}`, LOSS); tag(a, G.sx(30), G.sy(u.train[EPN]) + 34, `training ${S.fmt(u.train[EPN], 0)}`, TRAIN);
      const b = body.querySelector('.b');
      G = Plot.graph(b, { x: [0, 500], y: [0, 60], box: [120, 56, 540, 320], xticks: [0, 250, 500], yticks: [0, 20, 40, 60], xlabel: 'epoch', ylabel: 'MSE (lakh²)', fs: 24 });
      U.legend(b, 110, 22, [{ kind: 'dash', color: TRAIN, label: 'training' }, { kind: 'line', color: LOSS, label: 'validation' }]);
      U.path(G, r73.train.map((_, e) => e), r73.train, { stroke: TRAIN, 'stroke-dasharray': '9 6' }); U.path(G, r73.val.map((_, e) => e), r73.val, { stroke: LOSS });
    },
    notes: {
      objective: 'Use both curves to tell capacity problems apart.',
      explain: 'Left: a straight line (one linear neuron) fitted to the curved stage-4 data (price falls off with distance), standardized distance, η = 0.1. Both losses flatten within 20 epochs at high values (training ≈ 52.5, validation ≈ 129, while the noise variance is only 9): the model is too simple. Step 1, right: the Chapter 73 network — training keeps falling, validation turns upward: too flexible for 10 houses.',
      why: 'Underfitting: training longer cannot help — the curve is already flat. Add capacity (hidden neurons, nonlinear activations — Part 5–6) or better features. Overfitting: L2, dropout, early stopping (Chapters 71–73), or more data.',
      math: 'Stage 4: price = 15 + 80·e^(−distance/6) + noise (σ = 3); every third house held out for validation (10 of 30).',
      next: 'The whole clinic on one page.',
    },
  });

  /* 13 ─ the diagnostic table */
  Deck.slide(T.compare({
    title: 'The diagnosis table',
    cols: ['Symptom on the curve', 'Likely cause', 'First remedy'],
    rows: [
      ['loss grows, jumps about or becomes NaN', 'learning rate too high', 'lower η; scale features; clip gradients'],
      ['falls, then crawls far above its floor', 'poor feature scaling, or η too low', 'standardize inputs; raise η'],
      ['flat at “predict the average”', 'dead ReLUs, poor initialization', 're-initialize; leaky ReLU; lower η'],
      ['stuck high, outputs in the wrong range', 'wrong output activation or loss', 'identity + MSE for prices'],
      ['first layers barely change', 'vanishing (or exploding) gradients', 'ReLU, good init, normalization'],
      ['train and validation both high', 'underfitting', 'more capacity or features'],
      ['gap between them keeps growing', 'overfitting', 'L2, dropout, early stopping, data'],
    ],
    reveal: true,
    statement: 'Check the cheap causes — η, scaling, output layer — before changing the architecture.',
    spec: {
      id: 'c75-13', objective: 'Summarise symptom → cause → remedy for the common training failures in one decision table.',
      concepts: ['Learning rate too high or too low', 'Poor initialization', 'Vanishing and exploding gradients', 'Dead neurons', 'Underfitting and overfitting', 'Wrong output activation or loss', 'Poor feature scaling'],
      notes: {
        explain: 'One row per click; each row is a slide of this chapter. Suggested order of checks: (1) does the loss go down at all on a tiny subset — can the model overfit 5 houses? (2) learning rate and scaling; (3) output activation and loss match the task; (4) only then capacity and regularization.',
        why: 'This is the trainer’s handout: print it with ?print&chapter=c75.',
        next: 'A common reflex to resist.',
      },
    },
  }));

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'The loss will not go down. Add more layers?',
    myth: 'When training fails, the network is too small: add layers and neurons.',
    fact: 'Most failures are a <b>learning rate</b>, <b>scaling</b> or <b>output-layer</b> problem. A bigger network has the same problem — and more ways to fail.',
    why: 'Runs A, B and C could all fit the five houses exactly (they lie on 2x + 10); run D was too flexible, not too small. Only the straight line on curved data needed more capacity.',
    spec: {
      id: 'c75-14', objective: 'Resist increasing model size as the first response to a failed training run.',
      notes: {
        explain: 'Belief, fact (step 1), evidence from this chapter (step 2).',
        ask: 'Which single experiment tells you whether capacity is the problem? (Try to overfit a tiny subset. If even that fails, the problem is not capacity.)',
        next: 'Check.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  const TH = C().tooHigh;
  Deck.slide(T.check({
    question: `A colleague’s run prints the loss each epoch:<br><span class="mono" style="font-size:30px">${TH.slice(0, 4).map((v) => S.fmt(v, 0)).join(', ')}, …</span><br>Diagnose it, and say what to change first.`,
    answer: 'The loss <b>grows</b> every epoch: <b>learning rate too high</b>. Lower η (e.g. halve it) and check the feature scaling; re-run from the same starting weights.',
    spec: {
      id: 'c75-15', objective: 'Diagnose a diverging training run from its printed losses and choose a first remedy.',
      notes: {
        explain: 'These are the first four losses of patient A (η = 0.0037 on raw sizes): 1800, 1949, 2111, 2287 — each about 1.08× the last.',
        expect: 'Learning rate too high; reduce it. Bonus: standardize the size.',
        mistakes: '"Train for more epochs" or "add layers".',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 16 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['steps that overshoot', 'divergence', '\\(\\eta > 2 / \\text{curvature}\\)', 'c-grad', 'Ch 23, this chapter'],
      ['a narrow valley', 'ill-conditioning', '<span style="font-family:var(--font);font-size:26px">features on different scales</span>', 'c-input', 'Ch 59'],
      ['a neuron that never fires', 'dead ReLU', '\\(\\text{ReLU}\'(z) = 0\\) <span style="font-family:var(--font);font-size:24px">for every house</span>', 'c-act', 'Ch 31, this chapter'],
      ['fading signal', 'vanishing gradient', '\\(\\prod \\sigma\'(z)\\,w \\to 0\\)', 'c-grad', 'Ch 54'],
      ['too simple / too flexible', 'underfitting / overfitting', '<span style="font-family:var(--font);font-size:26px">training vs validation curves</span>', 'c-loss', 'Ch 69'],
    ],
    spec: {
      id: 'c75-16', objective: 'Map story words to the formal names of training failures.',
      notes: { explain: 'One row per click. "Curvature" is the largest curvature of the loss (λ_max, the largest eigenvalue of its Hessian).', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 75 in four takeaways',
    lines: [
      { h: 'Curves are symptoms', d: 'explode, crawl, freeze, part ways', c: 'loss' },
      { h: 'Each has a mechanism', d: 'η, scaling, zero slopes, wrong range', c: 'grad' },
      { h: 'One remedy at a time', d: 'same start, compare curves', c: 'pred' },
      { h: 'Cheap checks first', d: 'before a bigger network', c: 'weight' },
    ],
    next: { num: 76, title: 'Convolutional neural networks', text: 'Part 11: architectures for pictures and sequences. First, a tiny 5 × 5 image and a 3 × 3 filter.' },
    spec: {
      id: 'c75-17', objective: 'Consolidate Part 10 and preview Part 11.',
      notes: {
        explain: 'This closes Part 10: generalization (Ch 68–70), its remedies (71–73), measurement (74) and diagnosis (75).',
        ask: '"Which plot would you look at first after every training run?" (Training and validation loss per epoch.)',
        next: 'Part 11 leaves the table of houses for images and sequences — the same neurons, arranged differently.',
      },
    },
  }));
})();
