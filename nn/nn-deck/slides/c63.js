/* ===========================================================
   Chapter 63 — Regression                     (Part 9 · CORE)
   Story: Ravi's network is trained, layer by layer, gradient by gradient. Back to his original job —
   a price, a number on a scale. What must the LAST layer do, and how do we judge its answers?
   Numbers: NN.ex.p09.ch63 (the 2-2-1 network's output neuron; seeded case-study stages 2, 3, 4).
   Sequence: why → meaning → visual → manual → formula → experiment → connection.
   =========================================================== */
(function () {
  const E = NN.ex.p09.ch63, S = NN.scalar, Lo = NN.loss, P9 = NN.part09, C = Plot.C;
  const f2 = (v) => S.fmt(v, 2), f1 = (v) => S.fmt(v, 1);
  const O = E.out;

  Deck.chapter({ id: 'c63', part: 9, num: 63, title: 'Regression', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 63, part: 9, partTitle: 'Output layers and loss selection', chapterTitle: 'Regression', questionStep: 1,
    question: 'The network is trained. What must its last neuron do to give Ravi a price?',
    spec: {
      id: 'c63-01', objective: 'Pose the chapter question: what output layer and loss does a price prediction need?',
      notes: {
        explain: 'Parts 6–8 built the machinery: layers, backpropagation, optimizers. Part 9 asks what sits at the END of the network. It depends on the kind of answer we want. Today: a number on a scale — Ravi’s original task.',
        prereq: 'Chapter 02 (regression versus classification), Chapter 27 (linear activation), Chapters 49–52 (backpropagation with squared loss).',
        ask: '"What kinds of answers might a network give?" Collect: a price, a yes/no, a category.',
        expect: 'Learners mention numbers and categories. Keep both: this part covers each.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Linear output', d: 'one identity neuron per predicted number', c: 'pred' },
      { h: 'Regression loss', d: 'MSE or MAE, and the gradient it sends back', c: 'loss' },
      { h: 'Several outputs', d: 'state the reduction: per sample or per element', c: 'act' },
      { h: 'Judge the fit', d: 'typical miss in ₹ lakh, and the residual plot', c: 'input' },
    ],
    footnote: 'Outcome: you can configure and evaluate a regression output for house prices.',
    spec: {
      id: 'c63-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Chapter 27 (identity activation), Chapter 15 (MSE, MAE, RMSE).', next: 'Back to Ravi’s network.' },
    },
  }));

  /* 3 ─ problem: what is the last neuron? */
  Deck.slide({
    id: 'c63-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s network needs a final answer',
    subtitle: 'Three features in, one price out. Hidden layers use ReLU.',
    objective: 'See that the output layer must be chosen to match the kind of answer required.',
    concepts: ['Continuous predictions'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 900 470" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Hidden layers can use any activation that trains well.</p>
        <p class="lead" data-step="2">The <b class="c-pred">output</b> must speak the language of the answer: here, <b>₹ lakh</b>.</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:20px">The task decides the output layer and the loss.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const N = UI.network(svg, [3, 4, 1], { width: 900, height: 400, x0: 190, y0: 30, r: 34, gap: 110, names: [['x₁', 'x₂', 'x₃'], ['', '', '', ''], ['?']], fs: 26 });
      ['size', 'bedrooms', 'age'].forEach((t, i) => Plot.el('text', { x: N.nodes[0][i].x - 50, y: N.nodes[0][i].y + 8, 'text-anchor': 'end', 'font-size': 24, fill: C.input[2], text: t }, svg));
      Plot.el('text', { x: N.nodes[1][0].x, y: 30, 'text-anchor': 'middle', 'font-size': 22, fill: C.act[2], 'font-weight': 600, text: 'hidden · ReLU' }, svg);
      Plot.el('text', { x: N.nodes[2][0].x, y: N.nodes[2][0].y - 52, 'text-anchor': 'middle', 'font-size': 24, fill: C.pred[2], 'font-weight': 700, text: 'price ŷ' }, svg);
      Plot.el('text', { x: N.nodes[2][0].x, y: N.nodes[2][0].y + 76, 'text-anchor': 'middle', 'font-size': 22, fill: '#4B5563', text: 'activation?' }, svg);
    },
    notes: {
      objective: 'Feel that the end of the network is a design decision.',
      explain: 'The network has 3 inputs (size, bedrooms, age — stage 3 of the case study), a hidden ReLU layer and one output neuron. Step 1: hidden activations are chosen for trainability (Part 5). Step 2: the output must produce numbers that mean ₹ lakh. Step 3: the principle of Part 9.',
      why: 'Every loss compares the output with the target. If the output cannot even reach the target’s values, no amount of training fixes it.',
      ask: 'What values can a price take? (Any positive amount, with decimals.) What could go wrong if the output neuron used sigmoid? (It could only say 0 to 1.)',
      expect: 'Learners suspect a squashing activation is wrong here. We confirm it with numbers in slide 7.',
      next: 'What "a number on a scale" really means for the output.',
    },
  });

  /* 4 ─ continuous predictions (Layout A) */
  const prices = E.acc.rows.map((r) => r.price);
  Deck.slide({
    id: 'c63-04', type: 'concept', title: 'A price can be any number on a scale',
    subtitle: 'The prices of 30 synthetic practice sales (case-study stage 3), one dot per sale.',
    objective: 'Recognise a regression target as a continuous quantity with units.',
    concepts: ['Continuous predictions'],
    html: `<svg viewBox="0 0 1420 300" style="width:100%"></svg>
      <p class="lead" data-step="1" style="text-align:center;margin:10px 0 0">Between any two prices there is another: <b>${f1(prices[0])}</b>, <b>${f1(prices[0] + 0.05)}</b>, …</p>
      <div class="takeaway" data-step="2">Regression predicts a continuous number, with its unit.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const lo = 0, hi = 80, X = (v) => 60 + (v - lo) / (hi - lo) * 1300;
      Plot.el('line', { x1: X(lo), x2: X(hi), y1: 170, y2: 170, stroke: C.navy[0], 'stroke-width': 2 }, svg);
      for (let v = 0; v <= 80; v += 10) {
        Plot.el('line', { x1: X(v), x2: X(v), y1: 162, y2: 178, stroke: C.navy[0], 'stroke-width': 2 }, svg);
        Plot.el('text', { x: X(v), y: 214, 'text-anchor': 'middle', 'font-size': 24, fill: '#4B5563', text: String(v) }, svg);
      }
      prices.forEach((p, i) => Plot.el('circle', { cx: X(p), cy: 150 - (i % 3) * 24, r: 9, fill: C.target[0], opacity: 0.85 }, svg));
      Plot.el('text', { x: X(40), y: 262, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 600, fill: '#2B2F36', text: 'Price (₹ lakh)' }, svg);
      Plot.el('text', { x: X(0), y: 50, 'font-size': 24, fill: '#4B5563', text: `${prices.length} sales · min ${f1(Math.min(...prices))} · max ${f1(Math.max(...prices))}` }, svg);
    },
    notes: {
      objective: 'Name the kind of target: continuous, with a unit.',
      explain: 'Each dot is one synthetic sale from stage 3 of the case study (rows stacked so they do not overlap). Step 1: prices are not a fixed list of options. Step 2: this is what "regression" means.',
      why: 'The output neuron must be able to produce any value in this range — and ideally beyond it, for unusual houses.',
      math: 'A regression target y ∈ ℝ (real numbers). Classification targets come from a finite set {0, 1, …, K−1} (Chapters 64–65).',
      ask: 'Is "number of bedrooms" a regression target? (It is a count. Treated as regression it may predict 2.6; treated as classes it loses the order. Usually regression, rounded.)',
      mistakes: 'Thinking regression means "straight line". Regression means a numeric target; the model can be a deep nonlinear network.',
      next: 'Which output activation allows any number?',
    },
  });

  /* 5 ─ identity output (Layout A, open composition) */
  Deck.slide(T.concept({
    title: 'The linear output: pass the number straight through',
    hero: `<div>${T.compose({
      terms: [
        { lbl: 'Weighted sum z', val: f2(O.z), c: 'z' },
        { lbl: 'Activation f(z) = z', val: 'identity', c: 'a', step: 1 },
        { lbl: 'Prediction ŷ', val: f2(O.yhat), c: 'y', step: 2 },
      ], ops: ['→', '→'], name: 'Linear (identity) output', tex: '\\cy{\\hat y} = f(z) = z', capStep: 3,
    })}</div>`,
    takeaway: 'Nothing is squashed: the output can be any real number.', takeawayStep: 4,
    spec: {
      id: 'c63-05', objective: 'State that a regression output neuron uses the identity activation, so ŷ = z.',
      subtitle: 'The last neuron of Ravi’s 2-2-1 network, house #2. Units of ₹10 lakh: 1.4 means ₹14 lakh.',
      concepts: ['Linear output'],
      notes: {
        objective: 'The output neuron of a regression network has no squashing.',
        explain: `Same 2-2-1 network as Chapters 43 and 52 (house #2). Its output weighted sum is z = ${f2(O.z)}. Step 1: the activation is the identity, f(z) = z (Chapter 27). Step 2: the prediction is ${f2(O.yhat)} — in ₹10 lakh units, ₹${f1(O.yhat * 10)} lakh. Step 3: the formula. Step 4: the takeaway.`,
        why: 'A price is unbounded in principle. The identity is the only common activation whose range is all real numbers and whose slope is 1 everywhere.',
        math: 'f(z) = z, f′(z) = 1, range (−∞, ∞). "Linear output layer" = affine map Wh + c followed by the identity.',
        ask: 'Is the whole network then linear? (No — the hidden ReLU layer makes it nonlinear; only the final step is linear.)',
        mistakes: 'Concluding that a linear output makes the network a linear model. Nonlinearity lives in the hidden layers.',
        next: 'Compute that z by hand.',
      },
    },
  }));

  /* 6 ─ output neuron by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'The output neuron, by hand',
    intro: `Hidden outputs \\(h_1 = ${f2(O.h[0])},\\ h_2 = ${f2(O.h[1])}\\); output weights \\(\\cw{v_1}, \\cw{v_2}\\); output bias \\(\\cb{c}\\). Units: ₹10 lakh.`,
    rows: [
      { lhs: '\\cy{\\hat y}', rhs: '\\cw{v_1} h_1 + \\cw{v_2} h_2 + \\cb{c}', why: 'weighted sum + bias, identity output' },
      { lhs: '', rhs: `\\cw{${f2(O.v[0])}} \\times ${f2(O.h[0])} + \\cw{${f2(O.v[1])}} \\times ${f2(O.h[1])} + \\cb{${f2(O.c)}}`, why: 'substitute' },
      { lhs: '', rhs: `${f2(O.products[0])} + ${f2(O.products[1])} + ${f2(O.c)}`, why: 'multiply' },
      { lhs: '', rhs: `\\cy{${f2(O.yhat)}}`, why: `add: ₹${f1(O.yhat * 10)} lakh; target ${f2(O.y)} (₹${f1(O.y * 10)} lakh)` },
    ],
    result: 'No activation step at the end: the weighted sum is the prediction.',
    spec: {
      id: 'c63-06', objective: 'Compute a regression output ŷ = Σ vₖhₖ + c by hand.',
      concepts: ['Linear output'],
      notes: {
        objective: 'One complete output calculation.',
        prereq: 'Chapter 43 forward propagation of the 2-2-1 network.',
        explain: `General formula → substitution → products → sum. Units: inputs are scaled (size in 1,000 sq. ft.), the target in ₹10 lakh, so ${f2(O.yhat)} means ₹${f1(O.yhat * 10)} lakh and the target ${f2(O.y)} is ₹${f1(O.y * 10)} lakh.`,
        math: 'h₁, h₂: hidden activations (ReLU outputs). v₁, v₂: output weights (purple). c: output bias (amber). ŷ: prediction (green).',
        expect: `${f2(O.products[0])} + ${f2(O.products[1])} + ${f2(O.c)} = ${f2(O.yhat)}.`,
        mistakes: 'Applying ReLU or sigmoid again at the end "because every neuron has an activation". Here the activation is the identity.',
        whiteboard: 'Draw the two hidden nodes with 1.2 and 0.6, arrows labelled 0.7 and 0.6 into the output node, +0.2 inside.',
        next: 'What would other activations have done with z = 1.4?',
      },
    },
  }));

  /* 7 ─ why not sigmoid or ReLU at the output (graph) */
  Deck.slide({
    id: 'c63-07', type: 'graph-exploration', title: 'Squashing activations cannot reach the price',
    subtitle: 'Three candidate output activations; the target is 3.0 (₹30 lakh).',
    objective: 'Explain why sigmoid cannot and ReLU should not be used as a regression output.',
    concepts: ['Linear output'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%"><tr><th>Output f(z)</th><th>at z = ${f2(O.z)}</th><th>range</th></tr>
          <tr data-step="1"><td class="c-pred b">identity</td><td>${f2(E.alt[0].a)}</td><td>all numbers</td></tr>
          <tr data-step="2"><td class="b" style="color:${C.weight[0]}">sigmoid</td><td>≈ ${f2(E.alt[2].a)}</td><td>0 to 1</td></tr>
          <tr data-step="3"><td class="b c-op">ReLU</td><td>${f2(E.alt[1].a)}</td><td>0 and up</td></tr></table>
        <p class="small" data-step="2" style="margin-top:22px">Sigmoid can never reach <b>3.0</b>.</p>
        <p class="small" data-step="3" style="margin-top:4px">ReLU outputs 0 with slope 0 when z &lt; 0: no gradient.</p>
      </div></div>
      <div class="statement" data-step="4" style="margin-top:10px">For regression, the output activation is the identity.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-3, 4], y: [-2, 4], box: [100, 50, 720, 390], xticks: [-3, -2, -1, 0, 1, 2, 3, 4], yticks: [-2, -1, 0, 1, 2, 3, 4], xlabel: 'weighted sum z', ylabel: 'output f(z)' });
      Plot.el('line', { x1: G.sx(-3), x2: G.sx(4), y1: G.sy(O.y), y2: G.sy(O.y), stroke: C.target[0], 'stroke-width': 2.5, 'stroke-dasharray': '10 7' }, G.plot);
      const sig = G.curve((z) => NN.activation.sigmoid.f(z), { stroke: C.weight[0], 'stroke-dasharray': '4 6' });
      const relu = G.curve((z) => NN.activation.relu.f(z), { stroke: C.op[0], 'stroke-width': 7, opacity: 0.45 });
      const id = G.curve((z) => z, { stroke: C.pred[0] });
      id.setAttribute('data-step', 1); sig.setAttribute('data-step', 2); relu.setAttribute('data-step', 3);
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.pred[0], label: 'identity' }, { kind: 'line', color: C.weight[0], dash: '4 6', label: 'sigmoid' }, { kind: 'line', color: C.op[0], label: 'ReLU' }, { kind: 'line', color: C.target[0], dash: '10 7', label: 'target 3' }], 20);
    },
    notes: {
      objective: 'Rule out squashing outputs for regression, with numbers.',
      explain: `Step 1 identity: ${f2(E.alt[0].a)}, slope 1. Step 2 sigmoid: σ(${f2(O.z)}) ≈ ${S.fmt(E.alt[2].a, 3)}; its curve never rises above 1, so the target 3.0 is unreachable. Step 3 ReLU: equals the identity for positive z, but for negative z it outputs 0 with slope 0 — e.g. z = −0.8 gives ${f2(E.reluNeg.a)} and gradient ${f2(E.reluNeg.slope)}: the error cannot flow back. Step 4 the rule.`,
      why: 'Training pushes the output toward the target. With sigmoid it pushes forever, saturating (σ′ → 0) while the loss stays large.',
      math: `σ′(${f2(O.z)}) = σ(1 − σ) ≈ ${S.fmt(E.alt[2].slope, 3)}, so the gradient reaching z is multiplied by about 0.16 — and smaller still as z grows.`,
      ask: 'Could we use sigmoid if we rescaled the prices to 0…1? (It can work for bounded targets, but values beyond the training range become impossible to predict. The identity on a standardised target is the standard choice.)',
      mistakes: 'Using ReLU at the output "because prices are positive". It works for positive outputs, but a neuron whose z goes negative stops learning.',
      next: 'The loss and the gradient it sends back.',
    },
  });

  /* 8 ─ loss and gradient at the output (Layout C) */
  Deck.slide(T.derive({
    title: 'The squared loss sends the error straight back',
    rows: [
      { lhs: '\\cl{\\ell}', rhs: `(\\cy{\\hat y} - \\ct{y})^2 = (\\cy{${f2(O.yhat)}} - \\ct{${f2(O.y)}})^2 = \\cl{${f2(O.loss)}}`, why: 'squared loss of this house' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}}', rhs: `2(\\cy{\\hat y} - \\ct{y}) = 2(${f2(O.yhat - O.y)}) = \\cg{${f2(O.dyhat)}}`, why: 'Chapter 49' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial z}', rhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}} \\cdot f\'(z) = \\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}} \\cdot 1', why: 'identity: slope 1' },
      { lhs: '', rhs: `\\cg{${f2(O.dyhat)}}`, why: 'the error passes through unchanged' },
    ],
    result: 'Identity output + squared loss: the gradient at z is just 2(ŷ − y).',
    spec: {
      id: 'c63-08', objective: 'Compute the loss and the output gradient ∂ℓ/∂z = 2(ŷ − y) for an identity output.',
      concepts: ['Regression losses'],
      notes: {
        objective: 'Connect the output layer to backpropagation.',
        prereq: 'Chapter 49 (∂ℓ/∂ŷ for squared loss), Chapter 50 (activation derivative in the chain).',
        explain: `Line 1: ℓ = (${f2(O.yhat)} − ${f2(O.y)})² = ${f2(O.loss)}. Line 2: 2 × (${f2(O.yhat - O.y)}) = ${f2(O.dyhat)}. Lines 3–4: multiplying by f′(z) = 1 changes nothing.`,
        why: 'This clean signal is a second reason for the identity: the gradient is proportional to the error, never shrunk by saturation.',
        math: 'ℓ: single-sample loss. Over n samples with MSE, L = (1/n) Σ ℓᵢ and ∂L/∂ŷᵢ = 2(ŷᵢ − yᵢ)/n (reduction: mean over samples).',
        expect: `ℓ = ${f2(O.loss)}; ∂ℓ/∂ŷ = ∂ℓ/∂z = ${f2(O.dyhat)}. The negative sign says: increase z.`,
        mistakes: 'Writing 2(y − ŷ): that flips the sign of every update. Inside derivatives we use ŷ − y.',
        next: 'MSE is not the only regression loss.',
      },
    },
  }));

  /* 9 ─ MSE versus MAE (comparison, Layout B) */
  const LS = E.losses;
  Deck.slide({
    id: 'c63-09', type: 'comparison-table', title: 'Two regression losses, one outlier',
    subtitle: 'Errors ŷ − y in ₹ lakh for four houses, then a fifth badly mispriced house.',
    objective: 'Compare MSE and MAE on the same errors and explain their sensitivity to outliers.',
    concepts: ['Regression losses'],
    html: `<div class="row" style="gap:56px">
      <div class="col card" style="padding:30px 34px">
        <div class="label">Four houses</div>
        <div class="math-md" style="margin:10px 0 22px">\\(\\text{errors}\\ \\ ${LS.errs.join(',\\ ')}\\)</div>
        <div class="math-md">\\(\\text{MAE} = \\dfrac{2+1+1+2}{4} = \\cl{${S.fmt(LS.mae)}}\\)</div>
        <div class="math-md" style="margin-top:22px">\\(\\text{MSE} = \\dfrac{4+1+1+4}{4} = \\cl{${S.fmt(LS.mse)}}\\)</div>
        <p class="small muted" style="margin-top:14px">MAE: average size of the misses. MSE: average of the squared misses.</p>
      </div>
      <div class="col card" data-step="1" style="padding:30px 34px">
        <div class="label">Plus one outlier: 15</div>
        <div class="math-md" style="margin:10px 0 22px">\\(\\text{errors}\\ \\ ${LS.withOut.join(',\\ ')}\\)</div>
        <div class="math-md">\\(\\text{MAE} = \\dfrac{6+15}{5} = \\cl{${S.fmt(LS.maeOut)}}\\)<span class="small muted" style="margin-left:24px">${S.fmt(LS.maeOut / LS.mae, 1)} times larger</span></div>
        <div class="math-md" style="margin-top:22px">\\(\\text{MSE} = \\dfrac{10+225}{5} = \\cl{${S.fmt(LS.mseOut)}}\\)<span class="small muted" style="margin-left:24px">${S.fmt(LS.mseOut / LS.mse, 1)} times larger</span></div>
      </div></div>
      <div class="statement" data-step="2" style="margin-top:40px">MSE punishes large misses hardest. MAE treats every lakh alike.</div>`,
    notes: {
      objective: 'Choose a regression loss knowingly.',
      explain: `Left: MAE = (2+1+1+2)/4 = ${S.fmt(LS.mae)}, MSE = (4+1+1+4)/4 = ${S.fmt(LS.mse)}. Step 1: one mispriced house with error 15: MAE = 21/5 = ${S.fmt(LS.maeOut)}; MSE = (10 + 225)/5 = ${S.fmt(LS.mseOut)}. The outlier dominates MSE.`,
      why: 'The loss decides what "good" means. With MSE, the training spends most effort on the few largest errors.',
      math: 'Gradients at the output (mean over n): MSE → 2(ŷᵢ − yᵢ)/n, proportional to the error. MAE → sign(ŷᵢ − yᵢ)/n, the same size for every sample (undefined at exactly 0; a value is chosen by convention, as with ReLU). Huber loss blends the two: squared for small errors, absolute for large ones.',
      expect: `MAE 1.5 → 4.2 (×2.8). MSE 2.5 → 47 (×18.8).`,
      ask: 'Ravi’s data contains one data-entry error (a price typed ten times too large). Which loss would you rather train with? (MAE or Huber — or better, fix the data.)',
      mistakes: 'Treating MSE as "the" regression loss. It is the default because it is smooth and matches Gaussian noise, not because it is always best.',
      next: 'What if Ravi wants two numbers per house?',
    },
  });

  /* 10 ─ multiple outputs (architecture) */
  Deck.slide({
    id: 'c63-10', type: 'architecture-diagram', scene: 'Scene 2', title: 'Two numbers per house: two linear outputs',
    subtitle: 'Ravi’s manager also wants the expected monthly rent.',
    objective: 'Configure a regression output layer with one identity unit per predicted quantity.',
    concepts: ['Linear output', 'Continuous predictions'],
    html: `<svg viewBox="0 0 1420 470" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:6px">K numbers to predict → K identity units, each with its own unit.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const N = UI.network(svg, [3, 4, 2], { width: 1100, height: 420, x0: 260, y0: 20, r: 36, gap: 115, names: [['x₁', 'x₂', 'x₃'], ['', '', '', ''], ['ŷ₁', 'ŷ₂']], fs: 26 });
      ['size', 'bedrooms', 'age'].forEach((t, i) => Plot.el('text', { x: N.nodes[0][i].x - 52, y: N.nodes[0][i].y + 8, 'text-anchor': 'end', 'font-size': 24, fill: C.input[2], text: t }, svg));
      const g = Plot.el('g', { 'data-step': 1 }, svg);
      [['price', '₹ lakh'], ['monthly rent', '₹ thousand']].forEach(([a, u], k) => {
        Plot.el('text', { x: N.nodes[2][k].x + 56, y: N.nodes[2][k].y - 4, 'font-size': 26, 'font-weight': 700, fill: C.pred[2], text: a }, g);
        Plot.el('text', { x: N.nodes[2][k].x + 56, y: N.nodes[2][k].y + 26, 'font-size': 22, fill: '#4B5563', text: `identity · ${u}` }, g);
      });
    },
    notes: {
      objective: 'Several regression targets share one network.',
      explain: 'The hidden layer is shared; the output layer has two units. Step 1: each output is an identity unit with its own unit of measurement. Step 2: the rule.',
      why: 'Price and rent depend on the same features; sharing hidden features is efficient and often more accurate than two separate networks.',
      math: 'Output layer W⁽²⁾ is 4 × 2, bias c has 2 entries. Ŷ is n × 2 (samples × outputs), matching the course orientation.',
      ask: 'Do the two outputs need the same scale? (No — but very different scales make one dominate the loss; standardising targets helps, Chapter 59.)',
      next: 'One loss for two outputs: the reduction must be stated.',
    },
  });

  /* 11 ─ reductions with two outputs (Layout C) */
  const MU = E.multi;
  Deck.slide(T.derive({
    title: 'Two outputs: say how the loss is averaged',
    intro: `Errors \\(\\cy{\\hat y}-\\ct{y}\\) for n = ${MU.n} houses, K = ${MU.K} outputs: house 1 \\((${MU.E[0].map(S.fmt).join(', ')})\\), house 2 \\((${MU.E[1].map(S.fmt).join(', ')})\\).`,
    rows: [
      { lhs: '\\cl{\\ell_i}', rhs: '\\textstyle\\sum_{k} (\\cy{\\hat y_{ik}} - \\ct{y_{ik}})^2', why: 'sum over outputs, per house' },
      { lhs: '', rhs: `${S.fmt(MU.E[0][0])}^2 + ${S.fmt(MU.E[0][1])}^2 = ${MU.perSample[0]},\\quad (${S.fmt(MU.E[1][0])})^2 + ${S.fmt(MU.E[1][1])}^2 = ${MU.perSample[1]}`, why: 'house 1, house 2' },
      { lhs: '\\cl{L}', rhs: `\\dfrac{1}{n}\\textstyle\\sum_i \\cl{\\ell_i} = \\dfrac{${MU.perSample[0]} + ${MU.perSample[1]}}{${MU.n}} = \\cl{${S.fmt(MU.sampleMean)}}`, why: 'average over the 2 houses (the usual choice)' },
      { lhs: '\\cl{L_{\\text{elem}}}', rhs: `\\dfrac{1}{nK}\\textstyle\\sum_i\\sum_k (\\cy{\\hat y_{ik}} - \\ct{y_{ik}})^2 = \\dfrac{${MU.perSample[0] + MU.perSample[1]}}{${MU.n * MU.K}} = \\cl{${S.fmt(MU.elementMean)}}`, why: 'average over all 4 numbers' },
    ],
    result: 'Same errors, two losses differing by the factor K. State which one you use.',
    spec: {
      id: 'c63-11', objective: 'Compute the sample-mean and element-mean squared loss for a two-output regression.',
      concepts: ['Regression losses'],
      notes: {
        objective: 'Never leave the reduction implicit.',
        explain: `Predictions (price, rent) = (41, 14) and (30, 9); targets (40, 12) and (33, 9). Per-house sums ${MU.perSample.join(' and ')}. Mean over samples: ${S.fmt(MU.sampleMean)}. Mean over all four numbers: ${S.fmt(MU.elementMean)}. Only the second is "element-wise MSE".`,
        why: 'The two differ by K, so the gradients differ by K too: ∂L/∂ŷᵢₖ = 2(ŷᵢₖ − yᵢₖ)/n versus 2(ŷᵢₖ − yᵢₖ)/(nK). A learning rate tuned for one is K times too large or small for the other.',
        math: 'i indexes houses (1…n), k indexes outputs (1…K). Computed by NN.network.loss with reduction "sample-mean" (default) and "element-mean". With K = 1 both agree.',
        expect: `L = ${S.fmt(MU.sampleMean)}; L_elem = ${S.fmt(MU.elementMean)}. Output gradients for house 1: (1, 2) with the sample mean, (0.5, 1) with the element mean.`,
        mistakes: 'Calling the sample-mean sum "MSE" without qualification. With two outputs it is twice the element-wise MSE.',
        next: 'How good are the predictions? Measures a person can read.',
      },
    },
  }));

  /* 12 ─ accuracy in ₹ lakh (Layout B) */
  const AC = E.acc, AR = AC.report;
  Deck.slide({
    id: 'c63-12', type: 'data-table', title: 'How far off, in lakh?',
    subtitle: 'A straight-line formula in size, bedrooms and age, fitted to the 30 synthetic stage-3 houses.',
    objective: 'Report regression accuracy as MAE and RMSE in the target’s unit.',
    concepts: ['Prediction accuracy'],
    html: `<div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.25"><table class="data" style="width:100%"><tr><th>House</th><th>Actual y<span class="unit">₹ lakh</span></th><th>Predicted ŷ<span class="unit">₹ lakh</span></th><th>Residual r<span class="unit">₹ lakh</span></th></tr>
        ${AC.rows.slice(0, 5).map((r, i) => `<tr><td>${i + 1}</td><td>${S.fmt(r.price, 1, false)}</td><td class="c-pred">${S.fmt(AC.yhat[i], 1, false)}</td><td class="c-loss">${S.fmt(AR.residuals[i], 1, false)}</td></tr>`).join('')}
        <tr><td colspan="4" class="small muted" style="text-align:left">… ${AC.rows.length - 5} more houses</td></tr></table></div>
      <div class="col">
        <div data-step="1"><div class="label">Mean absolute error</div><div style="font-size:64px;font-weight:700;color:var(--loss)">${f2(AR.mae)} <span class="small muted">lakh</span></div><div class="small muted">the average size of a miss</div></div>
        <div data-step="2" style="margin-top:26px"><div class="label">Root mean squared error</div><div style="font-size:64px;font-weight:700;color:var(--loss)">${f2(AR.rmse)} <span class="small muted">lakh</span></div><div class="small muted">√MSE: big misses count more</div></div>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:20px">A typical quote is off by about ₹2 lakh.</div>`,
    notes: {
      objective: 'Translate a loss into a sentence Ravi can say to a client.',
      explain: `Five of the 30 houses are shown (r = y − ŷ, actual minus predicted). Step 1: MAE = ${f2(AR.mae)} lakh, the average size of a miss. Step 2: RMSE = √MSE = ${f2(AR.rmse)} lakh, same unit, weighted toward large misses. Step 3: the client sentence.`,
      why: 'MSE is in lakh² — hard to interpret. MAE and RMSE are in lakh. RMSE ≥ MAE always; a big gap means a few large misses.',
      math: `Model fitted by least squares on all three features: ŷ = ${f2(AC.model.w[0])}·size + ${f2(AC.model.w[1])}·bedrooms ${S.fmtTerm(AC.model.w[2], 2)}·age ${S.fmtTerm(AC.model.b, 2)}. (An affine model is a network with one identity output and no hidden layer.) The data were generated with noise σ = 3, so an RMSE near 3 or a bit below is about as good as possible on these houses.`,
      expect: `MAE ≈ ${f2(AR.mae)}, RMSE ≈ ${f2(AR.rmse)} lakh; the mean residual is 0 (to rounding) for a least-squares fit with a bias.`,
      ask: 'Is this accuracy on houses the model has not seen? (No — these are its training houses. Chapter 68 fixes that.)',
      mistakes: 'Reporting MSE to a client in "lakh". Its unit is lakh squared.',
      next: 'A single number hides patterns. Look at the residuals.',
    },
  });

  /* 13 ─ residual analysis (Layout B, two graphs) */
  const CV = E.curve;
  Deck.slide({
    id: 'c63-13', type: 'graph-exploration', title: 'Residuals with a pattern mean a missing shape',
    subtitle: 'A straight line fitted to the curved stage-4 data (price versus distance to the centre).',
    objective: 'Read a residual plot: a systematic pattern means the model misses part of the relationship.',
    concepts: ['Residual analysis'],
    html: `<div class="row" style="gap:30px">
      <div class="col"><svg class="a" viewBox="0 0 700 480" style="width:100%"></svg></div>
      <div class="col" data-step="1"><svg class="r" viewBox="0 0 700 480" style="width:100%"></svg></div></div>
      <div class="statement" data-step="2" style="margin-top:6px">Good residuals look like noise around 0. A U-shape means a curve was missed.</div>`,
    mount(body) {
      const A = Plot.graph(body.querySelector('.a'), { x: [0, 25], y: [0, 100], box: [100, 50, 560, 330], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 20, 40, 60, 80, 100], xlabel: 'Distance (km)', ylabel: 'Price (₹ lakh)' });
      A.line(CV.model.w[0], CV.model.b, { stroke: C.pred[0] });
      CV.rows.forEach((r) => Plot.target(A, r.distance, r.price, null, 7));
      Plot.legend(body.querySelector('.a'), 110, 22, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], label: 'fitted line' }], 20);
      const svg = body.querySelector('.r');
      const R = Plot.graph(svg, { x: [0, 25], y: [-30, 30], box: [100, 50, 560, 330], xticks: [0, 5, 10, 15, 20, 25], yticks: [-30, -15, 0, 15, 30], xlabel: 'Distance (km)', ylabel: 'Residual y − ŷ' });
      CV.rows.forEach((r, i) => { const v = CV.report.residuals[i]; Plot.el('line', { x1: R.sx(r.distance), x2: R.sx(r.distance), y1: R.sy(0), y2: R.sy(v), stroke: C.loss[0], 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, R.plot); Plot.el('circle', { cx: R.sx(r.distance), cy: R.sy(v), r: 6, fill: C.loss[0] }, R.plot); });
      Plot.legend(svg, 110, 22, [{ kind: 'residual', label: 'residual r = y − ŷ' }], 20);
    },
    notes: {
      objective: 'Use the residual plot as a diagnostic.',
      explain: `Left: the stage-4 synthetic sales follow a curve (price = 15 + 80·e^(−d/6) + noise); the least-squares line (ŷ = ${f2(CV.model.w[0])}·d ${S.fmtTerm(CV.model.b, 2)}) cuts through it. Step 1: residuals against distance: positive near the centre, negative in the middle, positive far out — a U. Step 2: the rule.`,
      why: 'MSE alone (here ' + f2(CV.report.mse) + ') cannot tell noise from a missing shape. A pattern in the residuals says "the model is too simple" — Chapter 69 calls it underfitting.',
      math: `RMSE of the line ≈ ${f2(CV.report.rmse)} lakh, while the noise was σ = 3: the extra error is systematic.`,
      ask: 'What would the residual plot of a perfect model look like? (Random scatter of about ±3 around 0, no trend, same spread everywhere.)',
      mistakes: 'Judging fit only from the data plot; patterns are much easier to see once the trend is removed.',
      next: 'Try it: change the line and watch the residuals.',
    },
  });

  /* 14 ─ residual explorer (Layout D) */
  const EX = E.explorer;
  Deck.slide({
    id: 'c63-14', type: 'interactive-calculator', tag: 'Try it', title: 'Residual explorer',
    subtitle: 'Stage 2: 20 synthetic noisy sales. Move the line; read the residuals.',
    objective: 'Relate a line’s slope and intercept to the pattern of its residuals and its MAE and RMSE.',
    concepts: ['Residual analysis', 'Prediction accuracy'],
    html: `<div class="row" style="gap:40px">
      <div style="flex:1.45"><svg class="g" viewBox="0 0 860 330" style="width:100%"></svg><svg class="r" viewBox="0 0 860 210" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <div class="eq" style="font-size:28px;margin:12px 0 4px"></div>
        <div style="margin-top:10px"><div class="label">Prediction for size ${EX.probe} (${EX.probe * 100} sq. ft.)</div><div class="pr" style="font-size:44px;font-weight:700;color:var(--pred)"></div></div>
        <div style="margin-top:6px"><div class="label">MAE · RMSE (₹ lakh)</div><div class="ml" style="font-size:44px;font-weight:700;color:var(--loss)"></div></div>
        <p class="note fb" style="margin:8px 0 0"></p>
        <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const g = body.querySelector('.g'), rs = body.querySelector('.r');
      const G = Plot.graph(g, { x: [0, 32], y: [0, 80], box: [100, 40, 730, 230], xticks: [0, 8, 16, 24, 32], yticks: [0, 20, 40, 60, 80], xlabel: 'Size (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      const R = Plot.graph(rs, { x: [0, 32], y: [-20, 20], box: [100, 14, 730, 150], xticks: [], yticks: [-20, 0, 20], ylabel: 'y − ŷ (lakh)' });
      const line = G.line(EX.start.w, EX.start.b, { stroke: C.pred[0] });
      const gm = G.layer(), gr = R.layer();
      EX.rows.forEach((r) => Plot.target(G, r.size, r.price, null, 7));
      const sticks = EX.rows.map(() => Plot.el('line', { stroke: C.loss[0], 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, gr));
      const dots = EX.rows.map(() => Plot.el('circle', { r: 6, fill: C.loss[0] }, gr));
      const preds = EX.rows.map(() => Plot.pred(G, 0, 0, gm, 7));
      const offs = R.layer(R.over);
      Plot.legend(g, 110, 18, [{ kind: 'target', label: 'sale y' }, { kind: 'pred', label: 'ŷ' }, { kind: 'line', color: C.pred[0], label: 'line' }], 19);
      const X = EX.rows.map((r) => r.size), Y = EX.rows.map((r) => r.price);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight w', hint: 'slope, ₹ lakh per 100 sq. ft.', min: 0, max: 4, step: 0.05, value: EX.start.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', hint: 'intercept, ₹ lakh', min: -20, max: 40, step: 0.5, value: EX.start.b, color: 'bias', decimals: 2 },
      ], ctx, ({ w, b }) => {
        const yhat = X.map((x) => w * x + b), rep = P9.regressionReport(Y, yhat);
        G.setLine(line, w, b);
        offs.innerHTML = '';
        EX.rows.forEach((r, i) => {
          Plot.movePred(preds[i], G, r.size, yhat[i], 7);
          const v = rep.residuals[i];
          Object.entries({ x1: R.sx(r.size), x2: R.sx(r.size), y1: R.sy(0), y2: R.sy(v) }).forEach(([k, val]) => sticks[i].setAttribute(k, val));
          dots[i].setAttribute('cx', R.sx(r.size)); dots[i].setAttribute('cy', R.sy(v));
        });
        const out = rep.residuals.filter((v) => Math.abs(v) > 20).length;
        body.querySelector('.eq').innerHTML = `ŷ = <span class="w">${f2(w)}</span> × size <span class="b">${S.fmtTerm(b, 2)}</span>`;
        body.querySelector('.pr').textContent = `${f2(w * EX.probe + b)} lakh`;
        body.querySelector('.ml').textContent = `${f2(rep.mae)} · ${f2(rep.rmse)}`;
        const slopeTrend = NN.part09.fitAffine(EX.rows.map((r, i) => ({ size: r.size, price: rep.residuals[i] })), ['size']).w[0];
        body.querySelector('.fb').textContent = (out ? `${out} residual(s) beyond ±20 (clipped). ` : '') + (Math.abs(slopeTrend) > 0.15 ? `Residuals trend ${slopeTrend > 0 ? 'upward' : 'downward'}: the slope is ${slopeTrend > 0 ? 'too small' : 'too large'}.`
          : Math.abs(rep.meanResidual) > 1 ? `Residuals sit ${rep.meanResidual > 0 ? 'above' : 'below'} 0: the line is too ${rep.meanResidual > 0 ? 'low' : 'high'}.` : 'No trend, centred on 0: only noise is left.') + ` Mean residual ${f2(rep.meanResidual)}.`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See residual patterns respond to the two parameters.',
      explain: 'Top: the 20 stage-2 synthetic sales (price = 2·size + 10 + noise, σ = 4) and your line. Bottom: residuals r = y − ŷ for each house. The card shows the line’s formula, its prediction for size 20 (green), MAE · RMSE (red) and a feedback line that names the residual pattern and the mean residual — all computed live.',
      experiments: [
        `Start (w = 1.5, b = 10): residuals rise to the right — the slope is too small.`,
        `Set w = 2, b = 10 (the generating rule): no trend, mean residual near 0, RMSE close to the noise level 4.`,
        `Least-squares best: w ≈ ${f2(EX.best.w[0])}, b ≈ ${f2(EX.best.b)}. Type them in: the lowest RMSE, mean residual 0.`,
        'Keep w = 2 and set b = 20: every residual drops by 10 — a shift, no trend.',
        'Set w = 4: residuals fall far below −20; the feedback reports the clipped ones (the residual axis is clipped; values are still computed exactly).',
      ],
      why: 'A trend in residuals means a wrong slope; an offset means a wrong intercept; a curve means a wrong shape. This is how practitioners debug regression models.',
      ask: 'Why does the best line not have zero RMSE? (The noise σ = 4 cannot be predicted from size.)',
      mistakes: 'Chasing zero residuals. The noise floor is real; a model that removes it has memorised (Chapter 69).',
      next: 'A common shortcut that breaks regression outputs.',
    },
  });

  /* 15 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Should the output squash prices into a “safe” range?',
    myth: 'Put a sigmoid on the output so the network never predicts absurd prices.',
    fact: 'Use the <b>identity</b> output. Scale the <b>target</b> instead (e.g. ₹10 lakh units, or standardise), and undo the scaling after predicting.',
    why: 'A squashed output cannot reach targets outside its range and saturates while it tries: the gradient fades exactly when the error is largest.',
    spec: {
      id: 'c63-15', objective: 'Reject squashing output activations for regression; scale targets instead.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: `At z = ${f2(O.z)}, σ′ ≈ ${S.fmt(E.alt[2].slope, 3)}; at z = 5, σ′ ≈ ${S.fmt(NN.activation.sigmoid.df(5), 4)}. The gradient reaching the output shrinks by these factors.`,
        ask: 'When is a bounded output acceptable? (When the target itself is bounded, e.g. a percentage in [0, 1] — and even then many practitioners keep the identity and clip predictions.)',
        mistakes: 'Scaling the target for training and forgetting to unscale the predictions: "the house costs 3.2".',
        next: 'Check yourself.',
      },
    },
  }));

  /* 16 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `An output neuron receives hidden activations \\(h = (${K.h.join(', ')})\\) with weights \\(\\cw{v} = (${K.v.map(S.fmt).join(', ')})\\) and bias \\(\\cb{c} = ${K.c}\\). Identity output, target \\(\\ct{y} = ${K.y}\\).
      <p style="margin-top:16px">Find \\(\\cy{\\hat y}\\), the squared loss \\(\\cl{\\ell}\\) and \\(\\partial \\cl{\\ell}/\\partial z\\).</p>`,
    answer: `<div class="math-md" style="line-height:2">\\(\\cy{\\hat y} = \\cw{3}\\times 2 + (\\cw{-1})\\times 1 + \\cb{4} = \\cy{${S.fmt(K.res.yhat)}}\\)<br>\\(\\cl{\\ell} = (9 - 10)^2 = \\cl{${S.fmt(K.res.loss)}}\\)<br>\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial z} = 2(9 - 10)\\times 1 = \\cg{${S.fmt(K.res.dyhat)}}\\)</div>`,
    spec: {
      id: 'c63-16', objective: 'Compute an identity output, its squared loss and the output gradient.',
      notes: {
        explain: 'Transfer: the same three steps with new numbers.',
        expect: `ŷ = ${K.res.yhat}; ℓ = ${K.res.loss}; ∂ℓ/∂z = ${K.res.dyhat}.`,
        mistakes: 'Writing +1 instead of −1 for the second product; applying ReLU to 9; forgetting the factor 2.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 17 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['a price, any amount', 'continuous target (regression)', 'y ∈ ℝ', '', 'this chapter'],
      ['the last neuron passes its sum on', 'linear (identity) output', 'ŷ = z', 'c-pred', 'this chapter'],
      ['how far off, on average', 'MAE, RMSE (in ₹ lakh)', '(1/n)Σ|r|, √MSE', 'c-loss', 'Chapter 15'],
      ['price and rent together', 'multi-output regression', 'ŷᵢₖ, k = 1…K', 'c-pred', 'this chapter'],
      ['leftover after predicting', 'residual, residual plot', 'r = y − ŷ', 'c-loss', 'Chapter 14'],
    ],
    spec: {
      id: 'c63-17', objective: 'Map story words to regression-output terms and symbols.',
      notes: { explain: 'One row per click. "Linear output" means identity activation on an affine sum.', next: 'Summary.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 63 in four takeaways',
    lines: [
      { h: 'Identity output', d: 'ŷ = z: any value, slope 1', c: 'pred' },
      { h: 'MSE or MAE', d: 'gradient 2(ŷ − y) passes straight back', c: 'loss' },
      { h: 'K outputs', d: 'K identity units; state the reduction', c: 'act' },
      { h: 'Judge in lakh', d: 'MAE, RMSE, and residuals without pattern', c: 'input' },
    ],
    next: { num: 64, title: 'Binary classification', text: 'Will this house sell within 30 days? A yes/no answer needs a probability, not a price.' },
    spec: {
      id: 'c63-18', objective: 'Consolidate the chapter and preview Chapter 64.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"Which output and loss would you use to predict the number of days until a sale?" (Identity, MSE or MAE.)',
        next: 'Chapter 64: Ravi’s manager asks a yes/no question.',
      },
    },
  }));
})();
