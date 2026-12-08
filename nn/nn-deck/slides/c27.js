/* ===========================================================
   Chapter 27 — Linear activation                     (Part 5 · CORE)
   Story: Ravi's neuron has had an activation all along — the identity. We name it,
   graph it with its derivative, compute with it, and say where it belongs (the price output)
   and where it does not (hidden layers: Chapter 26's collapse).
   Numbers: NN.ex.p05.ch27 (house #1: x = 5, w = 2, b = 10 → z = 20 → ŷ = 20).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch27, S = NN.scalar, A = NN.activation, C = Plot.C, f2 = P5.f2;
  const H = E.house, Z = H.w * H.x + H.b, K = E.check, KZ = K.w * K.x + K.b;
  const ST = NN.ex.p05.ch26.stackOne;

  Deck.chapter({ id: 'c27', part: 5, num: 27, title: 'Linear activation', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 27, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Linear activation', questionStep: 1,
    question: 'Ravi’s neuron has used an activation function from the very first day. Which one?',
    spec: {
      id: 'c27-01', objective: 'Pose the chapter question: what activation has the neuron been using?',
      notes: {
        explain: 'Chapter 26 said every neuron is z = w·x + b followed by a = f(z). But we never wrote an f. That is because we used the one that changes nothing.',
        ask: '"If a neuron has an activation that changes nothing, what does it do to 20?"',
        expect: 'It returns 20. That function is the identity.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Name the identity', d: 'f(z) = z, the “linear” activation', c: 'act' },
      { h: 'Graph f and f′', d: 'a 45° line; a constant slope of 1', c: 'grad' },
      { h: 'Compute a neuron with it', d: 'z = wx + b, then a = f(z)', c: 'weight' },
      { h: 'Know where it belongs', d: 'outputs that are any number, like a price — not between layers', c: 'pred' },
    ],
    spec: {
      id: 'c27-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 26: stacked affine layers collapse; activation a = f(z).', next: 'Find the hidden step in Ravi’s neuron.' },
    },
  }));

  /* 3 ─ the hidden step in the neuron (reference p06) */
  Deck.slide({
    id: 'c27-03', valign: 'center', type: 'architecture-diagram', title: 'Activation transforms the weighted sum',
    subtitle: 'The neuron from Chapters 06–09, same positions, one box added.',
    objective: 'Locate the activation as the last step of the neuron and see that the identity leaves the sum unchanged.',
    concepts: ['Identity function f(z)=z'],
    html: `
    <svg viewBox="0 0 1400 250" style="width:100%;margin-top:10px"></svg>
    <div class="row" style="justify-content:center;gap:90px;margin-top:20px">
      <div class="math-lg" data-step="1">\\(\\cx{${H.x}} \\times \\cw{${H.w}} \\cb{${S.fmtTerm(H.b)}} = ${Z}\\)</div>
      <div class="math-lg" data-step="2" style="font-weight:700">\\(\\ca{f}(${Z}) = \\cy{${A.identity.f(Z)}}\\)</div>
    </div>
    <div class="statement" data-step="3" style="margin-top:44px">The identity passes ${Z} straight through: the price prediction is unchanged.</div>`,
    mount(body) {
      P5.chain(body.querySelector('svg'), [
        { lbl: 'Input', val: String(H.x), c: 'input' },
        { lbl: 'Weight', val: '× ' + H.w, c: 'weight' },
        { lbl: 'Bias', val: S.fmtTerm(H.b), c: 'bias' },
        { lbl: 'Activation', val: 'Identity', c: 'act', fs: 34 },
        { lbl: 'Prediction ŷ', val: String(A.identity.f(Z)), c: 'pred', step: 2 },
      ], 3, { w: 220 });
    },
    notes: {
      objective: 'Show the activation box in the familiar neuron diagram.',
      prereq: 'The neuron build-up: input → × weight → + bias (Ch 06–09).',
      explain: `Ravi’s first house: size x = ${H.x}, weight ${H.w}, bias ${H.b}. Step 1: the weighted sum z = ${H.x} × ${H.w} + ${H.b} = ${Z}. Step 2: the activation box receives ${Z} and passes ${A.identity.f(Z)} on. The thicker teal border marks the new box.`,
      why: 'From now on every neuron has two stages: a weighted sum z, then an activation a = f(z). The choice of f is what this whole Part is about.',
      math: 'z = w·x + b is the pre-activation (weighted sum plus bias). a = f(z) is the activation. With the identity, a = z = ŷ.',
      ask: 'Did adding the box change any prediction Ravi made in Part 2–4? (No — that is the point of the identity.)',
      next: 'What exactly does the identity do?',
    },
  });

  /* 4 ─ meaning: input-output table */
  Deck.slide({
    id: 'c27-04', type: 'data-table', title: 'The identity returns its input',
    objective: 'Read an input–output table of the identity function.',
    concepts: ['Graph and input-output table', 'Identity function f(z)=z'],
    html: `
    <div class="row" style="gap:90px;align-items:center">
      <div class="col">
        <table class="data" style="width:100%;font-size:34px"><tr><th>Input z</th><th>Output f(z)</th></tr>
          ${E.table.map((z, i) => `<tr data-step="${i + 1}"><td>${S.fmt(z)}</td><td class="c-act b">${S.fmt(A.identity.f(z))}</td></tr>`).join('')}</table>
      </div>
      <div class="col">
        <div class="math-lg" data-step="${E.table.length + 1}">\\(\\ca{f}(z) = z\\)</div>
        <div class="statement" data-step="${E.table.length + 2}" style="margin-top:40px">Whatever goes in comes out. Negative, zero or large.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Make the identity concrete with numbers before the graph.',
      explain: 'Reveal one row at a time; ask learners to call out the output before each reveal. Negative values pass unchanged — this matters when we meet ReLU, which does NOT pass them.',
      math: 'Identity function: f(z) = z for every real z. Range: all real numbers (−∞, ∞).',
      ask: `What is f(${Z})? f(−2)? (${Z}; −2.)`,
      mistakes: 'Reading "linear activation" as "multiplies by a weight". The weight is already in z; the activation itself multiplies by 1.',
      next: 'Graph it — together with its slope.',
    },
  });

  /* 5 ─ graph pair (reference p11 pattern) */
  Deck.slide({
    id: 'c27-05', type: 'graph-exploration', title: 'The linear activation and its derivative',
    subtitle: 'Left: the output for each input z (dots: three rows of the table). Right: the slope at each z.',
    objective: 'Read the graph of f(z) = z and of its derivative f′(z) = 1.',
    concepts: ['Graph and input-output table', 'Derivative = 1'],
    html: `${P5.pairHtml()}<div class="statement" data-step="1" style="margin-top:4px">The output follows the input exactly, so the slope is 1 everywhere.</div>`,
    mount(body) {
      const { Gf, Gd } = P5.pairMount(body, 'identity');
      [-2, 0, 3].forEach((z) => Plot.el('circle', { cx: Gf.sx(z), cy: Gf.sy(z), r: 8, fill: C.act[0], stroke: '#fff', 'stroke-width': 2 }, Gf.plot));
      Plot.el('text', { x: Gd.sx(0), y: Gd.sy(1) - 18, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.grad[0], text: 'f′(z) = 1' }, Gd.plot);
    },
    notes: {
      objective: 'The reference pattern for every activation in this Part: function left, derivative right.',
      explain: 'Left: a straight line through the origin at 45°; the dots are three rows of the table (−2, 0, 3). Right: the derivative is the constant 1 — a flat line.',
      math: 'Derivative = slope = rise ÷ run. From z = 0 to z = 3 the output rises by 3: slope 3 ÷ 3 = 1. Same everywhere, so f′(z) = 1 for every z.',
      why: 'During training, the activation’s derivative multiplies the gradient flowing back through the neuron. A slope of 1 passes it on unchanged.',
      ask: 'Where is the derivative largest? Smallest? (Everywhere equal: 1.)',
      next: 'Compute Ravi’s prediction step by step.',
    },
  });

  /* 6 ─ manual calculation */
  Deck.slide(T.derive({
    title: 'Ravi’s house through the full neuron',
    intro: `House #1: size \\(\\cx{x} = ${H.x}\\), weight \\(\\cw{w} = ${H.w}\\), bias \\(\\cb{b} = ${H.b}\\).`,
    rows: [
      { lhs: 'z', rhs: '\\cw{w}\\cx{x} + \\cb{b}', why: 'weighted sum plus bias' },
      { lhs: '', rhs: `\\cw{${H.w}} \\times \\cx{${H.x}} \\cb{${S.fmtTerm(H.b)}} = ${Z}`, why: 'substitute' },
      { lhs: '\\ca{a}', rhs: `\\ca{f}(z) = \\ca{f}(${Z})`, why: 'apply the activation' },
      { lhs: '\\cy{\\hat y}', rhs: `\\cy{${A.identity.f(Z)}}`, why: 'identity: unchanged (₹ lakh)' },
    ],
    result: `The prediction is ₹${A.identity.f(Z)} lakh — exactly Ravi’s rule 2 × size + 10.`,
    spec: {
      id: 'c27-06', objective: 'Compute a neuron’s output in two stages: weighted sum, then identity activation.',
      concepts: ['Identity function f(z)=z'],
      notes: {
        objective: 'Two-stage computation, written out.',
        explain: 'General formula, substitution, activation, result. The extra line costs nothing with the identity but becomes essential from Chapter 28.',
        math: `z = ${H.w}·${H.x} + ${H.b} = ${Z}; a = f(${Z}) = ${Z}; ŷ = a = ${Z} (₹ lakh). Units: size in 100 sq. ft., price in ₹ lakh.`,
        mistakes: 'Applying the activation to x instead of to z: f(5) = 5 → "ŷ = 2·5 + 10" happens to agree for the identity but not for any other activation.',
        expect: `₹${Z} lakh.`,
        next: 'The formula and its derivative, side by side.',
      },
    },
  }));

  /* 7 ─ formula */
  Deck.slide(T.formula({
    title: 'Linear activation: formula and derivative',
    tex: `\\ca{f}(z) = z \\qquad\\qquad \\ca{f'}(z) = 1`,
    legend: [
      { tex: 'z', meaning: 'pre-activation: the weighted sum plus bias, \\(z = \\cw{w}\\cx{x} + \\cb{b}\\)' },
      { tex: '\\ca{f}(z)', meaning: 'activation (output of the neuron): equal to z' },
      { tex: "\\ca{f'}(z)", meaning: 'derivative: how much the output changes per unit change of z — always 1' },
      { tex: '(-\\infty, \\infty)', meaning: 'output range: any real number, so any price' },
    ],
    reveal: true,
    spec: {
      id: 'c27-07', objective: 'State the identity activation and its derivative in symbols.',
      concepts: ['Identity function f(z)=z', 'Derivative = 1'],
      notes: {
        objective: 'Every symbol named.',
        explain: 'Reveal one legend row per click.',
        math: "f′(z) = d/dz (z) = 1 (power rule: z¹ → 1·z⁰). Also called the linear activation; strictly the neuron is affine because of b (Ch 26).",
        ask: 'What is f′(−50)? (1 — the slope does not depend on z.)',
        next: 'Why the derivative matters for learning.',
      },
    },
  }));

  /* 8 ─ derivative in learning */
  Deck.slide(T.derive({
    title: 'The slope 1 was hiding in your gradient',
    intro: 'Part 4: the gradient of the squared loss for one house.',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}}', rhs: '2(\\cy{\\hat y} - \\ct{y})\\;\\cdot\\;\\cx{x}', why: 'the formula you used' },
      { lhs: '', rhs: "2(\\cy{\\hat y} - \\ct{y})\\;\\cdot\\;\\ca{f'}(z)\\;\\cdot\\;\\cx{x}", why: 'with the activation’s slope written in' },
      { lhs: '', rhs: '2(\\cy{\\hat y} - \\ct{y})\\;\\cdot\\;\\ca{1}\\;\\cdot\\;\\cx{x}', why: 'identity: f′(z) = 1' },
    ],
    result: 'Change the activation and this factor changes — that is why every activation comes with its derivative.',
    spec: {
      id: 'c27-08', objective: 'See that the activation’s derivative appears as a factor in the weight gradient, equal to 1 for the identity.',
      concepts: ['Derivative = 1'],
      notes: {
        objective: 'Connect activation derivatives to gradient descent without the full chain rule yet.',
        prereq: 'Ch 22–25: ∂ℓ/∂w = 2(ŷ − y)·x for one sample with squared loss.',
        explain: 'The output depends on w through z: change w → z changes by x per unit → the output changes by f′(z) per unit of z. With the identity the middle factor is 1, so it was invisible.',
        math: 'ℓ = (ŷ − y)², ŷ = f(z), z = wx + b. Then ∂ℓ/∂w = 2(ŷ − y) · f′(z) · x. Part 7 derives this properly with the chain rule. For the bias the last factor is 1 instead of x.',
        mistakes: 'Thinking the activation adds a separate gradient. It multiplies the existing one.',
        expect: 'For a sigmoid neuron the middle factor will be at most 0.25 (Ch 29); for ReLU it is 0 or 1 (Ch 31).',
        ask: 'If f′(z) were 0, what would gradient descent do to w? (Nothing — the update would be 0.)',
        next: 'Experiment with a full neuron.',
      },
    },
  }));

  /* 9 ─ activation explorer: neuron + identity */
  Deck.slide({
    id: 'c27-09', type: 'interactive-calculator', tag: 'Try it', title: 'Activation explorer: a linear neuron',
    objective: 'Explore how x, w and b set z, and how the identity passes z to the output with slope 1.',
    concepts: ['Identity function f(z)=z', 'Derivative = 1'],
    html: P5.explorerHtml({ id: 'c27-09' }),
    mount(body, ctx) {
      P5.explorerMount(body, ctx, {
        act: 'identity',
        gf: { x: [-60, 80], y: [-60, 80], xticks: [-60, -40, -20, 0, 20, 40, 60, 80], yticks: [-60, -20, 20, 60] },
        gd: { x: [-60, 80], xticks: [-60, -40, -20, 0, 20, 40, 60, 80] },
        inputs: [
          { key: 'x', name: 'Size <i>x</i>', min: 0, max: 30, step: 1, value: H.x, color: 'input' },
          { key: 'w', name: 'Weight <i>w</i>', min: -2, max: 3, step: 0.1, value: H.w, color: 'weight' },
          { key: 'b', name: 'Bias <i>b</i>', min: -20, max: 20, step: 1, value: H.b, color: 'bias' },
        ],
        zOf: (v) => NN.network.forward({ layers: [{ W: [[v.w]], b: [v.b], act: 'identity' }] }, [[v.x]]).Z[0][0][0],
        extra: (v, z) => `ŷ = <b class="c-pred">${f2(A.identity.f(z))}</b> ₹ lakh`,
      });
    },
    notes: {
      objective: 'A live neuron: inputs on the right, the activation and its slope on the left.',
      explain: 'z is computed by the network engine from x, w and b. The teal dot sits on f(z) = z; the dashed orange line is the tangent (slope f′(z)); the lower graph shows f′(z) = 1 wherever z is.',
      experiments: [`Default (5, 2, 10): z = ${Z}, ŷ = ${Z}.`, 'x = 12: z = 34 (Ravi’s first customer, ₹34 lakh).', 'w = −2: z = 0, ŷ = 0 — a negative weight cancels the bias here.', 'Drag anything: f′ never moves off 1.'],
      ask: 'Can any setting make the slope differ from 1? (No.)',
      next: 'Where does the identity belong?',
    },
  });

  /* 10 ─ where it belongs: regression outputs */
  Deck.slide({
    id: 'c27-10', type: 'concept', title: 'Use it where the answer is any number',
    objective: 'Explain why a regression output (a price) needs an unbounded, identity output activation.',
    concepts: ['Use in regression output layers'],
    html: `
    <div class="row" style="gap:60px">
      <div class="col card">
        <div class="label c-pred">Identity output</div>
        <div class="math-lg" style="margin:6px 0 10px">\\(\\ca{f}(${Z}) = \\cy{${Z}}\\)</div>
        <p class="lead" style="margin:0">Price ₹${Z} lakh. Any price is reachable.</p>
      </div>
      <div class="col card" data-step="1">
        <div class="label c-loss">An activation that never goes above 1</div>
        <div class="math-lg" style="margin:6px 0 10px">\\(${Z} \\;\\to\\; \\approx \\cy{1}\\)</div>
        <p class="lead" style="margin:0">Output “1”. It can never say ₹${Z} lakh.</p>
      </div>
    </div>
    <div class="statement" data-step="2" style="margin-top:46px">When the answer is a number like a price, the output neuron uses the identity: it must be free to take any value.</div>`,
    notes: {
      objective: 'The first rule of choosing activations: match the output’s range to the target’s range.',
      explain: `Left: the identity can output ${Z}. Right (step 1): an S-shaped activation capped at 1 (the sigmoid, Chapter 29) turns ${Z} into ≈ ${S.fmt(E.squashed, 9)} — it can never say "₹${Z} lakh" unless we rescale the target.`,
      why: 'House prices, temperatures, distances: any real-valued target → identity output. Yes/no probabilities → sigmoid (Ch 29). Several classes → softmax (Ch 33).',
      math: 'Output range of the identity: (−∞, ∞). Target range of prices: (0, ∞) in practice; the identity covers it.',
      mistakes: 'Squashing a price output and then reading it in ₹ lakh.',
      next: 'And where it does NOT belong.',
    },
  });

  /* 11 ─ limitation in hidden layers */
  Deck.slide({
    id: 'c27-11', valign: 'center', type: 'concept', title: 'Not between layers',
    objective: 'Recall that identity activations in hidden layers make the network collapse to one affine layer.',
    concepts: ['Limitations'],
    html: `
    <div class="math-lg" style="text-align:center;margin-top:20px">\\(\\cw{3}\\,\\ca{f}(\\cw{2}\\cx{x} \\cb{+ 1}) \\cb{+ 4} \\;=\\; \\cw{${ST.w}}\\cx{x} \\cb{+ ${ST.b}}\\quad\\text{when } \\ca{f}(z) = z\\)</div>
    <div class="row" style="gap:60px;margin-top:56px" >
      <div class="col" data-step="1"><div class="pt c-pred"><div class="ic">✓</div><div><div class="h">Output layer</div><div class="d">identity for prices and other numbers</div></div></div></div>
      <div class="col" data-step="2"><div class="pt c-loss"><div class="ic">✗</div><div><div class="h">Hidden layers</div><div class="d">identity makes depth pointless (Ch 26)</div></div></div></div>
    </div>
    <div class="statement" data-step="3" style="margin-top:50px">Hidden layers need a nonlinear activation. The next chapters build them.</div>`,
    notes: {
      objective: 'Place the identity correctly in a network.',
      explain: `Chapter 26’s stack: two identity neurons 2x + 1 then 3h + 4 equal one neuron ${ST.w}x + ${ST.b}. Step 1: at the output the identity is right. Step 2: between layers it wastes the layer.`,
      why: 'This is the whole motivation for Chapters 28–34: replace f in hidden neurons by functions that bend.',
      ask: 'A network for house prices has 3 hidden layers and 1 output. Which layers should use the identity? (Only the output.)',
      next: 'A common misunderstanding.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does a linear output make the network linear?',
    myth: 'If the output neuron uses the identity, the whole network can only draw straight lines.',
    fact: 'The bends come from the <b>hidden</b> activations. A linear output just adds them up — like Chapter 26’s two-bend model.',
    why: 'Chapter 26: \\(\\hat y = 18 + 5h_1 + 3h_2\\) has an identity output, yet it follows the distance curve because \\(h_1\\) and \\(h_2\\) bend.',
    spec: {
      id: 'c27-12', objective: 'Separate the role of the output activation from the hidden activations.',
      notes: {
        explain: 'Belief, fact (step 1), evidence (step 2).',
        math: 'Network output = identity(Σ vⱼ·hⱼ + c) with hⱼ = g(zⱼ) nonlinear. A weighted sum of bent functions is bent.',
        ask: 'What would make that network a straight line? (Identity in the hidden layer too.)',
        next: 'Check.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  Deck.slide(T.check({
    question: `A neuron with the linear activation has \\(\\cx{x} = ${K.x}\\), \\(\\cw{w} = ${S.fmt(K.w)}\\), \\(\\cb{b} = ${K.b}\\).<br>Find \\(z\\), the output \\(\\ca{a}\\), and \\(\\ca{f'}(z)\\).`,
    prompt: 'First the weighted sum z = wx + b, then the activation f(z) = z, then its slope.',
    answer: `<div class="math-md" style="line-height:1.7">\\(z = (${S.fmt(K.w)}) \\times ${K.x} + ${K.b} = ${S.fmt(K.w * K.x)} + ${K.b} = ${KZ}\\)<br>\\(\\ca{a} = \\ca{f}(${KZ}) = \\cy{${A.identity.f(KZ)}}\\)<br>\\(\\ca{f'}(${KZ}) = \\cg{${A.identity.df(KZ)}}\\) <span class="small muted">(the slope is 1 for every z)</span></div>`,
    spec: {
      id: 'c27-13', objective: 'Compute a linear-activation neuron’s output and derivative with a negative weight.',
      notes: {
        explain: 'Negative weight, bracketed in the substitution (house style).',
        expect: `z = ${KZ}, a = ${KZ}, f′ = 1.`,
        mistakes: '−1.5 × 4 = 6 (sign); f′(2) = 2 (confusing the slope with the value).',
        next: 'New words.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['the weighted sum plus bias', 'pre-activation', 'z = wx + b', '', 'Ch 09, this chapter'],
      ['the step after the sum', 'activation function', 'f', 'c-act', 'this chapter'],
      ['what the neuron outputs', 'activation', 'a = f(z)', 'c-act', 'this chapter'],
      ['“change nothing”', 'identity / linear activation', 'f(z) = z', 'c-act', 'this chapter'],
      ['how fast the output moves with z', 'derivative of the activation', 'f′(z)', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c27-14', objective: 'Map story phrases to activation terminology and symbols.',
      notes: { explain: 'One row per click.', math: 'In multi-layer networks a = f(z) is computed for every neuron; the output layer’s a is ŷ.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 27 in four takeaways',
    lines: [
      { h: 'f(z) = z', d: `f(${Z}) = ${Z}: the identity changes nothing`, c: 'act' },
      { h: 'Slope 1 everywhere', d: 'f′(z) = 1, a hidden factor in every gradient', c: 'grad' },
      { h: 'Two stages', d: 'z = wx + b, then a = f(z)', c: 'weight' },
      { h: 'Outputs, not hidden layers', d: 'prices need it; depth needs something else', c: 'pred' },
    ],
    next: { num: 28, title: 'Step activation and the perceptron', text: 'Ravi’s next question is yes or no: will this house sell within 30 days? The first nonlinear activation answers it.' },
    spec: {
      id: 'c27-15', objective: 'Consolidate the chapter and preview Chapter 28.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Where in a price-predicting network does the identity belong?" (The output layer.)', next: 'Chapter 28: the step function — the first activation that bends, historically the first neuron model (the perceptron).' },
    },
  }));
})();
