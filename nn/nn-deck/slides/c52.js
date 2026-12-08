/* ===========================================================
   Chapter 52 — Backpropagation through a multilayer network   (Part 7 · CORE)
   Ravi's full 2-2-1 network (NN.data.examples.net221): x = [1.0, 2.0], y = 3.0, η = 0.05; hidden ReLU, output identity.
   §14 items 13–14 (one hidden layer, complete scalar gradients) and, compactly, 16–18
   (update with ORIGINAL parameters, new forward pass, old vs new loss). Ch 55 repeats the cycle many times.
   Numbers: NN.ex.p07.net, ch46 (nudges).
   =========================================================== */
(function () {
  const N = NN.ex.p07.net, W = N.w, NW = N.newW, f = BP.f, Net = NN.network;
  const TITLE = 'Backpropagation through a multilayer network';
  Deck.chapter({ id: 'c52', part: 7, num: 52, title: TITLE, complete: true });
  const X = N.x, Y = N.y, D = N.delta;
  const V = [W.v1, W.v2], Bh = [W.b1, W.b2];
  const fwdAnn = [
    { at: 'h1', text: `a₁ = ${f(N.a[0])}`, c: 'act', dy: -74 }, { at: 'h2', text: `a₂ = ${f(N.a[1])}`, c: 'act', dy: 96 },
    { at: 'out', text: `ŷ = ${f(N.yhat)}`, c: 'pred', dy: -74 },
  ];
  const wName = (l, i, j) => BP.wName(l, i, j);
  const grad = { '0-0-0': N.dW1[0][0], '0-0-1': N.dW1[0][1], '0-1-0': N.dW1[1][0], '0-1-1': N.dW1[1][1], '1-0-0': N.dv[0], '1-1-0': N.dv[1] };
  const lossOf = (theta) => Net.loss(Net.forward(Net.unflatten(N.net, theta), [X]).output, [[Y]], N.net);

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 52, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'Ravi’s network has nine parameters and predicts ₹14 lakh for a ₹30 lakh house. Can one backward pass give all nine gradients — and does one update help?',
    spec: {
      id: 'c52-01', objective: 'Pose the chapter question: compute every gradient of a network with one hidden layer, then update once.',
      notes: {
        explain: 'Chapter 51 followed one path. Today: the whole network, all nine parameters, then one gradient-descent step and a check of the new loss.',
        prereq: 'Ch 43 (2-2-1 forward pass), Ch 49–51 (δ, activation derivative, gradient through a connecting weight).',
        ask: '"How many gradients did Chapter 51 compute? How many are left?" (4 of 9: v₁, w₁₁, w₂₁, b₁ — plus c. Left: v₂, w₁₂, w₂₂, b₂.)',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Layer by layer', d: 'output layer, then hidden layer', c: 'grad' },
      { h: 'Complete gradient table', d: 'all 9 parameters, checked', c: 'grad' },
      { h: 'Update with original values', d: 'θ ← θ − η ∂ℓ/∂θ', c: 'weight' },
      { h: 'Run forward again', d: 'old loss vs new loss', c: 'loss' },
    ],
    footnote: `x = [${f(X[0], 1)}, ${f(X[1], 1)}], y = ${f(Y, 1)}, η = ${N.lr}; hidden ReLU, output identity.`,
    spec: {
      id: 'c52-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the last two complete one full training step.', next: 'The network and its forward pass.' },
    },
  }));

  /* 3 ─ network and forward pass */
  Deck.slide({
    id: 'c52-03', type: 'problem-statement', title: 'The network, its parameters and its loss',
    objective: 'Recall the 2-2-1 network’s parameters, forward values and loss before the backward pass.',
    concepts: ['Network and initial parameters', 'Forward pass and loss'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col" style="flex:1">
        <div class="math-md">\\(\\cb{b_1} = ${f(W.b1)},\\ \\cb{b_2} = ${f(W.b2)},\\ \\cb{c} = ${f(W.c)}\\)</div>
        <div class="math-md" data-step="1" style="margin-top:22px">\\(z = [${f(N.z[0])},\\ ${f(N.z[1])}],\\ \\ca{a} = \\text{ReLU}(z) = [${f(N.a[0])},\\ ${f(N.a[1])}]\\)</div>
        <div class="math-md" data-step="2" style="margin-top:22px">\\(\\cl{\\ell} = (${f(N.yhat)} - ${f(Y, 1)})^2 = \\cl{${f(N.loss)}}\\)</div>
        <div class="statement" data-step="3" style="margin-top:34px">Nine parameters, one loss.</div>
      </div>
    </div>`,
    mount(body) {
      BP.net(body.querySelector('svg'), { edgeLabel: (l, i, j) => ({ text: `${wName(l, i, j)} = ${f(l ? V[i] : [[W.w11, W.w12], [W.w21, W.w22]][i][j])}` }), nodeAnn: fwdAnn, loss: { text: 'ℓ' }, efs: 23 });
    },
    notes: {
      objective: 'All forward values on the board (Chapter 43).',
      explain: 'Weights on the edges, biases on the right. Step 1: z₁ = 0.5 + 0.6 + 0.1 = 1.2, z₂ = −0.2 + 0.8 + 0 = 0.6; both positive, so ReLU leaves them unchanged. Step 2: ŷ = 0.7 × 1.2 + 0.6 × 0.6 + 0.2 = 1.4; ℓ = 2.56. Step 3: the job.',
      math: 'wᵢⱼ: input i → hidden j. vⱼ: hidden j → output. ℓ = (ŷ − y)², single sample.',
      ask: 'Which forward values must we keep for the backward pass? (x, z (for ReLU′), a, ŷ.)',
      next: 'Output layer first.',
    },
  });

  /* 4 ─ output layer (Layout C) */
  Deck.slide(T.derive({
    title: 'Step 1 — the output layer',
    rows: [
      { lhs: '\\cg{\\delta}', rhs: `2(\\cy{\\hat y} - \\ct{y}) = 2(${f(N.yhat)} - ${f(Y, 1)}) = \\cg{${f(D)}}`, why: 'output error gradient' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{v_1}},\\ \\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{v_2}}', rhs: `\\cg{\\delta}\\,\\ca{a_1} = \\cg{${f(N.dv[0])}},\\quad \\cg{\\delta}\\,\\ca{a_2} = ${f(D)} \\times ${f(N.a[1])} = \\cg{${f(N.dv[1])}}`, why: 'δ × the value each weight carried' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{c}}', rhs: `\\cg{\\delta} = \\cg{${f(N.dc)}}`, why: 'output bias' },
    ],
    result: 'Three output gradients from one δ.',
    spec: {
      id: 'c52-04', objective: 'Compute the output error gradient and all output weight and bias gradients.',
      concepts: ['Output error gradient', 'Output weight and bias gradients'],
      notes: {
        explain: 'δ = 2(1.4 − 3) = −3.2 (identity output, f′ = 1). ∂ℓ/∂v₁ = −3.2 × 1.2 = −3.84; ∂ℓ/∂v₂ = −3.2 × 0.6 = −1.92; ∂ℓ/∂c = −3.2.',
        why: 'v₁ is blamed twice as much as v₂ because h₁ sent twice as large a value (1.2 vs 0.6).',
        expect: '−3.2, −3.84, −1.92, −3.2.',
        next: 'Send δ into the hidden layer.',
      },
    },
  }));

  /* 5 ─ into the hidden layer (Layout C) */
  Deck.slide(T.derive({
    title: 'Step 2 — into the hidden layer',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\ca{a_1}},\\ \\dfrac{\\partial \\cl{\\ell}}{\\partial \\ca{a_2}}', rhs: `\\cg{\\delta}\\,\\cw{v_1} = \\cg{${f(N.da[0])}},\\quad \\cg{\\delta}\\,\\cw{v_2} = ${f(D)} \\times ${f(W.v2)} = \\cg{${f(N.da[1])}}`, why: 'through each connecting weight' },
      { lhs: '\\ca{\\text{ReLU}^{\\prime}(z_1)},\\ \\ca{\\text{ReLU}^{\\prime}(z_2)}', rhs: `\\ca{${f(N.fprime[0])}},\\quad \\ca{${f(N.fprime[1])}}`, why: `z = ${f(N.z[0])}, ${f(N.z[1])}: both positive` },
      { lhs: '\\cg{\\delta_1},\\ \\cg{\\delta_2}', rhs: `\\cg{${f(N.dz[0])}},\\quad \\cg{${f(N.dz[1])}}`, why: 'hidden error signals' },
    ],
    result: 'Each hidden neuron gets δ through its own outgoing weight, then its own activation slope.',
    spec: {
      id: 'c52-05', objective: 'Compute the gradient into each hidden neuron and apply the hidden activation derivatives.',
      concepts: ['Gradient into hidden layer', 'Hidden activation derivatives'],
      notes: {
        explain: '∂ℓ/∂a₁ = −3.2 × 0.7 = −2.24 (Chapter 51). ∂ℓ/∂a₂ = −3.2 × 0.6 = −1.92. Both hidden neurons are active, so ReLU′ = 1 and δ₁ = −2.24, δ₂ = −1.92.',
        math: 'δⱼ = δ · vⱼ · ReLU′(zⱼ). With more than one output neuron, the first factor becomes a SUM over outputs k: Σₖ δₖ vⱼₖ (Chapter 48’s accumulation; Chapter 53 writes it as δW⁽²⁾ᵀ).',
        mistakes: 'Applying ReLU′ to a instead of z (here the same, but not in general); forgetting ReLU′ altogether.',
        expect: '−2.24, −1.92.',
        next: 'The hidden weights and biases.',
      },
    },
  }));

  /* 6 ─ hidden weights grid */
  Deck.slide({
    id: 'c52-06', type: 'step-calculation', valign: 'center', title: 'Step 3 — hidden weights and biases',
    subtitle: 'Each weight: δ of the neuron it enters × the input it carries.',
    objective: 'Compute all hidden weight and bias gradients as δⱼ × xᵢ and δⱼ.',
    concepts: ['Hidden weight and bias gradients'],
    html: `
    <table class="data" style="margin:10px auto 0;font-size:32px">
      <tr><th></th><th style="text-transform:none">into h₁ (δ₁ = ${f(N.dz[0])})</th><th style="text-transform:none">into h₂ (δ₂ = ${f(N.dz[1])})</th></tr>
      <tr data-step="1"><td>from x₁ = ${f(X[0], 1)}</td><td>∂ℓ/∂w₁₁ = <b class="c-grad">${f(N.dW1[0][0])}</b></td><td>∂ℓ/∂w₁₂ = <b class="c-grad">${f(N.dW1[0][1])}</b></td></tr>
      <tr data-step="2"><td>from x₂ = ${f(X[1], 1)}</td><td>∂ℓ/∂w₂₁ = <b class="c-grad">${f(N.dW1[1][0])}</b></td><td>∂ℓ/∂w₂₂ = <b class="c-grad">${f(N.dW1[1][1])}</b></td></tr>
      <tr data-step="3"><td>bias (input 1)</td><td>∂ℓ/∂b₁ = <b class="c-grad">${f(N.db1[0])}</b></td><td>∂ℓ/∂b₂ = <b class="c-grad">${f(N.db1[1])}</b></td></tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:44px">Six hidden gradients, each one multiplication.</div>`,
    notes: {
      objective: '§14 item 13: backprop through one hidden layer, completed.',
      explain: 'Row 1: x₁ = 1, so the gradients equal δ₁, δ₂. Row 2: x₂ = 2 doubles them: −4.48, −3.84. Row 3: biases = δ.',
      math: '∂ℓ/∂wᵢⱼ = δⱼ xᵢ; ∂ℓ/∂bⱼ = δⱼ. Full chain for w₂₂: 2(ŷ − y) · v₂ · ReLU′(z₂) · x₂ = (−3.2)(0.6)(1)(2) = −3.84.',
      ask: 'Which single parameter would reduce the loss fastest per unit change? (w₂₁: largest |gradient|, 4.48.)',
      next: 'All nine on the network.',
    },
  });

  /* 7 ─ complete gradient picture */
  Deck.slide({
    id: 'c52-07', type: 'architecture-diagram', title: 'All nine gradients from one backward pass',
    objective: 'See every parameter gradient of the network on one diagram.',
    concepts: ['Complete gradient table'],
    html: `
    <div class="row" style="gap:30px;align-items:center;height:100%">
      <div style="flex:2"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col" style="flex:.9">
        <table class="data" style="font-size:28px"><tr><th>Bias</th><th>Gradient</th></tr>
          <tr><td>b₁</td><td class="c-grad b">${f(N.db1[0])}</td></tr><tr><td>b₂</td><td class="c-grad b">${f(N.db1[1])}</td></tr><tr><td>c</td><td class="c-grad b">${f(N.dc)}</td></tr></table>
        <div class="statement" style="margin-top:30px">All negative: every parameter should increase.</div>
      </div>
    </div>`,
    mount(body) {
      BP.net(body.querySelector('svg'), {
        edgeLabel: (l, i, j) => ({ text: wName(l, i, j) }), edgeGrad: (l, i, j) => f(grad[`${l}-${i}-${j}`]),
        edgeColor: () => 'grad', loss: { text: 'ℓ' }, efs: 24,
      });
      BP.backArrow(body.querySelector('svg'), 1150, 120, 520, '', null);
    },
    notes: {
      objective: '§14 item 14: complete scalar gradients.',
      explain: 'Purple: the weight’s name; orange: its gradient. Every gradient is negative because the prediction (1.4) is far below the target (3.0) and every path from a parameter to ŷ is positive here.',
      math: 'Gradient vector (order w₁₁, w₁₂, w₂₁, w₂₂, b₁, b₂, v₁, v₂, c): [−2.24, −1.92, −4.48, −3.84, −2.24, −1.92, −3.84, −1.92, −3.2].',
      ask: 'Would any gradient be positive if v₂ were −0.6? (Yes: everything feeding h₂ — w₁₂, w₂₂, b₂ — would flip sign.)',
      next: 'The same sweep, step by step.',
    },
  });

  /* 8 ─ player: layer-by-layer sweep */
  const frames = [
    { t: `Output error: δ = 2(ŷ − y) = ${f(D)}`, on: ['out'], e: [], ann: [{ at: 'out', text: `δ = ${f(D)}`, c: 'grad', dy: -74 }] },
    { t: `Output parameters: ∂ℓ/∂v₁ = ${f(N.dv[0])}, ∂ℓ/∂v₂ = ${f(N.dv[1])}, ∂ℓ/∂c = ${f(N.dc)}`, on: ['out'], e: ['1-0-0', '1-1-0'] },
    { t: `Into the hidden layer: ∂ℓ/∂a₁ = ${f(N.da[0])}, ∂ℓ/∂a₂ = ${f(N.da[1])}`, on: ['out', 'h1', 'h2'], e: ['1-0-0', '1-1-0'], ann: [{ at: 'h1', text: `∂ℓ/∂a₁ = ${f(N.da[0])}`, c: 'grad', dy: -74 }, { at: 'h2', text: `∂ℓ/∂a₂ = ${f(N.da[1])}`, c: 'grad', dy: 96 }] },
    { t: `Cross ReLU (both active): δ₁ = ${f(N.dz[0])}, δ₂ = ${f(N.dz[1])}`, on: ['out', 'h1', 'h2'], e: ['1-0-0', '1-1-0'], ann: [{ at: 'h1', text: `δ₁ = ${f(N.dz[0])}`, c: 'grad', dy: -74 }, { at: 'h2', text: `δ₂ = ${f(N.dz[1])}`, c: 'grad', dy: 96 }] },
    { t: 'Hidden parameters: δⱼ × xᵢ for weights, δⱼ for biases — all 9 stored', on: ['out', 'h1', 'h2', 'x1', 'x2'], e: Object.keys(grad), ann: [{ at: 'h1', text: `δ₁ = ${f(N.dz[0])}`, c: 'grad', dy: -74 }, { at: 'h2', text: `δ₂ = ${f(N.dz[1])}`, c: 'grad', dy: 96 }] },
  ];
  Deck.slide({
    id: 'c52-08', type: 'animation', title: 'The backward sweep, layer by layer',
    objective: 'Animate the backward pass through the output layer and the hidden layer of the network.',
    concepts: ['Output error gradient', 'Gradient into hidden layer', 'Hidden weight and bias gradients'],
    html: `
    <svg viewBox="${BP.VB}" style="width:100%;max-height:560px;margin:0 auto;display:block"></svg>
    <div class="row" style="gap:40px;align-items:center;margin-top:12px"><div class="pl"></div><p class="lead now" style="margin:0;flex:1;font-size:29px"></p></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), now = body.querySelector('.now');
      const render = (k) => {
        svg.innerHTML = '';
        const F = frames[k - 1] || { on: [], e: [] };
        BP.net(svg, {
          edgeLabel: (l, i, j) => ({ text: wName(l, i, j) }),
          edgeGrad: (l, i, j) => (F.e.includes(`${l}-${i}-${j}`) ? f(grad[`${l}-${i}-${j}`]) : null),
          edgeColor: (l, i, j) => (F.e.includes(`${l}-${i}-${j}`) ? 'grad' : null),
          highlight: new Set(F.on), nodeAnn: F.ann || (k ? [] : fwdAnn), loss: { text: 'ℓ' }, efs: 24,
        });
        now.textContent = k ? `${k}. ${F.t}` : 'Press Next: forward values are ready; go backwards.';
      };
      UI.player(body.querySelector('.pl'), frames.length, render, ctx);
    },
    notes: {
      objective: 'One sweep, from the loss back to the inputs.',
      explain: 'Frame 1: one number at the output. Frame 2: output weights. Frame 3: δ crosses each connecting weight. Frame 4: each hidden neuron applies its activation slope. Frame 5: every hidden weight and bias. Nothing is updated during the sweep — gradients are only stored.',
      why: 'Every hidden gradient re-uses δ; every weight into h₁ re-uses δ₁. That is why one backward pass costs about as much as one forward pass (Chapter 46).',
      ask: 'In which frame would a dead hidden neuron stop its weights from learning? (Frame 4: ReLU′ = 0.)',
      next: 'Write the rule once for any layer.',
    },
  });

  /* 9 ─ general rule */
  Deck.slide(T.formula({
    title: 'One rule for every layer',
    tex: '\\cg{\\delta_j} = \\Big(\\sum_k \\cg{\\delta_k}\\,\\cw{w_{jk}}\\Big)\\,\\ca{f^{\\prime}(z_j)} \\qquad \\frac{\\partial \\cl{\\ell}}{\\partial \\cw{w_{ij}}} = \\cg{\\delta_j}\\,\\ca{a_i} \\qquad \\frac{\\partial \\cl{\\ell}}{\\partial \\cb{b_j}} = \\cg{\\delta_j}',
    legend: [
      { tex: '\\cg{\\delta_k}', meaning: 'error signals of the next layer (here: only the output, δ = −3.2)' },
      { tex: '\\cw{w_{jk}}', meaning: 'weight from neuron j to neuron k of the next layer (here vⱼ)' },
      { tex: '\\ca{f^{\\prime}(z_j)}', meaning: 'activation slope of neuron j' },
      { tex: '\\ca{a_i}', meaning: 'value entering the weight: an input xᵢ or a hidden activation' },
      { tex: '\\textstyle\\sum_k', meaning: 'add over every neuron k that neuron j feeds' },
    ],
    reveal: true,
    spec: {
      id: 'c52-09', objective: 'State the layer-by-layer backpropagation rule for error signals and parameter gradients.',
      concepts: ['Gradient into hidden layer', 'Hidden weight and bias gradients'],
      notes: {
        objective: 'Generalise from 2-2-1 to any depth.',
        explain: 'Collect the error signals of the next layer through the outgoing weights (sum over every neuron it feeds), multiply by the neuron’s own activation slope. Then each incoming weight gets δⱼ × what it carried.',
        math: 'For our network: δ₁ = (δ·v₁)·ReLU′(z₁) = −2.24. The sum has one term because there is one output. Applied layer after layer, this rule IS backpropagation.',
        why: 'Each layer needs only the next layer’s δ’s — never the full chain back to the loss. That locality is what makes deep networks trainable at all.',
        ask: 'What replaces aᵢ for the first layer’s weights? (The input xᵢ.)',
        next: 'Verify all nine by nudging.',
      },
    },
  }));

  /* 10 ─ verification table */
  const NU = NNex46();
  function NNex46() { return NN.ex.p07.ch46.nudges; }
  Deck.slide({
    id: 'c52-10', type: 'numerical-example', title: 'The complete gradient table, verified',
    objective: 'Compare all nine backpropagation gradients with finite-difference slopes.',
    concepts: ['Complete gradient table'],
    html: `
    <table class="data" style="margin:0 auto;font-size:27px">
      <tr><th>Parameter</th>${N.names.map((n) => `<th>${n}</th>`).join('')}</tr>
      <tr><td>Value</td>${N.params.map((v) => `<td>${f(v)}</td>`).join('')}</tr>
      <tr data-step="1"><td>Backprop</td>${N.grads.map((g) => `<td class="c-grad b">${f(g)}</td>`).join('')}</tr>
      <tr data-step="2"><td>Nudge up by 0.01</td>${NU.map((u) => `<td>${f(u.slope, 2)}</td>`).join('')}</tr>
      <tr data-step="3"><td>Nudge up and down by 10⁻⁶</td>${N.params.map((_, k) => { const t = N.params.slice(), s = t.slice(); t[k] += 1e-6; s[k] -= 1e-6; return `<td>${f((lossOf(t) - lossOf(s)) / 2e-6, 2)}</td>`; }).join('')}</tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:40px">One backward pass = 9 gradients. Nudging needed 9 extra forward passes.</div>`,
    notes: {
      objective: 'Trust, but verify.',
      explain: 'Row 1: the backprop gradients. Row 2: forward differences from Chapter 46 (h = 0.01) — close, off by up to ~1% because of curvature. Row 3: central differences with h = 10⁻⁶, computed live in the browser — equal to backprop to 2 decimals (6 decimals in the tests).',
      math: 'Central difference: [ℓ(θ + h) − ℓ(θ − h)] / 2h, error O(h²).',
      ask: 'Which parameter has the largest nudge error, and why? (Those whose loss curve bends most: large second derivative, e.g. w₂₁ with x₂ = 2.)',
      next: 'Use the gradients: update all nine at once.',
    },
  });

  /* 11 ─ update with original parameters */
  const keys = ['w11', 'w12', 'w21', 'w22', 'b1', 'b2', 'v1', 'v2', 'c'];
  Deck.slide({
    id: 'c52-11', type: 'step-calculation', title: 'Update all nine — using the original values',
    subtitle: `\\(\\theta_{\\text{new}} = \\theta - \\eta\\,\\partial\\ell/\\partial\\theta\\) with \\(\\eta = ${N.lr}\\), θ = each parameter. Every gradient came from the same forward pass.`,
    objective: 'Update every parameter by gradient descent using gradients computed from the original parameters.',
    concepts: ['Updates using original parameters'],
    html: `
    <table class="data" style="margin:10px auto 0;font-size:27px">
      <tr><th></th>${N.names.map((n) => `<th>${n}</th>`).join('')}</tr>
      <tr><td>Old θ</td>${keys.map((k) => `<td>${f(W[k])}</td>`).join('')}</tr>
      <tr><td>∂ℓ/∂θ</td>${N.grads.map((g) => `<td class="c-grad">${f(g)}</td>`).join('')}</tr>
      <tr data-step="1"><td>−η ∂ℓ/∂θ</td>${N.grads.map((g) => `<td>+${f(-N.lr * g, 3)}</td>`).join('')}</tr>
      <tr data-step="2"><td>New θ</td>${keys.map((k, i) => `<td class="${N.kinds[i] === 'b' ? 'c-bias' : 'c-weight'} b">${f(NW[k], 3)}</td>`).join('')}</tr>
    </table>
    <div class="statement" data-step="3" style="margin-top:40px">Gradients first, all of them. Then one simultaneous update.</div>`,
    notes: {
      objective: '§14 item 16: parameter update.',
      explain: 'Step 1: each step is −0.05 × gradient, so all are positive: e.g. w₂₁ moves by +0.224. Step 2: new values, e.g. v₁ = 0.7 + 0.192 = 0.892, c = 0.2 + 0.16 = 0.36.',
      math: 'θ ← θ − η∇ℓ(θ), with ∇ℓ evaluated at the OLD θ for every component.',
      mistakes: 'Updating v₁ and then using the new v₁ to compute ∂ℓ/∂a₁ (Chapter 51: gives −2.8544 instead of −2.24).',
      ask: 'Which parameter moved most? (w₂₁, +0.224.)',
      next: 'Did the network improve? Forward again.',
    },
  });

  /* 12 ─ new forward pass */
  Deck.slide({
    id: 'c52-12', type: 'numerical-example', title: 'New forward pass with the updated parameters',
    subtitle: `Same house: x₁ = ${f(X[0], 1)}, x₂ = ${f(X[1], 1)}. The edges now carry the new weights.`,
    objective: 'Run the forward pass of the network with the updated parameters.',
    concepts: ['Updates using original parameters'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.55"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col" style="flex:1.45">
        <div class="math-md" data-step="1">\\(z_1 = ${f(NW.w11, 3)} + 2(${f(NW.w21, 3)}) + ${f(NW.b1, 3)} = ${f(N.newZ[0], 3)}\\)</div>
        <div class="math-md" data-step="1" style="margin-top:14px">\\(z_2 = ${f(NW.w12, 3)} + 2(${f(NW.w22, 3)}) + ${f(NW.b2, 3)} = ${f(N.newZ[1], 3)}\\)</div>
        <div class="math-md" data-step="2" style="margin-top:22px">\\(\\cy{\\hat y} = ${f(NW.v1, 3)}(${f(N.newA[0], 3)}) + ${f(NW.v2, 3)}(${f(N.newA[1], 3)}) + ${f(NW.c, 2)}\\)</div>
        <div class="math-md" data-step="2" style="margin-top:10px">\\(\\phantom{\\hat y} = \\cy{${f(N.newYhat, 4)}}\\)</div>
      </div>
    </div>`,
    mount(body) {
      const nv = [[NW.w11, NW.w12], [NW.w21, NW.w22]];
      BP.net(body.querySelector('svg'), {
        edgeLabel: (l, i, j) => ({ text: `${f(l ? [NW.v1, NW.v2][i] : nv[i][j], 3)}` }),
        nodeAnn: [{ at: 'h1', text: `a₁ = ${f(N.newA[0], 3)}`, c: 'act', dy: -74 }, { at: 'h2', text: `a₂ = ${f(N.newA[1], 3)}`, c: 'act', dy: 96 }, { at: 'out', text: `ŷ = ${f(N.newYhat, 3)}`, c: 'pred', dy: -74 }],
        loss: { text: 'ℓ' }, efs: 23,
      });
    },
    notes: {
      objective: '§14 item 17: new forward pass.',
      explain: 'Same input x = [1, 2]. Step 1: z₁ = 0.612 + 1.048 + 0.212 = 1.872, z₂ = −0.104 + 1.184 + 0.096 = 1.176 (both still active). Step 2: ŷ = 0.892 × 1.872 + 0.696 × 1.176 + 0.36 = 1.669824 + 0.818496 + 0.36 = 2.84832.',
      math: 'Prediction moved from ₹14 lakh to about ₹28.5 lakh; target ₹30 lakh.',
      ask: 'Why did ŷ jump so much from one step? (All nine parameters pushed ŷ up at once; their effects add.)',
      next: 'Compare the losses.',
    },
  });

  /* 13 ─ old vs new loss (with a learning-rate experiment) */
  Deck.slide({
    id: 'c52-13', type: 'interactive-experiment', tag: 'Try it', title: 'Old loss vs new loss',
    objective: 'Compare the loss before and after one update and explore how the learning rate changes the new loss.',
    concepts: ['Updates using original parameters', 'Complete gradient table'],
    html: `
    <div class="row" style="gap:30px;align-items:center">
      <div style="flex:1.7"><svg viewBox="0 0 760 450" style="width:100%;max-height:560px"></svg>
        <p class="small muted chk" style="text-align:center;margin-top:6px"></p></div>
      <div class="col card" style="flex:1">
        <div class="io-in calc ctl-host"></div>
        <div class="readout" style="margin-top:14px"><div class="label">New loss</div><div class="v nl" style="color:var(--loss-t)"></div></div>
        <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>
    <div class="statement" style="margin-top:14px">η = ${N.lr}: loss ${f(N.loss)} → ${f(N.newLoss, 4)}, about 110 times smaller.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const draw = (v) => {
        const th = N.params.map((p, k) => p - v.lr * N.grads[k]), nl = lossOf(th);
        const out = Net.forward(Net.unflatten(N.net, th), [X]).output[0][0];
        svg.innerHTML = '';
        const G = Plot.graph(svg, { x: [0, 3], y: [0, 3], box: [120, 30, 700, 370], xticks: [], yticks: [0, 1, 2, 3], ylabel: 'loss ℓ', fs: 22 });
        const bar = (cx, h, c, lab, val) => {
          const y0 = G.sy(0), y1 = G.sy(Math.min(h, 3));
          Plot.el('rect', { x: G.sx(cx) - 90, y: y1, width: 180, height: Math.max(0, y0 - y1), fill: Plot.C[c][1], stroke: Plot.C[c][0], 'stroke-width': 3, rx: 6 }, G.plot);
          BP.text(svg, G.sx(cx), Math.max(Math.min(y1, y0 - 6) - 12, 52), val, { c, fs: 30, fw: 700 });
          BP.text(svg, G.sx(cx), y0 + 34, lab, { c: 'navy', fs: 24, fw: 600, halo: false });
        };
        bar(0.9, N.loss, 'loss', 'before', f(N.loss));
        bar(2.1, nl, nl < N.loss ? 'pred' : 'loss', `after (η = ${f(v.lr, 3)})`, nl > 3 ? `${f(nl, 2)} ↑` : f(nl, 4));
        body.querySelector('.nl').textContent = f(nl, 4);
        body.querySelector('.chk').textContent = `new prediction ŷ = ${f(out, 3)} (target ${f(Y, 1)})`;
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'lr', name: 'Learning rate η', min: 0, max: 0.2, step: 0.005, value: N.lr, color: 'navy', decimals: 3 },
      ], ctx, draw);
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: '§14 item 18: old vs new loss — and why η matters.',
      explain: 'Default η = 0.05: new loss (2.84832 − 3)² ≈ 0.0230, down from 2.56. The slider re-applies the SAME gradients with another η and re-runs the forward pass live.',
      experiments: ['η = 0: nothing changes.', 'η ≈ 0.055: the loss is almost 0 (0.0002) — the lowest along this direction.', 'η = 0.1: the prediction overshoots the target; the loss (2.77) is WORSE than before.', 'η = 0.2: loss 41 — divergence (Chapter 23).'],
      math: 'New loss = ℓ(θ − η∇ℓ). For small η, ℓ drops by ≈ η‖∇ℓ‖² = 0.05 × 80.9 ≈ 4.0 — more than the whole loss, so the linear estimate breaks down and the curve bottoms out near η ≈ 0.055.',
      ask: 'Why does a bigger step not always help? (The gradient is a local slope; far away the loss surface bends.)',
      next: 'A misconception about hidden neurons.',
    },
  });

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Hidden neurons have no target — so no error?',
    myth: 'We only know the target for the output, so hidden weights cannot be trained directly.',
    fact: `Hidden neurons borrow their error from the output: δ₁ = δ·v₁·ReLU′(z₁) = <b>${f(N.dz[0])}</b>. No hidden target is needed.`,
    why: 'Backpropagation assigns each hidden neuron its share of the output error, weighted by how much the output used it.',
    spec: {
      id: 'c52-14', objective: 'Explain how hidden neurons receive an error signal without having a target value.',
      notes: {
        explain: 'Before backpropagation became widespread (1986), the lack of hidden targets was a real obstacle — the "credit assignment problem" of Chapter 46. The chain rule solves it.',
        ask: 'Where does h₂’s error signal come from? (δ·v₂·ReLU′(z₂) = −1.92.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  Deck.slide(T.check({
    question: `Suppose \\(v_2\\) were \\(-0.6\\) instead of \\(0.6\\) (everything else unchanged, h₂ still active, so \\(\\hat y = ${f(N.yhat - 2 * W.v2 * N.a[1], 2)}\\)). Find \\(\\delta\\), \\(\\partial\\ell/\\partial a_2\\), \\(\\delta_2\\) and \\(\\partial\\ell/\\partial w_{22}\\).`,
    answer: (() => {
      const yh = N.yhat - 2 * W.v2 * N.a[1], d = 2 * (yh - Y), da2 = d * -W.v2;
      return `\\(\\hat y = 0.84 - 0.36 + 0.2 = ${f(yh, 2)}\\)<br>\\(\\delta = 2(${f(yh, 2)} - 3) = \\mathbf{${f(d, 2)}}\\)<br>\\(\\partial\\ell/\\partial a_2 = \\delta \\times (-0.6) = \\mathbf{${f(da2, 3)}}\\), \\(\\delta_2 = ${f(da2, 3)} \\times 1 = ${f(da2, 3)}\\)<br>\\(\\partial\\ell/\\partial w_{22} = \\delta_2\\, x_2 = ${f(da2, 3)} \\times 2 = \\mathbf{${f(da2 * X[1], 3)}}\\)<br>Positive: w₂₂ should decrease.`;
    })(),
    spec: {
      id: 'c52-15', objective: 'Apply the layer-by-layer rule when a connecting weight is negative.',
      notes: {
        explain: 'z₂ = 0.6 still (only the output weight changed), so h₂ is active. A negative connecting weight flips the sign of everything upstream of it.',
        expect: 'ŷ = 0.68, δ = −4.64, ∂ℓ/∂a₂ = 2.784, ∂ℓ/∂w₂₂ = 5.568.',
        mistakes: 'Keeping the old δ = −3.2: changing v₂ changes the forward pass, so δ changes too.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 16 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['one number per neuron, passed back', 'error signal δ', '\\(\\delta_j = \\big(\\textstyle\\sum_k \\delta_k w_{jk}\\big) f\'(z_j)\\)', 'c-grad', 'this chapter'],
      ['all nine blame scores', 'gradient vector', '\\(\\nabla\\ell(\\theta)\\)', 'c-grad', 'Chapter 21'],
      ['everyone moves together', 'simultaneous update', '\\(\\theta \\leftarrow \\theta - \\eta\\nabla\\ell(\\theta)\\)', 'c-weight', 'this chapter'],
      ['did it help?', 'new loss', `\\(${f(N.loss)} \\to ${f(N.newLoss, 4)}\\)`, 'c-loss', 'this chapter'],
    ],
    spec: {
      id: 'c52-16', objective: 'Map story words to the terms of multilayer backpropagation.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 52 in four takeaways',
    lines: [
      { h: 'Output layer first', d: `δ = ${f(D)}; ∂ℓ/∂vⱼ = δ·aⱼ`, c: 'pred' },
      { h: 'Then the hidden layer', d: 'δⱼ = δ·vⱼ·f′(zⱼ); ∂ℓ/∂wᵢⱼ = δⱼ·xᵢ', c: 'grad' },
      { h: 'Nine gradients, one pass', d: 'verified by finite differences', c: 'grad' },
      { h: 'Then one update', d: `loss ${f(N.loss)} → ${f(N.newLoss, 4)}`, c: 'loss' },
    ],
    next: { num: 53, title: 'Backpropagation using matrices', text: 'The same nine numbers from four matrix products — for any layer size and a whole batch at once.' },
    spec: {
      id: 'c52-17', objective: 'Consolidate the chapter and preview Chapter 53.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"The hidden-weight gradients formed a 2 × 2 grid δⱼxᵢ. Which matrix product gives such a grid?" (xᵀδ, an outer product.)', next: 'Chapter 53.' },
    },
  }));
})();
