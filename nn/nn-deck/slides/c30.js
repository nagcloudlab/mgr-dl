/* ===========================================================
   Chapter 30 — Tanh                                  (Part 5 · CORE)
   Story: a hidden neuron reads Ravi's standardised distance-to-centre. Sigmoid outputs are all
   positive (mean ≈ 0.5); tanh outputs are centred on 0. tanh = 2σ(2z) − 1, derivative 1 − tanh²,
   maximum slope 1, but it still saturates.
   Numbers: NN.ex.p05.ch30.
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch30, S = NN.scalar, A = NN.activation, C = Plot.C, f2 = P5.f2, f3 = P5.f3, f4 = P5.f4;
  const M = E.manual[0], TB = E.table, SL = E.slopes, V = E.viaSigmoid, K = E.check;
  const th = A.tanh, sg = A.sigmoid;

  Deck.chapter({ id: 'c30', part: 5, num: 30, title: 'Tanh', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 30, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Tanh', questionStep: 1,
    question: 'Sigmoid outputs are always positive. Inside a network, does that matter?',
    spec: {
      id: 'c30-01', objective: 'Pose the chapter question: why might a hidden neuron prefer outputs centred on zero?',
      notes: {
        explain: 'Chapter 29 used σ as an OUTPUT (a probability). Now think of a HIDDEN neuron: its outputs become the next layer’s inputs.',
        ask: '"If every input to the next neuron is positive, what happens to all its weight updates?"',
        expect: 'Open question; answered on slide 3.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Compute tanh(z) by hand', d: 'from eᶻ and e⁻ᶻ', c: 'act' },
      { h: 'Explain zero-centred outputs', d: 'range (−1, 1), tanh(0) = 0', c: 'pred' },
      { h: 'Use tanh′ = 1 − tanh²', d: 'largest slope 1 at z = 0', c: 'grad' },
      { h: 'Compare with sigmoid', d: 'steeper, centred, still saturates', c: 'loss' },
    ],
    spec: {
      id: 'c30-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 29: σ(z), σ′ = σ(1 − σ), saturation.', next: 'The problem with all-positive outputs.' },
    },
  }));

  /* 3 ─ problem: sigmoid outputs are not centred */
  Deck.slide({
    id: 'c30-03', type: 'problem-statement', title: 'Sigmoid outputs sit around 0.5, not 0',
    subtitle: `One hidden neuron receives Ravi’s ${E.zd.length} distances, rescaled so their average is 0. Each dot is one house’s output.`,
    objective: 'See that sigmoid outputs are all positive with mean near 0.5, while tanh outputs are centred on 0.',
    concepts: ['Zero-centred outputs'],
    html: `
    <svg viewBox="0 0 1400 400" style="width:100%"></svg>
    <div class="statement" data-step="2" style="margin-top:14px">Centred outputs give the next layer balanced inputs: some positive, some negative.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const rows = [{ name: 'sigmoid', lbl: 'Sigmoid outputs σ(z)', mean: E.meanSigmoid, y: 120, step: null }, { name: 'tanh', lbl: 'Tanh outputs tanh(z)', mean: E.meanTanh, y: 290, step: 1 }];
      const x0 = 300, x1 = 1340, sx = (v) => x0 + (v + 1) / 2 * (x1 - x0);
      rows.forEach((r) => {
        const g = Plot.el('g', r.step ? { 'data-step': r.step } : {}, svg);
        Plot.el('text', { x: 20, y: r.y + 8, 'font-size': 26, 'font-weight': 700, fill: C.act[2], text: r.lbl }, g);
        Plot.el('line', { x1: x0, x2: x1, y1: r.y, y2: r.y, stroke: '#4B5563', 'stroke-width': 2 }, g);
        [-1, -0.5, 0, 0.5, 1].forEach((t) => { Plot.el('line', { x1: sx(t), x2: sx(t), y1: r.y - 8, y2: r.y + 8, stroke: '#4B5563', 'stroke-width': 2 }, g); Plot.el('text', { x: sx(t), y: r.y + 44, 'text-anchor': 'middle', 'font-size': 22, fill: '#4B5563', text: S.fmt(t) }, g); });
        E.zd.forEach((z) => Plot.el('circle', { cx: sx(A[r.name].f(z)), cy: r.y - 26, r: 7, fill: C.act[0], 'fill-opacity': 0.55 }, g));
        Plot.el('path', { d: `M${sx(r.mean)},${r.y - 46} l-11,-18 h22 z`, fill: C.grad[0] }, g);
        Plot.el('text', { x: sx(r.mean), y: r.y - 72, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.grad[0], text: `mean ${f3(r.mean)}` }, g);
      });
    },
    notes: {
      objective: 'The reason tanh exists.',
      explain: `The ${E.zd.length} stage-4 distances were standardised (mean 0, spread 1) and fed to one hidden neuron with z = the standardised distance. Top row: σ(z) — every output positive, mean ${f3(E.meanSigmoid)}. Step 1: tanh(z) — spread over both signs, mean ${f3(E.meanTanh)}.`,
      why: 'For the next neuron, ∂ℓ/∂wᵢ = (common factor) × aᵢ. If every aᵢ > 0, all its weight updates in one step share the same sign: weights can only all rise or all fall together, giving zig-zag progress. Centred inputs remove this bias (LeCun et al., 1998, "Efficient BackProp").',
      math: 'σ(z) = 0.5 + 0.5·tanh(z/2): the sigmoid is a tanh shifted up by 0.5. That shift is the whole problem.',
      ask: 'Why is the tanh mean not exactly 0? (The distances are skewed; tanh is centred, the data is not perfectly symmetric.)',
      next: 'Picture tanh.',
    },
  });

  /* 4 ─ intuition */
  Deck.slide({
    id: 'c30-04', type: 'concept', title: 'Intuition: a sigmoid stretched to (−1, 1)',
    objective: 'See tanh as a sigmoid rescaled to range (−1, 1) and passing through the origin.',
    concepts: ['Zero-centred outputs'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 860 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Same S-shape, now from <b>−1</b> to <b>1</b>.</p>
        <p class="lead" data-step="2">Passes through <b>(0, 0)</b>: zero in, zero out.</p>
        <div class="statement" data-step="3" style="margin-top:26px">Negative evidence gives a negative output.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-4, 4], y: [-1.2, 1.2], box: [100, 50, 720, 370], xticks: [-4, -2, 0, 2, 4], yticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'Input z' });
      P5.draw(G, 'sigmoid', 'f', C.op[0]);
      const g = Plot.el('g', { 'data-step': 1 }, G.plot); P5.draw(G, 'tanh', 'f', C.act[0], g);
      Plot.el('circle', { cx: G.sx(0), cy: G.sy(0), r: 9, fill: C.act[0], stroke: '#fff', 'stroke-width': 3, 'data-step': 2 }, G.plot);
      P5.legend(svg, 110, 18, [{ kind: 'line', color: C.op[0], label: 'sigmoid (Ch 29)' }, { kind: 'line', color: C.act[0], label: 'tanh(z)', step: 1 }], 21);
    },
    notes: {
      objective: 'Picture before formula.',
      explain: 'Grey: sigmoid, from 0 to 1 through 0.5. Teal: tanh, from −1 to 1 through 0, and visibly steeper in the middle.',
      math: 'Range of tanh: the open interval (−1, 1). Odd function: tanh(−z) = −tanh(z).',
      ask: 'For Ravi, what might a hidden neuron with tanh mean? (Positive: "closer than average to the centre"; negative: "further than average".)',
      next: 'Compute tanh(1).',
    },
  });

  /* 5 ─ manual tanh(1) */
  Deck.slide(T.derive({
    title: 'Computing tanh(1) by hand',
    rows: [
      { lhs: '\\ca{\\tanh}(z)', rhs: '\\dfrac{e^{z} - e^{-z}}{e^{z} + e^{-z}}', why: 'definition' },
      { lhs: '\\ca{\\tanh}(1)', rhs: '\\dfrac{e^{1} - e^{-1}}{e^{1} + e^{-1}}', why: 'substitute z = 1' },
      { lhs: '', rel: '\\approx', rhs: `\\dfrac{${f3(M.expPos)} - ${f3(M.expNeg)}}{${f3(M.expPos)} + ${f3(M.expNeg)}} = \\dfrac{${f3(M.num)}}{${f3(M.den)}}`, why: 'e ≈ 2.718, 1/e ≈ 0.368' },
      { lhs: '', rel: '\\approx', rhs: `\\ca{${f3(M.value)}}`, why: 'divide' },
    ],
    result: 'Four operations: two exponentials, a difference, a sum, a division.',
    spec: {
      id: 'c30-05', objective: 'Compute tanh at a positive input by hand.',
      concepts: ['tanh(z) formula'],
      notes: {
        objective: 'One complete hand calculation.',
        explain: 'Numerator: difference of the exponentials. Denominator: their sum. ≈ marks rounding to 3 decimals.',
        math: `e = ${f4(M.expPos)}…, e⁻¹ = ${f4(M.expNeg)}…, numerator ${f4(M.num)}, denominator ${f4(M.den)}, tanh(1) = ${f4(M.value)}…`,
        mistakes: 'Swapping numerator and denominator: 3.086/2.350 = 1.31 > 1 — impossible for tanh.',
        expect: `${f3(M.value)}.`,
        next: 'More values.',
      },
    },
  }));

  /* 6 ─ table */
  Deck.slide({
    id: 'c30-06', type: 'data-table', title: 'Tanh next to sigmoid',
    objective: 'Compare tanh and sigmoid values at the same inputs and note the odd symmetry of tanh.',
    concepts: ['Zero-centred outputs'],
    html: `
    <div class="row" style="gap:80px;align-items:center">
      <div class="col" style="flex:1.3"><table class="data" style="width:100%;font-size:34px"><tr><th>z</th><th>tanh(z)</th><th>σ(z)</th></tr>
        ${TB.map((t, i) => `<tr data-step="${i + 1}"><td>${S.fmt(t.z)}</td><td class="c-act b">${f3(t.t)}</td><td class="muted">${f3(t.s)}</td></tr>`).join('')}</table></div>
      <div class="col">
        <p class="lead" data-step="6">tanh(−1) = −tanh(1).</p>
        <p class="lead" data-step="7">tanh(0) = 0; σ(0) = 0.5.</p>
        <div class="statement" data-step="8" style="margin-top:26px">Tanh keeps the sign of z.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Values side by side.',
      explain: 'Reveal row by row. Ask for the sign of each tanh value before revealing.',
      math: `tanh(±3) = ±${f4(TB[4].t)}, tanh(±1) = ±${f4(TB[3].t)}. σ values for comparison: ${TB.map((t) => f3(t.s)).join(', ')}.`,
      mistakes: 'Expecting tanh(3) = 3 or tanh(3) = 1. It is 0.995 — close to 1, never equal.',
      next: 'The graphs.',
    },
  });

  /* 7 ─ graph pair */
  Deck.slide({
    id: 'c30-07', type: 'graph-exploration', title: 'Tanh and its derivative',
    subtitle: 'Left: the output tanh(z). Right: its slope tanh′(z) — now up to 1, not 0.25.',
    objective: 'Read tanh’s centred S-shape and its derivative, which peaks at 1 when z = 0.',
    concepts: ['tanh(z) formula', 'Derivative 1 − tanh²(z)'],
    html: `${P5.pairHtml()}<div class="statement" data-step="1" style="margin-top:4px">Tanh maps any number into (−1, 1) and has slope 1 at z = 0.</div>`,
    mount(body) {
      const { Gd } = P5.pairMount(body, 'tanh');
      Plot.el('circle', { cx: Gd.sx(0), cy: Gd.sy(1), r: 8, fill: C.grad[0] }, Gd.plot);
      Plot.el('text', { x: Gd.sx(0) + 16, y: Gd.sy(1) - 4, 'font-size': 22, 'font-weight': 700, fill: C.grad[0], text: 'max 1' }, Gd.plot);
    },
    notes: {
      objective: 'Reference pattern: function left, derivative right.',
      explain: 'Left: the S-curve from −1 to 1, through the origin. Right: the bell-shaped slope, 1 at the centre, near 0 beyond |z| ≈ 3.',
      math: 'tanh′(0) = 1 − 0² = 1: four times the sigmoid’s best slope (0.25).',
      ask: 'Compare with the sigmoid derivative graph (max 0.25). What does a bigger slope mean for learning? (Bigger gradients near z = 0.)',
      next: 'How tanh and sigmoid are related.',
    },
  });

  /* 8 ─ formula + relation to sigmoid */
  Deck.slide(T.derive({
    title: 'Tanh is a rescaled sigmoid',
    rows: [
      { lhs: '\\ca{\\tanh}(z)', rhs: '2\\,\\ca{\\sigma}(2z) - 1', why: 'stretch input ×2, output ×2, shift −1' },
      { lhs: '\\ca{\\tanh}(1)', rhs: `2\\,\\ca{\\sigma}(2) - 1`, why: 'check at z = 1' },
      { lhs: '', rel: '\\approx', rhs: `2 \\times ${f3(V.s2)} - 1 = \\ca{${f3(V.value)}}`, why: 'σ(2) ≈ 0.881 (Ch 29)' },
    ],
    result: 'Same family of curves: tanh is not a new idea, just better placed.',
    spec: {
      id: 'c30-08', valign: 'center', objective: 'Relate tanh to the sigmoid with tanh(z) = 2σ(2z) − 1 and check it numerically.',
      concepts: ['tanh(z) formula'],
      notes: {
        objective: 'Connect to Chapter 29.',
        explain: 'Multiply the sigmoid’s output by 2 (range 0…2), subtract 1 (range −1…1), and squeeze the input by 2 (steeper).',
        math: `Proof: 2σ(2z) − 1 = (2 − 1 − e⁻²ᶻ)/(1 + e⁻²ᶻ) = (1 − e⁻²ᶻ)/(1 + e⁻²ᶻ); multiply top and bottom by eᶻ: (eᶻ − e⁻ᶻ)/(eᶻ + e⁻ᶻ) = tanh z. Numerically: 2 × ${f4(V.s2)} − 1 = ${f4(V.value)} = tanh(1).`,
        why: 'Anything a sigmoid network can represent, a tanh network can too (by rescaling weights and biases). The difference is in how easily it trains.',
        next: 'The derivative.',
      },
    },
  }));

  /* 9 ─ derivative */
  Deck.slide(T.derive({
    title: 'The derivative: tanh′ = 1 − tanh²',
    rows: [
      { lhs: '\\ca{\\tanh}\'(z)', rhs: '1 - \\ca{\\tanh}^2(z)', why: 'the slope rule for tanh (worked out in the notes)' },
      { lhs: '\\ca{\\tanh}\'(0)', rhs: '1 - 0^2 = \\cg{1}', why: 'steepest point' },
      { lhs: '\\ca{\\tanh}\'(1)', rel: '\\approx', rhs: `1 - ${f3(M.value)}^2 \\approx \\cg{${f3(M.slope)}}`, why: 'reuse tanh(1)' },
      { lhs: '\\ca{\\tanh}\'(3)', rel: '\\approx', rhs: `1 - ${f3(TB[4].t)}^2 \\approx \\cg{${f3(SL[2].dt)}}`, why: 'saturating' },
    ],
    result: 'Like σ′ = σ(1 − σ): once the output is known, the slope is almost free.',
    spec: {
      id: 'c30-09', objective: 'Compute the tanh derivative from its output at several inputs.',
      concepts: ['Derivative 1 − tanh²(z)'],
      notes: {
        objective: 'Derivative formula and three values.',
        explain: 'Row 1 states the result; the derivation is in the math note for advanced learners.',
        math: 'Quotient rule with u = eᶻ − e⁻ᶻ, v = eᶻ + e⁻ᶻ, u′ = v, v′ = u: (v·v − u·u)/v² = 1 − (u/v)² = 1 − tanh². Checked against finite differences in the test suite.',
        expect: `1, ${f3(M.slope)}, ${f3(SL[2].dt)}.`,
        mistakes: 'Computing 1 − tanh(z²) instead of 1 − (tanh z)².',
        next: 'Explore tanh and sigmoid side by side.',
      },
    },
  }));

  /* 10 ─ explorer */
  Deck.slide({
    id: 'c30-10', type: 'interactive-calculator', tag: 'Try it', title: 'Activation explorer: tanh and sigmoid',
    objective: 'Explore tanh and sigmoid at the same input and compare outputs and slopes.',
    concepts: ['Zero-centred outputs', 'Derivative 1 − tanh²(z)'],
    html: P5.explorerHtml({ id: 'c30-10', acts: ['tanh', 'sigmoid'] }),
    mount(body, ctx) {
      P5.explorerMount(body, ctx, { acts: ['tanh', 'sigmoid'], act: 'tanh', z: 1, zmin: -4, zmax: 4,
        gf: { x: [-4, 4], y: [-1.2, 1.2], yticks: [-1, 0, 1] }, gd: { x: [-4, 4], y: [-0.1, 1.1], yticks: [0, 0.5, 1] },
        extra: (v, z) => `Both at this z:<br>tanh(z) = ${f3(th.f(z))}, slope ${f3(th.df(z))}<br>σ(z) = ${f3(sg.f(z))}, slope ${f3(sg.df(z))}` });
    },
    notes: {
      objective: 'Switch between the two functions on identical axes.',
      explain: 'Both graphs use the same scales for tanh and sigmoid, so the sigmoid looks flatter — it is.',
      experiments: [`z = 1, tanh: f ≈ ${f3(M.value)}, f′ ≈ ${f3(M.slope)}.`, `Switch to sigmoid at z = 1: f ≈ ${f3(sg.f(1))}, f′ ≈ ${f3(sg.df(1))}.`, 'z = 0: tanh slope 1, sigmoid slope 0.25.', 'z = 3: both slopes small — tanh saturates too.'],
      ask: 'At which z is tanh’s advantage in slope largest? (z = 0: 4 times.)',
      next: 'The weakness tanh shares with sigmoid.',
    },
  });

  /* 11 ─ saturation comparison */
  Deck.slide({
    id: 'c30-11', type: 'comparison-table', title: 'Steeper, but it still saturates',
    objective: 'Compare tanh and sigmoid slopes and recognise that tanh also saturates for large |z|.',
    concepts: ['Saturation', 'Derivative 1 − tanh²(z)'],
    html: `
    <table class="data" style="width:100%;font-size:34px"><tr><th>z</th><th>tanh′(z)</th><th>σ′(z)</th></tr>
      ${SL.map((s, i) => `<tr data-step="${i + 1}"><td>${s.z}</td><td class="c-grad b">${f3(s.dt)}</td><td class="muted">${f3(s.ds)}</td></tr>`).join('')}</table>
    <div class="statement" data-step="4" style="margin-top:50px">Near z = 0 tanh wins; far from 0 both slopes vanish.</div>`,
    notes: {
      objective: 'Honest comparison.',
      explain: 'At z = 0 tanh wins by 4×. At z = 3 both are small (0.010 vs 0.045 — here sigmoid is actually larger, because tanh is squeezed twice as fast).',
      math: `tanh′(3) = 1 − ${f4(TB[4].t)}² ≈ ${f4(SL[2].dt)}; σ′(3) ≈ ${f4(SL[2].ds)}. tanh′(3)⁵ ≈ ${S.fmt(SL[2].dt ** 5, 12)}.`,
      why: 'Tanh eased the vanishing-gradient problem in shallow networks and is still used inside LSTM and GRU cells (Part 13), but deep networks needed a function whose slope does not decay: ReLU.',
      next: 'A common overstatement.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does tanh solve vanishing gradients?',
    myth: 'Tanh’s slope reaches 1, so gradients no longer vanish.',
    fact: `Only near z = 0. For z far from 0, tanh saturates like sigmoid: tanh′(3) ≈ ${f3(SL[2].dt)}.`,
    why: 'Tanh improves centring and the peak slope. It does not remove saturation; deep networks still lose the signal when neurons sit far from 0.',
    spec: {
      id: 'c30-12', objective: 'Correct the belief that tanh eliminates vanishing gradients.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'tanh′(z) = 1 − tanh² → 0 as |z| → ∞, roughly 4e^(−2|z|).',
        ask: 'Which function has slope exactly 1 for every positive z? (ReLU — next-but-one chapter. Also the identity, but that is linear.)',
        next: 'Check.',
      },
    },
  }));

  /* 13 ─ check */
  Deck.slide(T.check({
    question: `Given \\(\\ca{\\tanh}(1) \\approx ${f3(M.value)}\\), find \\(\\ca{\\tanh}(-1)\\) and \\(\\ca{\\tanh}'(-1)\\).`,
    prompt: 'Tanh keeps the sign: tanh(−z) = −tanh(z). Its slope is 1 − tanh²(z).',
    answer: `<div class="math-md" style="line-height:1.7;font-size:31px">\\(\\ca{\\tanh}(-1) = -\\ca{\\tanh}(1) \\approx \\ca{${f3(K.t)}}\\)<br>\\(\\ca{\\tanh}'(-1) = 1 - (${f3(K.t)})^2\\)<br>\\(\\phantom{\\ca{\\tanh}'(-1)} \\approx 1 - ${f3(K.t ** 2)} \\approx \\cg{${f3(K.dt)}}\\)</div>`,
    spec: {
      id: 'c30-13', objective: 'Use the odd symmetry of tanh and tanh′ = 1 − tanh² for a negative input.',
      notes: {
        expect: `tanh(−1) ≈ ${f3(K.t)}, tanh′(−1) ≈ ${f3(K.dt)} — the same slope as at +1.`,
        mistakes: 'Squaring and keeping the minus: 1 − (−0.58) = 1.58. A square is never negative.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['a centred smooth step', 'hyperbolic tangent', 'tanh(z)', 'c-act', 'this chapter'],
      ['outputs balanced around 0', 'zero-centred', 'mean ≈ 0', 'c-pred', 'this chapter'],
      ['same sign of z kept', 'odd function', 'tanh(−z) = −tanh(z)', '', 'this chapter'],
      ['slope from the output', 'tanh derivative', '1 − tanh²(z)', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c30-14', objective: 'Map story phrases to tanh terminology.',
      notes: { explain: 'One row per click. "Hyperbolic" because tanh relates to the hyperbola x² − y² = 1 the way tan relates to the circle; learners do not need this.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 30 in four takeaways',
    lines: [
      { h: 'tanh(z) in (−1, 1)', d: `tanh(1) ≈ ${f3(M.value)}, tanh(0) = 0`, c: 'act' },
      { h: 'Zero-centred', d: `mean ${f3(E.meanTanh)} vs ${f3(E.meanSigmoid)} for sigmoid`, c: 'pred' },
      { h: 'tanh′ = 1 − tanh² ≤ 1', d: 'four times sigmoid’s peak slope', c: 'grad' },
      { h: 'Still saturates', d: `tanh′(3) ≈ ${f3(SL[2].dt)}`, c: 'loss' },
    ],
    next: { num: 31, title: 'ReLU', text: 'A function whose slope is exactly 1 for every positive input — and costs almost nothing.' },
    spec: {
      id: 'c30-15', objective: 'Consolidate the chapter and preview Chapter 31.',
      notes: { explain: 'Reveal the takeaways.', ask: '"What would an activation need so that gradients never shrink for positive z?" (Slope exactly 1 there.)', next: 'Chapter 31: ReLU.' },
    },
  }));
})();
