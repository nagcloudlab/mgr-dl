/* ===========================================================
   Part 7 helper (used by Chapters 47–50): the one-neuron chain of the design reference (p13)
   w → Multiply (p = w·x) → Add bias (ŷ = p + b) → Error (e = ŷ − y) → Square (ℓ = e²)
   Fixed positions in a 1400-wide viewBox. Flags: true = shown, number = revealed at that step, false = absent.
   =========================================================== */
(function () {
  const O = NN.ex.p07.one, G = NN.ex.p07.oneG, f = BP.f;
  BP.CX = [130, 410, 690, 970, 1250];
  BP.oneChain = function (svg, o = {}) {
    const v = o.values || { w: O.w, p: G.values.p, yhat: G.values.yhat, e: G.values.e, l: G.values.l };
    const g = o.grads || { w: G.grads.w, p: G.grads.p, yhat: G.grads.yhat, e: G.grads.e, l: G.grads.l };
    const loc = o.locals || [O.x, G.locals.yhat[0], G.locals.e[0], G.locals.l[0]];
    const flag = (a, i) => (Array.isArray(a) ? a[i] : a);
    const Y = 120, ids = ['w', 'p', 'yhat', 'e', 'l'], dy = o.noSubs ? -64 : 0;
    const label = o.labels || ['Weight', 'Multiply', 'Add bias', 'Error', 'Square'];
    const sub = o.subs || [`w`, `p = w·x  (x = ${f(O.x)})`, `ŷ = p + b  (b = ${f(O.b)})`, `e = ŷ − y  (y = ${f(O.y)})`, 'ℓ = e²'];
    const col = ['weight', 'weight', 'bias', 'loss', 'loss'];
    const nodes = [], edges = [], notes = [];
    ids.forEach((id, i) => {
      const s = flag(o.boxes == null ? true : o.boxes, i);
      if (s === false) return;
      nodes.push({ id, x: BP.CX[i], y: Y, w: 210, h: 104, label: label[i], value: f(v[id]), c: col[i], step: s === true ? null : s, sub: o.noSubs ? null : sub[i], sfs: 22, bold: o.bold === i });
      if (i) edges.push({ from: ids[i - 1], to: id, step: s === true ? null : s });
    });
    BP.boxes(svg, { nodes, edges });
    if (o.locals !== false && o.showLocals) {
      const lab = o.localNames || ['∂p/∂w = x', '∂ŷ/∂p', '∂e/∂ŷ', '∂ℓ/∂e = 2e'];
      if (o.localTitle !== false) BP.text(svg, 14, 300 + dy, 'local', { c: 'op', fs: 22, fw: 700, anchor: 'start', halo: false, step: typeof o.showLocals === 'number' ? o.showLocals : null });
      loc.forEach((d, i) => {
        const s = flag(o.showLocals, i);
        if (s === false) return;
        BP.text(svg, (BP.CX[i] + BP.CX[i + 1]) / 2, 286 + dy, lab[i], { c: 'op', fs: 22, fw: 600, step: s === true ? null : s });
        BP.text(svg, (BP.CX[i] + BP.CX[i + 1]) / 2, 322 + dy, `× ${f(d)}`.replace('× −', '× (−') + (d < 0 ? ')' : ''), { c: 'op', fs: 30, fw: 700, step: s === true ? null : s });
      });
    }
    if (o.showGrads) {
      const names = ['∂ℓ/∂w', '∂ℓ/∂p', '∂ℓ/∂ŷ', '∂ℓ/∂e', '∂ℓ/∂ℓ'];
      ids.forEach((id, i) => {
        const s = flag(o.showGrads, i);
        if (s === false) return;
        BP.text(svg, BP.CX[i], 400 + dy, `${names[i]} = ${f(g[id])}`, { c: 'grad', fs: 28, step: s === true ? null : s });
      });
    }
    if (o.backArrow) BP.backArrow(svg, 1360, 40, 440 + dy, o.backCaption || 'Backward: multiply local derivatives', o.backArrow === true ? null : o.backArrow);
  };
})();

/* ===========================================================
   Chapter 47 — The chain rule                            (Part 7 · CORE)
   Story: Ravi's smallest pricing neuron (x = 2 → 2,000 sq. ft., target 9 → ₹90 lakh; w = 3, b = 1).
   To blame w, follow its effect through ×, +, − and square. Local slopes first (by nudging),
   then the chain rule on the curriculum example u = 2x, s = u + 3, q = s², then the neuron chain.
   Numbers: NN.ex.p07.one / oneG / ch47.
   =========================================================== */
(function () {
  const S = NN.scalar, O = NN.ex.p07.one, C = NN.ex.p07.ch47, K = C.chain, f = BP.f;
  const TITLE = 'The chain rule';
  Deck.chapter({ id: 'c47', part: 7, num: 47, title: TITLE, complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 47, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'A weight changes the loss only through a chain of other calculations. How do the slopes along that chain combine?',
    spec: {
      id: 'c47-01', objective: 'Pose the chapter question: how do derivatives combine through a sequence of operations?',
      notes: {
        explain: 'Chapter 46: the backward pass reuses work by splitting a long path into steps. Today: the rule that makes the split exact.',
        prereq: 'Derivative as slope (Ch 18–19), partial derivatives (Ch 20).',
        ask: '"If doubling your hours doubles your pay, and the tax is a tenth of pay, how does tax change per extra hour?"',
        expect: 'Multiply the two rates: 2 × 0.1. That is the chain rule in disguise.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Three local rules', d: 'through ×, through +, through a square', c: 'weight' },
      { h: 'Local derivatives', d: 'each operation knows only its own slope', c: 'op' },
      { h: 'The chain rule', d: 'multiply local slopes along the path', c: 'grad' },
      { h: 'Forward, then backward', d: 'values first, then gradients from the end', c: 'pred' },
    ],
    footnote: 'Every rule is checked by a small nudge — no rule is taken on trust.',
    spec: {
      id: 'c47-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, returned to in the summary.', prereq: 'Slope = change in output ÷ change in input.', next: 'Ravi’s smallest neuron.' },
    },
  }));

  /* 3 ─ problem: the neuron is a chain */
  Deck.slide({
    id: 'c47-03', valign: 'center', type: 'problem-statement', scene: 'Scene 1', title: 'A weight acts through a chain of operations',
    subtitle: `Ravi’s smallest neuron: x = ${f(O.x)}, w = ${f(O.w)}, b = ${f(O.b)}, target y = ${f(O.y)}; identity activation.`,
    objective: 'See the one-neuron forward pass as a chain of four operations between the weight and the loss.',
    concepts: ['Composite functions', 'Dependency between calculations'],
    html: `
    <svg viewBox="0 30 1400 260" style="width:100%"></svg>
    <div class="statement" data-step="5" style="margin-top:46px">To know how ℓ reacts to w, we must pass through every box.</div>`,
    mount(body) { BP.oneChain(body.querySelector('svg'), { boxes: [true, 1, 2, 3, 4] }); },
    notes: {
      objective: 'Show the dependency chain w → p → ŷ → e → ℓ.',
      explain: 'Units as in the 2-2-1 network: x = 2 is 2,000 sq. ft., y = 9 is ₹90 lakh. One box per click: 3 × 2 = 6; 6 + 1 = 7; 7 − 9 = −2; (−2)² = 4.',
      math: 'p = w·x (weighted input), ŷ = p + b (identity activation, so the prediction is z itself), e = ŷ − y (the error; the residual of Chapter 14 is r = y − ŷ = +2, the opposite sign), ℓ = e² (squared loss of one sample).',
      why: 'w never touches ℓ directly. Its influence has to travel through three later operations.',
      mistakes: 'Writing e = 9 − 7 = 2. Inside derivatives we use e = ŷ − y, so e = −2. Squaring gives 4 either way, but the sign matters for the slope.',
      expect: 'p = 6, ŷ = 7, e = −2, ℓ = 4.',
      ask: 'Which boxes depend on w? (All four after it.)',
      next: 'One box at a time: how does each operation pass a change along?',
    },
  });

  const nudgeTable = (rows) => `<table class="data" style="width:100%"><tr><th></th><th>Before</th><th>After nudge</th><th>Change</th></tr>${rows.map((r) => `<tr ${r.step ? `data-step="${r.step}"` : ''}><td class="${r.cls || ''} b">${r.name}</td><td>${r.a}</td><td>${r.b}</td><td class="b">${r.d}</td></tr>`).join('')}</table>`;

  /* 4 ─ rule 1: multiplication */
  const M1 = C.mul;
  Deck.slide({
    id: 'c47-04', type: 'numerical-example', scene: 'Rule 1', title: 'Through multiplication: the slope is the other factor',
    objective: 'Find the derivative of a product with respect to one factor by nudging it.',
    concepts: ['Local derivatives'],
    html: `
    <div class="row" style="gap:70px;align-items:center;height:100%">
      <div class="col" style="flex:1.1">${T.compose({ terms: [{ lbl: 'weight w', val: f(M1.w), c: 'w' }, { lbl: 'input x', val: f(M1.x), c: 'x' }, { lbl: 'product p', val: f(M1.p), c: 'z' }], ops: ['×', '='], tex: '\\cw{w} \\times \\cx{x} = p' })}</div>
      <div class="col">
        <div data-step="1">${nudgeTable([{ name: 'w', cls: 'c-weight', a: f(M1.w), b: f(M1.w + C.h), d: `+${C.h}` }, { name: 'p', a: f(M1.p), b: f(M1.pNudged), d: `+${f(M1.pNudged - M1.p)}` }])}</div>
        <div class="math-md" data-step="2" style="margin-top:30px">\\(\\dfrac{\\partial p}{\\partial \\cw{w}} = \\dfrac{${f(M1.pNudged - M1.p)}}{${C.h}} = ${f(M1.x)} = \\cx{x}\\)</div>
        <div class="statement" data-step="3" style="margin-top:30px">\\(\\partial p/\\partial \\cw{w} = \\cx{x}\\) and \\(\\partial p/\\partial \\cx{x} = \\cw{w}\\).</div>
      </div>
    </div>`,
    notes: {
      objective: 'Rule 1 from experience: nudging one factor changes the product by the other factor times the nudge.',
      explain: 'Step 1: w goes 3 → 3.1; p goes 6 → 6.2. Step 2: the change 0.2 divided by the nudge 0.1 is 2 — exactly x. Step 3: by symmetry, nudging x changes p by w per unit.',
      math: 'p = w·x is linear in w, so the nudge gives the exact slope for any size of nudge: ((w + h)x − wx)/h = x.',
      why: 'Every weight in every network enters through a multiplication. Its local slope is always "the thing it multiplies".',
      mistakes: 'Answering ∂p/∂w = w. The slope with respect to w is the OTHER factor.',
      expect: '∂p/∂w = 2, ∂p/∂x = 3.',
      ask: 'If x were 10 (a bigger house), how sensitive would p be to w? (10 per unit of w.)',
      whiteboard: 'Draw a rectangle w by x; widen w by a sliver; the added area is x × sliver.',
      next: 'Rule 2: addition.',
    },
  });

  /* 5 ─ rule 2: addition */
  const A2 = C.add;
  Deck.slide({
    id: 'c47-05', type: 'numerical-example', scene: 'Rule 2', title: 'Through addition: the slope is 1',
    objective: 'Find the derivative of a sum with respect to either term by nudging it.',
    concepts: ['Local derivatives'],
    html: `
    <div class="row" style="gap:70px;align-items:center;height:100%">
      <div class="col" style="flex:1.1">${T.compose({ terms: [{ lbl: 'product p', val: f(A2.p), c: 'z' }, { lbl: 'bias b', val: f(A2.b), c: 'b' }, { lbl: 'prediction ŷ', val: f(A2.yhat), c: 'y' }], ops: ['+', '='], tex: 'p + \\cb{b} = \\cy{\\hat y}' })}</div>
      <div class="col">
        <div data-step="1">${nudgeTable([{ name: 'b', cls: 'c-bias', a: f(A2.b), b: f(A2.b + C.h), d: `+${C.h}` }, { name: 'ŷ', cls: 'c-pred', a: f(A2.yhat), b: f(A2.yhatNudged), d: `+${f(A2.yhatNudged - A2.yhat)}` }])}</div>
        <div class="math-md" data-step="2" style="margin-top:30px">\\(\\dfrac{\\partial \\cy{\\hat y}}{\\partial \\cb{b}} = \\dfrac{${f(A2.yhatNudged - A2.yhat)}}{${C.h}} = 1\\)</div>
        <div class="statement" data-step="3" style="margin-top:30px">Addition passes any change through unchanged: \\(\\partial \\cy{\\hat y}/\\partial p = \\partial \\cy{\\hat y}/\\partial \\cb{b} = 1\\).</div>
      </div>
    </div>`,
    notes: {
      objective: 'Rule 2: a sum responds one-for-one to each term.',
      explain: 'Step 1: b goes 1 → 1.1, ŷ goes 7 → 7.1. Step 2: 0.1 / 0.1 = 1. Step 3: the same holds for the other term p.',
      math: 'ŷ = p + b, so ∂ŷ/∂b = 1 and ∂ŷ/∂p = 1, whatever the values. Subtraction is the same with a sign: for e = ŷ − y, ∂e/∂ŷ = 1 and ∂e/∂y = −1.',
      why: 'Biases always enter by addition; so do the terms of every weighted sum. Their local slope is always 1.',
      mistakes: 'Thinking a large bias makes ŷ more sensitive to b. The slope is 1 no matter how large b is.',
      expect: '∂ŷ/∂b = 1.',
      ask: 'What is ∂e/∂ŷ for e = ŷ − y? (1.) And ∂e/∂y? (−1.)',
      next: 'Rule 3: the square at the end.',
    },
  });

  /* 6 ─ rule 3: squared loss (graph + numbers) */
  const Q3 = C.sq;
  Deck.slide({
    id: 'c47-06', type: 'graph-exploration', scene: 'Rule 3', title: 'Through the squared loss: the slope is 2(ŷ − y)',
    objective: 'Find the derivative of the squared loss with respect to the prediction, and see it as the slope of a parabola.',
    concepts: ['Local derivatives'],
    html: `
    <div class="row" style="gap:50px;align-items:center;height:100%">
      <div style="flex:1.15"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cl{\\ell} = (\\cy{\\hat y} - \\ct{y})^2\\)</div>
        <div data-step="1" style="margin-top:20px">${nudgeTable([{ name: 'ŷ', cls: 'c-pred', a: f(Q3.yhat), b: f(Q3.yhat + C.hSmall), d: `+${C.hSmall}` }, { name: 'ℓ', cls: 'c-loss', a: f(Q3.loss), b: f(Q3.lossNudgedSmall, 4), d: f(Q3.lossNudgedSmall - Q3.loss, 4) }])}</div>
        <div class="math-md" data-step="2" style="margin-top:24px">\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}} \\approx \\dfrac{${f(Q3.lossNudgedSmall - Q3.loss, 4)}}{${C.hSmall}} \\approx ${f((Q3.lossNudgedSmall - Q3.loss) / C.hSmall, 2)}\\)</div>
        <div class="math-md" data-step="3" style="margin-top:18px">\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}} = 2(\\cy{${f(Q3.yhat)}} - \\ct{${f(Q3.y)}}) = \\cg{${f(Q3.slope)}}\\)</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [5, 12], y: [0, 10], box: [90, 50, 640, 380], xticks: [5, 6, 7, 8, 9, 10, 11, 12], yticks: [0, 2, 4, 6, 8, 10], xlabel: 'prediction ŷ (₹10 lakh)', ylabel: 'loss ℓ', fs: 22 });
      G.curve((t) => NN.loss.squared.f(Q3.y, t), { stroke: Plot.C.loss[0] });
      const tan = Plot.el('g', { 'data-step': 3 }, G.plot);
      G.line(Q3.slope, Q3.loss - Q3.slope * Q3.yhat, { stroke: Plot.C.grad[0], 'stroke-dasharray': '10 7', 'stroke-width': 3.5 }, tan);
      Plot.el('circle', { cx: G.sx(Q3.yhat), cy: G.sy(Q3.loss), r: 9, fill: Plot.C.loss[0], stroke: '#fff', 'stroke-width': 2.5 }, G.plot);
      Plot.el('text', { x: G.sx(Q3.yhat) + 16, y: G.sy(Q3.loss) - 14, 'font-size': 24, 'font-weight': 700, fill: Plot.C.loss[0], text: `(${f(Q3.yhat)}, ${f(Q3.loss)})` }, svg);
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: Plot.C.loss[0], label: 'ℓ = (ŷ − 9)²' }, { kind: 'line', color: Plot.C.grad[0], dash: '10 7', label: 'tangent, slope −4' }]);
    },
    notes: {
      objective: 'Rule 3: the derivative of a square.',
      explain: 'The loss curve is a parabola with its bottom at ŷ = 9 (the target). At ŷ = 7 we are on the left wall. Step 1: nudge ŷ by 0.01: the loss drops from 4 to 3.9601. Step 2: −0.0399 / 0.01 ≈ −3.99. Step 3: the formula gives exactly −4, the slope of the orange tangent.',
      math: 'ℓ = (ŷ − y)² ⇒ ∂ℓ/∂ŷ = 2(ŷ − y). Split into two operations: e = ŷ − y (slope 1) and ℓ = e² (slope 2e). With a nudge of 0.1 the estimate is −3.9 (3.61 − 4 = −0.39): the curve bends, so smaller nudges approach −4.',
      why: 'This is where every backward pass starts: the loss tells the prediction which way to move. Negative slope: increasing ŷ lowers the loss.',
      mistakes: 'Forgetting the factor 2, or writing 2(y − ŷ) = +4: the sign flips and gradient descent would walk uphill.',
      expect: '∂ℓ/∂ŷ = −4.',
      ask: 'What is the slope at ŷ = 9? (0: the bottom.) At ŷ = 11? (+4.)',
      next: 'Collect the local slopes along the chain.',
    },
  });

  /* 7 ─ local derivatives along the chain */
  Deck.slide({
    id: 'c47-07', valign: 'center', type: 'concept', title: 'Every operation has its own local derivative',
    subtitle: 'Local: it needs only the numbers at that box.',
    objective: 'List the local derivative of each operation in the neuron chain, using only the values at that operation.',
    concepts: ['Local derivatives'],
    html: `
    <svg viewBox="0 30 1400 320" style="width:100%"></svg>
    <div class="statement" data-step="5" style="margin-top:40px">Each box answers one question: if my input moves by 1, how far does my output move?</div>`,
    mount(body) { BP.oneChain(body.querySelector('svg'), { showLocals: [1, 2, 3, 4], noSubs: true }); },
    notes: {
      objective: 'Name the local derivatives and compute each with numbers already on the slide.',
      explain: 'One per click: Multiply: ∂p/∂w = x = 2. Add bias: ∂ŷ/∂p = 1. Error: ∂e/∂ŷ = 1. Square: ∂ℓ/∂e = 2e = 2 × (−2) = −4.',
      math: 'A local derivative is the derivative of ONE operation’s output with respect to ONE of its inputs, holding its other inputs fixed. It is computed from that operation’s own input values (from the forward pass).',
      why: 'Local derivatives are cheap and independent: each box can compute its own without knowing anything about the rest of the network.',
      mistakes: 'Using a later value inside an earlier local derivative, e.g. writing ∂p/∂w = ŷ.',
      expect: '× 2, × 1, × 1, × (−4).',
      ask: 'Which local derivative changes if the target y changes? (Only the square’s: 2e depends on y through e.)',
      next: 'How do local slopes combine? Start with a pure maths example.',
    },
  });

  /* 8 ─ composite function (concept) */
  Deck.slide({
    id: 'c47-08', valign: 'center', type: 'concept', title: 'A function inside a function',
    subtitle: `The chapter example: q = (2x + 3)², built in three steps, at x = ${K.x}.`,
    objective: 'Write a composite function as a sequence of simple operations and evaluate it step by step.',
    concepts: ['Composite functions', 'Function inside a function', 'Dependency between calculations', 'Example a = 2x, b = a + 3, y = b²'],
    html: `
    <svg viewBox="0 30 1400 260" style="width:100%"></svg>
    <div class="math-md" data-step="4" style="text-align:center;margin-top:30px">\\(q = \\big((2x) + 3\\big)^2 \\quad\\Longleftrightarrow\\quad u = 2x,\\; s = u + 3,\\; q = s^2\\)</div>
    <div class="statement" data-step="5" style="margin-top:40px">Each step uses only the result of the step before it.</div>`,
    mount(body) {
      BP.boxes(body.querySelector('svg'), {
        nodes: [
          { id: 'x', x: 130, y: 120, w: 200, label: 'Input', value: f(K.x), c: 'input', sub: 'x' },
          { id: 'u', x: 500, y: 120, w: 200, label: 'Double', value: f(K.u), c: 'op', sub: 'u = 2x', step: 1 },
          { id: 's', x: 870, y: 120, w: 200, label: 'Add 3', value: f(K.s), c: 'op', sub: 's = u + 3', step: 2 },
          { id: 'q', x: 1240, y: 120, w: 200, label: 'Square', value: f(K.q), c: 'op', sub: 'q = s²', step: 3 },
        ],
        edges: [{ from: 'x', to: 'u', step: 1 }, { from: 'u', to: 's', step: 2 }, { from: 's', to: 'q', step: 3 }],
      });
    },
    notes: {
      objective: 'See nesting as a pipeline.',
      explain: 'This is the curriculum example a = 2x, b = a + 3, y = b², renamed u, s, q so that a, b and y keep their network meanings (activation, bias, target). One box per click: 2, 5, 25. Step 4: the nested formula and the pipeline say the same thing.',
      math: 'A composite function q(x) = g(h(k(x))) applies k, then h, then g. Here k(x) = 2x, h(u) = u + 3, g(s) = s².',
      why: 'A neuron, a layer and a whole network are composite functions of their parameters. Same structure, more boxes.',
      ask: 'What is q at x = 0? (9.) At x = −1.5? (0.)',
      expect: 'u = 2, s = 5, q = 25.',
      next: 'How does q react to u? Two operations first.',
    },
  });

  /* 9 ─ chain rule through two operations (Layout C) */
  Deck.slide(T.derive({
    title: 'The chain rule through two operations',
    intro: 'How fast does \\(q\\) change when \\(u\\) changes? Go through \\(s\\). (Each step has one input, so we write \\(d\\) instead of \\(\\partial\\).)',
    rows: [
      { lhs: '\\dfrac{dq}{du}', rhs: '\\dfrac{dq}{ds} \\cdot \\dfrac{ds}{du}', why: 'multiply the two local slopes' },
      { lhs: '', rhs: '2s \\cdot 1', why: 'square: 2s · add 3: 1' },
      { lhs: '', rhs: `2 \\times ${f(K.s)} \\times ${f(K.ds_du)}`, why: `s = ${f(K.s)} from the forward pass` },
      { lhs: '', rhs: `\\cg{${f(K.dq_du)}}`, why: 'q grows 10 times as fast as u' },
    ],
    result: 'A change in u is passed by “+ 3” unchanged, then amplified 10× by the square.',
    spec: {
      id: 'c47-09', objective: 'Apply the chain rule through two operations: dq/du = dq/ds · ds/du.',
      concepts: ['Chain rule notation', 'Total derivative'],
      notes: {
        objective: 'The chain rule in its smallest form.',
        explain: 'General rule, then the local formulas, then numbers from the forward pass (s = 5), then the result 10.',
        math: 'If q depends on s and s depends on u, then dq/du = (dq/ds)(ds/du). dq/ds = 2s (Rule 3: square); ds/du = 1 (Rule 2: addition).',
        why: 'The two-step version is the whole idea: rates of change multiply along a dependency.',
        mistakes: 'Evaluating 2s at s = u (that is, 2 × 2 = 4). Each local derivative is evaluated at ITS OWN input: the square’s input is s = 5.',
        expect: '10.',
        ask: 'Check by nudging u from 2 to 2.01: s = 5.01, q = 25.1001. Change ÷ 0.01 = ? (10.01 ≈ 10.)',
        whiteboard: 'Draw u → (+3) → s → (²) → q and write ×1 and ×10 under the two arrows.',
        next: 'Add one more operation: go all the way back to x.',
      },
    },
  }));

  /* 10 ─ chain rule through three operations (Layout C) */
  Deck.slide(T.derive({
    title: 'The chain rule through three operations',
    intro: `Now all the way back to the input \\(\\cx{x}\\) (= ${f(K.x)}):`,
    rows: [
      { lhs: '\\dfrac{dq}{d\\cx{x}}', rhs: '\\dfrac{dq}{ds} \\cdot \\dfrac{ds}{du} \\cdot \\dfrac{du}{d\\cx{x}}', why: 'one factor per operation' },
      { lhs: '', rhs: `${f(K.dq_ds)} \\times ${f(K.ds_du)} \\times ${f(K.du_dx)}`, why: 'square · add 3 · double' },
      { lhs: '', rhs: `\\cg{${f(K.dq_dx)}}`, why: 'the total derivative' },
    ],
    result: `Check by nudging x to ${f(K.x + K.nudge.h)}: \\((${f(K.nudge.after, 4)} - ${f(K.nudge.before)}) / ${K.nudge.h} = ${f((K.nudge.after - K.nudge.before) / K.nudge.h, 2)} \\approx ${f(K.dq_dx)}\\).`,
    spec: {
      id: 'c47-10', objective: 'Apply the chain rule through three operations and confirm it by nudging the input.',
      concepts: ['Chain rule notation', 'Total derivative'],
      notes: {
        objective: 'Three-step chain rule with a numerical check.',
        explain: 'Re-use dq/du = 10 from the last slide and multiply by du/dx = 2 (Rule 1: the other factor of 2x). Step 4 checks it: x = 1.01 gives q = (5.02)² = 25.2004; (25.2004 − 25)/0.01 = 20.04 ≈ 20.',
        math: 'q = (2x + 3)², so directly dq/dx = 2(2x + 3) · 2 = 4(2x + 3) = 20 at x = 1. The chain rule reaches the same answer without expanding the formula.',
        why: 'In a network, nobody writes the loss as one big formula of each weight. The chain rule lets us multiply small local pieces instead.',
        mistakes: 'Adding the local slopes (10 + 1 + 2 = 13). Rates multiply.',
        expect: '20 (check: 20.04).',
        ask: 'Which part of the product did we already have from the previous slide? (10 = dq/ds · ds/du.) That re-use is the backward pass.',
        next: 'The notation, in general.',
      },
    },
  }));

  /* 11 ─ the chain rule (formula + legend) */
  Deck.slide(T.formula({
    title: 'The chain rule',
    tex: '\\frac{d\\cl{\\ell}}{d\\theta} = \\frac{d\\cl{\\ell}}{d s_n} \\cdot \\frac{d s_n}{d s_{n-1}} \\cdots \\frac{d s_2}{d s_1} \\cdot \\frac{d s_1}{d\\theta}',
    legend: [
      { tex: '\\theta', meaning: 'the quantity we change (a weight, a bias or an input)' },
      { tex: 's_1, \\dots, s_n', meaning: 'the intermediate results it passes through, in order' },
      { tex: '\\frac{d s_{k+1}}{d s_k}', meaning: 'one local derivative: one operation, its own input' },
      { tex: '\\frac{d\\cl{\\ell}}{d\\theta}', meaning: 'the total derivative: how the loss reacts to θ' },
    ],
    reveal: true,
    spec: {
      id: 'c47-11', objective: 'Read the general chain rule as a product of local derivatives along a path.',
      concepts: ['Chain rule notation', 'Total derivative', 'Local derivatives'],
      notes: {
        objective: 'Generalise from three steps to any number.',
        explain: 'Reveal one symbol per click. The formula is a product with one factor per operation between θ and ℓ.',
        math: 'Leibniz notation makes it look as if the ds’s cancel. They are not fractions, so nothing literally cancels; the look is just a good memory aid. When a value feeds several operations, the paths ADD (Chapter 48). With partial derivatives the same rule reads ∂ℓ/∂θ = Σ over paths of the products.',
        mistakes: 'Cancelling d’s algebraically to "prove" things. The notation is a mnemonic, not arithmetic.',
        ask: 'For the neuron chain w → p → ŷ → e → ℓ, how many factors does ∂ℓ/∂w have? (Four.)',
        next: 'Forward values, then backward products.',
      },
    },
  }));

  /* 12 ─ forward then backward (step player) */
  const KF = [K.x, K.u, K.s, K.q], KL = [K.du_dx, K.ds_du, K.dq_ds];
  Deck.slide({
    id: 'c47-12', type: 'animation', title: 'Forward for values, backward for derivatives',
    objective: 'Compute a chain forward (values) and then backward (running products of local derivatives).',
    concepts: ['Local derivatives', 'Total derivative'],
    html: `
    <svg viewBox="0 30 1400 420" style="width:100%"></svg>
    <div class="row" style="gap:40px;align-items:center;margin-top:16px"><div class="pl"></div><p class="lead now" style="margin:0;flex:1;font-size:30px"></p></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), now = body.querySelector('.now');
      const names = ['x', 'u', 's', 'q'], lab = ['Input', 'Double', 'Add 3', 'Square'], X = [130, 500, 870, 1240];
      const ops = ['Forward: u = 2x = 2', 'Forward: s = u + 3 = 5', 'Forward: q = s² = 25', 'Backward: start with dq/dq = 1',
        'Backward: dq/ds = 1 × 2s = 10', 'Backward: dq/du = 10 × 1 = 10', 'Backward: dq/dx = 10 × 2 = 20'];
      const render = (k) => {
        svg.innerHTML = '';
        const nodes = names.map((n, i) => ({ id: n, x: X[i], y: 120, w: 200, label: lab[i], value: i === 0 || k >= i ? f(KF[i]) : '', c: i ? 'op' : 'input', sub: ['x', 'u = 2x', 's = u + 3', 'q = s²'][i], bold: k >= 1 && k <= 3 ? (i === k) : (k >= 4 ? i === 7 - k : false) }));
        BP.boxes(svg, { nodes, edges: [{ from: 'x', to: 'u' }, { from: 'u', to: 's' }, { from: 's', to: 'q' }] });
        if (k >= 4) {
          BP.text(svg, 14, 300, 'local', { c: 'op', fs: 22, anchor: 'start', halo: false });
          KL.forEach((d, i) => { if (k >= 7 - i) BP.text(svg, (X[i] + X[i + 1]) / 2, 300, `× ${f(d)}`, { c: 'op', fs: 30 }); });
          [3, 2, 1, 0].forEach((i) => { if (k >= 7 - i) BP.text(svg, X[i], 380, `dq/d${names[i]} = ${f([K.dq_dx, K.dq_du, K.dq_ds, 1][i])}`, { c: 'grad', fs: 28 }); });
          BP.backArrow(svg, 1360, 40, 420, '', null);
        }
        now.textContent = k ? `${k}. ${ops[k - 1]}` : 'Press Next: values flow forward first.';
      };
      UI.player(body.querySelector('.pl'), ops.length, render, ctx);
    },
    notes: {
      objective: 'See the two passes as an exact sequence.',
      explain: 'Steps 1–3 compute values left to right. Steps 4–7 start at the output with 1 and multiply by one local derivative per box, right to left. Every running product is a real derivative: dq/ds, dq/du, dq/dx.',
      math: 'The backward pass needs the forward values: the square’s local derivative 2s uses s = 5. That is why the forward pass always comes first and its values are kept.',
      why: 'Going backwards, each new derivative re-uses the previous one: one multiplication per box. Going forwards you would have to redo the product for each starting point.',
      ask: 'At step 6 we know dq/du = 10. What single multiplication gives dq/dx? (× 2.)',
      expect: '1 → 10 → 10 → 20.',
      next: 'Try it with any x.',
    },
  });

  /* 13 ─ chain rule calculator (Layout D: graph left, card right) */
  Deck.slide({
    id: 'c47-13', type: 'interactive-calculator', tag: 'Try it', title: 'Chain rule calculator',
    objective: 'Change the input of a composite function and watch the local derivatives, their product and a numerical check update together.',
    concepts: ['Chain rule notation', 'Local derivatives', 'Total derivative'],
    html: `
    <div class="row" style="gap:44px;align-items:center;height:100%">
      <div style="flex:1.1"><svg viewBox="0 0 760 540" style="width:100%"></svg></div>
      <div class="col card">
        <div class="io-in calc ctl-host"></div>
        <div class="math-sm fwd" style="margin-top:14px"></div>
        <div class="math-sm loc" style="margin-top:8px"></div>
        <div class="io-out" style="margin-top:14px"><div class="label">Chain rule result: the slope</div><div class="readout"><div class="v tot" style="color:var(--grad-t)"></div></div>
          <div class="small muted chk"></div></div>
        <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-3, 1.5], y: [0, 40], box: [90, 40, 640, 410], xticks: [-3, -2, -1, 0, 1], yticks: [0, 10, 20, 30, 40], xlabel: 'input x', ylabel: 'q = (2x + 3)²', fs: 22 });
      const qf = (x) => (2 * x + 3) ** 2;
      G.curve(qf, { stroke: Plot.C.op[0] });
      const tan = G.line(0, 0, { stroke: Plot.C.grad[0], 'stroke-dasharray': '10 7', 'stroke-width': 3.5 });
      const dot = Plot.el('circle', { r: 9, fill: Plot.C.grad[0], stroke: '#fff', 'stroke-width': 2.5 }, G.plot);
      Plot.legend(svg, 110, 14, [{ kind: 'line', color: Plot.C.op[0], label: 'q(x)' }, { kind: 'line', color: Plot.C.grad[0], dash: '10 7', label: 'tangent: slope dq/dx' }]);
      const nodes = (x) => K.nodes.map((n) => (n.id === 'x' ? Object.assign({}, n, { value: x }) : n));
      const draw = (v) => {
        const R = NN.part07.graph(nodes(v.x));
        const d = R.grads.x, h = 1e-3, num = NN.derivative.numeric(qf, v.x, h);
        G.setLine(tan, d, R.values.q - d * v.x);
        dot.setAttribute('cx', G.sx(v.x)); dot.setAttribute('cy', G.sy(R.values.q));
        Deck.tex(body.querySelector('.fwd'), `u = ${f(R.values.u)},\\; s = ${f(R.values.s)},\\; q = ${f(R.values.q, 3)}`);
        Deck.tex(body.querySelector('.loc'), `\\underbrace{${f(R.locals.q[0])}}_{dq/ds} \\times \\underbrace{${f(R.locals.s[0])}}_{ds/du} \\times \\underbrace{${f(R.locals.u[1])}}_{du/dx}`);
        body.querySelector('.tot').textContent = f(d, 2);
        body.querySelector('.chk').textContent = `nudge check (h = 0.001): ${f(num, 3)}`;
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [{ key: 'x', name: 'Input x', min: -3, max: 1.5, step: 0.1, value: K.x, color: 'input', decimals: 2 }], ctx, draw);
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: 'Experiment: the chain rule works at every input.',
      explain: 'The calculator runs the three operations forward (NN.part07.graph), multiplies the local derivatives backward, and compares the product with a central-difference check. The orange line is the tangent with that slope.',
      math: 'dq/dx = 2s · 1 · 2 = 4s = 4(2x + 3).',
      experiments: ['x = −1.5: s = 0, so dq/ds = 0 and the whole product is 0 — the bottom of the curve.', 'x = −3: s = −3; the slope is −12 (q falls as x rises).', 'x = 1.5: s = 6, slope 24. Compare with the nudge check each time.'],
      ask: 'Where is the total derivative zero, and which local factor makes it zero? (x = −1.5; the square’s factor 2s.)',
      mistakes: 'Thinking one zero local derivative could be "outvoted" by large ones. A product with a zero factor is zero — the same thing will kill gradients behind a dead ReLU (Ch 50).',
      expect: 'Default x = 1: 10 × 1 × 2 = 20.',
      next: 'A tempting shortcut.',
    },
  });

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Do slopes add along a chain?',
    myth: 'Through several operations, add up the local slopes: 10 + 1 + 2 = 13.',
    fact: `Along a chain, local slopes <b>multiply</b>: 10 × 1 × 2 = ${f(K.dq_dx)}.`,
    why: 'A change is first doubled, then passed on, then amplified 10×. Scaling twice multiplies. (Slopes add only when a value reaches the output along <i>separate</i> paths — Chapter 48.)',
    spec: {
      id: 'c47-14', objective: 'Recognise that local derivatives along one path multiply, not add.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2). The nudge check on slide 10 settles it: 20.04, not 13.',
        ask: 'If one local slope is 0.5 and the next is 0.5, what is the total? (0.25 — smaller than either. Chapter 54 builds on this.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  Deck.slide(T.check({
    question: 'Let \\(u = 3x\\), \\(s = u - 1\\), \\(q = s^2\\). At \\(x = 1\\), find \\(u, s, q\\) and \\(dq/dx\\).',
    answer: 'Forward: \\(u = 3,\\; s = 2,\\; q = 4\\).<br>Backward:<br>\\(dq/dx = 2s \\times 1 \\times 3 = 2(2) \\times 1 \\times 3 = \\mathbf{12}\\).',
    work: '<div class="label" style="font-family:var(--font)">Hint: the three local slopes</div><div>\\(\\dfrac{dq}{ds} = 2s,\\quad \\dfrac{ds}{du} = 1,\\quad \\dfrac{du}{dx} = 3\\)</div>',
    spec: {
      id: 'c47-15', objective: 'Apply the chain rule to an unseen three-step composite function.',
      notes: {
        explain: 'Forward first, then multiply the local slopes evaluated at the forward values.',
        expect: 'u = 3, s = 2, q = 4; dq/dx = 4 × 1 × 3 = 12. Check: q = (3x − 1)², dq/dx = 6(3x − 1) = 12.',
        mistakes: 'Using ds/du = −1 because of the minus sign: s = u − 1 subtracts a constant, so ds/du = +1.',
        next: 'The new vocabulary.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['a calculation that uses another’s result', 'composite function', '\\(q = (2x+3)^2\\)', '', 'this chapter'],
      ['how one box reacts to its own input', 'local derivative', '\\(ds/du\\)', '', 'this chapter'],
      ['how the end reacts to the start', 'total derivative', '\\(dq/dx\\)', 'c-grad', 'this chapter'],
      ['multiply local slopes along the path', 'chain rule', '\\(\\frac{dq}{ds}\\cdot\\frac{ds}{du}\\cdot\\frac{du}{dx}\\)', 'c-grad', 'this chapter'],
      ['values first, slopes from the end', 'forward pass, backward pass', '→ then ←', '', 'Chapter 46'],
    ],
    spec: {
      id: 'c47-16', objective: 'Map story words to chain-rule terms and notation.',
      notes: { explain: 'One row per click.', math: 'd is used for functions of one variable; ∂ (partial) when other variables are held fixed. In networks, every gradient is a partial derivative.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 47 in four takeaways',
    lines: [
      { h: '× · + · square', d: 'slopes: the other factor · 1 · 2(ŷ − y)', c: 'weight' },
      { h: 'Local derivatives', d: 'one operation, its own input values', c: 'op' },
      { h: 'Chain rule', d: 'multiply local slopes along the path', c: 'grad' },
      { h: 'Forward, then backward', d: `values, then running products: 1, 10, 10, ${f(K.dq_dx)}`, c: 'pred' },
    ],
    next: { num: 48, title: 'Computational graphs', text: 'Draw any calculation as boxes and arrows, so the chain rule becomes mechanical — even when paths split and join.' },
    spec: {
      id: 'c47-17', objective: 'Consolidate the chapter and preview Chapter 48.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"For Ravi’s neuron, which four local derivatives would you multiply to get ∂ℓ/∂w?" (−4, 1, 1, 2 — Chapter 49 does it.)',
        next: 'Chapter 48: computational graphs.',
      },
    },
  }));
})();
