/* ===========================================================
   Chapter 34 — Activation comparison                 (Part 5 · EXPERIMENT)
   Story: Ravi has met ten activations. Compare them side by side (ranges, slopes, cost) with an
   interactive comparer of f and f′, then choose: identity / sigmoid / softmax for outputs by task,
   ReLU-family for hidden layers.
   Numbers: NN.ex.p05.ch34 (values computed by NN.activation).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch34, S = NN.scalar, A = NN.activation, C = Plot.C, f3 = P5.f3;
  const NAMES = E.names, ZS = E.zs;
  const BCOL = C.target[0];   // second function in the comparer: navy, dashed

  Deck.chapter({ id: 'c34', part: 5, num: 34, title: 'Activation comparison', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 34, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Activation comparison', questionStep: 1,
    question: 'Ten activation functions. Which should Ravi use, and where in the network?',
    spec: {
      id: 'c34-01', objective: 'Pose the chapter question: how do we choose an activation for each layer?',
      notes: {
        explain: 'Experiment chapter: compare everything from Ch 27–33 side by side and leave with a decision guide.',
        ask: '"Is there one best activation?"',
        expect: 'No — it depends on the layer (hidden or output) and the task.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Compare shapes and slopes', d: 'f and f′ of any two activations', c: 'act' },
      { h: 'Spot saturation', d: 'where the slope is nearly 0', c: 'grad' },
      { h: 'Choose an output activation', d: 'from the kind of target', c: 'pred' },
      { h: 'Choose a hidden activation', d: 'a sensible default and when to change it', c: 'weight' },
    ],
    spec: {
      id: 'c34-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 27–33.', next: 'The whole menu at once.' },
    },
  }));

  /* 3 ─ small multiples */
  Deck.slide({
    id: 'c34-03', type: 'graph-exploration', title: 'The menu: ten activations',
    subtitle: 'Each panel: f(z) for z from −4 to 4, same scale.',
    objective: 'Recognise each activation from the shape of its graph.',
    concepts: ['Comparison of activations'],
    html: `<svg viewBox="0 0 1400 560" style="width:100%"></svg>`,
    mount(body) {
      const svg = body.querySelector('svg');
      NAMES.forEach((k, i) => {
        const col = i % 5, row = Math.floor(i / 5), x = 40 + col * 274, y = 50 + row * 270;
        const G = Plot.graph(svg, { x: [-4, 4], y: [-1.5, 4], box: [x + 30, y, 214, 170], xticks: [-4, 0, 4], yticks: [-1, 0, 4], fs: 20 });
        P5.draw(G, k, 'f', C.act[0]);
        Plot.el('text', { x: x + 137, y: y - 14, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.act[2], text: P5.short[k] }, svg);
      });
    },
    notes: {
      objective: 'Overview.',
      explain: 'Top row: the classics (linear, step, sigmoid, tanh, ReLU). Bottom row: the ReLU family (Ch 32). Same axes everywhere so the shapes are comparable; the identity leaves the frame below −1.5.',
      ask: 'Which of these could be used in a hidden layer of a deep network? (Not linear, not step. Sigmoid/tanh only in small or special networks. The ReLU family: yes.)',
      next: 'Compare any two in detail.',
    },
  });

  /* 4 ─ comparer */
  Deck.slide({
    id: 'c34-04', type: 'interactive-calculator', tag: 'Try it', title: 'Activation comparer',
    objective: 'Compare the function values and slopes of any two activations at the same input.',
    concepts: ['Comparison of activations', 'Saturation'],
    html: `
    <style>[data-id="c34-04"] .acts .btn{font-size:20px;padding:5px 11px}
      [data-id="c34-04"] table.data td,[data-id="c34-04"] table.data th{padding:6px 10px}</style>
    <div class="row" style="gap:40px;align-items:flex-start">
      <div style="flex:1.25;min-width:0"><svg class="gf" viewBox="0 0 800 280" style="width:100%"></svg><svg class="gd" viewBox="0 0 800 300" style="width:100%"></svg></div>
      <div class="col card" style="flex:1;padding:14px 20px">
        <div class="label">Function A (solid)</div><div class="btns acts a no-print" style="margin:4px 0 10px"></div>
        <div class="label">Function B (dashed)</div><div class="btns acts b no-print" style="margin:4px 0 6px"></div>
        <div class="calc"></div>
        <table class="data rd" style="width:100%;font-size:24px;margin-top:4px"></table>
        <div class="btns" style="justify-content:flex-end;margin-top:6px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.a = st.a || 'sigmoid'; st.b = st.b || 'relu';
      const svgF = body.querySelector('.gf'), svgD = body.querySelector('.gd');
      const Gf = Plot.graph(svgF, { x: [-4, 4], y: [-1.5, 4], box: [86, 40, 690, 200], xticks: [-4, -2, 0, 2, 4], yticks: [-1, 0, 1, 2, 3, 4], fs: 22 });
      const Gd = Plot.graph(svgD, { x: [-4, 4], y: [-0.3, 1.3], box: [86, 40, 690, 180], xticks: [-4, -2, 0, 2, 4], yticks: [0, 0.5, 1], xlabel: 'Input z', fs: 22 });
      Plot.el('text', { x: 86, y: 26, 'font-size': 24, 'font-weight': 700, fill: C.act[0], text: 'Function f(z)' }, svgF);
      Plot.el('text', { x: 86, y: 26, 'font-size': 24, 'font-weight': 700, fill: C.grad[0], text: 'Derivative f′(z)' }, svgD);
      const cf = Gf.layer(), cd = Gd.layer(), mf = Gf.layer(), md = Gd.layer();
      const pick = (sel, key) => {
        const host = body.querySelector('.acts.' + sel);
        host.innerHTML = NAMES.map((k) => `<button class="btn" data-fn="${k}">${P5.short[k]}</button>`).join('');
        ctx.on(host, 'click', (e) => { const b = e.target.closest('[data-fn]'); if (b) { st[key] = b.dataset.fn; curves(); update(); } });
      };
      const curves = () => {
        cf.innerHTML = ''; cd.innerHTML = '';
        [['a', null], ['b', '12 7']].forEach(([key, dash]) => {
          const k = st[key];
          const pf = P5.draw(Gf, k, 'f', key === 'a' ? C.act[0] : BCOL, Plot.el('g', {}, cf));
          const pd = P5.draw(Gd, k, 'df', key === 'a' ? C.grad[0] : BCOL, Plot.el('g', {}, cd));
          if (dash) [pf, pd].forEach((p) => (p.tagName === 'g' ? p.querySelectorAll('path') : [p]).forEach((q) => q.setAttribute('stroke-dasharray', dash)));
        });
        body.querySelectorAll('.acts.a .btn').forEach((b) => b.classList.toggle('primary', b.dataset.fn === st.a));
        body.querySelectorAll('.acts.b .btn').forEach((b) => b.classList.toggle('primary', b.dataset.fn === st.b));
      };
      let z = 1;
      const update = () => {
        mf.innerHTML = ''; md.innerHTML = '';
        const row = (key) => {
          const k = st[key], F = A[k], fz = F.f(z), und = P5.undef(k, z), dz = und ? NaN : F.df(z), col = key === 'a' ? C.act[0] : BCOL;
          P5.mark(Gf, z, fz, col, mf); P5.mark(Gd, z, dz, key === 'a' ? C.grad[0] : BCOL, md);
          return `<tr><td style="text-align:left">${key.toUpperCase()} · ${P5.short[k]}</td><td class="c-act b">${S.fmt(fz, 3)}</td><td class="c-grad b">${und ? 'undefined' : S.fmt(dz, 3)}</td></tr>`;
        };
        body.querySelector('.rd').innerHTML = `<tr><th style="text-align:left">z = ${S.fmt(z, 2)}</th><th>f(z)</th><th>f′(z)</th></tr>${row('a')}${row('b')}`;
      };
      pick('a', 'a'); pick('b', 'b'); curves();
      UI.controls(body.querySelector('.calc'), [{ key: 'z', name: 'Input <i>z</i>', min: -4, max: 4, step: 0.1, value: 1, color: 'act' }], ctx, (v) => { z = v.z; update(); }, { resetButton: body.querySelector('.reset') });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.a = 'sigmoid'; st.b = 'relu'; curves(); update(); });
    },
    notes: {
      objective: 'The chapter’s main experiment.',
      explain: 'Pick A (solid, teal/orange) and B (dashed, navy). The z slider moves both markers; the table gives exact values from NN.activation. "undefined" appears at z = 0 for step, ReLU and leaky ReLU.',
      experiments: ['Sigmoid vs ReLU at z = 3: slopes 0.045 vs 1 — saturation vs none.', 'Sigmoid vs tanh at z = 0: slopes 0.25 vs 1.', 'ReLU vs GELU at z = −1: 0 vs −0.159; slopes 0 vs −0.083.', 'ReLU vs softplus at z = 4: almost equal values; slopes 1 vs 0.982.', 'Step vs sigmoid: the step’s derivative is 0 wherever it exists.'],
      ask: 'Which pair looks most alike for z > 2? (ReLU, GELU, SiLU, ELU, leaky — all ≈ z.)',
      next: 'The same comparison as numbers.',
    },
  });

  /* 5 ─ ranges and properties */
  const props = {
    identity: ['no bend', 'yes'], step: ['jump at 0', 'no'], sigmoid: ['smooth', 'no'], tanh: ['smooth', 'yes'], relu: ['corner at 0', 'no'],
    leakyRelu: ['corner at 0', 'nearly'], elu: ['smooth', 'nearly'], gelu: ['smooth', 'nearly'], silu: ['smooth', 'nearly'], softplus: ['smooth', 'no'],
  };
  Deck.slide(((sp) => Object.assign(sp, { html: sp.html + `<style>[data-id="c34-05"] table.data{font-size:24px!important}[data-id="c34-05"] table.data th{text-align:left}[data-id="c34-05"] table.data td,[data-id="c34-05"] table.data th{padding-top:5px;padding-bottom:5px}</style>` }))(T.compare({
    title: 'Ranges and shapes',
    cols: ['Activation', 'Output range', 'At z = 0', 'Zero-centred?'],
    rows: NAMES.map((k) => [P5.short[k], A[k].range, props[k][0], props[k][1]]),
    spec: {
      id: 'c34-05', objective: 'Compare the output ranges, behaviour at zero and centring of all activations.',
      concepts: ['Comparison of activations'],
      notes: {
        explain: 'Ranges are taken from NN.activation (the same strings the engine documents). "Nearly" zero-centred: negative outputs exist but are small.',
        math: 'GELU min ≈ −0.17, SiLU min ≈ −0.28, ELU min → −1 (Ch 32).',
        why: 'Range decides OUTPUT choice (a probability must be in (0, 1)); shape at 0 and centring matter for HIDDEN layers.',
        next: 'Slopes far from 0.',
      },
    },
  })));

  /* 6 ─ slope table */
  const ST = E.slopeTable;
  Deck.slide({
    id: 'c34-06', type: 'comparison-table', title: 'Slopes far from zero',
    objective: 'Compare sigmoid, tanh and ReLU derivatives at large positive and negative inputs.',
    concepts: ['Saturation'],
    html: `
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">f′(z)</th>${ZS.map((z) => `<th>z = ${S.fmt(z)}</th>`).join('')}</tr>
      ${ST.map((r, i) => `<tr data-step="${i + 1}"><td style="text-align:left">${P5.short[r.k]}</td>${r.v.map((v) => `<td class="c-grad b">${S.fmt(v, 3)}</td>`).join('')}</tr>`).join('')}</table>
    <div class="statement" data-step="4" style="margin-top:50px">Only ReLU keeps slope 1 for large positive z — at the price of slope 0 for negative z.</div>`,
    notes: {
      objective: 'Saturation in one table.',
      explain: 'Values rounded to 3 decimals from NN.activation: sigmoid′(±5) ≈ 0.007, tanh′(±5) ≈ 0.0002 (shown as 0.000).',
      math: `Exact: sigmoid′(5) ≈ ${S.fmt(ST[0].v[3], 5)}, tanh′(5) ≈ ${S.fmt(ST[1].v[3], 6)}.`,
      why: 'Hidden layers in deep networks need slopes that do not shrink: the ReLU family.',
      next: 'Choosing the output activation.',
    },
  });

  /* 7 ─ derivatives overlaid */
  Deck.slide({
    id: 'c34-07', type: 'graph-exploration', title: 'Three derivatives on one graph',
    objective: 'Compare where the sigmoid, tanh and ReLU derivatives are large and where they vanish.',
    concepts: ['Saturation', 'Comparison of activations'],
    html: `
    <div class="row" style="gap:48px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 860 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Sigmoid: never above 0.25.</p>
        <p class="lead" data-step="1">Tanh: 1 at the centre, near 0 beyond z = ±3.</p>
        <p class="lead" data-step="2">ReLU: 0 or 1, never in between.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Large slopes over a wide range: that is what deep networks need.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-6, 6], y: [-0.1, 1.2], box: [100, 80, 720, 370], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [0, 0.25, 0.5, 1], xlabel: 'Input z', ylabel: 'slope f′(z)' });
      const cols = { sigmoid: C.grad[0], tanh: C.act[0], relu: C.target[0] };
      [['sigmoid', null, null], ['tanh', '12 6', 1], ['relu', '4 6', 2]].forEach(([k, dash, step]) => {
        const g = Plot.el('g', step ? { 'data-step': step } : {}, G.plot), p = P5.draw(G, k, 'df', cols[k], g);
        if (dash) (p.tagName === 'g' ? p.querySelectorAll('path') : [p]).forEach((q) => q.setAttribute('stroke-dasharray', dash));
      });
      P5.legend(svg, 110, 22, [{ kind: 'line', color: cols.sigmoid, label: 'sigmoid′' }, { kind: 'line', color: cols.tanh, dash: '12 6', label: 'tanh′', step: 1 }, { kind: 'line', color: cols.relu, dash: '4 6', label: 'ReLU′ (undefined at 0)', step: 2 }], 21);
    },
    notes: {
      objective: 'The slope story of Part 5 in one picture.',
      explain: 'Solid orange: σ′, a low bell (max 0.25). Dashed teal: tanh′, a tall narrow bell (max 1). Dotted navy: ReLU′, a step from 0 to 1 with no value at z = 0 (open circles).',
      math: 'σ′(0) = 0.25, tanh′(0) = 1, ReLU′(z) = 1 for every z > 0. Values at ±2 and ±5 are in the previous table.',
      ask: 'Which derivative is largest at z = 4? (ReLU: 1. Tanh ≈ 0.0013, sigmoid ≈ 0.018.)',
      next: 'Choosing the output activation.',
    },
  });

  /* 7 ─ output layer by task */
  const SC = E.scenarios;
  Deck.slide({
    id: 'c34-08', type: 'comparison-table', title: 'The output activation follows the target',
    objective: 'Choose the output activation from the kind of target: number, yes/no, or one of several classes.',
    concepts: ['Choosing activations'],
    html: `
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Ravi’s question</th><th style="text-align:left">Output activation</th><th style="text-align:left">Output means</th></tr>
      ${SC.map((s, i) => `<tr data-step="${i + 1}"><td style="text-align:left">${s.task}</td><td style="text-align:left" class="c-act b">${s.out === 'softmax' ? 'Softmax' : P5.short[s.out]}</td><td style="text-align:left">${['any number (₹ lakh)', 'probability in (0, 1)', 'three probabilities, sum 1'][i]}</td></tr>`).join('')}</table>
    <div class="statement" data-step="4" style="margin-top:50px">Ask what the target looks like; the output activation follows.</div>`,
    notes: {
      objective: 'Outputs: a rule, not a taste.',
      explain: 'Price: unbounded number → identity (Ch 27). Sold in 30 days: yes/no → sigmoid (Ch 29). Price band: one of three → softmax (Ch 33).',
      why: 'Each pairs with a loss in Part 9: MSE, binary cross-entropy, categorical cross-entropy.',
      ask: 'A target that must be positive, like days on market? (Softplus or exponential — or predict the log.)',
      next: 'Choosing the hidden activation.',
    },
  });

  /* 8 ─ hidden-layer guide */
  Deck.slide({
    id: 'c34-09', type: 'concept', title: 'Hidden layers: a practical guide',
    objective: 'Apply a default choice for hidden activations and know when to change it.',
    concepts: ['Choosing activations'],
    html: T.points([
      { h: 'Start with ReLU', d: 'cheap, no saturation for z > 0', c: 'act' },
      { h: 'Many dead neurons?', d: 'try leaky ReLU or ELU', c: 'loss' },
      { h: 'Language models', d: 'GELU is the usual choice there (Part 15)', c: 'weight' },
      { h: 'Never linear or step', d: 'linear collapses; step has no gradient', c: 'grad' },
    ], { cols: 2, reveal: true }),
    notes: {
      objective: 'A defensible default.',
      explain: 'One card per click.',
      why: 'Sigmoid and tanh still appear INSIDE special units — LSTM/GRU gates (Part 13) and attention gating — where a (0, 1) or (−1, 1) range is the point.',
      mistakes: 'Using sigmoid in every hidden layer of a 10-layer network: training stalls (vanishing gradients, Ch 29).',
      next: 'Ravi’s network.',
    },
  });

  /* 9 ─ Ravi's choices */
  Deck.slide({
    id: 'c34-10', type: 'architecture-diagram', valign: 'center', title: 'Ravi’s price network',
    subtitle: 'Hidden neurons: weighted sum, then ReLU; their outputs are called a. Output neuron: weighted sum of the a’s, then identity.',
    objective: 'Assemble a network with ReLU hidden units and an identity output for price prediction.',
    concepts: ['Choosing activations'],
    html: `<svg viewBox="0 0 1400 300" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:20px">ReLU inside to bend; identity at the end to give a price.</div>`,
    mount(body) {
      P5.chain(body.querySelector('svg'), [
        { lbl: 'Inputs', val: 'x', c: 'input' },
        { lbl: 'Weighted sum', val: 'w·x + b', c: 'op', fs: 30, step: 1 },
        { lbl: 'Hidden activation', val: 'ReLU', c: 'act', step: 1 },
        { lbl: 'Weighted sum', val: 'w·a + b', c: 'op', fs: 30, step: 2 },
        { lbl: 'Output activation', val: 'Identity', c: 'act', fs: 32, step: 2 },
        { lbl: 'Prediction', val: 'ŷ (₹ lakh)', c: 'pred', fs: 30, step: 2 },
      ], 2, { w: 200, y: 150 });
    },
    notes: {
      objective: 'Put the choices together.',
      explain: 'Step 1: the hidden layer (weighted sum, then ReLU). Step 2: the output layer (weighted sum, then identity). This is exactly the two-bend model of Ch 26 and the one-hinge model of Ch 31, with more neurons.',
      math: 'ŷ = W₂·ReLU(W₁x + b₁) + b₂.',
      next: 'A misconception.',
    },
  });

  /* 10 ─ misconception */
  Deck.slide(T.misconception({
    title: 'One activation for the whole network?',
    myth: 'Pick the best activation and use it in every layer, output included.',
    fact: 'Hidden and output layers have different jobs. ReLU at the output could never predict a negative number, and could not give a probability between 0 and 1.',
    why: 'Hidden: choose for trainability (slopes, cost). Output: choose for the meaning of the target (range).',
    spec: {
      id: 'c34-11', objective: 'Distinguish hidden-layer and output-layer activation choices.',
      notes: {
        explain: 'Belief, fact (step 1), rule (step 2).',
        ask: 'What goes wrong with a ReLU output for prices of houses that cost less than the baseline? (Nothing negative is needed for prices, but a ReLU output gets stuck at 0 with no gradient when z < 0.)',
        next: 'Check.',
      },
    },
  }));

  /* 11 ─ check */
  Deck.slide(T.check({
    question: 'Ravi wants two answers per listing: “has a garden?” and “has parking?”. Both can be yes. Which output activation?',
    options: ['Softmax over two outputs', 'Two sigmoid outputs', 'Identity', 'ReLU'],
    correct: 1,
    answer: '<p class="lead"><b>Two sigmoids</b>: two independent yes/no probabilities. Softmax would force them to sum to 1, as if only one could be true.</p>',
    spec: {
      id: 'c34-12', objective: 'Choose between sigmoid and softmax outputs for a multi-label task.',
      notes: {
        expect: 'B.',
        mistakes: 'A: softmax is for exactly-one-of-K (Ch 33).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 12 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['predict a price', 'regression output', 'identity', 'c-act', 'Ch 27'],
      ['yes or no', 'binary classification output', 'sigmoid', 'c-act', 'Ch 29'],
      ['one of several bands', 'multi-class output', 'softmax', 'c-act', 'Ch 33'],
      ['several yes/no at once', 'multi-label output', 'one sigmoid each', 'c-act', 'this chapter'],
      ['the default inside', 'hidden activation', 'ReLU', 'c-act', 'Ch 31'],
    ],
    spec: {
      id: 'c34-13', objective: 'Map tasks to output activations and the hidden-layer default.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 13 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 34 in four takeaways',
    lines: [
      { h: 'Compare f and f′', d: 'shape, range, slope far from 0', c: 'act' },
      { h: 'Saturation', d: `σ′(5) ≈ ${f3(ST[0].v[3])}; ReLU′(5) = 1`, c: 'grad' },
      { h: 'Output follows the target', d: 'identity, sigmoid, softmax', c: 'pred' },
      { h: 'Hidden default: ReLU', d: 'change for a reason', c: 'weight' },
    ],
    next: { num: 35, title: 'XOR and nonlinearity', text: 'The smallest problem one neuron cannot solve — and a hidden layer that can.' },
    spec: {
      id: 'c34-14', objective: 'Consolidate the chapter and preview Chapter 35.',
      notes: { explain: 'Reveal the takeaways.', next: 'Chapter 35: XOR.' },
    },
  }));
})();
