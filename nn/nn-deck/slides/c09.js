/* ===========================================================
   Chapter 09 — The complete single-input neuron      (Part 2 · CORE)
   Story: weight (Ch 07) + bias (Ch 08) + identity activation = one complete neuron that
   prices the customer's 1,200 sq. ft. house at ₹34 lakh.
   Numbers: NN.ex.p02.ch09. Maths: NN.part02.neuron. Diagram: window.NeuronSeq (c06.js).
   =========================================================== */
(function () {
  const E = NN.ex.p02.ch09, S = NN.scalar, P2 = NN.part02, C = Plot.C, H = NN.data.houses5, NS = window.NeuronSeq;
  const CU = E.customer, ONE = E.one, CA = E.calc;

  Deck.chapter({ id: 'c09', part: 2, num: 9, title: 'The complete single-input neuron', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 9, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'The complete single-input neuron', questionStep: 1,
    question: `A customer’s house is ${(CU.x * 100).toLocaleString('en-IN')} sq. ft. What price does one complete neuron give, and how?`,
    spec: {
      id: 'c09-01', objective: 'Pose the chapter question: put every part together and price a new house.',
      notes: {
        explain: 'Chapters 06–08 built the neuron and studied its two knobs. Today we assemble the complete neuron and use it on a house it has never seen.',
        ask: '"Which numbers does the neuron need before it can answer?"',
        expect: 'The input (12) and its two parameters (w = 2, b = 10).',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Write the complete neuron', d: 'ŷ = f(wx + b), with f = identity', c: 'pred' },
      { h: 'Compute by hand', d: 'multiply, add, pass through', c: 'weight' },
      { h: 'Read it as a line', d: 'every prediction lies on ŷ = wx + b', c: 'input' },
      { h: 'Know what it stores', d: 'only w and b, never the houses', c: 'bias' },
    ],
    footnote: 'Outcome: you can predict any house price with a single-input neuron, by hand and on the calculator.',
    spec: {
      id: 'c09-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Chapter 06 (structure), 07 (weight), 08 (bias).', next: 'The complete diagram.' },
    },
  }));

  /* 3 ─ the complete single-input neuron (sequence diagram, same positions) */
  Deck.slide(NS.slide({
    id: 'c09-03', stage: 'prediction', scene: 'Scene 1', title: 'The complete single-input neuron',
    subtitle: `Ravi’s customer: ${(CU.x * 100).toLocaleString('en-IN')} sq. ft. (size ${CU.x}), a house not among the five sales.`,
    v: { x: [CU.x], w: [CU.w], b: CU.b }, hl: ['inA', 'pred'],
    eq: `\\cy{\\hat{y}} = \\cw{${CU.w}} \\times \\cx{${CU.x}} + \\cb{${CU.b}} = \\cy{${CU.yhat}}`, eqStep: 1,
    takeaway: `The customer’s house: ₹${CU.yhat} lakh.`, takeawayStep: 2,
    objective: 'Run the customer’s house through the complete neuron.', concepts: ['Complete single-input neuron'],
    notes: {
      explain: `Same diagram, same positions as Chapters 06–08. The new house (size ${CU.x}) enters; the weight gives ${CU.wx}; the bias makes ${CU.z}; the prediction is ${CU.yhat}. Step 1: the equation. Step 2: the answer in Ravi’s words.`,
      math: `ŷ = 2 × 12 + 10 = 24 + 10 = 34. With the identity activation ŷ = z.`,
      ask: 'This house was never in Ravi’s five sales. How can the neuron price it? (It applies the same w and b to any input.)',
      next: 'The formula, with its units.',
    },
  }));

  /* 4 ─ formula with units */
  Deck.slide(T.formula({
    title: 'The complete neuron, with units',
    tex: '\\cy{\\hat{y}} = f(\\cw{w}\\,\\cx{x} + \\cb{b}) = \\cw{w}\\,\\cx{x} + \\cb{b}',
    legend: [
      { tex: '\\cx{x}', meaning: 'input: size, in 100 sq. ft.' },
      { tex: '\\cw{w}', meaning: 'weight: ₹ lakh per 100 sq. ft.' },
      { tex: '\\cb{b}', meaning: 'bias: ₹ lakh' },
      { tex: 'f', meaning: 'activation: a last step applied to \\(z\\). For now it changes nothing: \\(f(z) = z\\) (the identity)' },
      { tex: '\\cy{\\hat{y}}', meaning: 'prediction: ₹ lakh' },
    ],
    reveal: true,
    spec: {
      id: 'c09-04', objective: 'Write the complete single-input neuron and check that its units agree.',
      concepts: ['Complete single-input neuron', 'Identity activation'],
      notes: {
        objective: 'Every symbol, its meaning and its unit.',
        explain: 'One legend row per click.',
        math: 'Unit check: (₹ lakh per 100 sq. ft.) × (100 sq. ft.) = ₹ lakh; plus ₹ lakh = ₹ lakh. You can only add quantities with the same unit.',
        why: 'The activation f is written now so the formula never changes shape later. Part 5 swaps the identity for ReLU, sigmoid and others.',
        ask: 'If size were measured in sq. ft., what would w’s unit be? (₹ lakh per sq. ft.; value 0.02 — Chapter 07.)',
        next: 'Compute it by hand.',
      },
    },
  }));

  /* 5 ─ manual calculation */
  Deck.slide(T.derive({
    title: 'Computing a prediction by hand',
    intro: `Ravi’s neuron: \\(\\cw{w} = ${CU.w}\\), \\(\\cb{b} = ${CU.b}\\). New house: \\(\\cx{x} = ${CU.x}\\).`,
    rows: [
      { lhs: '\\cw{w}\\cx{x}', rhs: `\\cw{${CU.w}} \\times \\cx{${CU.x}} = ${CU.wx}`, why: '1. multiply by the weight' },
      { lhs: 'z', rhs: `${CU.wx} + \\cb{${CU.b}} = ${CU.z}`, why: '2. add the bias' },
      { lhs: '\\cy{\\hat{y}}', rhs: `f(${CU.z}) = \\cy{${CU.yhat}}`, why: '3. activation: identity, so nothing changes' },
    ],
    result: `Always in this order: multiply, add, activate. ₹${CU.yhat} lakh.`,
    spec: {
      id: 'c09-05', objective: 'Compute a single-input neuron’s prediction by hand in the correct order.',
      concepts: ['Complete single-input neuron'],
      notes: {
        objective: 'Three operations, fixed order.',
        explain: 'Multiply → add → activate. One row per click.',
        mistakes: `2 × (12 + 10) = 44: adding before multiplying (Chapter 05).`,
        expect: `${CU.wx}, ${CU.z}, ${CU.yhat}.`,
        next: 'Every prediction on one line.',
      },
    },
  }));

  /* 6 ─ the prediction line */
  Deck.slide({
    id: 'c09-06', type: 'graph-exploration', title: 'Every prediction lies on one line',
    subtitle: `ŷ = ${CU.w}x + ${CU.b}, with the five sales and the customer’s house.`,
    objective: 'Read a neuron’s predictions as points on its prediction line.',
    concepts: ['Complete single-input neuron'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each input gives one point on the line.</p>
        <p class="lead" data-step="1">Size <b class="c-input">${CU.x}</b> → price <b class="c-pred">${CU.yhat}</b>, read straight off the line.</p>
        <div class="statement" data-step="2" style="margin-top:18px">A single-input neuron is a straight line.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: H.plot.x, y: [0, 80], box: [100, 60, 740, 410], xticks: H.plot.xticks, yticks: [0, 20, 40, 60, 80], xlabel: 'Size x (100 sq. ft.)', ylabel: 'Price (₹ lakh)' });
      G.line(CU.w, CU.b, { stroke: C.pred[0], 'stroke-width': 4 });
      const gt = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, gt, 10));
      const g = Plot.el('g', { 'data-step': 1 }, G.plot);
      Plot.el('line', { x1: G.sx(CU.x), x2: G.sx(CU.x), y1: G.sy(0), y2: G.sy(CU.yhat), stroke: C.input[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      Plot.el('line', { x1: G.sx(0), x2: G.sx(CU.x), y1: G.sy(CU.yhat), y2: G.sy(CU.yhat), stroke: C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      Plot.pred(G, CU.x, CU.yhat, g, 13);
      Plot.el('text', { x: G.sx(CU.x) - 14, y: G.sy(CU.yhat) - 18, 'text-anchor': 'end', 'font-size': 26, 'font-weight': 700, fill: C.pred[0], text: `(${CU.x}, ${CU.yhat})` }, g);
      Plot.legend(svg, 110, 24, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], label: `ŷ = ${CU.w}x + ${CU.b}` }, { kind: 'pred', label: 'customer' }], 22);
    },
    notes: {
      objective: 'Neuron = line.',
      explain: 'Green: the neuron’s line. The five sales sit on it (synthetic data). Step 1: from size 12 go up to the line, then across: 34. Step 2: the general fact.',
      math: 'With the identity activation, a single-input neuron is the straight line ŷ = wx + b: slope w, intercept b. Part 5 activations bend it.',
      ask: 'Where would a size-0 house land? (At the bias, 10.)',
      next: 'Your turn on the calculator.',
    },
  });

  /* 7 ─ single-neuron calculator (diagram at the same position on top) */
  Deck.slide({
    id: 'c09-07', type: 'interactive-calculator', tag: 'Try it', title: 'Single-neuron calculator',
    subtitle: 'Change the input or either parameter. Every box updates.',
    objective: 'Use a live calculator to see how input, weight and bias produce the prediction.',
    concepts: ['Complete single-input neuron'],
    html: `
    <svg class="nseq" viewBox="${NS.viewBox('prediction')}" style="width:100%;margin-top:24px"></svg>
    <div class="row" style="gap:44px;margin-top:12px;align-items:flex-start">
      <div class="calc" style="flex:1.2"></div>
      <div class="col card" style="padding:16px 26px">
        <div class="eqn math-sm"></div>
        <div class="out" style="font-size:56px;font-weight:700;color:var(--pred);line-height:1.15;margin-top:6px"></div>
        <div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nseq');
      UI.controls(body.querySelector('.calc'), [
        { key: 'x', name: 'Input x', unit: '100 sq. ft.', min: CA.xRange[0], max: CA.xRange[1], step: 0.5, value: CA.x, color: 'input', decimals: 2 },
        { key: 'w', name: 'Weight w', min: CA.wRange[0], max: CA.wRange[1], step: 0.05, value: CA.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', unit: '₹ lakh', min: CA.bRange[0], max: CA.bRange[1], step: 0.5, value: CA.b, color: 'bias', decimals: 2 },
      ], ctx, ({ x, w, b }) => {
        const n = NS.draw(svg, 'prediction', { x: [x], w: [w], b }, { hl: [] });
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat{y}} = \\cw{${S.paren(w, 2)}} \\times \\cx{${S.paren(x, 2)}} \\cb{${S.fmtTerm(b, 2)}}`);
        body.querySelector('.out').innerHTML = `${S.fmt(n.yhat, 2)} <span style="font-size:28px">lakh</span>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Explore input and parameters together.',
      explain: 'The diagram sits exactly where it did in the sequence slides. The calculator starts at the customer’s house: 2 × 12 + 10 = 34.',
      experiments: [
        'x = 0: the prediction equals b (Chapter 08).',
        'w = 0: the input is ignored; every x gives b.',
        'w = −1, b = 40: a falling rule; x = 30 gives 10.',
        'x = 30, w = 4, b = 40: the largest output on these sliders, 160.',
        'x = 12, w = 2, b = −10: 14 — the negative bias is written “− 10”.',
      ],
      math: 'ŷ = f(wx + b), f = identity. Change x by 1 → ŷ changes by w; change b by 1 → ŷ changes by 1.',
      ask: 'Which slider changes the prediction for every house by the same amount? (b.)',
      next: 'What the neuron actually remembers.',
    },
  });

  /* 8 ─ what the neuron stores (compare) */
  Deck.slide(T.compare({
    title: 'What does the neuron keep?',
    cols: ['', 'Stored in the neuron', 'Supplied each time'],
    rows: [
      ['Numbers', '<span class="c-weight">w = 2</span>, <span class="c-bias">b = 10</span>', '<span class="c-input">x</span>: any house size'],
      ['How many', 'two parameters', 'one input per prediction'],
      ['Changes when', 'training adjusts them', 'a new house arrives'],
      ['Ravi’s sales', 'not kept: only their pattern, in w and b', 'used during training'],
    ],
    reveal: true,
    statement: 'A trained neuron is just its parameters: here, two numbers.',
    spec: {
      id: 'c09-08', objective: 'Distinguish what a neuron stores (parameters) from what it receives (inputs).',
      concepts: ['Complete single-input neuron'],
      notes: {
        explain: 'One row per click. A neuron does not keep a table of houses; the five sales are summarised into w and b.',
        why: 'This is why a trained model can be saved as a file of numbers — Chapter 79 counts parameters in large networks.',
        ask: 'If Ravi deletes his sales spreadsheet, can the neuron still price houses? (Yes.)',
        next: 'A common confusion.',
      },
    },
  }));

  /* 9 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does the neuron look up similar houses?',
    myth: 'To price the 1,200 sq. ft. house, the neuron finds the closest house it has seen.',
    fact: `It looks nothing up. It computes \\(\\cw{${CU.w}} \\times \\cx{${CU.x}} + \\cb{${CU.b}} = ${CU.yhat}\\) from its two parameters.`,
    why: 'Looking up neighbours is a different method (nearest neighbours). A neuron generalises through its formula, even to sizes it has never seen.',
    spec: {
      id: 'c09-09', objective: 'Replace the “lookup” belief with the neuron’s formula-based prediction.',
      notes: { explain: 'Belief, fact (step 1), why it matters (step 2).', ask: 'Size 12 lies between sales of size 10 and 15. Is 34 the average of their prices? (No: the average would be 35.)', next: 'Check yourself.' },
    },
  }));

  /* 10 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A neuron has \\(\\cw{w} = ${K.w}\\), \\(\\cb{b} = ${S.fmt(K.b)}\\), identity activation.<br>Predict for \\(\\cx{x} = ${K.x}\\), showing each step.`,
    answer: `\\(\\cw{${K.w}} \\times \\cx{${K.x}} = ${K.wx}\\)<br>\\(${K.wx} − ${-K.b} = ${K.z}\\)<br>\\(\\cy{\\hat{y}} = f(${K.z}) = \\mathbf{${K.yhat}}\\)`,
    spec: {
      id: 'c09-10', objective: 'Compute a complete single-input neuron with a negative bias.',
      notes: { explain: 'Give 45 seconds.', expect: '21, 16, 16.', mistakes: '3 × (7 − 5) = 6 (order); 21 + 5 = 26 (sign).', next: 'Bridge.' },
    },
  }));

  /* 11 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From Ravi’s rule to the complete neuron',
    rows: [
      ['the house size', 'input', '\\(x\\)', 'c-input', 'Ch 06'],
      ['price per 100 sq. ft.', 'weight', '\\(w\\)', 'c-weight', 'Ch 07'],
      ['starting price', 'bias', '\\(b\\)', 'c-bias', 'Ch 08'],
      ['multiply, then add', 'weighted sum', '\\(z = wx + b\\)', '', 'Ch 06'],
      ['pass it through unchanged', 'identity activation', '\\(f(z) = z\\)', 'c-act', 'Part 5'],
      ['the quoted price', 'prediction', '\\(\\hat{y}\\)', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c09-11', objective: 'Map Ravi’s story to the full vocabulary of the single-input neuron.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 12 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 09 in four takeaways',
    lines: [
      { h: 'ŷ = f(wx + b)', d: 'identity activation: ŷ = wx + b', c: 'pred' },
      { h: 'Multiply, add, activate', d: `customer: 24 → 34 → ₹${CU.yhat} lakh`, c: 'weight' },
      { h: 'A neuron is a line', d: 'slope w, intercept b', c: 'input' },
      { h: 'It stores two numbers', d: 'w and b, not the houses', c: 'bias' },
    ],
    next: { num: 10, title: 'Multiple-input neurons', text: 'Two houses, same size, different bedrooms. One input cannot tell them apart.' },
    spec: {
      id: 'c09-12', objective: 'Consolidate the chapter and preview Chapter 10.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"What two numbers would you need to copy Ravi’s neuron?" (w = 2, b = 10.)', next: 'Chapter 10: more than one input.' },
    },
  }));
})();
