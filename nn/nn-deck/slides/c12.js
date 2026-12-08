/* ===========================================================
   Chapter 12 — Dot product                  (Part 2 · CORE)
   Story: Chapter 11 left Ravi's neuron with a VECTOR of contributions w ⊙ x = [24, 12].
   The neuron needs ONE number: multiply the pairs, then add → w · x = 36, and ŷ = w · x + b = 42.
   Numbers: NN.ex.p02b.ch12. Maths: NN.vector.dotSteps / NN.part02b.neuron (identity activation).
   Uses the shared neuron diagram window.P02B_neuron defined in slides/c11.js (same positions).
   =========================================================== */
(function () {
  const E = NN.ex.p02b.ch12, S = NN.scalar, V = NN.vector, M = NN.part02b;
  const X = E.x, W = E.w, B = E.b, NR = E.neuron, T3 = E.three;
  const f = (v) => S.fmt(v, 2);
  const vec = (a, m = '') => `\\begin{bmatrix}${a.map((v) => (m ? `\\${m}{${f(v)}}` : f(v))).join(' & ')}\\end{bmatrix}`;
  const neuron = (svg, o) => window.P02B_neuron(svg, Object.assign({ x: X, w: W, b: B, names: E.names }, o));
  /** "24 + 12 − 10" from a list of products, with real minus signs */
  const sumText = (p) => p.map((v, i) => (i ? S.fmtTerm(v) : f(v))).join(' ');
  /** plain text with real minus signs → TeX */
  const tx = (t) => String(t).replace(/−/g, '-');
  const thStyle = (id) => `<style>[data-id="${id}"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}</style>`;
  const table = (names, x, w, p, cls = '') => `<table class="data ${cls}" style="width:100%">
      <tr><th>Feature</th><th>Input <i>x</i></th><th>Weight <i>w</i></th><th>Product <i>w</i> × <i>x</i></th></tr>
      ${names.map((n, i) => `<tr><td>${n}</td><td class="c-input">${f(x[i])}</td><td class="c-weight">${f(w[i])}</td><td class="b" data-step="1">${f(p[i])}</td></tr>`).join('')}</table>`;

  Deck.chapter({ id: 'c12', part: 2, num: 12, title: 'Dot product', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 12, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Dot product', questionStep: 1,
    question: 'Two vectors go into Ravi’s neuron. One number — a price — must come out. Which operation does that?',
    spec: {
      id: 'c12-01', objective: 'Pose the chapter question: how do two vectors become one number?',
      notes: {
        prereq: 'Chapter 11: vectors, dimension, element-wise product w ⊙ x = [24, 12] for x = [12, 3], w = [2, 4].',
        explain: 'Chapter 11 gave us a vector of contributions. A price is a single number. Today’s operation, the dot product, closes that gap — and it is the most-used operation in all of deep learning.',
        ask: '"You have [24, 12] lakh of contributions. How would you turn them into one price?"',
        expect: 'Add them: 36 — then add the bias 6 for 42. Learners already know the answer from Chapter 10; today it gets a name and a symbol.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Multiply pairs, then add', d: 'compute 𝐰 · 𝐱 step by step', c: 'weight' },
      { h: 'Read Σ wᵢxᵢ', d: 'the formula with summation notation', c: 'input' },
      { h: 'Dimensions must match', d: 'one weight for every input', c: 'loss' },
      { h: 'The neuron is a dot product', d: 'ŷ = 𝐰 · 𝐱 + b', c: 'pred' },
    ],
    footnote: 'Still Chapter 10’s neuron: 𝐱 = [12, 3], 𝐰 = [2, 4], b = 6, ŷ = 42.',
    spec: {
      id: 'c12-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 11 (vectors).', next: 'The problem left over from Chapter 11.' },
    },
  }));

  /* 3 ─ problem: a vector of contributions, but one number is needed */
  Deck.slide({
    id: 'c12-03', type: 'problem-statement', title: 'A vector of contributions, but one price',
    subtitle: 'The neuron from Chapters 10 and 11, positions unchanged.',
    objective: 'Recognise that the neuron must reduce two vectors to a single number.',
    concepts: ['why the dot product is needed'],
    html: `<svg class="nv" viewBox="0 0 1420 520" style="width:100%"></svg>
      <div class="row" style="align-items:center;gap:70px;margin-top:8px">
        <div class="math-md">\\(\\cw{\\mathbf{w}} \\odot \\cx{\\mathbf{x}} = ${vec(NR.products)}\\)</div>
        <div class="statement" data-step="1" style="flex:1">The weighted-sum node needs one number, not a list.</div>
      </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nv');
      const draw = (s) => { svg.innerHTML = ''; neuron(svg, { sumText: s >= 1 ? '?' : '?', show: { bias: true, out: true }, outText: '?', hl: s >= 1 ? 'sum' : null }); };
      ctx.onStep(draw); draw(ctx.print ? 1 : 0);
    },
    notes: {
      objective: 'Feel the gap.',
      explain: 'The two products 24 and 12 arrive on the arrows (Chapter 11’s element-wise product). The circle must hold a single number, and so must the prediction. Step 1 highlights the node we are about to fill.',
      why: 'A price, a probability, a score: a neuron’s output is always one number.',
      ask: 'What should go in the circle? (24 + 12 = 36.)',
      next: 'Multiply the pairs, then add.',
    },
  });

  /* 4 ─ concept: products first, then the sum (Layout B; reference p10) */
  Deck.slide({
    id: 'c12-04', type: 'numerical-example', title: 'A dot product combines weighted inputs',
    subtitle: 'Show the individual products before the sum.',
    objective: 'Compute a dot product by multiplying corresponding elements and adding the products.',
    concepts: ['multiply corresponding elements', 'sum the products'],
    html: `${thStyle('c12-04')}
    <div style="max-width:1200px;margin:0 auto">${table(E.names, X, W, NR.products)}</div>
    <div data-step="2" style="text-align:center;font:700 84px var(--font);color:var(--navy);margin-top:40px;font-variant-numeric:tabular-nums">${sumText(NR.products)} = ${f(NR.dot)}</div>
    <div class="statement" data-step="3" style="margin-top:30px">The weighted sum is ${f(NR.dot)}, before adding the bias.</div>`,
    notes: {
      objective: 'One dot product by hand, the reference way: products first.',
      explain: 'Read each row: size 12 times weight 2. Step 1 fills the product column (24, 12). Step 2 adds them: 36. Step 3: this is the weighted sum — the bias comes after.',
      why: 'Seeing every product separately shows how much each feature contributes. The sum alone hides that.',
      math: 'w · x = w₁x₁ + w₂x₂ = 2 × 12 + 4 × 3 = 24 + 12 = 36. The units: ₹ lakh per 100 sq. ft. × 100 sq. ft. = ₹ lakh, so every product is in ₹ lakh and they can be added.',
      mistakes: 'Multiplying across rows (2 × 3); adding first and multiplying later ((2 + 4) × (12 + 3) = 90).',
      ask: 'Which feature contributes more to this price? (Size: 24 of the 36.)',
      whiteboard: 'Write the two vectors one above the other; draw a vertical line through each matching pair; write each product under it; then add.',
      next: 'The same calculation, written as an aligned derivation.',
    },
  });

  /* 5 ─ derivation (Layout C) */
  Deck.slide(T.derive({
    title: 'From the definition to the number',
    intro: '<style>[data-id="c12-05"] .derive .katex{font-size:46px}[data-id="c12-05"] .derive{row-gap:30px}</style>General formula → substitution → products → sum.',
    rows: [
      { lhs: '\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}}', rhs: '\\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2}', why: 'multiply pairs, then add' },
      { lhs: '', rhs: `\\cw{${f(W[0])}} \\times \\cx{${f(X[0])}} + \\cw{${f(W[1])}} \\times \\cx{${f(X[1])}}`, why: 'substitute' },
      { lhs: '', rhs: `${f(NR.products[0])} + ${f(NR.products[1])}`, why: 'the two products' },
      { lhs: '', rhs: f(NR.dot), why: 'one number: a scalar' },
    ],
    result: 'Two vectors in, one number out.',
    spec: {
      id: 'c12-05', objective: 'Write the dot product of two 2-element vectors as a sum of products and evaluate it.',
      concepts: ['w · x = Σ wᵢxᵢ'],
      notes: {
        objective: 'Layout C walkthrough of the same calculation.',
        explain: 'One line per click: definition, substitution, products, sum.',
        math: 'The dot "·" between bold letters means dot product. It is different from ⊙ (element-wise, gives a vector) and from × between plain numbers.',
        expect: '36.',
        mistakes: 'Writing the answer as a vector [36]. The dot product is a scalar.',
        next: 'The general formula for any number of features.',
      },
    },
  }));

  /* 6 ─ formula with Σ */
  Deck.slide(T.formula({
    title: 'The dot product for any number of features',
    tex: '\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} = \\sum_{i=1}^{n} \\cw{w_i}\\,\\cx{x_i} = \\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cdots + \\cw{w_n}\\cx{x_n}',
    legend: [
      { tex: '\\sum_{i=1}^{n}', meaning: 'add up the terms for \\(i = 1, 2, \\dots, n\\)' },
      { tex: '\\cw{w_i}\\,\\cx{x_i}', meaning: 'term \\(i\\): weight \\(i\\) times input \\(i\\) (same position)' },
      { tex: 'n', meaning: `the shared dimension of \\(\\cw{\\mathbf{w}}\\) and \\(\\cx{\\mathbf{x}}\\) (Ravi: \\(n = ${X.length}\\))` },
      { tex: '\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}}', meaning: 'the result: a single number (a scalar)' },
    ],
    reveal: true,
    spec: {
      id: 'c12-06', objective: 'Read the summation form of the dot product.',
      concepts: ['w · x = Σ wᵢxᵢ'],
      notes: {
        objective: 'Read Σ wᵢxᵢ aloud: "the sum, for i from 1 to n, of w-i times x-i".',
        explain: 'Reveal one symbol per click. Σ is a capital Greek S, for Sum — Chapter 10 used it for the weighted sum; it is the same idea.',
        math: 'The index i is a counter: it takes the values 1, 2, …, n in turn. Order does not matter: w · x = x · w. With n = 100 the formula has the same length on paper.',
        ask: 'With n = 3, write the sum out in full. (w₁x₁ + w₂x₂ + w₃x₃.)',
        mistakes: 'Reading Σ wᵢxᵢ as (Σ wᵢ)(Σ xᵢ). The product happens inside the sum, term by term.',
        next: 'A third feature — with a negative weight.',
      },
    },
  }));

  /* 7 ─ three features, a negative weight (Layout B; weighted combination) */
  Deck.slide({
    id: 'c12-07', type: 'numerical-example', title: 'A weighted combination of features',
    subtitle: 'Same house, now 10 years old. Suppose each year takes ₹1 lakh off: weight −1 on age.',
    objective: 'Interpret the dot product as a weighted combination in which negative weights subtract.',
    concepts: ['weighted combination of features'],
    html: `${thStyle('c12-07')}
    <div style="max-width:1200px;margin:0 auto">${table(T3.names, T3.x, T3.w, T3.neuron.products)}</div>
    <div data-step="2" style="text-align:center;font:700 84px var(--font);color:var(--navy);margin-top:34px;font-variant-numeric:tabular-nums">${sumText(T3.neuron.products)} = ${f(T3.neuron.dot)}</div>
    <div class="statement" data-step="3" style="margin-top:26px">A negative weight pulls the sum down: older houses cost less.</div>`,
    notes: {
      objective: 'See weights as "how much each feature counts, and in which direction".',
      explain: `Same house, now 10 years old. Weight on age −1: each year takes ₹1 lakh off. Products 24, 12, −10 (step 1); sum ${f(T3.neuron.dot)} (step 2). With the bias 6 the prediction would be ${f(T3.neuron.yhat)}.`,
      why: 'Every neuron in every network computes exactly this: a weighted vote of its inputs, where weights can favour (+), oppose (−) or ignore (0) a feature.',
      math: `w · x = 2·12 + 4·3 + (−1)·10 = 24 + 12 − 10 = ${f(T3.neuron.dot)}. Substitution brackets negatives: (−1) × 10.`,
      mistakes: 'Writing "+ −10". Subtracting a positive product is written "− 10".',
      ask: 'What weight on age would make age irrelevant? (0.)',
      next: 'Perform the operations one at a time.',
    },
  });

  /* 8 ─ animation: operation by operation through the neuron (UI.player) */
  const OPS = [
    'Start: 𝐱 = [12, 3], 𝐰 = [2, 4], b = 6',
    `Pair 1: size ${f(X[0])} with weight ${f(W[0])}`,
    `Multiply: ${f(W[0])} × ${f(X[0])} = ${f(NR.products[0])}`,
    `Pair 2: bedrooms ${f(X[1])} with weight ${f(W[1])}`,
    `Multiply: ${f(W[1])} × ${f(X[1])} = ${f(NR.products[1])}`,
    `Add the products: ${sumText(NR.products)} = ${f(NR.dot)}`,
    `Add the bias: ${f(NR.dot)} ${S.fmtTerm(B)} = ${f(NR.z)}`,
  ];
  Deck.slide({
    id: 'c12-08', type: 'animation', title: 'The dot product inside the neuron, step by step',
    objective: 'Follow the exact sequence of operations from inputs to prediction: two multiplications, one sum, one bias.',
    concepts: ['dot product as the neuron\'s weighted sum'],
    html: `
    <style>[data-id="c12-08"] .oplist{font-size:26px}</style>
    <svg class="nv" viewBox="0 0 1420 520" style="width:100%;margin-top:-12px"></svg>
    <div class="row" style="gap:50px;align-items:flex-start;margin-top:0">
      <div class="oplist" style="flex:1.4"></div>
      <div class="col"><div class="pl"></div><p class="note" style="margin-top:14px">Next performs one operation.</p></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nv'), ol = body.querySelector('.oplist');
      const render = (k) => {
        svg.innerHTML = '';
        neuron(svg, {
          prod: [k >= 2, k >= 4], sumText: k >= 5 ? f(NR.dot) : '?', outText: k >= 6 ? f(NR.yhat) : '?',
          hl: k === 1 || k === 2 ? 'r0' : k === 3 || k === 4 ? 'r1' : k === 5 ? 'sum' : k === 6 ? 'out' : null,
        });
        const lo = Math.max(0, Math.min(k - 1, OPS.length - 3));
        ol.innerHTML = OPS.slice(lo, lo + 3).map((t, j) => `<div class="${lo + j < k ? 'done' : ''} ${lo + j === k ? 'cur' : ''}">${t}</div>`).join('');
      };
      UI.player(body.querySelector('.pl'), OPS.length - 1, render, ctx);
    },
    notes: {
      objective: 'Exact, operation-by-operation sequence (no motion).',
      explain: 'Press Next once per operation. The diagram fills in only what has been computed: product 24, product 12, the weighted sum 36, then the bias gives 42. The list shows the current operation highlighted.',
      math: 'Two multiplications and one addition make the dot product (n multiplications and n − 1 additions in general). Adding the bias is the extra step that makes z = w · x + b. With the identity activation, ŷ = z.',
      expect: 'Frames: 24, 12, 36, 42.',
      ask: 'How many multiplications for a 100-feature house? (100.)',
      experiments: ['Play at 0.5× and ask learners to call out each value before it appears.'],
      next: 'Write the whole neuron in one line.',
    },
  });

  /* 9 ─ the neuron IS a dot product plus a bias (Layout A) */
  Deck.slide(T.concept({
    title: 'A neuron is a dot product plus a bias',
    hero: `<div style="width:100%"><svg class="nv" viewBox="0 0 1420 520" style="width:100%;max-height:440px"></svg>
      <div class="math-lg" style="text-align:center;margin-top:4px" data-step="1">\\(\\cy{\\hat y} = \\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} + \\cb{b} = ${f(NR.dot)} + ${f(B)} = \\cy{${f(NR.yhat)}}\\)</div></div>`,
    takeaway: 'One formula, however many features: ŷ = 𝐰 · 𝐱 + b.', takeawayStep: 2,
    spec: {
      id: 'c12-09', objective: 'Recognise the dot product as the neuron’s weighted sum and write ŷ = w · x + b.',
      concepts: ['dot product as the neuron\'s weighted sum'],
      mount(body) { neuron(body.querySelector('.nv'), { sumLabel: 'Dot product 𝐰 · 𝐱', show: { xvec: true, wvec: true } }); },
      notes: {
        objective: 'Name the circle: it is w · x.',
        explain: 'The same diagram, now with the vectors bracketed and the circle relabelled "dot product". Step 1: the one-line formula with Ravi’s numbers. Step 2: the takeaway.',
        why: 'From now on every neuron is written ŷ = w · x + b, or z = w · x + b followed by an activation (Part 5). A layer of neurons does many dot products at once — matrix multiplication, Chapter 38.',
        math: 'z = w · x + b is the pre-activation. Before Part 5 the house-price neuron uses the identity activation, so ŷ = z.',
        ask: 'If Ravi adds a third feature, does the formula change? (No — only the vectors get longer.)',
        next: 'What if the lengths do not match?',
      },
    },
  }));

  /* 10 ─ dimension matching: the engine refuses (Layout A) */
  const MM = E.mismatch;
  let mmError = '';
  try { V.dot(MM.w, MM.x); } catch (err) { mmError = err.message; }
  Deck.slide({
    id: 'c12-10', type: 'concept', title: 'The dimensions must match',
    subtitle: 'Two weights, but three inputs.',
    objective: 'Check that a dot product is defined only for vectors of equal dimension.',
    concepts: ['dimension matching'],
    html: `
    <div class="row" style="gap:80px;align-items:center;margin-top:30px">
      <div class="col">
        <div class="math-lg">\\(${vec(MM.w, 'cw')} \\cdot ${vec(MM.x, 'cx')} = \\;?\\)</div>
        <svg class="pair" viewBox="0 0 640 250" style="width:100%;margin-top:26px"></svg>
        <p class="lead" data-step="1" style="margin-top:10px">The age <b class="c-input">${f(MM.x[2])}</b> has no weight to pair with.</p>
      </div>
      <div class="col card" data-step="2" style="border-top:4px solid var(--loss)">
        <div class="label c-loss">The maths engine says</div>
        <div class="mono" style="font-size:28px;color:var(--loss-t);line-height:1.5">${mmError}</div>
      </div>
    </div>
    <div class="statement" data-step="3" style="margin-top:60px">One weight for every input: \\(\\cw{\\mathbf{w}}\\) and \\(\\cx{\\mathbf{x}}\\) need the same dimension.</div>`,
    mount(body) {
      const svg = body.querySelector('.pair'), C = Plot.C;
      const cell = (x, y, t, col, dash) => {
        Plot.el('rect', { x: x - 70, y: y - 38, width: 140, height: 76, rx: 10, fill: '#fff', stroke: C[col][0], 'stroke-width': 2.5, 'stroke-dasharray': dash ? '8 6' : null }, svg);
        Plot.el('text', { x, y: y + 13, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 700, fill: C[col][2], text: t }, svg);
      };
      Plot.el('text', { x: 0, y: 58, 'font-size': 24, 'font-weight': 700, fill: C.weight[2], text: '𝐰' }, svg);
      Plot.el('text', { x: 0, y: 208, 'font-size': 24, 'font-weight': 700, fill: C.input[2], text: '𝐱' }, svg);
      MM.x.forEach((xi, i) => {
        const cx = 130 + i * 200, has = i < MM.w.length;
        cell(cx, 50, has ? f(MM.w[i]) : '?', has ? 'weight' : 'loss', !has);
        cell(cx, 200, f(xi), 'input');
        Plot.el('line', { x1: cx, x2: cx, y1: 90, y2: 160, stroke: has ? '#6B7280' : C.loss[0], 'stroke-width': has ? 2 : 3, 'stroke-dasharray': has ? null : '6 6' }, svg);
      });
    },
    notes: {
      objective: 'Dimension matching becomes a habit.',
      explain: 'A two-weight neuron cannot read a three-feature house. Step 2 shows the real error message from NN.vector.dot — the engine refuses rather than guessing.',
      why: 'Shape errors are the most common bug in neural-network code. Later, matrix shapes (Chapter 37) follow the same rule.',
      math: 'w · x is defined only when w and x are both in ℝⁿ for the same n.',
      mistakes: 'Padding the shorter vector with zeros silently. That changes the model (it ignores the feature); do it only on purpose.',
      ask: 'How do we fix it? (Give the neuron a third weight w₃ — as on the age slide, w₃ = −1.)',
      next: 'Your turn: the dot-product calculator.',
    },
  });

  /* 11 ─ dot product calculator (Layout D) */
  Deck.slide({
    id: 'c12-11', type: 'interactive-calculator', tag: 'Try it', title: 'Dot product calculator',
    subtitle: 'Change inputs or weights; the products, the sum and the prediction update together.',
    objective: 'Compute w · x + b for any two-feature house and see each feature’s contribution.',
    concepts: ['weighted combination of features', 'dot product as the neuron\'s weighted sum'],
    html: `
    <style>[data-id="c12-11"] .ctl{grid-template-columns:1fr 120px}[data-id="c12-11"] .ctl input[type=number]{width:120px}
      [data-id="c12-11"] .calc{gap:0}[data-id="c12-11"] input[type=range]{margin:8px 0}
      [data-id="c12-11"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}</style>
    <div class="row" style="gap:44px">
      <div class="col" style="flex:1.25">
        <table class="data tab" style="width:100%"></table>
        <div class="sumline" style="text-align:center;font:700 54px var(--font);color:var(--navy);margin:22px 0 10px;font-variant-numeric:tabular-nums"></div>
        <svg class="bars" viewBox="0 0 900 190" style="width:100%"></svg>
      </div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px;display:flex;align-items:baseline;justify-content:space-between">
          <div><div class="label">Prediction</div><div class="small muted">ŷ = 𝐰 · 𝐱 + b</div><div class="out" style="font:700 56px var(--font);color:var(--pred)"></div></div>
          <button class="btn reset no-print">Reset</button>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const tab = body.querySelector('.tab'), sl = body.querySelector('.sumline'), out = body.querySelector('.out'), svg = body.querySelector('.bars');
      const c = E.calc;
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: '<b class="c-input">x₁</b> size', min: 0, max: 30, step: 1, value: c.x[0], color: 'input' },
        { key: 'x2', name: '<b class="c-input">x₂</b> bedrooms', min: 0, max: 6, step: 1, value: c.x[1], color: 'input' },
        { key: 'w1', name: '<b class="c-weight">w₁</b>', min: -5, max: 5, step: 0.5, value: c.w[0], color: 'weight' },
        { key: 'w2', name: '<b class="c-weight">w₂</b>', min: -5, max: 5, step: 0.5, value: c.w[1], color: 'weight' },
        { key: 'b', name: '<b class="c-bias">b</b> bias', min: -20, max: 20, step: 1, value: c.b, color: 'bias' },
      ], ctx, (v) => {
        const x = [v.x1, v.x2], w = [v.w1, v.w2], n = M.neuron(w, x, v.b);
        tab.innerHTML = `<tr><th>Feature</th><th>Input <i>x</i></th><th>Weight <i>w</i></th><th>Product</th></tr>` +
          E.names.map((nm, i) => `<tr><td>${nm}</td><td class="c-input">${f(x[i])}</td><td class="c-weight">${f(w[i])}</td><td class="b">${f(n.products[i])}</td></tr>`).join('');
        sl.textContent = `${sumText(n.products)} = ${f(n.dot)}`;
        out.textContent = `${f(n.dot)} ${S.fmtTerm(v.b)} = ${f(n.yhat)}`;
        // contributions as a signed bar chart: size, bedrooms, bias → prediction
        svg.innerHTML = '';
        const parts = [{ l: 'size', v: n.products[0], c: 'input' }, { l: 'bedrooms', v: n.products[1], c: 'input' }, { l: 'bias', v: v.b, c: 'bias' }];
        const lim = Math.max(10, ...parts.map((p) => Math.abs(p.v)), Math.abs(n.yhat));
        const x0 = 450, k = 300 / lim;
        Plot.el('line', { x1: x0, x2: x0, y1: 0, y2: 186, stroke: '#6B7280', 'stroke-width': 2 }, svg);
        parts.concat([{ l: 'ŷ', v: n.yhat, c: 'pred' }]).forEach((p, i) => {
          const y = 8 + i * 45, wd = Math.abs(p.v) * k, xs = p.v >= 0 ? x0 : x0 - wd;
          Plot.el('text', { x: 8, y: y + 26, 'font-size': 24, fill: Plot.C[p.c][2], 'font-weight': 600, text: p.l }, svg);
          Plot.el('rect', { x: xs, y, width: Math.max(wd, 1), height: 34, rx: 4, fill: p.c === 'pred' ? '#fff' : Plot.C[p.c][1], stroke: Plot.C[p.c][0], 'stroke-width': 2 }, svg);
          Plot.el('text', { x: p.v >= 0 ? xs + wd + 10 : xs - 10, y: y + 26, 'text-anchor': p.v >= 0 ? 'start' : 'end', 'font-size': 24, 'font-weight': 700, fill: Plot.C[p.c][2], text: f(p.v) }, svg);
        });
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Free exploration of w · x + b, with every product visible.',
      explain: 'Left: the reference table, the sum line and signed bars for each contribution (to the right of the axis = adds, to the left = subtracts). Right: the controls and the prediction.',
      experiments: ['Defaults: 24 + 12 = 36, ŷ = 42.', 'Set w₂ = 0: bedrooms stop mattering; ŷ = 30.', 'Set w₂ = −1: 24 − 3 = 21, ŷ = 27; the bedrooms bar points left.', 'Set x₁ = 0: only bedrooms and bias remain: 12 + 6 = 18.', 'Swap the inputs (x₁ = 3, x₂ = 12): 6 + 48 = 54, ŷ = 60 — order matters.'],
      math: 'All values computed by NN.part02b.neuron → NN.vector.dotSteps. Identity activation: ŷ = z.',
      ask: 'Find weights that give ŷ = 50 for this house. (Many answers, e.g. w = [2.5, 4]: 30 + 12 + 6 = 48 — close; w = [3, 2.5]: 36 + 7.5 + 6 = 49.5 …) There is no unique answer from one house — that is why we learn from many.',
      next: 'A common confusion.',
    },
  });

  /* 12 ─ misconception: dot vs element-wise */
  Deck.slide(T.misconception({
    title: 'Is the dot product a vector?',
    myth: `Multiplying two vectors gives a vector: \\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} = ${vec(NR.products)}\\).`,
    fact: `That is the element-wise product \\(\\odot\\). The dot product adds those products: \\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} = ${f(NR.dot)}\\), one number.`,
    why: 'Two different operations, two different symbols: ⊙ keeps the list (one contribution per feature), · collapses it (the neuron’s weighted sum).',
    spec: {
      id: 'c12-12', objective: 'Distinguish the dot product (a scalar) from the element-wise product (a vector).',
      notes: {
        explain: 'Belief, fact (step 1), why it matters (step 2).',
        math: 'w · x = Σᵢ (w ⊙ x)ᵢ: the dot product is the sum of the element-wise product.',
        ask: 'What is the dimension of w ⊙ x? Of w · x? (2; it is a single number — a scalar has no dimension in this sense.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const Q = E.check;
  Deck.slide(T.check({
    question: `\\(\\cw{\\mathbf{w}} = ${vec(Q.w, 'cw')}\\)<br>\\(\\cx{\\mathbf{x}} = ${vec(Q.x, 'cx')}, \\quad \\cb{b} = ${f(Q.b)}\\)<br>1. Compute \\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}}\\), showing each product.<br>2. Compute the neuron’s output \\(\\cy{\\hat y}\\).`,
    answer: `<div class="math-sm" style="line-height:1.9">${Q.w.map((w, i) => `\\(${tx(S.paren(w))} \\times ${f(Q.x[i])} = ${tx(f(Q.neuron.products[i]))}\\)`).join('<br>')}<br>\\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} = ${tx(sumText(Q.neuron.products))} = \\mathbf{${f(Q.neuron.dot)}}\\)<br>\\(\\cy{\\hat y} = ${f(Q.neuron.dot)} ${tx(S.fmtTerm(Q.b))} = \\cy{\\mathbf{${f(Q.neuron.yhat)}}}\\)</div>`,
    spec: {
      id: 'c12-13', objective: 'Compute a three-element dot product with a negative weight, then add the bias.',
      notes: {
        action: 'Give 60 seconds; insist on writing the three products first.',
        expect: '12, −5, 2 → 9; ŷ = 10.',
        mistakes: 'Dropping the minus sign (12 + 5 + 2 = 19); adding the bias to every product (13 − 4 + 3 = 12).',
        next: 'Summary.',
      },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 12 in four takeaways',
    lines: [
      { h: 'Multiply pairs, then add', d: `[2, 4] · [12, 3] = 24 + 12 = ${f(NR.dot)}`, c: 'weight' },
      { h: '𝐰 · 𝐱 = Σ wᵢxᵢ', d: 'same length on paper for any n', c: 'input' },
      { h: 'Dimensions must match', d: 'one weight for every input', c: 'loss' },
      { h: 'ŷ = 𝐰 · 𝐱 + b', d: `the neuron’s weighted sum: ${f(NR.dot)} + ${f(B)} = ${f(NR.yhat)}`, c: 'pred' },
    ],
    next: { num: 13, title: 'Parameters and hyperparameters', text: 'The inputs come from the house. Where do 𝐰 and b come from — and which numbers do we choose ourselves?' },
    spec: {
      id: 'c12-14', objective: 'Consolidate the chapter and preview Chapter 13.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"In ŷ = w · x + b, which symbols change from house to house?" (Only x.)',
        next: 'Chapter 13: parameters (w, b) are learned; hyperparameters are chosen.',
      },
    },
  }));
})();
