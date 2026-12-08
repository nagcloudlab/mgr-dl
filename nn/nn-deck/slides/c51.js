/* ===========================================================
   Chapter 51 — Backpropagation through two connected neurons   (Part 7 · CORE)
   The h₁ → output path of Ravi's 2-2-1 network (x = [1.0, 2.0], y = 3.0; hidden ReLU, output identity).
   h₂ and c are held fixed (their contribution v₂a₂ + c = 0.56), so the chain is:
   w₁₁ → z₁ → a₁ = ReLU(z₁) → ŷ = v₁a₁ + 0.56 → e → ℓ.
   Key numbers: δ = −3.2, ∂ℓ/∂v₁ = −3.84, ∂ℓ/∂a₁ = −2.24, ∂ℓ/∂w₁₁ = −2.24, ∂ℓ/∂w₂₁ = −4.48, ∂ℓ/∂b₁ = −2.24.
   Numbers: NN.ex.p07.net, ch51.
   =========================================================== */
(function () {
  const N = NN.ex.p07.net, C = NN.ex.p07.ch51, W = N.w, f = BP.f;
  const TITLE = 'Backpropagation through two connected neurons';
  Deck.chapter({ id: 'c51', part: 7, num: 51, title: TITLE, complete: true });
  const X1 = N.x[0], X2 = N.x[1], Y = N.y;

  /* the two-neuron chain, computed live (same maths as NN.network for this path) */
  const calc = (p) => {
    const z1 = p.x1 * p.w11 + p.x2 * p.w21 + p.b1, a1 = Math.max(0, z1), fp = z1 > 0 ? 1 : 0;
    const yhat = p.v1 * a1 + C.rest, e = yhat - Y, l = e * e, d = 2 * e, da1 = d * p.v1, dz1 = da1 * fp;
    return { p, z1, a1, fp, yhat, e, l, d, da1, dz1, dw11: dz1 * p.x1, dw21: dz1 * p.x2, db1: dz1, dv1: d * a1 };
  };
  const BASE = { w11: W.w11, w21: W.w21, b1: W.b1, v1: W.v1, x1: X1, x2: X2 };
  const S0 = calc(BASE);

  /* chain: Weight w₁₁ → Hidden sum z₁ → ReLU a₁ → Output ŷ → Error → Square */
  BP.twoChain = function (svg, S, o = {}) {
    const ids = ['w', 'z', 'a', 'y', 'e', 'l'];
    const lab = ['Weight w₁₁', 'Hidden sum z₁', 'ReLU a₁', 'Output ŷ', 'Error', 'Square'];
    const col = ['weight', 'bias', 'act', 'pred', 'loss', 'loss'];
    const val = [S.p.w11, S.z1, S.a1, S.yhat, S.e, S.l];
    const sub = ['', 'x₁w₁₁+x₂w₂₁+b₁', '', `v₁a₁ + ${f(C.rest)}`, `ŷ − ${f(Y)}`, 'e²'];
    const up = o.upto == null ? 6 : o.upto;              // how many gradients are shown, counted from the loss
    const nodes = ids.map((id, i) => ({ id, x: BP.AX[i], y: 120, w: 190, h: 100, label: lab[i], value: f(val[i], 2), c: col[i], lfs: 25, vfs: 40,
      sub: o.subs ? sub[i] : null, sfs: 21, bold: o.bold === i }));
    BP.boxes(svg, { nodes, edges: ids.slice(1).map((id, i) => ({ from: ids[i], to: id })) });
    const dy = o.subs ? 34 : 0;
    if (o.locals !== false) {
      const loc = [S.p.x1, S.fp, S.p.v1, 1, 2 * S.e], nm = ['∂z₁/∂w₁₁ = x₁', 'ReLU′(z₁)', '∂ŷ/∂a₁ = v₁', '∂e/∂ŷ', '∂ℓ/∂e = 2e'];
      loc.forEach((d, i) => {
        if (i < 5 - up) return;
        const mid = (BP.AX[i] + BP.AX[i + 1]) / 2, c = i === 2 ? 'weight' : i === 1 ? 'act' : 'op';
        BP.text(svg, mid, 236 + dy, nm[i], { c, fs: 20, fw: 600 });
        BP.text(svg, mid, 270 + dy, `× ${f(d, 2)}`.replace('× −', '× (−') + (d < 0 ? ')' : ''), { c, fs: 27, fw: 700 });
      });
    }
    const nm = ['∂ℓ/∂w₁₁', '∂ℓ/∂z₁', '∂ℓ/∂a₁', '∂ℓ/∂ŷ', '∂ℓ/∂e', '∂ℓ/∂ℓ'], g = [S.dw11, S.dz1, S.da1, S.d, S.d, 1];
    ids.forEach((id, i) => {
      if (i < 6 - up) return;
      BP.text(svg, BP.AX[i], 330 + dy, nm[i], { c: 'grad', fs: 21, fw: 600 });
      BP.text(svg, BP.AX[i], 364 + dy, f(g[i], 2), { c: 'grad', fs: 29, fw: 700 });
    });
    if (o.arrow) BP.backArrow(svg, 1370, 20, 400 + dy, o.arrow === true ? 'Backward: multiply local derivatives' : o.arrow, null);
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 51, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'The weight w₁₁ never touches the prediction directly — it feeds a hidden neuron, which feeds the output. How much is it to blame for the error?',
    spec: {
      id: 'c51-01', objective: 'Pose the chapter question: how a gradient reaches a weight two neurons away from the loss.',
      notes: {
        explain: 'Chapters 49–50 handled one neuron. Now one neuron feeds another — the smallest case where a gradient has to pass THROUGH a neuron.',
        prereq: 'Ch 43 forward pass of the 2-2-1 network; Ch 49 (δ, weight and bias gradients); Ch 50 (activation derivative).',
        ask: '"Which numbers lie between w₁₁ and the loss?"',
        expect: 'z₁, a₁ (ReLU), v₁, ŷ, the error.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Output neuron first', d: 'δ, ∂ℓ/∂v₁, ∂ℓ/∂c', c: 'pred' },
      { h: 'Cross the connection', d: 'the weight v₁ is the local derivative', c: 'weight' },
      { h: 'Hidden neuron gradients', d: '∂ℓ/∂w₁₁, ∂ℓ/∂w₂₁, ∂ℓ/∂b₁', c: 'grad' },
      { h: 'Check by nudging', d: 'backprop = finite differences', c: 'loss' },
    ],
    footnote: `Ravi’s 2-2-1 network: x = [${f(X1, 1)}, ${f(X2, 1)}], y = ${f(Y, 1)}; hidden ReLU, output identity.`,
    spec: {
      id: 'c51-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Ch 49–50.', next: 'Isolate one path in the network.' },
    },
  }));

  /* 3 ─ problem: isolate the h₁ path */
  Deck.slide({
    id: 'c51-03', type: 'problem-statement', title: 'Follow one path: input → h₁ → output',
    subtitle: 'h₂ and the output bias stay fixed; together they add 0.56 to ŷ.',
    objective: 'Isolate the two connected neurons h₁ and the output inside the 2-2-1 network.',
    concepts: ['One neuron feeding another'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col" style="flex:1">
        <div class="math-md" data-step="1">\\(\\cy{\\hat y} = \\cw{v_1}\\ca{a_1} + \\underbrace{\\cw{v_2}\\ca{a_2} + \\cb{c}}_{${f(C.rest)}}\\)</div>
        <div class="statement" data-step="2" style="margin-top:40px">Two neurons in a chain: h₁ feeds the output through v₁.</div>
      </div>
    </div>`,
    mount(body) {
      BP.net(body.querySelector('svg'), {
        edgeLabel: (l, i, j) => ({ text: BP.wName(l, i, j) }),
        dimNodes: new Set(['h2']), dimEdges: new Set(['0-0-1', '0-1-1', '1-1-0']), highlight: new Set(['h1', 'out']),
        edgeColor: (l, i, j) => ((l === 0 && j === 0) || (l === 1 && i === 0) ? 'weight' : null),
        loss: { text: 'ℓ' },
      });
    },
    notes: {
      objective: 'Reduce the network to a chain of two neurons.',
      explain: 'We keep the full network but follow one path: inputs → h₁ → output. The second hidden neuron h₂ and the output bias c still contribute, but their part v₂a₂ + c = 0.6 × 0.6 + 0.2 = 0.56 is a constant along this path. Chapter 52 puts h₂ back.',
      math: 'ŷ = v₁a₁ + v₂a₂ + c. Holding a₂ and c fixed: ∂ŷ/∂a₁ = v₁.',
      ask: 'Which weights does this path contain? (w₁₁, w₂₁, b₁ into h₁; v₁ out of h₁.)',
      next: 'The forward values along the chain.',
    },
  });

  /* 4 ─ forward along the chain */
  Deck.slide({
    id: 'c51-04', type: 'numerical-example', valign: 'center', title: 'Forward values along the chain',
    objective: 'Compute the intermediate activation, prediction and loss along the two-neuron chain.',
    concepts: ['Forward values', 'Intermediate activation', 'Final prediction and loss'],
    html: `
    <svg viewBox="0 40 1380 250" style="width:100%"></svg>
    <div class="row" style="gap:50px;margin-top:40px;align-items:baseline;flex-wrap:wrap">
      <div class="math-md" data-step="1">\\(z_1 = ${f(X1, 1)}(${f(W.w11)}) + ${f(X2, 1)}(${f(W.w21)}) + ${f(W.b1)} = ${f(N.z[0])}\\)</div>
      <div class="math-md" data-step="2">\\(\\ca{a_1} = \\text{ReLU}(${f(N.z[0])}) = ${f(N.a[0])}\\)</div>
      <div class="math-md" data-step="3">\\(\\cy{\\hat y} = ${f(W.v1)}(${f(N.a[0])}) + ${f(C.rest)} = ${f(N.yhat)},\\ \\ \\cl{\\ell} = (${f(N.yhat)} - ${f(Y, 1)})^2 = ${f(N.loss)}\\)</div>
    </div>`,
    mount(body) { BP.twoChain(body.querySelector('svg'), S0, { upto: 0, locals: false, subs: true }); },
    notes: {
      objective: 'All forward values on the board.',
      explain: 'Step 1: z₁ = 1 × 0.5 + 2 × 0.3 + 0.1 = 1.2. Step 2: ReLU(1.2) = 1.2 — the intermediate activation. Step 3: ŷ = 0.7 × 1.2 + 0.56 = 1.4; loss (1.4 − 3)² = 2.56. Same numbers as Chapter 43.',
      math: 'Units: ŷ = 1.4 means ₹14 lakh vs the true ₹30 lakh.',
      ask: 'Which forward values will the backward pass need? (x₁, x₂ for the hidden weights; z₁ for ReLU′; v₁; a₁ for ∂ℓ/∂v₁; e for the loss.)',
      next: 'Start at the output neuron.',
    },
  });

  /* 5 ─ output neuron gradients (Layout C) */
  Deck.slide(T.derive({
    title: 'Output neuron: exactly Chapter 49',
    rows: [
      { lhs: '\\cg{\\delta}', rhs: `2(\\cy{\\hat y} - \\ct{y}) = 2(${f(N.yhat)} - ${f(Y, 1)}) = \\cg{${f(N.delta)}}`, why: 'identity output: f′ = 1' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{v_1}}', rhs: `\\cg{\\delta}\\,\\ca{a_1} = ${f(N.delta)} \\times ${f(N.a[0])} = \\cg{${f(N.dv[0])}}`, why: 'the input of v₁ is a₁' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{c}}', rhs: `\\cg{\\delta} = \\cg{${f(N.dc)}}`, why: 'bias of the output neuron' },
    ],
    result: 'For the output neuron, the hidden activation a₁ plays the role of the input x.',
    spec: {
      id: 'c51-05', objective: 'Compute the output neuron’s error signal and its weight and bias gradients.',
      concepts: ['Output neuron gradients'],
      notes: {
        objective: 'Reuse Chapter 49 with a₁ in place of x.',
        explain: 'δ = 2(1.4 − 3) = −3.2. The output weight v₁ multiplies a₁ = 1.2, so ∂ℓ/∂v₁ = −3.2 × 1.2 = −3.84. ∂ℓ/∂c = −3.2.',
        math: 'Output layer: δ⁽²⁾ = ∂ℓ/∂z⁽²⁾ = 2(ŷ − y)·1. ∂ℓ/∂v₁ = δ⁽²⁾a₁.',
        expect: '−3.2, −3.84, −3.2.',
        ask: 'What would ∂ℓ/∂v₁ be if h₁ were inactive (a₁ = 0)? (0.)',
        next: 'Now cross the connection into h₁.',
      },
    },
  }));

  /* 6 ─ the new link: ∂ℓ/∂a₁ (Layout C) */
  Deck.slide(T.derive({
    title: 'Cross the connection: the weight is the local derivative',
    rows: [
      { lhs: '\\dfrac{\\partial \\cy{\\hat y}}{\\partial \\ca{a_1}}', rhs: `\\cw{v_1} = ${f(W.v1)}`, why: 'ŷ = v₁a₁ + 0.56' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\ca{a_1}}', rhs: `\\cg{\\delta}\\cdot\\cw{v_1} = ${f(N.delta)} \\times ${f(W.v1)}`, why: 'chain rule' },
      { lhs: '', rhs: `\\cg{${f(N.da[0])}}`, why: 'gradient arriving at h₁' },
    ],
    result: 'The same v₁ that carried a₁ forward carries the gradient back.',
    spec: {
      id: 'c51-06', objective: 'Compute the gradient arriving at the hidden activation through the connecting weight.',
      concepts: ['Chain rule across several operations', 'Hidden neuron gradients'],
      notes: {
        objective: 'The one genuinely new step of this chapter.',
        explain: 'By the multiplication rule, the local derivative of v₁a₁ with respect to a₁ is the other factor, v₁ = 0.7. So ∂ℓ/∂a₁ = −3.2 × 0.7 = −2.24.',
        why: 'A strong connection (large |v₁|) sends back a strong gradient; a zero weight sends back nothing. The hidden neuron is blamed in proportion to how much the output listened to it.',
        mistakes: 'Using a₁ instead of v₁ here (that is ∂ℓ/∂v₁’s factor). Two products, two different "other factors".',
        expect: '−2.24.',
        ask: 'If v₁ were negative, what would the sign of ∂ℓ/∂a₁ be? (Positive: raising a₁ would then lower ŷ.)',
        next: 'Cross the ReLU, then reach the weights.',
      },
    },
  }));

  /* 7 ─ hidden neuron gradients (Layout C) */
  Deck.slide(T.derive({
    title: 'Hidden neuron: cross the ReLU, then the weights',
    rows: [
      { lhs: '\\cg{\\delta_1}', rhs: `\\dfrac{\\partial \\cl{\\ell}}{\\partial \\ca{a_1}}\\cdot \\ca{\\text{ReLU}^{\\prime}(z_1)} = ${f(N.da[0])} \\times \\ca{${f(N.fprime[0])}} = \\cg{${f(N.dz[0])}}`, why: `δ₁: error signal of h₁; z₁ = ${f(N.z[0])} > 0` },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w_{11}}}', rhs: `\\cg{\\delta_1}\\,\\cx{x_1} = ${f(N.dz[0])} \\times ${f(X1, 1)} = \\cg{${f(N.dW1[0][0])}}`, why: 'input 1 → h₁' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w_{21}}}', rhs: `\\cg{\\delta_1}\\,\\cx{x_2} = ${f(N.dz[0])} \\times ${f(X2, 1)} = \\cg{${f(N.dW1[1][0])}}`, why: 'input 2 → h₁' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{b_1}}', rhs: `\\cg{\\delta_1} = \\cg{${f(N.db1[0])}}`, why: 'bias of h₁' },
    ],
    result: 'Inside h₁ it is Chapter 50 again: δ₁ times each input.',
    spec: {
      id: 'c51-07', objective: 'Compute the hidden neuron’s error signal and the gradients of its weights and bias.',
      concepts: ['Hidden neuron gradients', 'Chain rule across several operations'],
      notes: {
        objective: '§14 item 12: backprop through two connected neurons, completed.',
        explain: 'δ₁ = −2.24 × ReLU′(1.2) = −2.24 × 1 = −2.24. Then weight = δ₁ × its input: w₁₁ gets −2.24 × 1 = −2.24, w₂₁ gets −2.24 × 2 = −4.48. Bias: −2.24.',
        math: 'Full chain for w₂₁: ∂ℓ/∂w₂₁ = 2(ŷ − y) · v₁ · ReLU′(z₁) · x₂ = (−3.2)(0.7)(1)(2) = −4.48.',
        why: 'w₂₁ is blamed twice as much as w₁₁ because its input (2 bedrooms) is twice as large as x₁ (1.0).',
        expect: '−2.24, −2.24, −4.48, −2.24.',
        ask: 'Which hidden parameter has the largest gradient? (w₂₁.)',
        next: 'The whole chain in one animation.',
      },
    },
  }));

  /* 8 ─ player: backward along the chain */
  const steps = [
    'Start at the loss: ∂ℓ/∂ℓ = 1',
    `Square: × 2e = × (${f(2 * N.yhat - 2 * Y)}) → ∂ℓ/∂e = ${f(N.delta)}`,
    `Error: × 1 → ∂ℓ/∂ŷ = ${f(N.delta)} (also ∂ℓ/∂v₁ = δ·a₁ = ${f(N.dv[0])})`,
    `Output weight: × v₁ = × ${f(W.v1)} → ∂ℓ/∂a₁ = ${f(N.da[0])}`,
    `ReLU: × ReLU′(${f(N.z[0])}) = × 1 → ∂ℓ/∂z₁ = ${f(N.dz[0])}`,
    `Hidden weight: × x₁ = × ${f(X1, 1)} → ∂ℓ/∂w₁₁ = ${f(N.dW1[0][0])}`,
  ];
  Deck.slide({
    id: 'c51-08', type: 'animation', title: 'The gradient passes through both neurons',
    objective: 'Animate the backward pass from the loss through the output neuron and the hidden neuron to w₁₁.',
    concepts: ['Chain rule across several operations', 'One neuron feeding another'],
    html: `
    <svg viewBox="0 40 1380 410" style="width:100%"></svg>
    <div class="row" style="gap:40px;align-items:center;margin-top:16px"><div class="pl"></div><p class="lead now" style="margin:0;flex:1;font-size:29px"></p></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), now = body.querySelector('.now');
      const render = (k) => {
        svg.innerHTML = '';
        BP.twoChain(svg, S0, { upto: k, arrow: k > 0 ? true : false, bold: k ? 6 - k : null });
        now.textContent = k ? `${k}. ${steps[k - 1]}` : 'Press Next: the backward pass starts at the loss.';
      };
      UI.player(body.querySelector('.pl'), steps.length, render, ctx);
    },
    notes: {
      objective: 'See every multiplication in order.',
      explain: 'Six frames, right to left. Each new gradient = the gradient to its right × the local derivative on the arrow between them. Frame 4 is the new one: the output weight v₁ is the local derivative from ŷ back to a₁.',
      math: '∂ℓ/∂w₁₁ = 1 × (−3.2) × 1 × 0.7 × 1 × 1 = −2.24.',
      ask: 'At which frame would the gradient die if z₁ were negative? (Frame 5: × 0.)',
      expect: '1, −3.2, −3.2, −2.24, −2.24, −2.24.',
      next: 'The pattern as a formula.',
    },
  });

  /* 9 ─ the formula */
  Deck.slide(T.formula({
    title: 'The hidden error signal, in one line',
    tex: '\\cg{\\delta_1} = \\underbrace{\\cg{\\delta}}_{\\text{output}}\\cdot\\underbrace{\\cw{v_1}}_{\\text{connection}}\\cdot\\underbrace{\\ca{f^{\\prime}(z_1)}}_{\\text{activation}} \\qquad \\frac{\\partial \\cl{\\ell}}{\\partial \\cw{w_{i1}}} = \\cg{\\delta_1}\\,\\cx{x_i}',
    legend: [
      { tex: '\\cg{\\delta}', meaning: `output error signal, 2(ŷ − y) = ${f(N.delta)}` },
      { tex: '\\cw{v_1}', meaning: `connecting weight, ${f(W.v1)}: how much the output listened to h₁` },
      { tex: '\\ca{f^{\\prime}(z_1)}', meaning: `activation slope at h₁: ReLU′(${f(N.z[0])}) = 1` },
      { tex: '\\cg{\\delta_1}\\,\\cx{x_i}', meaning: 'gradient of each weight into h₁ (i = 1, 2: which input)' },
    ],
    reveal: true,
    spec: {
      id: 'c51-09', objective: 'Write the hidden neuron’s error signal as output δ × connecting weight × activation slope.',
      concepts: ['Hidden neuron gradients', 'Chain rule across several operations'],
      notes: {
        objective: 'The rule that makes backprop scale: one δ per neuron, passed backwards.',
        explain: 'Every hidden neuron’s δ is the next neuron’s δ, times the weight between them, times its own activation slope. Then every weight gradient is "δ of the neuron it enters × the value it carries".',
        math: 'δ₁ = δ·v₁·f′(z₁) = −3.2 × 0.7 × 1 = −2.24. In Chapter 52 a hidden neuron feeding several outputs SUMS these terms; Chapter 53 writes all of them as one matrix product.',
        ask: 'How many multiplications does it take to get δ₁ from δ? (Two.) And all three weight gradients of h₁? (Three more.)',
        next: 'Verify by nudging.',
      },
    },
  }));

  /* 10 ─ finite-difference check (table) */
  const ND = C.nudge, H = NN.ex.p07.ch46.h;
  Deck.slide(T.compare({
    title: 'Check: nudge each parameter by 0.01',
    cols: ['Parameter', 'Loss after nudge', 'Slope (Δℓ / 0.01)', 'Backprop'],
    rows: [
      ['v₁', f(ND.v1.after, 4), f(ND.v1.slope, 3), `<b class="c-grad">${f(N.dv[0])}</b>`],
      ['w₁₁', f(ND.w11.after, 4), f(ND.w11.slope, 3), `<b class="c-grad">${f(N.dW1[0][0])}</b>`],
      ['w₂₁', f(ND.w21.after, 4), f(ND.w21.slope, 3), `<b class="c-grad">${f(N.dW1[1][0])}</b>`],
      ['b₁', f(ND.b1.after, 4), f(ND.b1.slope, 3), `<b class="c-grad">${f(N.db1[0])}</b>`],
    ],
    reveal: true,
    statement: `Loss before: ${f(N.loss)}. Every slope agrees with backprop to about 1%.`,
    spec: {
      id: 'c51-10', objective: 'Verify the two-neuron gradients against finite-difference slopes.',
      concepts: ['Hidden neuron gradients', 'Output neuron gradients'],
      notes: {
        explain: `Each row re-runs the whole forward pass with one parameter raised by h = ${H}. The slope (new loss − 2.56)/0.01 is close to the backprop gradient. Small differences come from the curvature of the squared loss; a central difference with h = 10⁻⁶ (in the tests) matches to 6 decimals.`,
        math: 'Forward difference error ≈ (h/2)·∂²ℓ/∂θ². E.g. w₁₁: ∂²ℓ/∂w₁₁² = 2(v₁x₁)² = 0.98, error ≈ 0.005.',
        ask: 'How many forward passes did this table cost? (Four plus the original. Backprop gave all four from one backward pass.)',
        next: 'Experiment with the chain.',
      },
    },
  }));

  /* 11 ─ calculator (Layout D) */
  Deck.slide({
    id: 'c51-11', type: 'interactive-calculator', tag: 'Try it', title: 'Two-neuron backpropagation calculator',
    objective: 'Change the connecting weight and the hidden neuron’s parameters and watch every gradient along the chain update.',
    concepts: ['Hidden neuron gradients', 'Chain rule across several operations'],
    html: `
    <div class="row" style="gap:30px;align-items:center;height:100%">
      <div style="flex:2.3"><svg viewBox="0 40 1380 410" style="width:100%"></svg>
        <div class="row" style="gap:36px;margin-top:10px;justify-content:center">
          <div class="readout"><div class="label" style="text-transform:none;letter-spacing:0">∂ℓ/∂v₁</div><div class="v gv" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label" style="text-transform:none;letter-spacing:0">∂ℓ/∂w₂₁</div><div class="v g21" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label" style="text-transform:none;letter-spacing:0">∂ℓ/∂b₁</div><div class="v gb" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Loss</div><div class="v ll" style="color:var(--loss-t)"></div></div>
        </div></div>
      <div class="col card" style="flex:.9">
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const draw = (v) => {
        const S = calc(Object.assign({}, BASE, v));
        svg.innerHTML = '';
        BP.twoChain(svg, S, { arrow: true });
        body.querySelector('.gv').textContent = f(S.dv1, 3); body.querySelector('.g21').textContent = f(S.dw21, 3);
        body.querySelector('.gb').textContent = f(S.db1, 3); body.querySelector('.ll').textContent = f(S.l, 3);
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'v1', name: 'Connection v₁', min: -2, max: 3, step: 0.05, value: W.v1, color: 'weight', decimals: 2 },
        { key: 'w11', name: 'Weight w₁₁', min: -2, max: 2, step: 0.05, value: W.w11, color: 'weight', decimals: 2 },
        { key: 'b1', name: 'Bias b₁', min: -3, max: 2, step: 0.05, value: W.b1, color: 'bias', decimals: 2 },
      ], ctx, draw);
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: 'Experiment: what controls the gradient reaching a hidden neuron?',
      explain: 'Inputs stay at x = [1, 2], target 3, and h₂’s contribution at 0.56. The chain and all gradients are recomputed live with the same formulas as NN.network.',
      experiments: ['Set v₁ = 0: ∂ℓ/∂a₁ and every hidden gradient become 0, though ∂ℓ/∂v₁ is still −3.84 (the output can still learn to use h₁).', 'Make v₁ negative: the hidden gradients flip sign.', 'Lower b₁ below −1.1: z₁ < 0, ReLU blocks, hidden gradients 0 — and ∂ℓ/∂v₁ also 0 because a₁ = 0.', 'Find v₁ that makes the loss 0 ((3 − 0.56)/1.2 ≈ 2.03): every gradient vanishes.'],
      ask: 'Why does ∂ℓ/∂v₁ depend on a₁, but ∂ℓ/∂a₁ depend on v₁? (Multiplication rule: each factor’s derivative is the other factor.)',
      expect: 'Default: −3.84, −4.48, −2.24, loss 2.56.',
      next: 'The most common mistake with connected neurons.',
    },
  });

  /* 12 ─ common mistake: updated v₁ */
  const WR = N.wrong;
  Deck.slide({
    id: 'c51-12', type: 'misconception', valign: 'center', tag: 'Common mistake', title: 'Update v₁ first, then send the gradient back?',
    objective: 'See that sending the gradient back through an already-updated weight gives wrong hidden gradients.',
    concepts: ['Hidden neuron gradients'],
    html: `
    <div class="row" style="gap:60px">
      <div class="col myth"><div class="label">Wrong order</div>
        <div class="math-sm" style="line-height:2.1">
          <div>1. update first: \\(\\cw{v_1} \\leftarrow ${f(W.v1)} - ${N.lr} \\times (${f(N.dv[0])}) = ${f(WR.v1new, 3)}\\)</div>
          <div>2. \\(\\dfrac{\\partial \\ell}{\\partial a_1} = ${f(N.delta)} \\times ${f(WR.v1new, 3)} = ${f(WR.da1, 4)}\\)</div>
          <div>3. \\(\\dfrac{\\partial \\ell}{\\partial w_{11}} = \\cl{${f(WR.dw11, 4)}}\\)</div></div></div>
      <div class="col fact" data-step="1"><div class="label">Right order</div>
        <div class="math-sm" style="line-height:2.1">
          <div>1. \\(\\dfrac{\\partial \\ell}{\\partial a_1} = ${f(N.delta)} \\times ${f(W.v1)} = ${f(N.da[0])}\\)</div>
          <div>2. \\(\\dfrac{\\partial \\ell}{\\partial w_{11}} = \\cy{${f(N.dW1[0][0])}}\\)</div>
          <div>3. then update v₁ and w₁₁ together</div></div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">Send gradients back through the original weights. Update only after the backward pass.</div>`,
    notes: {
      objective: 'The original-parameters rule, in the setting where it is easiest to break.',
      explain: 'Left: v₁ is updated to 0.892 as soon as its gradient is known, and then used to send the gradient into h₁: −3.2 × 0.892 = −2.8544. That is 27% too large — it is not the gradient of the loss at the current parameters.',
      why: 'The backward pass must use the same weights as the forward pass that produced the values. Real implementations store all gradients first (Chapter 52) and the optimizer applies every update at once.',
      mistakes: 'Updating weights inside the backward loop of hand-written code.',
      ask: 'Is −2.8544 the gradient of anything? (Not of this loss at either the old or the new parameters: the forward values belong to the old v₁.)',
      next: 'Check yourself.',
    },
  });

  /* 13 ─ knowledge check: the h₂ path */
  Deck.slide(T.check({
    question: `Now follow h₂: \\(z_2 = ${f(N.z[1])}\\) (ReLU active), connecting weight \\(v_2 = ${f(W.v2)}\\), output \\(\\delta = ${f(N.delta)}\\), input \\(x_1 = ${f(X1, 1)}\\). Find \\(\\partial\\ell/\\partial a_2\\) and \\(\\partial\\ell/\\partial w_{12}\\).`,
    answer: `\\(\\partial\\ell/\\partial a_2 = \\delta\\, v_2 = ${f(N.delta)} \\times ${f(W.v2)} = \\mathbf{${f(N.da[1])}}\\)<br>\\(\\delta_2 = ${f(N.da[1])} \\times \\text{ReLU}'(${f(N.z[1])}) = ${f(N.da[1])} \\times 1 = ${f(N.dz[1])}\\)<br>\\(\\partial\\ell/\\partial w_{12} = \\delta_2\\, x_1 = ${f(N.dz[1])} \\times ${f(X1, 1)} = \\mathbf{${f(C.dw12)}}\\)`,
    spec: {
      id: 'c51-13', objective: 'Apply the two-neuron chain to the second hidden neuron.',
      notes: {
        explain: 'Same three steps with h₂’s numbers: connecting weight v₂ = 0.6, ReLU′(0.6) = 1, input x₁ = 1.',
        expect: '∂ℓ/∂a₂ = −1.92, ∂ℓ/∂w₁₂ = −1.92.',
        mistakes: 'Using v₁ for h₂’s connection. Each hidden neuron receives the gradient through ITS OWN outgoing weight.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['the neuron in the middle', 'hidden neuron', '\\(h_1,\\ a_1\\)', 'c-act', 'Chapter 43'],
      ['how much the output listened', 'connecting weight', '\\(v_1 = \\partial\\hat y/\\partial a_1\\)', 'c-weight', 'this chapter'],
      ['blame arriving at h₁', 'hidden error signal', '\\(\\delta_1 = \\delta\\, v_1 f\'(z_1)\\)', 'c-grad', 'this chapter'],
      ['a weight’s share of blame', 'weight gradient', '\\(\\delta_1 x_i\\)', 'c-grad', 'Chapter 49'],
    ],
    spec: {
      id: 'c51-14', objective: 'Map story words to the terms of two-neuron backpropagation.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 51 in four takeaways',
    lines: [
      { h: 'Output neuron first', d: `δ = ${f(N.delta)}, ∂ℓ/∂v₁ = δ·a₁ = ${f(N.dv[0])}`, c: 'pred' },
      { h: 'Through the connection', d: `∂ℓ/∂a₁ = δ·v₁ = ${f(N.da[0])}`, c: 'weight' },
      { h: 'Then Chapter 50 again', d: `δ₁ = ${f(N.dz[0])}; ∂ℓ/∂w₂₁ = ${f(N.dW1[1][0])}`, c: 'grad' },
      { h: 'Original weights only', d: 'update after the backward pass', c: 'loss' },
    ],
    next: { num: 52, title: 'Backpropagation through a multilayer network', text: 'Put h₂ back: compute all nine gradients of the 2-2-1 network, then update and check the new loss.' },
    spec: {
      id: 'c51-15', objective: 'Consolidate the chapter and preview Chapter 52.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"An input x₁ feeds both h₁ and h₂. How will its gradient combine the two paths?" (Add them — Chapter 48.)', next: 'Chapter 52.' },
    },
  }));
})();
