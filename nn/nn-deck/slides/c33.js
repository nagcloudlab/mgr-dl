/* ===========================================================
   Chapter 33 — Softmax                               (Part 5 · CORE)
   Story: Ravi's agency sorts listings into Budget / Mid-range / Premium. A network gives one score
   (logit) per class; softmax turns the three scores into probabilities that add up to 1:
   subtract the max → exponentiate → normalise.
   Numbers: NN.ex.p05.ch33 (SYNTHETIC logits for teaching).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch33, S = NN.scalar, A = NN.activation, C = Plot.C, f2 = P5.f2, f3 = P5.f3;
  const CL = E.classes, Z = E.logits, ST = E.steps, NE = E.naiveExps, NP = E.naiveProbs;
  const zt = (v) => `(${v.map((x) => S.fmt(x)).join(',\\ ')})`;

  /** three labelled bars: vals, y-range [lo, hi], colour, value formatter; returns the graph */
  const bars = (svg, vals, o) => {
    const G = Plot.graph(svg, { x: [0, 3], y: o.y, box: o.box || [100, 40, 560, 300], xticks: [], yticks: o.yticks, ylabel: o.ylabel, fs: 22 });
    const lay = G.layer();
    const draw = (v) => {
      lay.innerHTML = '';
      v.forEach((val, i) => {
        const shown = Math.max(o.y[0], Math.min(o.y[1], val)), y0 = G.sy(Math.max(0, o.y[0])), y1 = G.sy(shown);
        Plot.el('rect', { x: G.sx(i + 0.5) - 60, y: Math.min(y0, y1), width: 120, height: Math.max(1, Math.abs(y1 - y0)), fill: o.color, rx: 4 }, lay);
        const ty = val >= 0 ? Math.min(y0, y1) - 12 : Math.max(y0, y1) + 30;
        Plot.el('text', { x: G.sx(i + 0.5), y: ty, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: o.text || '#2B2F36', text: o.fmt ? o.fmt(val) : S.fmt(val, 3) }, lay);
      });
    };
    CL.forEach((c, i) => Plot.el('text', { x: G.sx(i + 0.5), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 23, fill: '#2B2F36', text: c }, svg));
    draw(vals); G.drawBars = draw;
    return G;
  };

  Deck.chapter({ id: 'c33', part: 5, num: 33, title: 'Softmax', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 33, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Softmax', questionStep: 1,
    question: 'Budget, mid-range or premium? How can a network give three probabilities that add up to 1?',
    spec: {
      id: 'c33-01', objective: 'Pose the chapter question: how does a network output probabilities over several classes?',
      notes: {
        explain: 'Ch 29: one yes/no probability with σ. Now three exclusive classes. Each listing belongs to exactly one band, so the three probabilities must be non-negative and sum to 1.',
        ask: '"Could we use three sigmoids?"',
        expect: 'Maybe — slide 12 shows why that fails.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Read logits', d: 'one unbounded score per class', c: 'act' },
      { h: 'Compute softmax by hand', d: 'exponentiate, then divide by the total', c: 'pred' },
      { h: 'Compute it safely', d: 'subtract the largest logit first', c: 'loss' },
      { h: 'Explain why it is not element-wise', d: 'each probability depends on every logit', c: 'grad' },
    ],
    spec: {
      id: 'c33-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 29 (σ, e^z); probabilities sum to 1.', next: 'Why simple division fails.' },
    },
  }));

  /* 3 ─ problem: naive normalisation */
  const NV = E.naive;
  Deck.slide({
    id: 'c33-03', type: 'problem-statement', title: 'Just divide by the total?',
    subtitle: 'Scores for Budget, Mid-range, Premium can be any real numbers.',
    objective: 'See why dividing raw scores by their sum does not give probabilities.',
    concepts: ['Logits'],
    html: `
    <div class="row" style="gap:56px">
      <div class="col card"><div class="label">Scores ${zt(Z).replace(/\\ /g, ' ')}</div>
        <p class="lead">${Z.join(' + ')} = ${Z.reduce((s, v) => s + v, 0)}<br>→ ${Z.map((v) => `${v}/3`).join(', ')}</p><p class="small muted">Works here, by luck.</p></div>
      <div class="col card" data-step="1"><div class="label">Scores ${zt(NV).replace(/\\ /g, ' ')}</div>
        <p class="lead">${NV.map((v) => S.fmt(v)).join(' + ').replace('+ −', '− ')} = ${NV.reduce((s, v) => s + v, 0)}<br>→ divide by 0!</p><p class="small muted">And −3 would give a negative “probability”.</p></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:44px">First make every score positive, then divide.</div>`,
    notes: {
      objective: 'Motivate the exponential.',
      explain: 'Left: (2, 1, 0) / 3 happens to work. Step 1: (2, 1, −3) sums to 0 — division is impossible, and negative scores would give negative "probabilities".',
      why: 'We need a transformation that makes every score positive and keeps their order: bigger score → bigger share. eᶻ does both.',
      ask: 'Which function turns any number into a positive one and keeps order? (eᶻ.)',
      next: 'Name the scores.',
    },
  });

  /* 4 ─ logits */
  Deck.slide({
    id: 'c33-04', type: 'concept', title: 'Logits: one score per class',
    subtitle: 'Synthetic example: the network’s output layer for one listing (identity activation).',
    objective: 'Interpret logits as unbounded class scores produced by the output layer.',
    concepts: ['Logits'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 680 400" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\mathbf{z} = ${zt(Z)}\\)</div>
        <p class="lead" data-step="1" style="margin-top:20px">Bigger score → more likely class.</p>
        <p class="lead" data-step="2">Any real number allowed: negative, zero, large.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Logits rank the classes; they are not yet probabilities.</div>
      </div>
    </div>`,
    mount(body) { bars(body.querySelector('svg'), Z, { y: [0, 3], yticks: [0, 1, 2, 3], color: C.act[0], ylabel: 'Logit z', fmt: (v) => S.fmt(v) }); },
    notes: {
      objective: 'Vocabulary.',
      explain: 'The output layer has three neurons with identity activation (Ch 27): z = (2, 1, 0). These are logits. The numbers are illustrative, not from a trained model.',
      math: 'Logit = the input to softmax (or σ). The name comes from the logistic function: for two classes, logit = ln(p/(1 − p)).',
      next: 'Step 1: exponentiate.',
    },
  });

  /* 5 ─ exponentiate */
  Deck.slide(T.derive({
    title: 'Step 1: exponentiate',
    rows: [
      { lhs: 'e^{\\ca{z_1}}', rhs: `e^{2} \\approx ${f3(NE[0])}`, why: CL[0] },
      { lhs: 'e^{\\ca{z_2}}', rhs: `e^{1} \\approx ${f3(NE[1])}`, why: CL[1] },
      { lhs: 'e^{\\ca{z_3}}', rhs: `e^{0} = ${S.fmt(NE[2])}`, why: CL[2] },
    ],
    result: 'All positive, same order, and gaps exaggerated.',
    spec: {
      id: 'c33-05', valign: 'center', objective: 'Exponentiate each logit and explain why the results are positive and order-preserving.',
      concepts: ['Exponentiation'],
      notes: {
        explain: 'One class per click.',
        math: 'eᶻ > 0 for every real z, and z₁ > z₂ ⇒ e^z₁ > e^z₂. A difference of 1 in logits becomes a ratio of e ≈ 2.718.',
        mistakes: 'e⁰ = 0. (It is 1.)',
        next: 'Step 2: divide by the total.',
      },
    },
  }));

  /* 6 ─ normalise */
  Deck.slide(T.derive({
    title: 'Step 2: divide by the total',
    rows: [
      { lhs: '\\text{total}', rhs: `${f3(NE[0])} + ${f3(NE[1])} + ${S.fmt(NE[2])} = ${f3(E.naiveTotal)}`, why: 'add the exponentials' },
      { lhs: '\\cy{p_1}', rhs: `${f3(NE[0])} / ${f3(E.naiveTotal)} \\approx \\cy{${f3(NP[0])}}`, why: CL[0] },
      { lhs: '\\cy{p_2}', rhs: `${f3(NE[1])} / ${f3(E.naiveTotal)} \\approx \\cy{${f3(NP[1])}}`, why: CL[1] },
      { lhs: '\\cy{p_3}', rhs: `${S.fmt(NE[2])} / ${f3(E.naiveTotal)} \\approx \\cy{${f3(NP[2])}}`, why: CL[2] },
    ],
    result: `Probabilities: ${f3(NP[0])} + ${f3(NP[1])} + ${f3(NP[2])} = 1.`,
    spec: {
      id: 'c33-06', objective: 'Normalise exponentiated logits into probabilities that sum to 1.',
      concepts: ['Normalisation'],
      notes: {
        explain: 'One operation per click.',
        math: `Exact: ${NP.map((p) => S.fmt(p, 5)).join(', ')}. The rounded values add to 1.000.`,
        expect: `${f3(NP[0])}, ${f3(NP[1])}, ${f3(NP[2])}.`,
        ask: 'Why is p₁ more than twice p₂? (Their ratio is e¹ ≈ 2.718.)',
        next: 'The safe version, step by step.',
      },
    },
  }));

  /* 7 ─ player: stable softmax step by step */
  const frames = [
    { t: 'Logits z', v: Z, y: [-3, 3], yt: [-2, 0, 2], c: C.act[0], tex: `\\mathbf{z} = ${zt(Z)}` },
    { t: 'Subtract the largest (2)', v: ST.shifted, y: [-3, 3], yt: [-2, 0, 2], c: C.act[0], tex: `\\mathbf{z} - ${ST.max} = ${zt(ST.shifted)}` },
    { t: 'Exponentiate', v: ST.exps, y: [0, 1.2], yt: [0, 0.5, 1], c: C.op[0], tex: `e^{\\mathbf{z} - ${ST.max}} \\approx (${ST.exps.map(f3).join(',\\ ')})` },
    { t: 'Add them up', v: ST.exps, y: [0, 1.2], yt: [0, 0.5, 1], c: C.op[0], tex: `\\text{total} \\approx ${f3(ST.total)}` },
    { t: 'Divide by the total', v: ST.probs, y: [0, 1.2], yt: [0, 0.5, 1], c: C.pred[0], tex: `\\cy{\\mathbf{p}} \\approx (${ST.probs.map(f3).join(',\\ ')})` },
  ];
  Deck.slide({
    id: 'c33-07', type: 'animation', title: 'Softmax, one operation at a time',
    subtitle: 'The safe order used in code: subtract the maximum first.',
    objective: 'Follow the numerically stable softmax computation step by step.',
    concepts: ['Exponentiation', 'Normalisation', 'Numerical stability: subtract the max'],
    html: `
    <div class="row" style="gap:48px;align-items:flex-start">
      <div style="flex:1.2"><svg viewBox="0 0 680 420" style="width:100%"></svg></div>
      <div class="col">
        <div class="pl"></div>
        <div class="label st" style="margin-top:22px"></div>
        <div class="math-md eq" style="margin-top:8px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      UI.player(body.querySelector('.pl'), frames.length - 1, (k) => {
        const F = frames[k];
        svg.innerHTML = '';
        bars(svg, F.v, { y: F.y, yticks: F.yt, color: F.c, fmt: (v) => (k < 2 ? S.fmt(v) : f3(v)), box: [100, 40, 560, 320] });
        body.querySelector('.st').textContent = `Step ${k} · ${F.t}`;
        Deck.tex(body.querySelector('.eq'), F.tex);
      }, ctx);
    },
    notes: {
      objective: 'The algorithm in the order code runs it (NN.activation.softmaxSteps).',
      explain: 'Frame 0: logits. 1: subtract the largest logit, so the biggest becomes 0 and all others are negative. 2: exponentiate — every value now in (0, 1]. 3: total. 4: divide.',
      math: `Shifted (0, −1, −2); exps (1, ${f3(ST.exps[1])}, ${f3(ST.exps[2])}); total ${f3(ST.total)}; probabilities ${ST.probs.map(f3).join(', ')} — identical to slide 6.`,
      why: 'Subtracting the max changes nothing in the result (next slides) but guarantees no exponential exceeds 1, so nothing overflows.',
      next: 'The formula.',
    },
  });

  /* 8 ─ formula */
  Deck.slide(T.formula({
    title: 'The softmax function',
    tex: '\\cy{p_i} = \\operatorname{softmax}(\\mathbf{z})_i = \\dfrac{e^{\\ca{z_i}}}{\\sum_{j=1}^{K} e^{\\ca{z_j}}}',
    legend: [
      { tex: '\\ca{z_i}', meaning: 'logit of class i (any real number)' },
      { tex: 'K', meaning: 'number of classes (here 3)' },
      { tex: '\\sum_j e^{\\ca{z_j}}', meaning: 'the total: makes the outputs add up to 1' },
      { tex: '\\cy{p_i}', meaning: 'probability of class i: between 0 and 1' },
    ],
    reveal: true,
    spec: {
      id: 'c33-08', objective: 'State the softmax formula with every symbol explained.',
      concepts: ['Softmax'],
      notes: {
        explain: 'One legend row per click.',
        math: 'Properties: pᵢ > 0; Σ pᵢ = 1; order preserved; softmax(z + c) = softmax(z) for any constant c.',
        next: 'How one probability responds to its logit: graph and derivative.',
      },
    },
  }));

  /* 9 ─ graph + derivative */
  const J = E.jac;
  Deck.slide({
    id: 'c33-09', type: 'graph-exploration', title: 'Raise one logit: its probability rises',
    subtitle: `Budget’s probability p₁ as its logit z₁ changes (z₂ = ${Z[1]}, z₃ = ${Z[2]} fixed).`,
    objective: 'Read how p₁ depends on z₁ and compute the softmax derivatives ∂p₁/∂z₁ and ∂p₁/∂z₂.',
    concepts: ['Softmax derivative'],
    html: `
    <div class="row" style="gap:40px;align-items:flex-start">
      <div style="flex:1"><svg viewBox="0 0 680 420" style="width:100%"></svg></div>
      <div class="col">
        <p class="small muted" style="margin:0 0 4px">Slope of \\(p_1\\) when \\(z_1\\) rises (dashed line): positive</p>
        <div class="math-sm" style="font-size:32px">\\(\\dfrac{\\partial \\cy{p_1}}{\\partial \\ca{z_1}} = \\cy{p_1}(1 - \\cy{p_1}) \\approx \\cg{${f3(J.d11)}}\\)</div>
        <p class="small muted" data-step="1" style="margin:22px 0 4px">Slope of \\(p_1\\) when Mid-range’s \\(z_2\\) rises: negative</p>
        <div class="math-sm" data-step="1" style="font-size:32px">\\(\\dfrac{\\partial \\cy{p_1}}{\\partial \\ca{z_2}} = -\\cy{p_1}\\cy{p_2} \\approx \\cg{${f3(J.d12)}}\\)</div>
        <div class="statement" data-step="2" style="margin-top:28px">Raising one logit lowers every other probability.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-4, 6], y: [-0.05, 1.05], box: [96, 50, 560, 300], xticks: [-4, -2, 0, 2, 4, 6], yticks: [0, 0.5, 1], xlabel: 'Logit z₁', fs: 22 });
      Plot.el('text', { x: 96, y: 32, 'font-size': 24, 'font-weight': 700, fill: C.pred[0], text: 'Probability p₁' }, svg);
      Plot.el('path', { d: G.fnPath(E.p1Of), fill: 'none', stroke: C.pred[0], 'stroke-width': 4.5 }, G.plot);
      const p1 = ST.probs[0], z1 = Z[0], hw = 1.6;
      Plot.el('line', { x1: G.sx(z1 - hw), y1: G.sy(p1 - J.d11 * hw), x2: G.sx(z1 + hw), y2: G.sy(p1 + J.d11 * hw), stroke: C.grad[0], 'stroke-width': 3, 'stroke-dasharray': '9 6' }, G.plot);
      Plot.el('circle', { cx: G.sx(z1), cy: G.sy(p1), r: 9, fill: C.pred[0], stroke: '#fff', 'stroke-width': 3 }, G.plot);
      Plot.el('text', { x: G.sx(z1) + 16, y: G.sy(p1) + 30, 'font-size': 22, fill: '#2B2F36', text: `z₁ = 2: p₁ ≈ ${f3(p1)}` }, G.plot);
    },
    notes: {
      objective: 'Graph and derivative for softmax (one output, one input at a time).',
      explain: 'With the other logits fixed, p₁ is an S-curve in z₁ — exactly a sigmoid shifted sideways. The dashed tangent at z₁ = 2 has slope p₁(1 − p₁).',
      math: `∂p₁/∂z₁ = ${f3(ST.probs[0])} × ${f3(1 - ST.probs[0])} ≈ ${S.fmt(J.d11, 4)}. ∂p₁/∂z₂ = −${f3(ST.probs[0])} × ${f3(ST.probs[1])} ≈ ${S.fmt(J.d12, 4)}. ∂p₁/∂z₃ ≈ ${S.fmt(J.d13, 4)}. The three add to 0 (shifting all logits changes nothing). Full Jacobian: ∂pᵢ/∂zⱼ = pᵢ(δᵢⱼ − pⱼ); engine: NN.activation.jvpSoftmax.`,
      why: 'With cross-entropy loss (Part 9) these combine to the very simple gradient p − y.',
      next: 'Shifting and scaling the logits.',
    },
  });

  /* 10 ─ shift invariance and stability */
  Deck.slide(((s) => Object.assign(s, { html: s.html + `<style>[data-id="c33-10"] table.data th{text-align:left}</style>` }))(T.compare({
    title: 'Adding a constant changes nothing',
    cols: ['Logits', 'eᶻ straight away', 'Minus the largest first', 'Softmax'],
    rows: [
      [`(${Z.join(', ')})`, NE.map(f3).join(', '), `(${ST.shifted.map((v) => S.fmt(v)).join(', ')})`, `<b class="c-pred">${ST.probs.map(f3).join(', ')}</b>`],
      [`(${E.shifted.join(', ')})`, E.shiftedNaiveExps.map((v) => S.fmt(v, 0)).join(', '), `(${E.shiftedSteps.shifted.map((v) => S.fmt(v)).join(', ')})`, `<b class="c-pred">${E.shiftedSteps.probs.map(f3).join(', ')}</b>`],
      [`(${E.huge.join(', ')})`, `<b class="c-loss">e¹⁰⁰⁰ = ${S.fmt(E.hugeNaiveExp)} (too big)</b>`, `(${E.hugeSteps.shifted.map((v) => S.fmt(v)).join(', ')})`, `<b class="c-pred">${E.hugeSteps.probs.map(f3).join(', ')}</b>`],
    ],
    reveal: true,
    statement: 'Subtract the largest logit first: same answer, and nothing overflows.',
    spec: {
      id: 'c33-10', objective: 'Show that softmax is unchanged by adding a constant and explain the subtract-the-max trick.',
      concepts: ['Numerical stability: subtract the max'],
      notes: {
        explain: 'Row 2 adds 10 to every logit; row 3 adds 998. Same probabilities every time.',
        math: 'e^(z+c) / Σ e^(zⱼ+c) = eᶜ·eᶻ / (eᶜ·Σ e^zⱼ) = softmax(z). Choosing c = −max(z) makes the largest exponent e⁰ = 1. In floating point Math.exp(1000) = Infinity, and ∞/∞ = NaN.',
        why: 'Real logits can be large. Every deep-learning library uses this trick (and log-softmax, Part 9).',
        next: 'Try it.',
      },
    },
  })));

  /* 11 ─ calculator */
  Deck.slide({
    id: 'c33-11', type: 'interactive-calculator', tag: 'Try it', title: 'Softmax calculator',
    objective: 'Explore how changing any logit changes all three probabilities, which always sum to 1.',
    concepts: ['Softmax', 'Normalisation'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.1"><svg viewBox="0 0 680 420" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="readout"><div class="label">Sum of probabilities</div><div class="v sum c-pred"></div></div>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const G = bars(body.querySelector('svg'), ST.probs, { y: [0, 1.1], yticks: [0, 0.5, 1], color: C.pred[0], ylabel: 'Probability', box: [100, 40, 560, 320] });
      UI.controls(body.querySelector('.calc'), CL.map((c, i) => ({ key: 'z' + i, name: `${c} logit <i>z</i>${'₁₂₃'[i]}`, min: -5, max: 5, step: 0.1, value: Z[i], color: 'act' })), ctx, (v) => {
        const p = A.softmax([v.z0, v.z1, v.z2]);
        G.drawBars(p);
        body.querySelector('.sum').textContent = S.fmt(p.reduce((s, x) => s + x, 0), 3);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Hands-on: everything moves together.',
      explain: 'Every number from NN.activation.softmax.',
      experiments: [`Start (2, 1, 0): ${ST.probs.map(f3).join(', ')}.`, `Raise only Mid-range to 3: ${E.changedProbs.map(f3).join(', ')} — Budget fell although its logit did not change.`, 'Set all three equal: 1/3 each.', `Double the logits to (4, 2, 0): ${E.doubledProbs.map(f3).join(', ')} — more confident.`, 'Add 3 to every logit: nothing changes.'],
      ask: 'Can any probability reach exactly 0? (No: eᶻ > 0 always.)',
      next: 'Why not three sigmoids?',
    },
  });

  /* 12 ─ not element-wise */
  Deck.slide({
    id: 'c33-12', type: 'comparison-table', title: 'Not element-wise: three sigmoids fail',
    subtitle: 'Element-wise = applied to each score on its own, as σ is. Softmax looks at all three together.',
    objective: 'Contrast element-wise sigmoids with softmax and explain why each softmax output depends on all logits.',
    concepts: ['Not element-wise'],
    html: `
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Logits (2, 1, 0)</th><th>${CL.join('</th><th>')}</th><th>Sum</th></tr>
      <tr data-step="1"><td style="text-align:left">Sigmoid on each</td>${E.sigmoidEach.map((v) => `<td>${f3(v)}</td>`).join('')}<td class="c-loss b">${f2(E.sigmoidEachSum)}</td></tr>
      <tr data-step="2"><td style="text-align:left">Softmax</td>${ST.probs.map((v) => `<td>${f3(v)}</td>`).join('')}<td class="c-pred b">1</td></tr></table>
    <div class="statement" data-step="3" style="margin-top:50px">Softmax shares one total among all classes: one probability per class, summing to 1.</div>`,
    notes: {
      objective: 'Softmax is a layer-level function, unlike every other activation in this part.',
      explain: 'Three independent sigmoids answer three separate yes/no questions; they can sum to anything (here 2.11). Softmax couples the outputs through the shared total.',
      math: `Two-class link: softmax((2, 0))₁ = e²/(e² + 1) = σ(2) ≈ ${S.fmt(E.twoClass.sigmoid, 4)}. So sigmoid is the 2-class softmax with one logit fixed at 0.`,
      why: 'Use sigmoids when classes can co-occur (multi-label: "has garden" and "has parking"); use softmax when exactly one class is true (price band).',
      next: 'A misconception about scaling.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Doubling all logits keeps the probabilities?',
    myth: 'Softmax only cares about the ranking, so doubling every logit changes nothing.',
    fact: `Adding a constant changes nothing. Multiplying does: (4, 2, 0) gives ${E.doubledProbs.map(f3).join(', ')}, not ${ST.probs.map(f3).join(', ')}.`,
    why: 'Softmax depends on the DIFFERENCES between logits. Doubling doubles the gaps, so the largest class takes more of the total: the model becomes more confident.',
    spec: {
      id: 'c33-13', objective: 'Distinguish the shift invariance of softmax from its sensitivity to scaling.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'softmax(z + c) = softmax(z), but softmax(2z) ≠ softmax(z). Dividing logits by a "temperature" T > 1 flattens the probabilities — used when sampling from language models (Part 15).',
        next: 'Check.',
      },
    },
  }));

  /* 14 ─ check */
  const KC = E.checkSteps;
  Deck.slide(T.check({
    question: `Logits \\(${zt(E.check)}\\). Compute the softmax probabilities.`,
    prompt: 'Subtract the largest logit, take e of each, add them up, then divide each by the total.',
    answer: `<div class="math-md" style="line-height:1.75;font-size:31px">\\(\\text{minus } 3:\\ (${KC.shifted.map((v) => S.fmt(v)).join(',\\ ')})\\)<br>\\(e^{z}:\\ (1,\\ 1,\\ e^{-2} \\approx ${f3(KC.exps[2])})\\)<br>\\(\\text{total} = 1 + 1 + ${f3(KC.exps[2])} = ${f3(KC.total)}\\)<br>\\(\\mathbf{p} \\approx (\\cy{${KC.probs.map(f3).join(',\\ ')}})\\)</div>`,
    spec: {
      id: 'c33-14', objective: 'Compute a softmax by hand using the stable method.',
      notes: {
        expect: `${KC.probs.map(f3).join(', ')}. Equal logits get equal probabilities.`,
        mistakes: 'Dividing the logits by their sum: 3/7, 3/7, 1/7.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['one score per price band', 'logits', 'z', 'c-act', 'this chapter'],
      ['make scores positive', 'exponentiate', 'eᶻ', '', 'this chapter'],
      ['share out one total', 'normalise / softmax', '\\(e^{z_i} / \\sum_j e^{z_j}\\)', 'c-pred', 'this chapter'],
      ['subtract the top score first', 'numerically stable softmax', 'z − max(z)', 'c-loss', 'this chapter'],
      ['exactly one class is true', 'multi-class classification', 'Σ pᵢ = 1', 'c-pred', 'this chapter, Part 9'],
    ],
    spec: {
      id: 'c33-15', objective: 'Map story phrases to softmax terminology.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 33 in four takeaways',
    lines: [
      { h: 'Logits → probabilities', d: `(2, 1, 0) → (${ST.probs.map(f3).join(', ')})`, c: 'pred' },
      { h: 'Exponentiate, normalise', d: 'positive, ordered, summing to 1', c: 'act' },
      { h: 'Subtract the max', d: 'same result, no overflow', c: 'loss' },
      { h: 'Not element-wise', d: 'every output depends on every logit', c: 'grad' },
    ],
    next: { num: 34, title: 'Activation comparison', text: 'All activations side by side: ranges, slopes, cost, and which to use where.' },
    spec: {
      id: 'c33-16', objective: 'Consolidate the chapter and preview Chapter 34.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Which output activation for a price? For sold/not sold? For a price band?" (Identity, sigmoid, softmax.)', next: 'Chapter 34: comparing activations.' },
    },
  }));
})();
