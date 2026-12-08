/* ===========================================================
   Chapter 11 — Vectors                      (Part 2 · CORE)
   Story: Ravi's two-input neuron from Chapter 10 (size 12, bedrooms 3; w = [2, 4]; b = 6 → ŷ = 42).
   Writing w₁x₁ + w₂x₂ + … term by term does not scale: one name for a whole list is needed.
   Numbers: NN.ex.p02b.ch11 (built from NN.data.examples.twoInput). Maths: NN.vector.
   Sequence: why → meaning → visual → manual → formula → experiment → connection.
   =========================================================== */
(function () {
  const E = NN.ex.p02b.ch11, S = NN.scalar, V = NN.vector, CS = NN.caseStudy;
  const X = E.x, W = E.w, B = E.b;
  const f = (v) => S.fmt(v, 2);
  /** TeX row vector with every element wrapped in a colour macro */
  const vec = (a, m = '') => `\\begin{bmatrix}${a.map((v) => (m ? `\\${m}{${f(v)}}` : f(v))).join(' & ')}\\end{bmatrix}`;
  const col = (a, m = '') => `\\begin{bmatrix}${a.map((v) => (m ? `\\${m}{${f(v)}}` : f(v))).join(' \\\\ ')}\\end{bmatrix}`;

  /* Shared neuron diagram for Chapters 11–13 (label above the box, value inside, thin static arrows).
     Positions never change between slides; `show` decides which groups are drawn and `hl` which is highlighted. */
  const neuron = window.P02B_neuron = function (svg, o) {
    const C = Plot.C, P = Plot, x = o.x, w = o.w, b = o.b;
    const n = NN.part02b.neuron(w, x, b);
    const show = Object.assign({ products: true, sum: true, bias: true, out: true, xvec: false, wvec: false, knobs: false }, o.show || {});
    const ys = [130, 330], bw = 170, bh = 92;
    const arrow = P.arrowMarker(svg, '#6B7280');
    const box = (cx, cy, label, val, col, hl, sub) => {
      const g = P.el('g', {}, svg);
      P.el('text', { x: cx, y: cy - bh / 2 - 14, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: C[col][2], text: label }, g);
      P.el('rect', { x: cx - bw / 2, y: cy - bh / 2, width: bw, height: bh, rx: 10, fill: hl ? C[col][1] : '#fff', stroke: C[col][0], 'stroke-width': hl ? 4 : 2 }, g);
      P.el('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: C[col][2], text: val }, g);
      if (sub) P.el('text', { x: cx, y: cy + bh / 2 + 32, 'text-anchor': 'middle', 'font-size': 22, fill: P.MUTED, text: sub }, g);
      return g;
    };
    const line = (x1, y1, x2, y2, lab, lx, ly) => {
      P.el('line', { x1, y1, x2, y2, stroke: '#6B7280', 'stroke-width': 2, 'marker-end': `url(#${arrow})` }, svg);
      if (lab != null) P.el('text', { x: lx, y: ly, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, 'font-family': 'var(--mono)', fill: C.op[2], text: lab }, svg);
    };
    const XI = 130, WI = 450, SX = 790, SY = 230, BX = 1040, OX = 1290;
    x.forEach((xi, i) => {
      const pShown = o.prod ? o.prod[i] : show.products, row = o.hl === 'r' + i;
      box(XI, ys[i], (o.names ? o.names[i] : 'Input') + ` x${'₁₂₃'[i]}`, f(xi), 'input', o.hl === 'x' || row);
      line(XI + bw / 2, ys[i], WI - bw / 2 - 4, ys[i]);
      box(WI, ys[i], `Weight w${'₁₂₃'[i]}`, '× ' + f(w[i]), 'weight', o.hl === 'w' || o.hl === 'knobs' || row);
      if (show.sum) line(WI + bw / 2, ys[i], SX - 58, SY + (i ? 30 : -30), pShown ? f(n.products[i]) : null, (WI + bw / 2 + SX - 58) / 2, (ys[i] + SY + (i ? 30 : -30)) / 2 - 16);
    });
    if (show.sum) {
      const g = P.el('g', {}, svg);
      P.el('text', { x: SX, y: SY - 78, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: C.op[2], text: o.sumLabel || 'Weighted sum' }, g);
      P.el('circle', { cx: SX, cy: SY, r: 56, fill: o.hl === 'sum' ? C.op[1] : '#fff', stroke: C.op[0], 'stroke-width': o.hl === 'sum' ? 4 : 2 }, g);
      P.el('text', { x: SX, y: SY + 14, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: C.op[2], text: o.sumText || f(n.dot) }, g);
    }
    if (show.bias) { line(SX + 58, SY, BX - bw / 2 - 4, SY); box(BX, SY, 'Bias b', S.fmtTerm(b), 'bias', o.hl === 'b' || o.hl === 'knobs'); }
    if (show.out) { line(BX + bw / 2, SY, OX - bw / 2 - 4, SY); box(OX, SY, 'Prediction ŷ', o.outText != null ? o.outText : f(n.yhat), 'pred', o.hl === 'out', 'identity: ŷ = sum + b'); }
    const brace = (cx, col, tex) => {
      const g = P.el('g', {}, svg), x0 = cx - bw / 2 - 26;
      P.el('path', { d: `M${x0 + 14},${ys[0] - bh / 2 - 44} L${x0},${ys[0] - bh / 2 - 44} L${x0},${ys[1] + bh / 2 + 10} L${x0 + 14},${ys[1] + bh / 2 + 10}`, fill: 'none', stroke: C[col][0], 'stroke-width': 3 }, g);
      P.el('text', { x: cx, y: ys[1] + bh / 2 + 52, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: C[col][2], text: tex }, g);
      return g;
    };
    if (show.xvec) brace(XI, 'input', o.xvecText || 'vector 𝐱');
    if (show.wvec) brace(WI, 'weight', o.wvecText || 'vector 𝐰');
    return n;
  };

  Deck.chapter({ id: 'c11', part: 2, num: 11, title: 'Vectors', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 11, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Vectors', questionStep: 1,
    question: 'Ravi’s neuron now reads two facts about a house. Soon it will read ten. How do we carry many numbers as one thing?',
    spec: {
      id: 'c11-01', objective: 'Pose the chapter question: how can many numbers be handled as one object?',
      notes: {
        prereq: 'Chapter 10: the two-input neuron ŷ = w₁x₁ + w₂x₂ + b with size 12, bedrooms 3, w = (2, 4), b = 6 → 42.',
        explain: 'Chapter 10 added a second input. Real models read dozens or thousands of features. Today we give a whole list of numbers one name: a vector.',
        ask: '"If a house had 20 facts, how long would the neuron’s formula be?"',
        expect: '20 products plus the bias: 41 symbols. Too long to write, read or reason about.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'A vector is an ordered list', d: 'one house → one vector of feature values', c: 'input' },
      { h: 'Elements and dimension', d: 'xᵢ is element i; n is how many there are', c: 'weight' },
      { h: 'Rows, columns, feature space', d: 'two layouts; one point per house', c: 'pred' },
      { h: 'Add, scale, multiply element-wise', d: 'three operations, all element by element', c: 'act' },
    ],
    footnote: 'Same neuron as Chapter 10: size 12, bedrooms 3, weights 2 and 4, bias 6.',
    spec: {
      id: 'c11-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Chapter 10 (multiple-input neurons).', next: 'Why one name for a list is needed.' },
    },
  }));

  /* 3 ─ problem: the formula keeps growing (Layout C, one line per reveal) */
  Deck.slide({
    id: 'c11-03', type: 'problem-statement', title: 'Every new feature makes the formula longer',
    subtitle: 'The same neuron, written out term by term.',
    objective: 'See that writing one product per feature does not scale to many features.',
    concepts: ['why multiple values need one container'],
    html: `
    <style>[data-id="c11-03"] .grow{display:grid;grid-template-columns:260px 1fr;row-gap:34px;align-items:baseline}
      [data-id="c11-03"] .grow .k{font-size:26px;color:var(--muted);font-weight:600}</style>
    <div class="grow math-md">
      <div class="k">2 features</div><div>\\(\\cy{\\hat y} = \\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cb{b}\\)</div>
      <div class="k" data-step="1">5 features</div><div data-step="1">\\(\\cy{\\hat y} = \\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cw{w_3}\\cx{x_3} + \\cw{w_4}\\cx{x_4} + \\cw{w_5}\\cx{x_5} + \\cb{b}\\)</div>
      <div class="k" data-step="2">100 features</div><div data-step="2">\\(\\cy{\\hat y} = \\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cdots + \\cw{w_{100}}\\cx{x_{100}} + \\cb{b}\\)</div>
    </div>
    <div class="statement" data-step="3" style="margin-top:70px">We need one name for a whole list of numbers.</div>`,
    notes: {
      objective: 'Feel the problem before the tool.',
      explain: 'Line 1 is Chapter 10’s neuron. Step 1: five features (size, bedrooms, age, distance, parking). Step 2: a hundred. Step 3: the need.',
      why: 'Neural networks routinely read hundreds of inputs (a 28 × 28 image has 784). Notation must stay short however many there are.',
      math: 'xᵢ is feature i, wᵢ its weight, b the single bias. The dots ⋯ mean "and so on, in the same pattern".',
      ask: 'How many weights does the 100-feature neuron have? How many biases?',
      expect: '100 weights, 1 bias.',
      next: 'The name: a vector.',
    },
  });

  /* 4 ─ concept: the house as one vector (Layout A) */
  Deck.slide(T.concept({
    title: 'One house, one vector',
    hero: `<style>[data-id="c11-04"] .vrow{display:flex;align-items:center;justify-content:center;gap:34px}
        [data-id="c11-04"] .nm{font:700 110px var(--font);color:var(--input)}
        [data-id="c11-04"] .br{font:200 230px/1 var(--font);color:var(--navy);margin-top:-30px}
        [data-id="c11-04"] .el{display:flex;flex-direction:column;align-items:center;min-width:190px}
        [data-id="c11-04"] .el .v{font:700 130px/1 var(--font);color:var(--input);font-variant-numeric:tabular-nums}
        [data-id="c11-04"] .el .l{font-size:28px;color:var(--muted);margin-top:16px}
        [data-id="c11-04"] .el .i{font-size:28px;color:var(--input);font-weight:600}
        [data-id="c11-04"] .cm{font:300 110px var(--font);color:var(--navy);align-self:flex-start;margin-top:30px}</style>
      <div class="vrow"><span class="nm">𝐱</span><span class="nm" style="color:var(--op);font-weight:300">=</span><span class="br">[</span>
        <div class="el"><span class="v">${f(X[0])}</span><span class="i" data-step="1">x₁</span><span class="l" data-step="1">${E.names[0]} (${E.units[0]})</span></div><span class="cm">,</span>
        <div class="el"><span class="v">${f(X[1])}</span><span class="i" data-step="1">x₂</span><span class="l" data-step="1">${E.names[1]} (${E.units[1]})</span></div>
        <span class="br">]</span></div>`,
    takeaway: 'A vector is an ordered list of numbers, handled as one object.', takeawayStep: 2,
    spec: {
      id: 'c11-04', objective: 'Define a vector as an ordered list of numbers and write a house’s features as one.',
      concepts: ['vector', 'feature vectors'],
      notes: {
        objective: 'Learners can write Ravi’s house as x = [12, 3].',
        explain: 'Same house as Chapter 10. Step 1 labels each position: the first slot is always size, the second always bedrooms. Step 2: the definition.',
        why: 'The vector lets every later formula talk about "the house" instead of "the size and the bedrooms and …".',
        math: 'Vectors are written in bold lower-case: 𝐱. Its elements are plain italic with a subscript: x₁ = 12, x₂ = 3. Bold = many numbers; italic = one number.',
        ask: 'Which element is the number of bedrooms? (x₂ = 3.)',
        mistakes: 'Writing x₂ when you mean the second house. The subscript picks a feature (a position in the list); Chapter 02’s superscript (i) picks a house.',
        next: 'Elements and dimension, in notation.',
      },
    },
  }));

  /* 5 ─ formula: elements and dimension */
  Deck.slide(T.formula({
    title: 'Elements and dimension',
    tex: '\\cx{\\mathbf{x}} = \\begin{bmatrix} \\cx{x_1} & \\cx{x_2} & \\cdots & \\cx{x_n} \\end{bmatrix}',
    legend: [
      { tex: '\\cx{\\mathbf{x}}', meaning: `the whole vector, e.g. \\(\\cx{\\mathbf{x}} = ${vec(X, 'cx')}\\)` },
      { tex: '\\cx{x_i}', meaning: `element \\(i\\): one number, e.g. \\(\\cx{x_1} = ${f(X[0])}\\)` },
      { tex: 'n', meaning: `the dimension: how many elements (here \\(n = ${X.length}\\))` },
      { tex: '\\mathbb{R}^n', meaning: `all vectors of \\(n\\) real numbers: house 102 of Chapter 02, \\(${vec(E.house3.x, 'cx')}\\), is in \\(\\mathbb{R}^3\\)` },
    ],
    reveal: true,
    spec: {
      id: 'c11-05', objective: 'Name the elements and the dimension of a vector.',
      concepts: ['vector elements', 'dimension'],
      notes: {
        objective: 'Read x = [x₁ x₂ ⋯ xₙ] aloud and give its dimension.',
        explain: 'Reveal one symbol per click. The dimension is just a count of elements, not a size in square feet.',
        math: 'ℝ is the set of real numbers; ℝⁿ is the set of all lists of n real numbers. "x ∈ ℝ²" reads "x is a vector of two real numbers".',
        ask: 'What is the dimension of a house described by size, bedrooms and age? (3.)',
        expect: 'House 102: x = [17.8, 2, 8], dimension 3.',
        mistakes: 'Confusing the dimension (how many elements) with the size of an element (12 is big, but the vector [12, 3] still has dimension 2).',
        whiteboard: 'Write [12, 3] and [17.8, 2, 8]; under each write "n = 2" and "n = 3".',
        next: 'A picture of a vector.',
      },
    },
  }));

  /* 6 ─ visual: a vector is a point (or arrow) in feature space (Layout B) */
  const others = CS.byId['cs3-features'].rows.slice(0, 5);
  Deck.slide({
    id: 'c11-06', type: 'graph-exploration', title: 'A vector is a point in feature space',
    objective: 'Picture a two-element feature vector as a point or arrow on a plane whose axes are the features.',
    concepts: ['feature vectors', 'dimension'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.6"><svg viewBox="0 0 900 600" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each axis is one feature.</p>
        <p class="lead" data-step="1">Ravi’s house <b class="c-input">[${f(X[0])}, ${f(X[1])}]</b> is one point: 12 along, 3 up.</p>
        <p class="lead" data-step="2">Every house is a point.</p>
        <div class="statement" data-step="3" style="margin-top:24px">\\(n\\) features → a space with \\(n\\) dimensions.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 5], box: [100, 30, 770, 470], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 1, 2, 3, 4, 5], xlabel: 'x₁ · size (100 sq. ft.)', ylabel: 'x₂ · bedrooms', fs: 24 });
      const g1 = Plot.el('g', { 'data-step': 1 }, svg), a = Plot.arrowMarker(svg, Plot.C.input[0]);
      Plot.el('line', { x1: G.sx(0), y1: G.sy(0), x2: G.sx(X[0]) - 6, y2: G.sy(X[1]) + 3, stroke: Plot.C.input[0], 'stroke-width': 4, 'marker-end': `url(#${a})` }, g1);
      Plot.el('line', { x1: G.sx(X[0]), y1: G.sy(0), x2: G.sx(X[0]), y2: G.sy(X[1]), stroke: Plot.C.input[0], 'stroke-width': 2, 'stroke-dasharray': '6 6' }, g1);
      Plot.el('line', { x1: G.sx(0), y1: G.sy(X[1]), x2: G.sx(X[0]), y2: G.sy(X[1]), stroke: Plot.C.input[0], 'stroke-width': 2, 'stroke-dasharray': '6 6' }, g1);
      Plot.el('circle', { cx: G.sx(X[0]), cy: G.sy(X[1]), r: 11, fill: Plot.C.input[0] }, g1);
      Plot.el('text', { x: G.sx(X[0]) + 4, y: G.sy(X[1]) - 24, 'font-size': 28, 'font-weight': 700, fill: Plot.C.input[2], 'text-anchor': 'middle', text: `𝐱 = [${f(X[0])}, ${f(X[1])}]` }, g1);
      const g2 = Plot.el('g', { 'data-step': 2 }, G.plot);
      others.forEach((h) => Plot.el('circle', { cx: G.sx(h.size), cy: G.sy(h.bedrooms), r: 9, fill: '#fff', stroke: Plot.C.input[0], 'stroke-width': 3 }, g2));
      const lg = Plot.el('g', { 'data-step': 2 }, svg);
      Plot.el('circle', { cx: 136, cy: 62, r: 9, fill: '#fff', stroke: Plot.C.input[0], 'stroke-width': 3 }, lg);
      Plot.el('text', { x: 156, y: 70, 'font-size': 24, fill: Plot.C.input[2], text: 'other houses from the Chapter 02 table' }, lg);
    },
    notes: {
      objective: 'A vector has a geometric picture.',
      explain: 'Step 1: walk 12 along the size axis, 3 up the bedrooms axis — the dot is the house. The arrow from the origin is the same vector drawn as a direction and a length. Step 2: five houses from the Chapter 02 table as hollow dots. Step 3: three features need a 3-D space; 100 features a 100-D space we cannot draw but can calculate in.',
      why: 'Later chapters describe learning geometrically: a neuron draws a boundary through this space (Part 5).',
      math: 'Point and arrow are two pictures of the same list [12, 3]. The axes have different units, so the picture is not to scale in any physical sense.',
      ask: 'Where would the house [3, 12] be? (3 along, 12 up — off this chart.)',
      expect: 'A different point: order matters.',
      next: 'Two ways to lay the list out on paper.',
    },
  });

  /* 7 ─ row and column vectors (comparison) */
  Deck.slide({
    id: 'c11-07', type: 'comparison-table', title: 'Row vectors and column vectors',
    subtitle: 'The same two numbers, laid out two ways.',
    objective: 'Distinguish a row vector from a column vector and use the transpose to switch between them.',
    concepts: ['row and column vectors'],
    html: `
    <div class="row" style="gap:60px;align-items:stretch">
      <div class="col card" style="text-align:center;padding:30px">
        <div class="label">Row vector · 1 × 2</div><div class="small muted">1 row, 2 columns</div>
        <div class="math-lg" style="margin:40px 0">\\(${vec(X, 'cx')}\\)</div>
        <p class="small muted">one row of the data table: one house</p>
      </div>
      <div class="col card" data-step="1" style="text-align:center;padding:30px">
        <div class="label">Column vector · 2 × 1</div><div class="small muted">2 rows, 1 column</div>
        <div class="math-lg" style="margin:14px 0">\\(${col(X, 'cx')}\\)</div>
        <p class="small muted">the layout most formulas use</p>
      </div>
    </div>
    <div class="row" style="margin-top:44px;align-items:center;gap:50px" data-step="2">
      <div class="math-md">\\(${col(X, 'cx')}^{\\!\\top} = ${vec(X, 'cx')}\\)</div>
      <div class="statement" style="flex:1">Transpose (ᵀ): a column becomes a row, and back.</div>
    </div>`,
    notes: {
      objective: 'Recognise both layouts and the transpose symbol.',
      explain: 'Card 1: Chapter 02 stored each house as a row. Step 1: maths books usually write vectors as columns. Step 2: the transpose ᵀ flips one into the other; the numbers do not change.',
      why: 'From Chapter 37 (matrices), the layout decides which multiplications are allowed. Learning the words now makes that easy.',
      math: '"1 × 2" means 1 row and 2 columns; "2 × 1" means 2 rows, 1 column. (xᵀ)ᵀ = x. In this course the data matrix X has one row per house (MATHEMATICS-STANDARDS).',
      mistakes: 'Thinking a column vector holds different information from a row vector. Only the layout differs.',
      ask: 'What is the transpose of a 1 × 3 row vector? (A 3 × 1 column vector.)',
      next: 'Vectors inside Ravi’s neuron.',
    },
  });

  /* 8 ─ feature vector and weight vector in the neuron (architecture) */
  Deck.slide({
    id: 'c11-08', type: 'architecture-diagram', title: 'Inside the neuron: two vectors and one number',
    subtitle: 'Chapter 10’s neuron, positions unchanged.',
    objective: 'Identify the input (feature) vector, the weight vector and the scalar bias in a multi-input neuron.',
    concepts: ['feature vectors', 'vector elements'],
    html: `<svg class="nv" viewBox="0 0 1420 520" style="width:100%"></svg>
      <div class="row" style="justify-content:center;gap:90px;margin-top:6px">
        <div class="math-md" data-step="1">\\(\\cx{\\mathbf{x}} = ${vec(X, 'cx')}\\)</div>
        <div class="math-md" data-step="2">\\(\\cw{\\mathbf{w}} = ${vec(W, 'cw')}\\)</div>
        <div class="math-md" data-step="3">\\(\\cb{b} = ${f(B)}\\) <span class="small muted">one number</span></div>
      </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('.nv');
      const draw = (s) => { svg.innerHTML = ''; neuron(svg, { x: X, w: W, b: B, names: E.names, show: { xvec: s >= 1, wvec: s >= 2 }, hl: s === 1 ? 'x' : s === 2 ? 'w' : s === 3 ? 'b' : null }); };
      ctx.onStep(draw); draw(ctx.print ? 3 : 0);
    },
    notes: {
      objective: 'Group the neuron’s numbers into vectors.',
      explain: 'The diagram is Chapter 10’s neuron: 12 × 2 = 24, 3 × 4 = 12, sum 36, plus bias 6, prediction 42 (identity activation — no activation function yet). Step 1: the blue inputs form the feature vector x. Step 2: the purple weights form the weight vector w. Step 3: the bias is a single number (a scalar).',
      why: 'x changes with every house; w and b belong to the neuron. Chapter 13 names this difference (inputs versus parameters).',
      math: 'x and w must have the same dimension: one weight per input.',
      ask: 'If the neuron read 5 features, what would the dimensions of x and w be? Of b? (5, 5, and b is still one number.)',
      mistakes: 'Putting the bias into the input vector. The bias is not a feature of the house.',
      next: 'Now operate on vectors. First: addition.',
    },
  });

  /* 9 ─ vector addition (Layout C) */
  const D = E.renovation.d;
  Deck.slide(T.derive({
    title: 'Vector addition: element by element',
    intro: `<style>[data-id="c11-09"] .derive .katex{font-size:46px}[data-id="c11-09"] .derive{row-gap:34px}</style>An extension adds 200 sq. ft. and a bedroom: \\(\\Delta\\mathbf{x} = ${vec(D)}\\) <span class="muted">(Δ, “delta”, means “change in”)</span>.`,
    rows: [
      { lhs: '\\cx{\\mathbf{x}} + \\Delta\\mathbf{x}', rhs: `${vec(X, 'cx')} + ${vec(D)}`, why: 'house + change' },
      { lhs: '', rhs: `\\begin{bmatrix} ${f(X[0])} + ${f(D[0])} & ${f(X[1])} + ${f(D[1])} \\end{bmatrix}`, why: 'add matching positions' },
      { lhs: '', rhs: vec(E.added, 'cx'), why: '1,400 sq. ft., 4 bedrooms' },
    ],
    result: 'Add matching elements. Both vectors need the same dimension.',
    spec: {
      id: 'c11-09', objective: 'Add two vectors of the same dimension element by element.',
      concepts: ['vector addition'],
      notes: {
        objective: 'One complete vector addition by hand.',
        explain: 'Size adds to size, bedrooms to bedrooms: 12 + 2 = 14, 3 + 1 = 4. Never add across positions.',
        why: 'Gradient descent updates every weight at once with a vector subtraction: w ← w − η∇L (Chapter 21). It is this operation.',
        math: '(x + y)ᵢ = xᵢ + yᵢ for every i. Defined only when both have dimension n. Order does not matter: x + y = y + x.',
        ask: 'What is [12, 3] + [2, 1, 5]?',
        expect: 'Undefined: dimensions 2 and 3 do not match. The maths engine raises an error ("length mismatch 2 vs 3").',
        mistakes: 'Adding all four numbers into one total (18). Addition of vectors gives a vector.',
        whiteboard: 'Stack the two vectors as columns and draw a "+" between each matching pair.',
        next: 'Multiplying a vector by a single number.',
      },
    },
  }));

  /* 10 ─ scalar multiplication (Layout C) */
  const K = E.unitScale.k;
  Deck.slide(T.derive({
    title: 'Scalar multiplication: every element scales',
    intro: `<style>[data-id="c11-11"] .derive .katex{font-size:46px}[data-id="c11-11"] .derive{row-gap:34px}</style><style>[data-id="c11-10"] .derive .katex{font-size:46px}[data-id="c11-10"] .derive{row-gap:34px}</style>Ravi switches prices from ₹ lakh to ₹ thousand (1 lakh = ${K} thousand). \\(\\cw{w_1} = ${f(W[0])}\\) meant ₹${f(W[0])} lakh per 100 sq. ft.; now it is ₹${f(W[0] * K)} thousand. Every weight is multiplied by ${K}.`,
    rows: [
      { lhs: `${K}\\,\\cw{\\mathbf{w}}`, rhs: `${K} \\times ${vec(W, 'cw')}`, why: 'scalar × vector' },
      { lhs: '', rhs: `\\begin{bmatrix} ${K} \\times ${f(W[0])} & ${K} \\times ${f(W[1])} \\end{bmatrix}`, why: 'multiply each element' },
      { lhs: '', rhs: vec(E.scaledW, 'cw'), why: '₹ thousand per unit' },
    ],
    result: 'A scalar multiplies every element of the vector.',
    spec: {
      id: 'c11-10', objective: 'Multiply a vector by a scalar.',
      concepts: ['scalar multiplication of vectors'],
      notes: {
        objective: 'One scalar multiplication by hand.',
        explain: 'The weight 2 meant ₹2 lakh per 100 sq. ft. = ₹200 thousand. Every element is multiplied by the same number 100.',
        why: 'The learning rate η scales the whole gradient vector the same way (Chapter 21): η∇L.',
        math: '(k x)ᵢ = k · xᵢ. A scalar is a single number; Chapter 05 introduced the word. With k = −1 every sign flips; with k = 0 every element becomes 0.',
        ask: 'What is 0.5 × [2, 4]? (−1) × [2, 4]?',
        expect: '[1, 2] and [−2, −4].',
        mistakes: 'Multiplying only the first element.',
        next: 'Multiplying two vectors element by element.',
      },
    },
  }));

  /* 11 ─ element-wise multiplication (Layout C) → the contributions of Chapter 10 */
  Deck.slide(T.derive({
    title: 'Element-wise product: the contributions',
    intro: 'Multiply each weight by its own input: the individual contributions from Chapter 10.',
    rows: [
      { lhs: '\\cw{\\mathbf{w}} \\odot \\cx{\\mathbf{x}}', rhs: `${vec(W, 'cw')} \\odot ${vec(X, 'cx')}`, why: '⊙ = element-wise product' },
      { lhs: '', rhs: `\\begin{bmatrix} \\cw{${f(W[0])}} \\times \\cx{${f(X[0])}} & \\cw{${f(W[1])}} \\times \\cx{${f(X[1])}} \\end{bmatrix}`, why: 'pair by position' },
      { lhs: '', rhs: vec(E.hadamard), why: 'size adds 24, bedrooms add 12' },
    ],
    result: 'The result is still a vector: one contribution per feature.',
    spec: {
      id: 'c11-11', objective: 'Compute the element-wise product of two vectors and read it as per-feature contributions.',
      concepts: ['element-wise multiplication'],
      notes: {
        objective: 'Connect ⊙ to the neuron’s contributions.',
        explain: '2 × 12 = 24 (₹ lakh from size), 4 × 3 = 12 (₹ lakh from bedrooms). These are exactly the two products on the arrows of the neuron diagram.',
        why: 'The neuron still needs ONE number. Adding these contributions is the dot product — Chapter 12.',
        math: '(w ⊙ x)ᵢ = wᵢxᵢ. Also called the Hadamard product. It needs equal dimensions and returns a vector of the same dimension.',
        ask: 'What single number does the neuron need from [24, 12]? (Their sum, 36; plus the bias, 42.)',
        mistakes: 'Writing w ⊙ x = 36. The ⊙ product is a vector; summing is a separate step.',
        next: 'Try all three operations.',
      },
    },
  }));

  /* 12 ─ vector calculator (Layout D) */
  Deck.slide({
    id: 'c11-12', type: 'interactive-calculator', tag: 'Try it', title: 'Vector calculator',
    subtitle: '𝐮 and 𝐯 are any two vectors (start: Ravi’s house and the extension); k is one number. Change any of them.',
    objective: 'Explore vector addition, scalar multiplication and the element-wise product with live values.',
    concepts: ['vector addition', 'scalar multiplication of vectors', 'element-wise multiplication'],
    html: `
    <style>[data-id="c11-12"] .ctl{grid-template-columns:1fr 120px}[data-id="c11-12"] .ctl input[type=number]{width:120px}
      [data-id="c11-12"] .calc{gap:0}[data-id="c11-12"] input[type=range]{margin:8px 0}
      [data-id="c11-12"] .res{display:grid;grid-template-columns:auto 1fr;column-gap:24px;row-gap:4px;align-items:baseline;font-size:28px}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.12"><svg viewBox="0 0 860 660" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px"><div class="res"></div></div>
        <div class="btns no-print" style="margin-top:10px"><button class="btn reset">Reset</button><span class="small muted off"></span></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-10, 30], y: [-4, 10], box: [96, 54, 730, 500], xticks: [-10, 0, 10, 20, 30], yticks: [-4, -2, 0, 2, 4, 6, 8, 10], xlabel: 'first element', ylabel: 'second element', fs: 22 });
      Plot.legend(svg, 100, 18, [{ kind: 'line', color: Plot.C.input[0], label: '𝐮' }, { kind: 'line', color: Plot.C.weight[0], label: '𝐯', dash: '8 6' }, { kind: 'line', color: Plot.C.pred[0], label: '𝐮 + 𝐯' }, { kind: 'line', color: Plot.C.op[0], label: 'k𝐮', dash: '3 6' }], 22);
      const mk = (c) => Plot.arrowMarker(svg, c);
      const aU = mk(Plot.C.input[0]), aV = mk(Plot.C.weight[0]), aS = mk(Plot.C.pred[0]), aK = mk(Plot.C.op[0]);
      const ln = (c, m, dash, wd) => Plot.el('line', { stroke: c, 'stroke-width': wd || 4, 'stroke-dasharray': dash || null, 'marker-end': `url(#${m})` }, G.plot);
      const lK = ln(Plot.C.op[0], aK, '3 6', 3), lS = ln(Plot.C.pred[0], aS), lU = ln(Plot.C.input[0], aU), lV = ln(Plot.C.weight[0], aV, '8 6');
      const set = (l, a, b) => { l.setAttribute('x1', G.sx(a[0])); l.setAttribute('y1', G.sy(a[1])); l.setAttribute('x2', G.sx(b[0])); l.setAttribute('y2', G.sy(b[1])); };
      const res = body.querySelector('.res'), off = body.querySelector('.off');
      const c = E.calc;
      UI.controls(body.querySelector('.calc'), [
        { key: 'u1', name: '<b class="c-input">u₁</b>', min: -5, max: 15, step: 1, value: c.u[0], color: 'input' },
        { key: 'u2', name: '<b class="c-input">u₂</b>', min: -2, max: 5, step: 1, value: c.u[1], color: 'input' },
        { key: 'v1', name: '<b class="c-weight">v₁</b>', min: -5, max: 15, step: 1, value: c.v[0], color: 'weight' },
        { key: 'v2', name: '<b class="c-weight">v₂</b>', min: -2, max: 5, step: 1, value: c.v[1], color: 'weight' },
        { key: 'k', name: '<b>k</b> <small>scalar</small>', min: -2, max: 2, step: 0.5, value: c.k, color: 'op' },
      ], ctx, (v) => {
        const u = [v.u1, v.u2], w = [v.v1, v.v2], s = V.add(u, w), ku = V.scale(u, v.k), h = V.mul(u, w);
        set(lU, [0, 0], u); set(lV, u, s); set(lS, [0, 0], s); set(lK, [0, 0], ku);
        const fv = (a) => `[${a.map(f).join(', ')}]`;
        res.innerHTML = `<span class="c-pred b">𝐮 + 𝐯</span><span class="mono">${fv(s)}</span><span class="b c-op">k𝐮</span><span class="mono">${fv(ku)}</span><span class="b">𝐮 ⊙ 𝐯</span><span class="mono">${fv(h)}</span>`;
        const out = [s, ku].some((p) => !G.inside(p[0], p[1]));
        off.textContent = out ? 'An arrow tip is beyond the chart; the values are exact.' : '';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Build intuition for the three operations.',
      explain: 'u starts as Ravi’s house [12, 3]; v as the extension [2, 1]. The green arrow u + v is drawn tip-to-tail: walk along u, then along v (dashed purple).',
      experiments: ['Defaults: u + v = [14, 4], 2u = [24, 6], u ⊙ v = [24, 3].', 'Set k = 0.5: ku = [6, 1.5], the same direction, half the length.', 'Set k = −1: ku = [−12, −3], pointing the opposite way.', 'Set v = [0, 0]: u + v = u. Adding the zero vector changes nothing.', 'Set u₂ = 0: the u arrow lies flat on the first axis; u ⊙ v has a 0 in position 2.'],
      math: 'Addition: (u + v)ᵢ = uᵢ + vᵢ. Scaling: (ku)ᵢ = k·uᵢ. Element-wise: (u ⊙ v)ᵢ = uᵢvᵢ. All computed by NN.vector (add, scale, mul).',
      ask: 'Which operation does NOT have a simple arrow picture here? (⊙ — it is used for bookkeeping, not geometry.)',
      next: 'A tempting mistake about order.',
    },
  });

  /* 13 ─ misconception: order */
  Deck.slide(T.misconception({
    title: 'Does the order of the elements matter?',
    myth: `A vector is just a bag of numbers: \\(${vec(X, 'cx')}\\) and \\(${vec(E.swapped, 'cx')}\\) describe the same house.`,
    fact: `Position \\(i\\) always means feature \\(i\\). \\(${vec(E.swapped, 'cx')}\\) is a 300 sq. ft. house with 12 bedrooms.`,
    why: 'The weight w₁ multiplies whatever sits in position 1. Swap the elements and size gets the bedroom weight: 2 × 3 + 4 × 12 + 6 = 60, not 42.',
    spec: {
      id: 'c11-13', objective: 'Recognise that a vector is ordered: each position has a fixed meaning.',
      notes: {
        explain: 'Belief, fact (step 1), consequence (step 2).',
        math: 'With w = [2, 4], b = 6: [12, 3] → 42 but [3, 12] → 2·3 + 4·12 + 6 = 60.',
        ask: 'Where else does a fixed column order matter? (Every row of the data table must list features in the same order.)',
        mistakes: 'Shuffling columns between training and prediction — a classic real-world bug.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  const Q = E.check;
  Deck.slide(T.check({
    question: `\\(\\cx{\\mathbf{x}} = ${vec(Q.x, 'cx')}\\)<br>\\(\\cw{\\mathbf{w}} = ${vec(Q.w, 'cw')}\\)<br>1. What is the dimension of \\(\\cx{\\mathbf{x}}\\)?<br>2. Compute \\(\\cx{\\mathbf{x}} + ${vec(Q.d)}\\).<br>3. Compute \\(\\cw{\\mathbf{w}} \\odot \\cx{\\mathbf{x}}\\).`,
    answer: `<div class="math-sm">1. \\(n = ${Q.x.length}\\) (two elements)<br>2. \\(\\begin{bmatrix}${Q.x[0]} + ${Q.d[0]} & ${Q.x[1]} + ${Q.d[1]}\\end{bmatrix} = ${vec(Q.added, 'cx')}\\)<br>3. \\(\\begin{bmatrix}${Q.w[0]} \\times ${Q.x[0]} & ${Q.w[1]} \\times ${Q.x[1]}\\end{bmatrix} = ${vec(Q.hadamard)}\\)</div><div class="small" style="margin-top:10px">Contributions: ₹${Q.hadamard[0]} lakh from size, ₹${Q.hadamard[1]} lakh from bedrooms.</div>`,
    spec: {
      id: 'c11-14', objective: 'Apply dimension, addition and the element-wise product to new numbers.',
      notes: {
        action: 'Give 60 seconds; ask three volunteers for one answer each.',
        expect: `n = 2; [10 + 5, 2 + 1] = [15, 3]; [2 × 10, 4 × 2] = [20, 8].`,
        mistakes: 'Answering 28 for part 3 (that is the dot product, next chapter). Adding 5 to both elements in part 2.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 15 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['all the facts about one house', 'feature vector', '\\(\\cx{\\mathbf{x}} = [\\cx{x_1}, \\cx{x_2}]\\)', 'c-input', 'this chapter'],
      ['one fact, e.g. the size', 'element', '\\(\\cx{x_1}\\)', 'c-input', 'this chapter'],
      ['how many facts', 'dimension', '\\(n\\)', '', 'this chapter'],
      ['the neuron’s multipliers', 'weight vector', '\\(\\cw{\\mathbf{w}} = [\\cw{w_1}, \\cw{w_2}]\\)', 'c-weight', 'this chapter'],
      ['row ↔ column layout', 'transpose', '\\(\\cx{\\mathbf{x}}^{\\top}\\)', '', 'this chapter'],
      ['per-feature contributions', 'element-wise product', '\\(\\cw{\\mathbf{w}} \\odot \\cx{\\mathbf{x}}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c11-15', objective: 'Map everyday words to vector terms and symbols.',
      notes: { explain: 'One row per click. Bold letters always mean "a list of numbers".', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 11 in four takeaways',
    lines: [
      { h: 'One house, one vector', d: `𝐱 = [${f(X[0])}, ${f(X[1])}]: an ordered list`, c: 'input' },
      { h: 'Elements and dimension', d: 'xᵢ is one number; n counts them', c: 'weight' },
      { h: 'Point in feature space', d: 'rows or columns: same numbers', c: 'pred' },
      { h: 'Element by element', d: `add, scale, ⊙: 𝐰 ⊙ 𝐱 = [${E.hadamard.join(', ')}]`, c: 'act' },
    ],
    next: { num: 12, title: 'Dot product', text: 'Multiply the pairs, then add: [24, 12] becomes the single number 36 — the neuron’s weighted sum.' },
    spec: {
      id: 'c11-16', objective: 'Consolidate the chapter and preview Chapter 12.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"What single number does the neuron still need from w ⊙ x?" (36.)',
        next: 'Chapter 12: the dot product w · x = Σ wᵢxᵢ.',
      },
    },
  }));
})();
