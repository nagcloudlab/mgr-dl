/* ===========================================================
   Chapter 29 — Sigmoid                               (Part 5 · CORE)
   Story: smooth Ravi's yes/no perceptron into "how likely is a sale?".
   σ(z) = 1/(1 + e^−z): graph, hand calculation, stable evaluation, derivative σ(1 − σ),
   saturation and vanishing gradients, probability output.
   Numbers: NN.ex.p05.ch29 (and the synthetic sold-in-30-days data of ch28).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch29, S = NN.scalar, A = NN.activation, C = Plot.C, P = NN.part05, f2 = P5.f2, f3 = P5.f3, f4 = P5.f4;
  const [M0, M2, Mn2] = E.manual, T5 = E.table, SL = E.slopes, CH = E.chain;
  const sig = A.sigmoid;

  Deck.chapter({ id: 'c29', part: 5, num: 29, title: 'Sigmoid', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 29, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Sigmoid', questionStep: 1,
    question: 'Instead of a hard yes or no, can Ravi’s neuron say how likely a quick sale is?',
    spec: {
      id: 'c29-01', objective: 'Pose the chapter question: can a neuron output a graded probability?',
      notes: {
        explain: 'Chapter 28 ended with two wishes: a graded answer (house C barely passed, house D was a bargain) and a non-zero slope for gradient descent. One function grants both.',
        ask: '"What should the neuron output for a house exactly on the boundary?"',
        expect: '0.5 — a coin flip.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Compute σ(z) by hand', d: 'exponentiate, add 1, take the reciprocal', c: 'act' },
      { h: 'Read it as a probability', d: 'outputs between 0 and 1', c: 'pred' },
      { h: 'Use σ′ = σ(1 − σ)', d: 'largest slope 0.25 at z = 0', c: 'grad' },
      { h: 'Explain saturation', d: 'z far from 0 → tiny slope → slow learning', c: 'loss' },
    ],
    spec: {
      id: 'c29-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 28: step and perceptron; e ≈ 2.718 and e^x (Ch 17 or school maths).', next: 'Smooth the step.' },
    },
  }));

  /* 3 ─ intuition: smooth step */
  Deck.slide({
    id: 'c29-03', type: 'concept', title: 'Intuition: a smooth step',
    subtitle: 'Same two levels, 0 and 1, but no jump.',
    objective: 'See the sigmoid as a smoothed step function.',
    concepts: ['Intuition: smooth step'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 860 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Far left: close to <b>0</b>.<br>Far right: close to <b>1</b>.</p>
        <p class="lead" data-step="2">In between it rises gently, through <b>0.5</b> at z = 0.</p>
        <div class="statement" data-step="3" style="margin-top:26px">Graded answers, and a slope everywhere.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-6, 6], y: [-0.1, 1.1], box: [100, 50, 720, 370], xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [0, 0.5, 1], xlabel: 'Input z' });
      P5.draw(G, 'step', 'f', C.op[0]);
      const gs = Plot.el('g', { 'data-step': 1 }, G.plot); P5.draw(G, 'sigmoid', 'f', C.act[0], gs);
      Plot.el('circle', { cx: G.sx(0), cy: G.sy(0.5), r: 9, fill: C.act[0], stroke: '#fff', 'stroke-width': 3, 'data-step': 2 }, G.plot);
      P5.legend(svg, 110, 18, [{ kind: 'line', color: C.op[0], label: 'step (Ch 28)' }, { kind: 'line', color: C.act[0], label: 'sigmoid σ(z)', step: 1 }], 21);
    },
    notes: {
      objective: 'Picture first, formula later.',
      explain: 'Grey: the step from Chapter 28. Step 1: the sigmoid in teal — same far-left and far-right levels, but a smooth S-shaped rise. Step 2: it crosses 0.5 exactly at z = 0, where the step jumped.',
      why: 'Smooth means: a small change in z gives a small change in the output. That is precisely what gradient descent needs (Ch 28 staircase).',
      ask: 'Where does the sigmoid differ most from the step? (Near z = 0.)',
      next: 'What do the values mean?',
    },
  });

  /* 4 ─ meaning: table, probability */
  Deck.slide({
    id: 'c29-04', type: 'data-table', title: 'Outputs between 0 and 1: a probability',
    subtitle: 'Score z of a house (as in Chapter 28), passed through σ.',
    objective: 'Read sigmoid outputs as probabilities and notice the symmetry around z = 0.',
    concepts: ['Graph and output range (0,1)', 'Binary classification outputs'],
    html: `
    <div class="row" style="gap:80px;align-items:center">
      <div class="col"><table class="data" style="width:100%;font-size:34px"><tr><th>Score z</th><th>σ(z)</th><th>Read as</th></tr>
        ${T5.map((t, i) => `<tr data-step="${i + 1}"><td>${S.fmt(t.z)}</td><td class="c-act b">${f3(t.s)}</td><td>${S.fmt(100 * t.s, 1)}% likely to sell</td></tr>`).join('')}</table></div>
      <div class="col">
        <p class="lead" data-step="6">σ(0) = 0.5: undecided.</p>
        <p class="lead" data-step="7">σ(−2) + σ(2) = ${f3(T5[1].s)} + ${f3(T5[3].s)} = 1.</p>
        <div class="statement" data-step="8" style="margin-top:26px">Never exactly 0 or 1: always between.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Values and their meaning.',
      explain: 'Reveal row by row; ask for predictions first. The values are rounded to 3 decimals (computed by NN.activation.sigmoid).',
      math: `Exact: σ(−4) = ${f4(T5[0].s)}, σ(−2) = ${f4(T5[1].s)}, σ(0) = 0.5, σ(2) = ${f4(T5[3].s)}, σ(4) = ${f4(T5[4].s)}. Symmetry: σ(−z) = 1 − σ(z). Range: the open interval (0, 1).`,
      why: 'Probabilities must lie in [0, 1]. A sigmoid output can be read as "estimated probability that y = 1" once it is trained with a suitable loss (cross-entropy, Part 9).',
      mistakes: 'Saying σ(4) = 1. It is 0.982 — close, never equal.',
      next: 'The graphs.',
    },
  });

  /* 5 ─ graph pair */
  Deck.slide({
    id: 'c29-05', type: 'graph-exploration', title: 'Sigmoid and its derivative',
    subtitle: 'Left: the output σ(z). Right: its slope σ′(z) — note the right scale only goes up to 0.3.',
    objective: 'Read the sigmoid’s S-shape and its bell-shaped derivative with maximum 0.25 at z = 0.',
    concepts: ['Graph and output range (0,1)', 'Derivative σ(z)(1−σ(z))'],
    html: `${P5.pairHtml()}<div class="statement" data-step="1" style="margin-top:4px">Sigmoid squeezes any number into (0, 1) and is steepest at z = 0.</div>`,
    mount(body) {
      const { Gd } = P5.pairMount(body, 'sigmoid');
      Plot.el('circle', { cx: Gd.sx(0), cy: Gd.sy(0.25), r: 8, fill: C.grad[0] }, Gd.plot);
      Plot.el('text', { x: Gd.sx(0) + 16, y: Gd.sy(0.25) - 10, 'font-size': 22, 'font-weight': 700, fill: C.grad[0], text: 'max 0.25' }, Gd.plot);
    },
    notes: {
      objective: 'The reference pattern: function left, derivative right.',
      explain: 'Left: the S-curve between 0 and 1. Right: its slope — a bell, highest at z = 0 (0.25), almost 0 beyond |z| ≈ 5. Note the right graph’s vertical scale only reaches 0.3.',
      math: 'σ′(0) = σ(0)(1 − σ(0)) = 0.5 × 0.5 = 0.25 — the largest possible value of p(1 − p) for p in (0, 1).',
      why: 'The slope is never 0 — gradient descent always gets a signal — but it is small everywhere, and tiny for large |z|.',
      ask: 'Compare with the step’s derivative graph. (Step: 0 everywhere it exists. Sigmoid: positive everywhere.)',
      next: 'Compute σ(2) by hand.',
    },
  });

  /* 6 ─ manual calculation σ(2) */
  Deck.slide(T.derive({
    title: 'Computing σ(2) by hand',
    intro: '\\(e \\approx 2.718\\) is a fixed number (Euler’s number). \\(e^{-2}\\) means \\(1 \\div e^2\\).',
    rows: [
      { lhs: '\\ca{\\sigma}(z)', rhs: '\\dfrac{1}{1 + e^{-z}}', why: 'definition' },
      { lhs: '\\ca{\\sigma}(2)', rhs: '\\dfrac{1}{1 + e^{-2}}', why: 'substitute z = 2' },
      { lhs: '', rel: '\\approx', rhs: `\\dfrac{1}{1 + ${f3(M2.expNeg)}} = \\dfrac{1}{${f3(M2.denom)}}`, why: `e⁻² = 1/e² ≈ 1/7.389` },
      { lhs: '', rel: '\\approx', rhs: `\\ca{${f3(M2.value)}}`, why: 'reciprocal' },
    ],
    result: `A score of 2 means about ${S.fmt(100 * M2.value, 0)}% likely to sell.`,
    spec: {
      id: 'c29-06', objective: 'Compute the sigmoid of a positive input by hand in three operations.',
      concepts: ['σ(z) = 1/(1+e^−z)'],
      notes: {
        objective: 'Three operations: exponentiate, add 1, reciprocal.',
        prereq: 'e ≈ 2.718; e⁻ᶻ = 1/eᶻ; e² ≈ 7.389.',
        explain: 'General form, substitution, the exponential and the denominator, the result. ≈ marks rounding to 3 decimals; full precision is kept internally.',
        math: `e⁻² = ${f4(M2.expNeg)}…, 1 + e⁻² = ${f4(M2.denom)}…, σ(2) = ${f4(M2.value)}…`,
        mistakes: 'Using e^(+2): 1/(1 + 7.389) = 0.119 — that is σ(−2). Watch the minus sign in the exponent.',
        expect: `${f3(M2.value)}.`,
        whiteboard: 'Three boxes in a row: e^(−z) → 1 + · → 1/· ; fill in 0.135 → 1.135 → 0.881.',
        next: 'A negative score.',
      },
    },
  }));

  /* 7 ─ σ(−2) and symmetry */
  Deck.slide(T.derive({
    title: 'A negative score: σ(−2)',
    rows: [
      { lhs: '\\ca{\\sigma}(-2)', rhs: '\\dfrac{1}{1 + e^{2}}', why: 'substitute z = −2: −z = +2' },
      { lhs: '', rel: '\\approx', rhs: `\\dfrac{1}{1 + ${f3(Mn2.expNeg)}} = \\dfrac{1}{${f3(Mn2.denom)}}`, why: 'e² ≈ 7.389' },
      { lhs: '', rel: '\\approx', rhs: `\\ca{${f3(Mn2.value)}}`, why: 'reciprocal' },
      { lhs: '', rel: '=', rhs: `1 - \\ca{\\sigma}(2) \\approx 1 - ${f3(M2.value)}`, why: 'symmetry: σ(−z) = 1 − σ(z)' },
    ],
    result: 'Mirror images: a score of −2 is as unlikely as +2 is likely.',
    spec: {
      id: 'c29-07', objective: 'Compute the sigmoid of a negative input and verify the symmetry σ(−z) = 1 − σ(z).',
      concepts: ['σ(z) = 1/(1+e^−z)'],
      notes: {
        objective: 'Negative inputs and the symmetry shortcut.',
        explain: 'Same three operations. The last line shows a quicker route.',
        math: 'Proof of symmetry: 1 − σ(z) = e⁻ᶻ/(1 + e⁻ᶻ); multiply top and bottom by eᶻ: 1/(eᶻ + 1) = σ(−z).',
        expect: `${f3(Mn2.value)}.`,
        mistakes: 'Writing σ(−2) = −0.881. Sigmoid outputs are never negative.',
        next: 'The formula, every symbol.',
      },
    },
  }));

  /* 8 ─ formula */
  Deck.slide(T.formula({
    title: 'The sigmoid (logistic) function',
    tex: '\\ca{\\sigma}(z) = \\dfrac{1}{1 + e^{-z}}',
    legend: [
      { tex: 'z', meaning: 'pre-activation \\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} + \\cb{b}\\), any real number' },
      { tex: 'e', meaning: 'Euler’s number ≈ 2.718; \\(e^{-z}\\) shrinks as z grows' },
      { tex: '\\ca{\\sigma}(z)', meaning: 'output in (0, 1); read as the probability that y = 1 (“sold”)' },
      { tex: '0.5', meaning: 'value at z = 0: the decision boundary of Chapter 28' },
    ],
    reveal: true,
    spec: {
      id: 'c29-08', objective: 'State the sigmoid formula with every symbol explained.',
      concepts: ['σ(z) = 1/(1+e^−z)'],
      notes: {
        explain: 'One legend row per click. σ is the Greek letter sigma; "logistic function" is the same thing.',
        math: 'As z → +∞, e⁻ᶻ → 0 so σ → 1. As z → −∞, e⁻ᶻ → ∞ so σ → 0. σ(z) ≥ 0.5 exactly when z ≥ 0, so thresholding σ at 0.5 reproduces the perceptron’s decision.',
        ask: 'What is σ(0)? (1/(1 + 1) = 0.5.)',
        next: 'A practical trap: very negative z.',
      },
    },
  }));

  /* 9 ─ stable evaluation */
  Deck.slide(T.derive({
    title: 'Computing σ safely for very negative z',
    intro: `For \\(z = ${E.large.z}\\) the formula needs \\(e^{800}\\), larger than any computer number (≈ 1.8 × 10³⁰⁸ is the limit).`,
    rows: [
      { lhs: '\\ca{\\sigma}(z)', rhs: '\\dfrac{1}{1 + e^{-z}}', why: 'use when z ≥ 0: then e⁻ᶻ ≤ 1' },
      { lhs: '', rhs: '\\dfrac{e^{z}}{e^{z} + 1}', why: 'multiply top and bottom by eᶻ' },
      { lhs: '\\ca{\\sigma}(-800)', rel: '=', rhs: '\\dfrac{e^{-800}}{e^{-800} + 1} \\approx 0', why: 'use when z < 0: then eᶻ ≤ 1, no overflow' },
    ],
    result: 'Same function, two algebraic forms; pick the one whose exponential cannot overflow.',
    spec: {
      id: 'c29-09', objective: 'Explain the numerically stable way to evaluate the sigmoid.',
      concepts: ['σ(z) = 1/(1+e^−z)'],
      notes: {
        objective: 'A real implementation detail, explained with algebra.',
        explain: 'Both forms are equal for every z. The engine (NN.activation.sigmoid) uses the first for z ≥ 0 and the second for z < 0, so it never computes e of a large positive number.',
        math: `Math.exp(800) = ${S.fmt(E.large.naiveExp)} in floating point (overflow). Stable result σ(−800) = ${S.fmt(E.large.stable)} (the true value ≈ e⁻⁸⁰⁰ ≈ 10⁻³⁴⁸ underflows harmlessly to 0).`,
        why: 'Overflow produces ∞ or NaN that silently poison training. Part 9 uses the same idea for cross-entropy with logits.',
        ask: 'Which form would you use for z = +800? (The first: e⁻⁸⁰⁰ ≈ 0, σ ≈ 1.)',
        next: 'The derivative.',
      },
    },
  }));

  /* 10 ─ derivative derivation */
  Deck.slide(T.derive({
    title: 'The derivative: σ′ = σ(1 − σ)',
    rows: [
      { lhs: '\\ca{\\sigma}(z)', rhs: '(1 + e^{-z})^{-1}', why: 'write as a power' },
      { lhs: '\\ca{\\sigma}\'(z)', rhs: '-(1 + e^{-z})^{-2} \\cdot (-e^{-z})', why: 'power rule, times the slope of the inside (Part 7: chain rule)' },
      { lhs: '', rhs: '\\dfrac{1}{1 + e^{-z}} \\cdot \\dfrac{e^{-z}}{1 + e^{-z}}', why: 'split into two fractions' },
      { lhs: '', rhs: '\\ca{\\sigma}(z)\\,\\big(1 - \\ca{\\sigma}(z)\\big)', why: 'second fraction = 1 − σ(z)' },
    ],
    result: 'Once σ(z) is known, its slope costs one subtraction and one multiplication.',
    spec: {
      id: 'c29-10', objective: 'Derive the sigmoid derivative σ′(z) = σ(z)(1 − σ(z)).',
      concepts: ['Derivative σ(z)(1−σ(z))'],
      notes: {
        objective: 'A short derivation learners can follow line by line.',
        prereq: 'Power rule d/du uⁿ = n·uⁿ⁻¹; derivative of e⁻ᶻ is −e⁻ᶻ. (The "inside" factor is a first taste of the chain rule, Part 7.)',
        explain: 'Line 2 multiplies two minus signs → plus. Line 3 splits e⁻ᶻ/(1 + e⁻ᶻ)². Line 4: e⁻ᶻ/(1 + e⁻ᶻ) = 1 − 1/(1 + e⁻ᶻ) = 1 − σ(z).',
        math: 'The test suite checks σ′ against a central finite difference (σ(z + h) − σ(z − h))/(2h) at several z.',
        mistakes: 'Writing σ′ = σ(z)·(−σ(z)) by forgetting the "1 −".',
        expect: `σ′(2) = ${f3(M2.value)} × ${f3(1 - M2.value)} ≈ ${f3(M2.slope)}.`,
        next: 'How big is the slope at different z?',
      },
    },
  }));

  /* 11 ─ slope numbers */
  Deck.slide({
    id: 'c29-11', type: 'numerical-example', title: 'The slope is at most 0.25',
    objective: 'Compute σ′ at z = 0, 2 and 5 and see the maximum of 0.25 and the fast decay.',
    concepts: ['Derivative σ(z)(1−σ(z))', 'Saturation'],
    html: `
    <table class="data" style="width:100%;font-size:34px"><tr><th>z</th><th>σ(z)</th><th>1 − σ(z)</th><th>σ′(z) = σ(1 − σ)</th></tr>
      ${SL.map((s, i) => { const v = sig.f(s.z); return `<tr data-step="${i + 1}"><td>${s.z}</td><td class="c-act">${f4(v)}</td><td>${f4(1 - v)}</td><td class="c-grad b">${S.fmt(s.ds, 4)}</td></tr>`; }).join('')}</table>
    <div class="statement" data-step="4" style="margin-top:50px">At z = 5 the slope is ${S.fmt(SL[0].ds / SL[2].ds, 0)} times smaller than at z = 0.</div>`,
    notes: {
      objective: 'Numbers behind the bell curve.',
      explain: 'Each row: σ, then 1 − σ, then their product.',
      math: `σ′(0) = 0.5 × 0.5 = 0.25. σ′(2) = ${f4(sig.f(2))} × ${f4(1 - sig.f(2))} ≈ ${f4(SL[1].ds)}. σ′(5) ≈ ${S.fmt(SL[2].ds, 5)}. p(1 − p) is largest at p = 0.5 (a parabola with vertex at 0.5).`,
      why: 'In the gradient 2(ŷ − y)·σ′(z)·x (Ch 27), the middle factor is never more than 0.25. A neuron with z = 5 learns about 38 times more slowly than one at z = 0.',
      ask: 'Can σ′ ever exceed 0.25? (No.)',
      next: 'Explore it.',
    },
  });

  /* 12 ─ explorer */
  Deck.slide({
    id: 'c29-12', type: 'interactive-calculator', tag: 'Try it', title: 'Activation explorer: sigmoid',
    objective: 'Explore σ(z) and σ′(z) together, including the saturated regions.',
    concepts: ['Graph and output range (0,1)', 'Derivative σ(z)(1−σ(z))', 'Saturation'],
    html: P5.explorerHtml({ id: 'c29-12' }),
    mount(body, ctx) {
      P5.explorerMount(body, ctx, { act: 'sigmoid', z: 2, zmin: -6, zmax: 6,
        extra: (v, z) => `σ(1 − σ) = ${f3(sig.f(z))} × ${f3(1 - sig.f(z))}` });
    },
    notes: {
      objective: 'Let learners feel saturation.',
      explain: 'Teal dot: σ(z). Dashed orange: the tangent, whose slope is σ′(z). Lower graph: σ′(z) with its own dot.',
      experiments: [`z = 2: σ ≈ ${f3(M2.value)}, σ′ ≈ ${f3(M2.slope)}.`, 'z = 0: σ = 0.5, σ′ = 0.25 — the steepest point.', `z = 6: σ ≈ ${f4(sig.f(6))}, σ′ ≈ ${f4(sig.df(6))} — the tangent is almost flat.`, 'z = −6: mirror image.'],
      ask: 'Where would you like a neuron’s z to be during training, and why? (Near 0 — the slope is largest.)',
      next: 'Name that flat region.',
    },
  });

  /* 13 ─ saturation */
  Deck.slide({
    id: 'c29-13', type: 'graph-exploration', title: 'Saturation: where the slope dies',
    objective: 'Identify the saturated regions of the sigmoid, where σ′ is almost 0.',
    concepts: ['Saturation'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 860 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">z below −4 or above 4: σ′ &lt; ${S.fmt(sig.df(4), 3)}.</p>
        <p class="lead" data-step="2">The output is stuck near 0 or 1.</p>
        <div class="statement" data-step="3" style="margin-top:26px">A saturated neuron barely learns, even when it is wrong.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-8, 8], y: [-0.03, 0.3], box: [100, 50, 720, 370], xticks: [-8, -4, 0, 4, 8], yticks: [0, 0.1, 0.2, 0.3], xlabel: 'Input z', ylabel: 'slope σ′(z)' });
      const sh = Plot.el('g', { 'data-step': 1 }, G.plot);
      [[-8, -4], [4, 8]].forEach(([a, b]) => Plot.el('rect', { x: G.sx(a), y: G.T, width: G.sx(b) - G.sx(a), height: G.H, fill: C.loss[1] }, sh));
      P5.draw(G, 'sigmoid', 'df', C.grad[0]);
      const lb = Plot.el('g', { 'data-step': 1 }, svg);
      [-6, 6].forEach((x) => Plot.el('text', { x: G.sx(x), y: G.sy(0.2), 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.loss[0], text: 'saturated' }, lb));
    },
    notes: {
      objective: 'Name the problem.',
      explain: 'Red bands: z < −4 and z > 4. There σ′(z) < 0.018 — less than a fourteenth of its peak.',
      why: 'If a neuron starts with large weights or unscaled inputs (prices ~50!), its z is large, it saturates, and its gradient is nearly 0: it is confidently wrong and cannot fix itself. This is one reason inputs are scaled (Ch 59) and weights initialised small (Ch 62).',
      math: 'σ′(z) = σ(1 − σ) → 0 as σ → 0 or σ → 1. Roughly σ′(z) ≈ e^(−|z|) for large |z|.',
      ask: 'Ravi’s raw score for a bargain house was z = 40. What is σ′(40)? (≈ 4 × 10⁻¹⁸ — effectively zero.)',
      next: 'Saturation compounds across layers.',
    },
  });

  /* 14 ─ vanishing gradients */
  Deck.slide({
    id: 'c29-14', type: 'numerical-example', title: 'Vanishing gradients through many layers',
    subtitle: 'Each sigmoid layer multiplies the learning signal by at most 0.25.',
    objective: 'Compute how the best-case sigmoid slope shrinks when multiplied across layers.',
    concepts: ['Vanishing gradients'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 760 440" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%;font-size:30px"><tr><th>Layers n</th><th>Signal left: 0.25ⁿ</th></tr>
          ${CH.map((v, i) => `<tr data-step="${i + 1}"><td>${i + 1}</td><td class="c-grad b">${S.fmt(v, 6)}</td></tr>`).join('')}</table>
      </div>
    </div>
    <div class="statement" data-step="6" style="margin-top:18px">After 5 layers, at most 1/1000 of the signal survives.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0.4, 5.6], y: [0, 0.3], box: [100, 30, 620, 330], xticks: [1, 2, 3, 4, 5], yticks: [0, 0.1, 0.2, 0.3], xlabel: 'Number of sigmoid layers n', ylabel: 'Signal left (at most)' });
      CH.forEach((v, i) => { const g = Plot.el('g', { 'data-step': i + 1 }, G.plot); Plot.el('rect', { x: G.sx(i + 1) - 34, y: G.sy(v), width: 68, height: G.sy(0) - G.sy(v), fill: C.grad[0] }, g); });
    },
    notes: {
      objective: 'Preview the vanishing-gradient problem (Ch 61) with simple multiplication.',
      explain: 'Each sigmoid between the loss and an early weight contributes a factor σ′(z) ≤ 0.25 to that weight’s gradient (Part 7 shows exactly why: the chain rule multiplies local slopes). Even in the best case z = 0 everywhere, five layers give 0.25⁵.',
      math: `0.25¹ = 0.25, 0.25² = 0.0625, 0.25³ = 0.015625, 0.25⁴ = 0.00390625, 0.25⁵ = ${CH[4]} ≈ 1/1024.`,
      why: 'Early layers of a deep sigmoid network learn hundreds of times more slowly than late ones. This held deep learning back until ReLU (Ch 31).',
      mistakes: 'Thinking the weights also shrink. Only the gradient signal does; weights can still be large.',
      ask: 'With 10 layers? (0.25¹⁰ ≈ 10⁻⁶.)',
      next: 'Where sigmoid is the right tool: a probability output.',
    },
  });

  /* 15 ─ binary classification output: probability calculator */
  const HS = E.houses;
  Deck.slide({
    id: 'c29-15', type: 'interactive-calculator', tag: 'Try it', title: 'How likely is a quick sale?',
    subtitle: 'Ravi’s perceptron score, passed through σ instead of the step.',
    objective: 'Use a sigmoid output to turn a house’s score into a probability of selling within 30 days.',
    concepts: ['Binary classification outputs'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.3"><svg viewBox="0 0 790 500" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="math-sm eqn" style="margin:8px 0;font-size:30px"></div>
        <div class="readout"><div class="label">P(sold within 30 days)</div><div class="v pr c-pred"></div></div>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-12, 12], y: [-0.1, 1.1], box: [100, 30, 650, 370], xticks: [-12, -8, -4, 0, 4, 8, 12], yticks: [0, 0.5, 1], xlabel: 'Score z = 2·size − price + 10', ylabel: 'P(sold) = σ(z)' });
      P5.draw(G, 'sigmoid', 'f', C.act[0]);
      const lay = G.layer();
      UI.controls(body.querySelector('.calc'), [
        { key: 'size', name: 'Size', unit: '100 sq. ft.', min: 5, max: 30, step: 0.5, value: HS[0].size, color: 'input' },
        { key: 'price', name: 'Asking price', unit: '₹ lakh', min: 10, max: 90, step: 0.5, value: HS[0].price, color: 'input' },
      ], ctx, ({ size, price }) => {
        const z = P.perceptron([2, -1], 10, [size, price]).z, p = sig.f(z);
        lay.innerHTML = '';
        if (G.inside(z, p)) P5.mark(G, z, p, C.act[0], lay); else Plot.el('text', { x: z > 0 ? G.L + G.W - 8 : G.L + 8, y: G.T + 30, 'text-anchor': z > 0 ? 'end' : 'start', 'font-size': 22, 'font-weight': 700, fill: C.act[0], text: `z = ${f2(z)} (off the chart)` }, lay);
        Deck.tex(body.querySelector('.eqn'), `z = ${f2(z)},\\quad \\ca{\\sigma}(${f2(z)}) = \\dfrac{1}{1 + e^{${f2(-z)}}}`);
        body.querySelector('.pr').textContent = p > 0.9995 || p < 0.0005 ? `≈ ${f4(p)}` : f3(p);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'The sigmoid’s main job today: a probability output for yes/no questions.',
      explain: 'The score is computed with the perceptron weights from Ch 28 (2, −1, 10); the step is replaced by σ.',
      experiments: [`Size ${HS[0].size}, ₹${HS[0].price} lakh: z = ${HS[0].z}, P ≈ ${f3(HS[0].p)}.`, `Size ${HS[1].size}, ₹${HS[1].price} lakh: z = ${HS[1].z}, P ≈ ${f3(HS[1].p)}.`, 'Size 20, ₹49.9 lakh (house C of Ch 28): z = 0.1, P ≈ 0.525 — honest doubt.', 'Size 20, ₹50 lakh: z = 0, P = 0.5.'],
      math: 'Thresholding P at 0.5 gives back exactly the perceptron’s decisions. In practice the output neuron produces the logit z (identity) and the loss applies σ stably (binary cross-entropy with logits, Part 9).',
      why: 'These weights were chosen by hand; trained weights would also set how steep the probabilities change with price.',
      next: 'A tempting conclusion about large scores.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does a bigger score make the neuron learn faster?',
    myth: 'A large z means a strong signal, so the neuron learns quickly.',
    fact: `A z far from 0 means <b>saturation</b>: σ′(5) ≈ ${S.fmt(SL[2].ds, 4)}, so the update is tiny — even if the answer is wrong.`,
    why: 'Learning speed follows the slope, not the output. The steepest learning happens near z = 0, where the neuron is least sure.',
    spec: {
      id: 'c29-16', objective: 'Correct the belief that large pre-activations speed up learning in sigmoid neurons.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'Gradient factor σ′(z): 0.25 at z = 0; 0.105 at z = 2; 0.0066 at z = 5; 4.5 × 10⁻⁵ at z = 10.',
        ask: 'A sigmoid output neuron says 0.999 for a house that did NOT sell. Will one gradient step fix it? (Barely — with squared loss the slope is tiny. Cross-entropy (Part 9) cancels this problem at the output.)',
        next: 'Check.',
      },
    },
  }));

  /* 17 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `Given \\(\\ca{\\sigma}(2) \\approx ${f3(M2.value)}\\), find \\(\\ca{\\sigma}(-2)\\) and \\(\\ca{\\sigma}'(-2)\\) without a calculator.`,
    prompt: 'Use the mirror rule σ(−z) = 1 − σ(z), then the slope rule σ′ = σ(1 − σ).',
    answer: `<div class="math-md" style="line-height:1.7;font-size:31px">\\(\\ca{\\sigma}(-2) = 1 - \\ca{\\sigma}(2) \\approx 1 - ${f3(M2.value)} = \\ca{${f3(K.s)}}\\)<br>\\(\\ca{\\sigma}'(-2) = \\ca{\\sigma}(-2)\\,\\big(1 - \\ca{\\sigma}(-2)\\big)\\)<br>\\(\\phantom{\\ca{\\sigma}'(-2)} \\approx ${f3(K.s)} \\times ${f3(1 - K.s)} \\approx \\cg{${f3(K.ds)}}\\)</div>`,
    spec: {
      id: 'c29-17', objective: 'Use symmetry and σ′ = σ(1 − σ) to compute values for a negative input.',
      notes: {
        expect: `σ(−2) ≈ ${f3(K.s)}; σ′(−2) ≈ ${f3(K.ds)} — the same slope as at +2 (the bell is symmetric).`,
        mistakes: 'σ′(−2) = −0.105: slopes of the sigmoid are never negative (it only rises).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 18 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['a smooth step', 'sigmoid / logistic function', 'σ(z)', 'c-act', 'this chapter'],
      ['how likely a quick sale is', 'probability of class 1', 'P(y = 1) ≈ σ(z)', 'c-pred', 'this chapter, Part 9'],
      ['the score before σ', 'logit', 'z', '', 'this chapter, Ch 33'],
      ['stuck near 0 or 1', 'saturation', 'z far from 0, σ′ ≈ 0', 'c-loss', 'this chapter'],
      ['the signal fades layer by layer', 'vanishing gradient', '0.25ⁿ', 'c-grad', 'this chapter, Ch 61'],
    ],
    spec: {
      id: 'c29-18', objective: 'Map story phrases to sigmoid terminology.',
      notes: { explain: 'One row per click. "Logit" = the input to σ (or to softmax): an unbounded score.', next: 'Summary.' },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 29 in four takeaways',
    lines: [
      { h: 'σ(z) = 1 / (1 + e⁻ᶻ)', d: `σ(2) ≈ ${f3(M2.value)}, σ(0) = 0.5`, c: 'act' },
      { h: 'A probability', d: 'between 0 and 1, never equal to either', c: 'pred' },
      { h: 'σ′ = σ(1 − σ) ≤ 0.25', d: 'always a slope, but small', c: 'grad' },
      { h: 'Saturation', d: 'z far from 0 → slope ≈ 0 → slow learning', c: 'loss' },
    ],
    next: { num: 30, title: 'Tanh', text: 'A sigmoid stretched to (−1, 1): centred on zero and four times steeper.' },
    spec: {
      id: 'c29-19', objective: 'Consolidate the chapter and preview Chapter 30.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Where is the sigmoid a good choice today?" (Output neuron for yes/no probabilities.)', next: 'Chapter 30: tanh — zero-centred outputs.' },
    },
  }));
})();
