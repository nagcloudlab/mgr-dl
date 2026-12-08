/* ===========================================================
   Chapter 44 — Tensors and shapes                (Part 6 · DEEP_DIVE)
   Scalars, vectors, matrices and rank-3 tensors as nested arrays; rank, shape, axis;
   reducing (summing) along an axis; batch and feature dimensions; the shape of every
   array in a batch forward pass of the 2–2–1 network.
   Numbers: NN.ex.p06.ch44 (ŷ = 1.4, x = [1.0, 2.0], a 3 × 4 × 2 price history),
            NN.ex.p06.ch45.X, NN.part06.shapeOf / rank / size / sumAxis / forwardShapes.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch44, P = NN.part06, P6 = window.P6, C = Plot.C, f2 = P6.f2;
  const HX = E.history, sh = P.shapeOf(HX), X = NN.ex.p06.ch45.X;
  const f1 = (q) => (Number.isInteger(q) ? q.toFixed(1) : f2(q));
  const shp = (s) => (s.length ? `(${s.join(' × ')})` : '( )');
  const FEAT = ['price', 'enquiries'];

  /** draw a rank 0–3 tensor as grids. shape [] | [d] | [n, d] | [n, q, d]; o: { x, y, cell, color, values } */
  const drawTensor = (svg, shape, o = {}) => {
    const cell = o.cell || 46, col = C[o.color || 'input'], g = Plot.el('g', {}, svg);
    const grid = (x0, y0, rows, cols, vals, fill) => {
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        Plot.el('rect', { x: x0 + j * cell, y: y0 + i * cell, width: cell, height: cell, fill: fill || col[1], stroke: col[0], 'stroke-width': 2 }, g);
        if (vals) Plot.el('text', { x: x0 + (j + 0.5) * cell, y: y0 + (i + 0.5) * cell + 8, 'text-anchor': 'middle', 'font-size': o.fs || 22, 'font-weight': 600, fill: col[2], text: vals(i, j) }, g);
      }
    };
    if (shape.length === 0) grid(o.x, o.y, 1, 1, o.values ? () => o.values : null);
    else if (shape.length === 1) grid(o.x, o.y, 1, shape[0], o.values ? (i, j) => o.values[j] : null);
    else if (shape.length === 2) grid(o.x, o.y, shape[0], shape[1], o.values ? (i, j) => o.values[i][j] : null);
    else {
      const off = o.off || 22;
      for (let k = shape[0] - 1; k >= 0; k--) grid(o.x + k * off, o.y - k * off, shape[1], shape[2], o.values && k === 0 ? (i, j) => o.values[0][i][j] : null, k ? '#fff' : null);
    }
    return g;
  };

  Deck.chapter({ id: 'c44', part: 6, num: 44, title: 'Tensors and shapes', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 44, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Tensors and shapes', questionStep: 1,
    question: 'A number, a list, a table … and a stack of tables. What do we call them, and how do we keep track of their shapes?',
    spec: {
      id: 'c44-01', objective: 'Pose the chapter question: how do we describe arrays of any number of axes?',
      notes: {
        prereq: 'Vectors (Ch 11), matrices and their shapes (Ch 37–38), the 2–2–1 forward pass (Ch 43).',
        explain: 'DEEP_DIVE chapter: the vocabulary (rank, shape, axis) that every deep-learning library uses. Essential path: slides 4, 5, 8 and 9; the rest can be skipped with beginners.',
        ask: '"What is the shape of x = (1.0, 2.0)? Of the X for three houses?"',
        expect: '2 entries; 3 × 2.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Rank 0 to 3', d: 'scalar, vector, matrix, tensor', c: 'input' },
      { h: 'Rank, shape, axis', d: 'how many axes, how long each', c: 'weight' },
      { h: 'Reduce an axis', d: 'summing removes that axis', c: 'act' },
      { h: 'Network shapes', d: 'batch and feature dimensions', c: 'pred' },
    ],
    footnote: 'Outcome: you can state the rank and shape of every array in a forward pass.',
    spec: {
      id: 'c44-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 37–43.', next: 'A table is not always enough.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c44-03', type: 'problem-statement', title: 'Ravi’s data no longer fits in one table',
    objective: 'See data that needs three axes: houses, quarters and features.',
    concepts: ['Higher-rank tensors'],
    valign: 'center',
    html: `<div class="row" style="gap:60px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 560 520" style="width:100%;max-height:540px"></svg></div>
      <div class="col"><p class="lead">For ${sh[0]} houses, every quarter (${sh[1]}) he records the asking price and the number of enquiries (${sh[2]}).</p><p class="small muted">Illustrative numbers: price in ₹10 lakh, enquiries in tens.</p>
      <div class="statement" data-step="1" style="margin-top:30px">${sh[0]} houses × ${sh[1]} quarters × ${sh[2]} features = ${P.size(sh)} numbers, in a stack of tables.</div></div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      drawTensor(svg, sh, { x: 60, y: 110, cell: 84, color: 'input', values: [HX[0].map((r) => r.map(f1))], fs: 28, off: 40 });
      Plot.el('text', { x: 144, y: 500, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.navy[0], text: 'House 1 in front' }, svg);
    },
    notes: {
      objective: 'Motivate a third axis.',
      explain: 'Each house has its own 4 × 2 table (quarters × features). Three houses give three such tables stacked behind each other. Asking price in ₹10 lakh, enquiries in tens.',
      math: 'A matrix has two axes (rows, columns). This data needs three: house, quarter, feature.',
      ask: 'Where else do stacks of tables appear? (A colour image: height × width × 3 colours; a batch of images adds a 4th axis.)',
      next: 'Names for arrays with 0, 1, 2 and 3 axes.',
    },
  });

  /* 4 ─ ranks 0 to 3 */
  const cards = [
    { t: 'Scalar', r: 0, s: [], ex: `ŷ = ${f1(E.scalar)}`, c: 'pred', vals: f1(E.scalar), concept: 'Scalar as rank-0' },
    { t: 'Vector', r: 1, s: [E.vector.length], ex: 'house x', c: 'input', vals: E.vector.map(f1), concept: 'Vector as rank-1' },
    { t: 'Matrix', r: 2, s: P.shapeOf(X), ex: '3 houses X', c: 'input', vals: X.map((r) => r.map(f1)), concept: 'Matrix as rank-2' },
    { t: 'Rank-3 tensor', r: 3, s: sh, ex: 'price history', c: 'input', vals: [HX[0].map((r) => r.map(f1))], concept: 'Higher-rank tensors' },
  ];
  Deck.slide({
    id: 'c44-04', type: 'concept', title: 'Rank = number of axes',
    subtitle: 'An axis is one direction you can move through the numbers: along, down, or into the stack.',
    objective: 'Classify scalars, vectors, matrices and rank-3 tensors by their rank and shape.',
    concepts: cards.map((c) => c.concept),
    html: `<div class="row" style="gap:22px;align-items:stretch">
      ${cards.map((c, k) => `<div class="card col" style="text-align:center;padding:16px 10px" ${k ? `data-step="${k}"` : ''}>
        <div style="font-size:30px;font-weight:800;color:var(--navy)">${c.t}</div>
        <svg class="t${k}" viewBox="0 0 300 260" style="width:100%;height:260px"></svg>
        <div class="lead" style="font-size:26px;white-space:nowrap">rank <b>${c.r}</b> · shape <b>${shp(c.s)}</b></div>
        <div class="small muted" style="margin-top:4px">${c.ex}</div></div>`).join('')}
    </div>
    <div class="statement" data-step="4" style="margin-top:22px">“Tensor” is the general name: a scalar is a rank-0 tensor.</div>`,
    mount(body) {
      cards.forEach((c, k) => {
        const svg = body.querySelector(`.t${k}`), cell = k === 3 ? 44 : 56;
        const w = c.s.length === 0 ? 1 : c.s[c.s.length - 1], hgt = c.s.length < 2 ? 1 : c.s[c.s.length - 2];
        const extra = c.s.length === 3 ? (c.s[0] - 1) * 22 : 0;
        drawTensor(svg, c.s, { x: 150 - (w * cell + extra) / 2, y: 130 - (hgt * cell - extra) / 2, cell, color: c.c, values: c.vals, fs: k === 3 ? 19 : 22 });
      });
    },
    notes: {
      objective: 'One vocabulary for all four.',
      explain: 'Reveal one card per click. Scalar: one number, no axes (our ŷ = 1.4). Vector: one axis (x = (1.0, 2.0), shape (2)). Matrix: two axes (3 houses × 2 features). Rank 3: three axes (3 × 4 × 2).',
      math: 'Rank = number of indices needed to pick one number: ŷ needs 0, xᵢ needs 1, Xᵢⱼ needs 2, Tᵢⱼₖ needs 3. Size = product of the shape: 1, 2, 6, 24.',
      mistakes: 'Calling a vector with 3 entries a "3-dimensional tensor". It is a rank-1 tensor of shape (3).',
      ask: 'Rank and shape of W⁽¹⁾ in Ch 43? (Rank 2, shape (2 × 2).)',
      next: 'Rank, shape and axis on the rank-3 example.',
    },
  });

  /* 5 ─ rank, shape, axis */
  Deck.slide({
    id: 'c44-05', type: 'concept', title: 'Shape lists the length of every axis',
    subtitle: `Price history (₹10 lakh; enquiries in tens): shape (${sh.join(' × ')})`,
    objective: 'Name the axes of a rank-3 tensor and read one element by its three indices.',
    concepts: ['Rank, shape and axis'],
    html: `<div class="row" style="gap:26px;align-items:flex-start">
      ${HX.map((house, k) => `<div class="col" style="text-align:center"><div class="lead b" style="font-size:28px">House ${k + 1}</div>${P6.mat(house, { rows: house.map((_, q) => `Q${q + 1}`), cols: FEAT, fs: 28, cellW: 84, lfs: 20, id: `h${k}`, fmt: f1, })}</div>`).join('')}
    </div>
    <div class="row" style="gap:20px;margin-top:22px;font-size:28px">
      <div data-step="1"><b>axis 0</b>: house (${sh[0]})</div>
      <div data-step="2"><b>axis 1</b>: quarter (${sh[1]})</div>
      <div data-step="3"><b>axis 2</b>: feature (${sh[2]})</div>
    </div>
    <div class="statement" data-step="4" style="margin-top:20px;font-size:32px">House 3, quarter 2, price: ${f1(HX[2][1][0])}. Three indices pick one number.</div>`,
    mount(body, ctx) {
      const hl = (st) => P6.hlCells(body.querySelector('[data-m="h2"]'), st >= 4 ? [[1, 0]] : []);
      ctx.onStep(hl); hl(ctx.step || 0);
    },
    notes: {
      objective: 'Axes have meanings; the shape lists their lengths in order.',
      explain: 'Three tables side by side = the stack from the previous slides. Step 1–3: name each axis. Step 4: one element needs one index per axis.',
      math: `T[house, quarter, feature]. Shape (${sh.join(', ')}), rank ${P.rank(HX)}, size ${P.size(sh)}. In code (0-based indexing) the highlighted entry is T[2][1][0] = ${f1(HX[2][1][0])}.`,
      mistakes: 'Mixing up the ORDER of axes: (3 × 4 × 2) and (4 × 3 × 2) hold the same 24 numbers arranged differently.',
      ask: 'What is House 1, quarter 4, enquiries? (1.6.)',
      next: 'Summing along an axis.',
    },
  });

  /* 6 ─ reduce an axis */
  const S1 = P.sumAxis(HX, 1);
  Deck.slide({
    id: 'c44-06', type: 'worked-example', title: 'Summing along an axis removes it',
    subtitle: 'Total over the four quarters, for each house and feature (axis 1).',
    objective: 'Sum a rank-3 tensor along one axis and predict the resulting shape.',
    concepts: ['Rank, shape and axis'],
    valign: 'center',
    html: `<div class="calc-steps" style="font-size:34px">
      <div>House 1 price: ${HX[0].map((r) => f1(r[0])).join(' + ')} = <b>${f1(S1[0][0])}</b></div>
      <div data-step="1">House 1 enquiries: ${HX[0].map((r) => f1(r[1])).join(' + ')} = <b>${f1(S1[0][1])}</b></div></div>
    <div class="row" style="gap:50px;align-items:center;margin-top:30px" data-step="2">
      <div class="lead" style="font-size:34px">Result, every house:</div>
      ${P6.mat(S1, { rows: ['House 1', 'House 2', 'House 3'], cols: FEAT, fs: 32, cellW: 110, lfs: 22, fmt: f1 })}
    </div>
    <div class="statement" data-step="3" style="margin-top:30px">(${sh.join(' × ')}) summed over axis 1 → (${P.shapeOf(S1).join(' × ')}): the quarter axis is gone.</div>`,
    notes: {
      objective: 'Reductions change the shape in a predictable way.',
      explain: 'For each house and each feature, add the 4 quarterly values. One axis disappears; the others stay in order.',
      math: `sumAxis(T, 1) = [[${S1.map((r) => r.map(f2).join(', ')).join('], [')}]]. Over axis 0 (houses) → shape (4 × 2); over axis 2 (features) → (3 × 4). The MSE in Ch 45 is a reduction too: an n × 1 array of squared errors → one scalar.`,
      mistakes: 'Expecting the summed axis to remain with length 1. Here it is removed (libraries offer "keepdims" to keep it).',
      ask: 'Shape after summing over axis 0? (4 × 2: one total per quarter and feature.)',
      next: 'The two axes that matter most in a network.',
    },
  });

  /* 7 ─ batch and feature dimensions */
  Deck.slide({
    id: 'c44-07', type: 'concept', title: 'Batch axis and feature axis',
    objective: 'Identify the batch (sample) axis and the feature axis of a data matrix and of every layer’s activations.',
    concepts: ['Batch dimension', 'Feature dimension'],
    valign: 'center',
    html: `<div class="row" style="gap:70px;align-items:center;justify-content:center">
      <div style="text-align:center">${P6.mat(X.map((r) => r.map(f1)), { rows: ['house 1', 'house 2', 'house 3'], cols: ['x₁', 'x₂'], fs: 34, cellW: 96, lfs: 24, fmt: (q) => q })}
        <div class="lead" style="margin-top:10px">\\(\\cx{\\mX}\\): (3 × 2)</div></div>
      <div class="col" style="gap:20px;max-width:720px">
        <div class="lead" data-step="1"><b>Axis 0, batch axis</b>: one row per house. Its length n changes with the data.</div>
        <div class="lead" data-step="2"><b>Axis 1, feature axis</b>: one column per feature or neuron. Fixed by the architecture.</div>
      </div></div>
    <div class="statement" data-step="3" style="margin-top:40px">Every activation A⁽ˡ⁾ has shape (n × neurons in layer l).</div>`,
    notes: {
      objective: 'The two named axes used everywhere in this course.',
      explain: 'Samples are rows (our convention since Ch 37). The batch axis grows with the number of houses; the feature axis is set by the layer width.',
      math: 'X: (n × n_in). Z⁽ˡ⁾, A⁽ˡ⁾: (n × n_l). Weights never have a batch axis: W⁽ˡ⁾ is (n_{l−1} × n_l).',
      ask: 'For 1,000 houses through 2–2–1, shape of A⁽¹⁾? (1,000 × 2.)',
      next: 'Every shape in a batch forward pass.',
    },
  });

  /* 8 ─ forward shapes table */
  const FS = P.forwardShapes([2, 2, 1], 3);
  const meaning = { X: 'inputs: houses × features', W1: 'hidden weights', b1: 'hidden biases (added to every row)', Z1: 'hidden weighted sums', A1: 'hidden activations', W2: 'output weights', b2: 'output bias', Z2: 'output weighted sums', A2: 'predictions Ŷ' };
  const tex = { X: '\\cx{\\mX}', W1: '\\cw{\\mW^{(1)}}', b1: '\\cb{\\vb^{(1)}}', Z1: '\\mZ^{(1)}', A1: '\\ca{\\mathbf{A}^{(1)}}', W2: '\\cw{\\mW^{(2)}}', b2: '\\cb{\\vb^{(2)}}', Z2: '\\mZ^{(2)}', A2: '\\cy{\\hat{\\mathbf{Y}}}' };
  Deck.slide({
    id: 'c44-08', type: 'table', title: 'Every shape in a batch forward pass',
    subtitle: 'Network 2–2–1, batch of n = 3 houses.',
    objective: 'State the rank and shape of every array in a batch forward pass.',
    concepts: ['Batch dimension', 'Feature dimension', 'Rank, shape and axis'],
    html: `<table class="data" style="width:100%;font-size:27px">
      <tr><th>Array</th><th>Shape</th><th>Rank</th><th style="text-align:left;padding-left:60px">Meaning</th></tr>
      ${FS.map((s, k) => `<tr ${k > 2 ? `data-step="${k - 2}"` : ''}><td>${P6.tx(tex[s.name])}</td><td class="b">${shp(s.shape)}</td><td>${s.shape.length}</td><td style="text-align:left;padding-left:60px">${meaning[s.name]}</td></tr>`).join('')}
    </table>`,
    notes: {
      objective: 'A shape table is the best debugging tool for networks.',
      explain: 'Rows appear in the order of computation. Batch-dependent arrays (X, Z, A) start with n = 3; parameters (W, b) do not depend on n.',
      math: 'Z⁽¹⁾ = XW⁽¹⁾ + b⁽¹⁾: (3 × 2)(2 × 2) → (3 × 2), plus b⁽¹⁾ of shape (2) broadcast to every row. Ŷ = A⁽¹⁾W⁽²⁾ + b⁽²⁾: (3 × 2)(2 × 1) → (3 × 1). (NN.part06.forwardShapes.)',
      mistakes: 'Giving b⁽¹⁾ shape (3 × 2). It has one entry per neuron and is shared by all houses.',
      ask: 'Which shapes change if n becomes 100? (X, Z⁽¹⁾, A⁽¹⁾, Z⁽²⁾, Ŷ — first axis becomes 100.)',
      next: 'Build tensors of any shape.',
    },
  });

  /* 9 ─ tensor explorer (Layout D) */
  Deck.slide({
    id: 'c44-09', type: 'interactive-experiment', tag: 'Experiment', title: 'Tensor explorer',
    objective: 'Change the number of houses, features and quarters and read off the rank, shape and size.',
    concepts: ['Higher-rank tensors', 'Rank, shape and axis', 'Batch dimension', 'Feature dimension'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.4"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc io-in"></div>
        <div class="io-out out" style="margin-top:10px;font-size:30px"></div>
        <div class="btns no-print" style="margin-top:8px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), Q = E.explorer;
      UI.controls(body.querySelector('.calc'), [
        { key: 'n', name: 'Houses n', hint: 'batch axis', min: 1, max: 6, step: 1, value: Q.n, color: 'input', decimals: 0 },
        { key: 'q', name: 'Quarters q', hint: '0 = no time axis', min: 0, max: 6, step: 1, value: Q.q, color: 'weight', decimals: 0 },
        { key: 'd', name: 'Features d', min: 1, max: 5, step: 1, value: Q.d, color: 'act', decimals: 0 },
      ], ctx, (val) => {
        const n = Math.round(val.n), q = Math.round(val.q), d = Math.round(val.d);
        const shape = q ? [n, q, d] : [n, d], rows = q || n;
        svg.innerHTML = '';
        const off = 22, cell = Math.min(90, 380 / (rows + (q ? (n - 1) * off / 64 : 0)), 520 / (d + (q ? (n - 1) * off / 64 : 0)));
        const ext = q ? (n - 1) * off : 0, w = d * cell + ext, hgt = rows * cell + ext;
        drawTensor(svg, shape, { x: 430 - w / 2, y: 250 - hgt / 2 + ext, cell, off, color: 'input' });
        const t0 = 250 - hgt / 2 - 14, x0 = 430 - w / 2;
        Plot.el('text', { x: x0 + d * cell / 2, y: t0, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.act[2], text: `${d} feature${d > 1 ? 's' : ''}` }, svg);
        Plot.el('text', { x: x0 - 14, y: 250 + ext / 2 + 8, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 700, fill: q ? C.weight[2] : C.input[2], text: q ? `${q} quarters` : `${n} houses` }, svg);
        if (q) Plot.el('text', { x: x0 + w, y: 250 + hgt / 2 + 34, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 700, fill: C.input[2], text: `${n} house${n > 1 ? 's' : ''} stacked` }, svg);
        body.querySelector('.out').innerHTML = `shape <b>${shp(shape)}</b><br>rank <b>${shape.length}</b> · size <b>${P.size(shape)}</b>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Shape arithmetic by playing.',
      explain: 'With q = 0 the data is a matrix (houses × features). Any q ≥ 1 adds a time axis between them: (houses × quarters × features). Size = product of the shape.',
      experiments: ['Default n = 3, d = 2, q = 0: the X of Ch 45, shape (3 × 2), size 6.', 'q = 4: the price history, (3 × 4 × 2), size 24.', 'n = 1, q = 0: a single house is still a (1 × 2) matrix in batch form.', 'd = 5, q = 6, n = 6: size 180 — sizes multiply quickly.'],
      math: 'size = n · d or n · q · d (NN.part06.size).',
      ask: 'Which slider never changes the parameter count of a network reading this data? (n — the batch axis.)',
      next: 'A common confusion about the word "dimension".',
    },
  });

  /* 10 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is x = (1.0, 2.0) a “2-dimensional tensor”?',
    myth: 'A vector with 2 entries is a 2-dimensional tensor.',
    fact: 'It is a <b>rank-1</b> tensor of shape (2). It lives in 2-dimensional space, but has one axis.',
    why: '“Dimension” is used for two things: the number of axes (rank) and the length of an axis. Say rank for the first and shape for the second.',
    spec: {
      id: 'c44-10', objective: 'Distinguish the rank of a tensor from the length of its axes.',
      concepts: ['Rank, shape and axis'],
      notes: {
        explain: 'Belief, fact, why.',
        math: 'x ∈ ℝ² has rank 1, shape (2). X ∈ ℝ^{3×2} has rank 2, shape (3 × 2). The price history has rank 3, shape (3 × 4 × 2).',
        ask: 'Rank and shape of the 784-pixel input of a digit network, one image? (Rank 1, shape (784); or rank 2, (28 × 28), before flattening.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 11 ─ knowledge check */
  const S2 = P.sumAxis(HX, 2);
  Deck.slide(T.check({
    question: `Price history T, shape (${sh.join(' × ')}).<p style="margin-top:16px">1. Shape after summing over axis 2 (features)?<br>2. Shape of X for 5 houses with 3 features, and its rank?<br>3. Shape of A⁽¹⁾ when those 5 houses go through a 3–4–1 network?</p>`,
    answer: `1. (${P.shapeOf(S2).join(' × ')}): the feature axis is removed<br>2. (5 × 3), rank 2: houses × features<br>3. (5 × 4): houses × hidden neurons`,
    spec: {
      id: 'c44-11', objective: 'Predict shapes after a reduction and in a forward pass.',
      notes: {
        explain: 'Three quick shape questions.',
        expect: '(3 × 4); (5 × 3) rank 2; (5 × 4).',
        mistakes: 'Writing (3 × 4 × 1) for question 1 — the summed axis is removed.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 12 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['one number', 'scalar (rank 0)', '\\(\\cy{\\hat{y}}\\)<span style="font-family:Inter,sans-serif">, shape ( )</span>', 'c-pred', 'this chapter'],
      ['a list, a table, a stack of tables', 'vector, matrix, tensor', '<span style="font-family:Inter,sans-serif">rank 1, 2, 3</span>', '', 'this chapter'],
      ['how many of each', 'shape', '<span style="font-family:Inter,sans-serif">(3 × 4 × 2)</span>', '', 'this chapter'],
      ['one direction of the data', 'axis', '<span style="font-family:Inter,sans-serif">axis 0, 1, 2</span>', '', 'this chapter'],
      ['the houses / the features', 'batch / feature dimension', '\\(n\\) / \\(n_{\\text{in}}\\)', 'c-input', 'this chapter'],
    ],
    spec: {
      id: 'c44-12', objective: 'Map the story words to tensor terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 13 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 44 in four takeaways',
    lines: [
      { h: 'Rank', d: 'number of axes: 0, 1, 2, 3 …', c: 'input' },
      { h: 'Shape', d: 'length of each axis, in order', c: 'weight' },
      { h: 'Reduce', d: 'summing an axis removes it', c: 'act' },
      { h: 'In a network', d: 'X, Z, A: (houses × width); W, b: no house axis', c: 'pred' },
    ],
    next: { num: 45, title: 'Batch forward propagation', text: 'Three houses through the 2–2–1 network at once: Z = XW + b, row by row.' },
    spec: {
      id: 'c44-13', objective: 'Consolidate the chapter and preview Chapter 45.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"In Ch 45, will row 1 of Ŷ equal Ch 43’s ŷ = 1.4?" (Yes — rows do not interact.)',
        next: 'Chapter 45: batch forward propagation.',
      },
    },
  }));
})();
