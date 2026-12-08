/* ===========================================================
   Chapter 45 — Batch forward propagation         (Part 6 · CORE)
   Three houses through the SAME 2–2–1 network (Ch 43) at once:
     Z⁽¹⁾ = XW⁽¹⁾ + b⁽¹⁾, A⁽¹⁾ = ReLU(Z⁽¹⁾), Ŷ = A⁽¹⁾W⁽²⁾ + b⁽²⁾, L = mean (ŷᵢ − yᵢ)².
   Row 1 is exactly chapter 43: z = (1.2, 0.6), ŷ = 1.4, squared error 2.56.
   House 3 switches h₂ off (z = −0.1). Ŷ = (1.4, 1.965, 1.355), L = 22.27225 / 3 ≈ 7.42.
   Numbers: NN.ex.p06.ch45, NN.network.forward / loss.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch45, N = NN.network, M = NN.matrix, P6 = window.P6, C = Plot.C, f2 = P6.f2, bm = P6.bm, tn = P6.tn, S = NN.scalar;
  const net = E.net, [L1, L2] = net.layers, X = E.X, Y = E.Y, n = X.length;
  const f1 = (q) => (Number.isInteger(q) ? q.toFixed(1) : f2(q));
  const f3 = (q) => S.fmt(q, 3);
  const fw = N.forward(net, X), XW = M.matmul(X, L1.W), Z1 = fw.Z[0], A1 = fw.A[1], AW = M.matmul(A1, L2.W), Yh = fw.output;
  const err = Yh.map((r, i) => r[0] - Y[i][0]), sq = err.map((e) => e * e), sum = sq.reduce((a, b) => a + b, 0), L = N.loss(Yh, Y, net);
  const one = N.forward(net, [X[0]]);
  const c = L2.b[0];
  const cx = (i, j, t) => `\\cx{${t}}`, cw = (i, j, t) => `\\cw{${t}}`, cb = (i, j, t) => `\\cb{${t}}`, ca = (i, j, t) => `\\ca{${t}}`, cy = (i, j, t) => `\\cy{${t}}`;
  const H = E.houseNames;

  Deck.chapter({ id: 'c45', part: 6, num: 45, title: 'Batch forward propagation', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 45, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Batch forward propagation', questionStep: 1,
    question: 'Ravi has three houses, not one. Must the network run three times?',
    spec: {
      id: 'c45-01', objective: 'Pose the chapter question: how does a forward pass process a whole batch?',
      notes: {
        prereq: 'The single-house forward pass (Ch 43). Z = XW + b with samples as rows (Ch 39). Shapes (Ch 44).',
        explain: 'Same network, same nine parameters as Ch 43. Only the input changes: X has one row per house.',
        ask: '"Will the first house get the same prediction as in Chapter 43?"',
        expect: 'Yes — 1.4. Rows do not interact.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Batch input', d: 'X: one row per house', c: 'input' },
      { h: 'Hidden layer', d: 'Z = XW⁽¹⁾ + b⁽¹⁾, A = ReLU(Z)', c: 'act' },
      { h: 'Predictions', d: 'Ŷ = AW⁽²⁾ + c, one per row', c: 'pred' },
      { h: 'Batch loss', d: 'mean of the squared errors', c: 'loss' },
    ],
    footnote: 'Outcome: you can run a forward pass for a batch and check it row by row.',
    spec: {
      id: 'c45-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 43–44.', next: 'The batch.' },
    },
  }));

  /* 3 ─ problem: the batch */
  Deck.slide({
    id: 'c45-03', type: 'problem-statement', title: 'Three houses, one network',
    subtitle: 'Illustrative houses: size in 1,000 sq. ft., price in ₹10 lakh. Same 2–2–1 network as Chapter 43.',
    objective: 'Arrange a batch of houses as the rows of X, with their targets in Y.',
    concepts: ['Single versus multiple samples', 'Input matrix X'],
    valign: 'center',
    html: `<div class="row" style="gap:60px;align-items:center;justify-content:center">
      <div style="text-align:center">${P6.mat(X, { rows: H, cols: ['x₁ size', 'x₂ beds'], fs: 36, cellW: 120, lfs: 24, fmt: f1, cls: () => 'c-input' })}<div class="lead" style="margin-top:12px">\\(\\cx{\\mX}\\): (3 × 2)</div></div>
      <div style="text-align:center" data-step="1">${P6.mat(Y, { cols: ['y price'], fs: 36, cellW: 120, lfs: 24, fmt: f1 })}<div class="lead" style="margin-top:12px">\\(\\ct{\\mathbf{Y}}\\): (3 × 1)</div></div>
    </div>
    <p class="lead" data-step="2" style="margin-top:40px;text-align:center">One house at a time: 3 passes × 16 operations = 48 separate steps.</p>
    <div class="statement" data-step="3" style="margin-top:20px">Instead: push all of X through each layer at once.</div>`,
    notes: {
      objective: 'Set up the batch.',
      explain: 'House 1 is the Ch 43 house (1.0, 2.0) with price 3.0. House 2: 1,500 sq. ft., 3 bedrooms, price 4.5. House 3: 2,500 sq. ft., 1 bedroom, price 5.0 (₹10 lakh units). Step 1: targets as a column Y.',
      math: 'X ∈ ℝ^{3×2}, Y ∈ ℝ^{3×1}. Row i of X and row i of Y belong to the same house.',
      ask: 'Which axis of X is the batch axis? (Axis 0, the rows.)',
      next: 'Layer 1, all houses at once.',
    },
  });

  /* 4 ─ XW⁽¹⁾ */
  Deck.slide(T.derive({
    title: 'Hidden layer: every house times W⁽¹⁾',
    rows: [
      { lhs: '\\cx{\\mX}\\cw{\\mW^{(1)}}', rhs: `${bm(X, { wrap: cx, fmt: f1 })}${bm(L1.W, { wrap: cw })}`, why: '(3×2)(2×2)' },
      { lhs: '', rhs: `\\begin{bmatrix} 0.5 + 0.6 & -0.2 + 0.8 \\\\ 0.75 + 0.9 & -0.3 + 1.2 \\\\ 1.25 + 0.3 & -0.5 + 0.4 \\end{bmatrix}`, why: 'row · column: products first' },
      { lhs: '', rhs: bm(XW), why: '(3 × 2)' },
    ],
    result: `Row 1, (${XW[0].map(f2).join(', ')}), is Chapter 43’s xW⁽¹⁾.`,
    spec: {
      id: 'c45-04', objective: 'Multiply a batch of inputs by the hidden weight matrix.',
      concepts: ['Weight matrix', 'Input matrix X'],
      notes: {
        objective: 'One matrix product does the 12 multiplications of 3 houses × 2 hidden neurons × 2 inputs.',
        explain: 'Each row of X times each column of W⁽¹⁾. Row 2: 1.5·0.5 + 3·0.3 = 0.75 + 0.9 = 1.65; 1.5·(−0.2) + 3·0.4 = −0.3 + 1.2 = 0.9. Row 3: 2.5·0.5 + 1·0.3 = 1.55; 2.5·(−0.2) + 1·0.4 = −0.1.',
        math: `XW⁽¹⁾ = [[${XW.map((r) => r.map(f2).join(', ')).join('], [')}]].`,
        mistakes: 'Writing W⁽¹⁾X: (2×2)(3×2) is not defined.',
        ask: 'Which entry is x₁·w₁₂ + x₂·w₂₂ for house 2? (Row 2, column 2: 0.9.)',
        next: 'Add the biases and apply ReLU.',
      },
    },
  }));

  /* 5 ─ bias broadcast + ReLU */
  Deck.slide(T.derive({
    title: 'Add b⁽¹⁾ to every row, then ReLU',
    rows: [
      { lhs: '\\mZ^{(1)}', rhs: `${bm(XW)} + ${bm([L1.b, L1.b, L1.b], { wrap: cb })} = ${bm(Z1)}`, why: 'same biases for every house' },
      { lhs: '\\ca{\\mathbf{A}^{(1)}}', rhs: `\\mathrm{ReLU}(\\mZ^{(1)}) = ${bm(A1, { wrap: (i, j, t) => (i === 2 && j === 1 ? `\\boxed{\\ca{${t}}}` : `\\ca{${t}}`) })}`, why: 'element-wise' },
    ],
    result: `House 3: z = ${f2(Z1[2][1])} < 0, so h₂ is switched off.`,
    spec: {
      id: 'c45-05', objective: 'Broadcast the bias vector over a batch and apply ReLU element-wise.',
      concepts: ['Bias broadcasting', 'Activation matrix'],
      notes: {
        objective: 'Broadcasting and a ReLU that switches off for one house only.',
        explain: 'b⁽¹⁾ = (0.1, 0) is added to each row. ReLU acts on all 6 entries separately; only house 3’s h₂ = −0.1 becomes 0 (boxed).',
        math: `Z⁽¹⁾ = [[${Z1.map((r) => r.map(f2).join(', ')).join('], [')}]]; A⁽¹⁾ = [[${A1.map((r) => r.map(f2).join(', ')).join('], [')}]].`,
        mistakes: 'Thinking the whole column h₂ switches off. ReLU decides per house: h₂ is on for houses 1 and 2.',
        ask: 'Which houses use v₂ in their prediction? (Houses 1 and 2.)',
        next: 'The output layer.',
      },
    },
  }));

  /* 6 ─ output layer */
  Deck.slide(T.derive({
    title: 'Output layer: one prediction per row',
    rows: [
      { lhs: '\\cy{\\hat{\\mathbf{Y}}}', rhs: `\\ca{\\mathbf{A}^{(1)}}\\cw{\\mW^{(2)}} + \\cb{c} = ${bm(A1, { wrap: ca })}${bm(L2.W, { wrap: cw })} + \\cb{${tn(c)}}`, why: '(3×2)(2×1) + c' },
      { lhs: '', rhs: `\\begin{bmatrix} 0.84 + 0.36 \\\\ 1.225 + 0.54 \\\\ 1.155 + 0 \\end{bmatrix} + \\cb{${tn(c)}}`, why: 'products, then sum' },
      { lhs: '', rhs: `${bm(AW.map((r) => [r[0]]), { fmt: f3 })} + \\cb{${tn(c)}} = ${bm(Yh, { wrap: cy, fmt: f3 })}`, why: '(3 × 1)' },
    ],
    result: `Predictions: ${Yh.map((r) => f3(r[0])).join(', ')} (₹10 lakh). House 1: ${f3(Yh[0][0])}, as in Chapter 43.`,
    spec: {
      id: 'c45-06', objective: 'Compute the batch of predictions from the hidden activations.',
      concepts: ['Batch output'],
      notes: {
        objective: 'Same output neuron for all houses.',
        explain: 'Row i: v₁h₁ + v₂h₂ + c. House 2: 0.7·1.75 + 0.6·0.9 + 0.2 = 1.225 + 0.54 + 0.2 = 1.965. House 3: 0.7·1.65 + 0.6·0 + 0.2 = 1.355.',
        math: `Ŷ = (${Yh.map((r) => f3(r[0])).join(', ')}).`,
        ask: 'Which house is predicted worst? (House 3: 1.355 vs 5.0.)',
        next: 'One loss for the whole batch.',
      },
    },
  }));

  /* 7 ─ batch loss */
  Deck.slide({
    id: 'c45-07', type: 'worked-example', title: 'One loss for the batch: the mean squared error',
    objective: 'Compute the batch MSE from the per-house errors.',
    concepts: ['Batch output'],
    valign: 'center',
    html: `<table class="data" style="width:100%;font-size:34px">
      <tr><th>House</th><th class="c-pred" style="text-transform:none">ŷ</th><th style="text-transform:none">y</th><th data-step="1" style="text-transform:none">ŷ − y</th><th data-step="2" style="text-transform:none">(ŷ − y)²</th></tr>
      ${X.map((_, i) => `<tr><td>${H[i]}</td><td class="c-pred">${f3(Yh[i][0])}</td><td>${f1(Y[i][0])}</td><td data-step="1">${f3(err[i])}</td><td class="c-loss b" data-step="2">${S.fmt(sq[i], 6)}</td></tr>`).join('')}
    </table>
    <div class="math-md" data-step="3" style="margin-top:30px">\\(\\cl{L} = \\dfrac{${sq.map((q) => S.fmt(q, 6)).join(' + ')}}{${n}} = \\dfrac{${S.fmt(sum, 5)}}{${n}} \\approx \\cl{\\mathbf{${f2(L)}}}\\)</div>
    <div class="statement" data-step="4" style="margin-top:24px">House 1 alone gives 2.56, as in Chapter 43. The batch loss averages all three.</div>`,
    notes: {
      objective: 'Reduce n squared errors to one number.',
      explain: 'Step 1: errors. Step 2: squares (no ½). Step 3: average over the batch — a reduction over axis 0 (Ch 44).',
      math: `L = (1/n) Σ (ŷᵢ − yᵢ)² = (2.56 + 6.426225 + 13.286025)/3 = 22.27225/3 = ${S.fmt(L, 4)} (NN.network.loss).`,
      mistakes: 'Summing without dividing by n (22.27). Dividing by n keeps the loss comparable across batch sizes.',
      ask: 'Which house contributes most to the loss? (House 3: 13.29 of 22.27.)',
      next: 'Watch the whole batch pass, layer operation by layer operation.',
    },
  });

  /* 8 ─ UI.player: the batch pass, one layer operation at a time */
  const stages = [
    { say: 'Press Next: the batch enters as X.', hid: null, hidName: '', out: null, outName: '', sq: null, L: null },
    { say: 'XW⁽¹⁾: every house times the hidden weights.', hid: XW, hidName: 'XW⁽¹⁾', out: null, sq: null, L: null },
    { say: '+ b⁽¹⁾: the same biases added to every row.', hid: Z1, hidName: 'Z⁽¹⁾', out: null, sq: null, L: null },
    { say: 'ReLU, entry by entry: house 3’s h₂ becomes 0.', hid: A1, hidName: 'A⁽¹⁾', out: null, sq: null, L: null },
    { say: '× W⁽²⁾: each row’s hidden values combined.', hid: A1, hidName: 'A⁽¹⁾', out: AW, outName: 'A⁽¹⁾W⁽²⁾', sq: null, L: null },
    { say: '+ c: one prediction per house.', hid: A1, hidName: 'A⁽¹⁾', out: Yh, outName: 'Ŷ', sq: null, L: null },
    { say: 'Squared errors (ŷᵢ − yᵢ)², row by row.', hid: A1, hidName: 'A⁽¹⁾', out: Yh, outName: 'Ŷ', sq: sq.map((q) => [q]), L: null },
    { say: `Mean over the batch: L ≈ ${f2(L)}.`, hid: A1, hidName: 'A⁽¹⁾', out: Yh, outName: 'Ŷ', sq: sq.map((q) => [q]), L },
  ];
  Deck.slide({
    id: 'c45-08', type: 'animation', title: 'The batch forward pass, operation by operation',
    objective: 'Follow the layer-level operations of a batch forward pass and the shape of each result.',
    concepts: ['Vectorization', 'Activation matrix', 'Batch output'],
    html: `<div class="row stage" style="gap:26px;align-items:flex-start;justify-content:center;min-height:330px"></div>
      <div class="row" style="align-items:center;gap:30px;margin-top:16px"><p class="now lead" style="flex:1;margin:0;font-size:32px"></p><div class="pl"></div></div>`,
    mount(body, ctx) {
      const st = body.querySelector('.stage'), now = body.querySelector('.now');
      const box = (title, A, o = {}) => `<div style="text-align:center"><div class="lead b" style="font-size:28px;margin-bottom:6px;color:${o.color || 'var(--navy)'}">${title || '&nbsp;'}</div>
        ${P6.mat(A || X.map((r) => r.map(() => null)).map((r) => (o.cols === 1 ? [null] : r)), { fs: 32, cellW: o.cellW || 92, fmt: (q) => (q == null ? '·' : o.fmt ? o.fmt(q) : f2(q)), cls: () => (o.cls || ''), rows: o.rows })}
        <div class="small muted" style="margin-top:6px">${A ? `(${A.length} × ${A[0].length})` : '&nbsp;'}</div></div>`;
      const arrow = '<div style="font-size:40px;color:var(--muted);padding-top:120px">→</div>';
      const render = (k) => {
        const s = stages[k];
        st.innerHTML = box('X', X, { fmt: f1, cls: 'c-input', rows: H }) + arrow
          + box(s.hidName, s.hid, { cls: k >= 3 ? 'c-act' : '' }) + arrow
          + box(s.outName, s.out, { cols: 1, fmt: f3, cls: k >= 5 ? 'c-pred' : '', cellW: 110 }) + arrow
          + box(s.sq ? '(ŷ − y)²' : '', s.sq, { cols: 1, fmt: (q) => S.fmt(q, 3), cls: s.sq ? 'c-loss' : '', cellW: 110 }) + arrow
          + `<div style="text-align:center;padding-top:110px"><div class="lead b" style="font-size:34px">L = <span class="c-loss">${s.L == null ? '·' : f2(s.L)}</span></div><div class="small muted">one number</div></div>`;
        now.textContent = s.say;
      };
      UI.player(body.querySelector('.pl'), stages.length - 1, render, ctx);
    },
    notes: {
      objective: 'The batch pass is 6 array operations plus the loss, regardless of n.',
      explain: 'The middle box is the hidden array as it evolves: XW⁽¹⁾ → Z⁽¹⁾ → A⁽¹⁾. The next box is the output column. Then squared errors and the scalar loss. Shapes are shown under each box.',
      why: 'Compare with Ch 43’s 16 scalar steps for ONE house: here 7 steps for any number of houses. Libraries and GPUs run each matrix operation in parallel.',
      math: 'Shapes: (3×2) → (3×2) → (3×2) → (3×2) → (3×1) → (3×1) → (3×1) → ( ).',
      expect: 'Pause at ReLU: only one entry changes (house 3, h₂: −0.1 → 0).',
      ask: 'At which step does the batch axis disappear? (The mean: (3 × 1) → scalar.)',
      next: 'Check row 1 against Chapter 43.',
    },
  });

  /* 9 ─ row 1 equals chapter 43 */
  Deck.slide({
    id: 'c45-09', type: 'comparison', title: 'Row 1 is exactly Chapter 43',
    objective: 'Verify that the first row of the batch pass equals the single-house forward pass.',
    concepts: ['Single versus multiple samples'],
    valign: 'center',
    html: `<table class="data" style="width:100%;font-size:34px">
      <tr><th></th><th>Chapter 43 (one house)</th><th>Chapter 45, row 1</th></tr>
      <tr><td style="text-transform:none">z⁽¹⁾</td><td>(${one.Z[0][0].map(f2).join(', ')})</td><td>(${Z1[0].map(f2).join(', ')})</td></tr>
      <tr data-step="1"><td style="text-transform:none">h</td><td class="c-act">(${one.A[1][0].map(f2).join(', ')})</td><td class="c-act">(${A1[0].map(f2).join(', ')})</td></tr>
      <tr data-step="2"><td style="text-transform:none">ŷ</td><td class="c-pred b">${f2(one.output[0][0])}</td><td class="c-pred b">${f2(Yh[0][0])}</td></tr>
      <tr data-step="3"><td style="text-transform:none">(ŷ − y)²</td><td class="c-loss">${f2(sq[0])}</td><td class="c-loss">${f2(sq[0])}</td></tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:36px">Rows never mix: batching changes the speed, not the answers.</div>`,
    notes: {
      objective: 'Trust the batch form by checking it.',
      explain: 'Every value in row 1 equals the Ch 43 value. Each row of XW uses only that row of X.',
      math: 'Row i of XW = (row i of X)·W. Nothing from row j ≠ i enters. Only the final mean combines houses.',
      ask: 'If house 2’s inputs changed, which rows of Ŷ would change? (Only row 2 — and L.)',
      next: 'The general formula.',
    },
  });

  /* 10 ─ formula */
  Deck.slide(T.formula({
    title: 'Batch forward propagation in four lines',
    tex: `\\begin{aligned} \\mZ^{(1)} &= \\cx{\\mX}\\cw{\\mW^{(1)}} + \\cb{\\vb^{(1)}} & \\ca{\\mathbf{A}^{(1)}} &= \\mathrm{ReLU}(\\mZ^{(1)}) \\\\ \\cy{\\hat{\\mathbf{Y}}} &= \\ca{\\mathbf{A}^{(1)}}\\cw{\\mW^{(2)}} + \\cb{\\vb^{(2)}} & \\cl{L} &= \\tfrac{1}{n}\\textstyle\\sum_{i=1}^{n} (\\cy{\\hat{y}_i} - \\ct{y_i})^2 \\end{aligned}`,
    legend: [
      { tex: '\\cx{\\mX}', meaning: 'batch: n houses × 2 features' },
      { tex: '\\mZ^{(1)},\\ \\ca{\\mathbf{A}^{(1)}}', meaning: 'n × 2: one row per house' },
      { tex: '\\cy{\\hat{\\mathbf{Y}}}', meaning: 'n × 1: one prediction per house' },
      { tex: '\\cb{\\vb^{(2)}}', meaning: 'the output bias, called c so far' },
      { tex: '\\cl{L}', meaning: 'one number: the mean over the batch' },
    ],
    reveal: true,
    spec: {
      id: 'c45-10', objective: 'State the batch forward-propagation equations with shapes.',
      concepts: ['Input matrix X', 'Weight matrix', 'Bias broadcasting', 'Activation matrix', 'Batch output'],
      notes: {
        objective: 'The equations every later chapter uses.',
        explain: 'Same as Ch 43, with x → X and ŷ → Ŷ, plus the mean.',
        math: 'b⁽¹⁾ and b⁽²⁾ are broadcast to every row. For n = 1 these lines are exactly Ch 43.',
        ask: 'What changes for n = 1,000? (Only the first axis of X, Z, A, Ŷ; the parameters stay 9.)',
        next: 'Experiment with one house in the batch.',
      },
    },
  }));

  /* 11 ─ batch calculator (Layout D) */
  Deck.slide({
    id: 'c45-11', type: 'interactive-calculator', tag: 'Try it', title: 'Change one house, watch one row',
    objective: 'Change house 3 and observe that only row 3 and the batch loss change.',
    concepts: ['Single versus multiple samples', 'Batch output'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.5"><div class="mats row" style="gap:22px;align-items:flex-start"></div>
        <div class="statement lossline" style="margin-top:22px;font-size:32px"></div></div>
      <div class="col card" style="padding:14px 22px">
        <div class="lead b" style="font-size:26px;margin-bottom:4px">House 3</div>
        <div class="calc io-in"></div>
        <div class="btns no-print" style="margin-top:8px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const Rg = E.range;
      UI.controls(body.querySelector('.calc'), [
        { key: 'x1', name: 'Size x₁', unit: '1,000 sq. ft.', min: Rg.x1[0], max: Rg.x1[1], step: 0.1, value: X[2][0], color: 'input' },
        { key: 'x2', name: 'Bedrooms x₂', min: Rg.x2[0], max: Rg.x2[1], step: 1, value: X[2][1], color: 'input' },
        { key: 'y', name: 'True price y₃', unit: '₹10 lakh', min: 0, max: 8, step: 0.1, value: Y[2][0], color: 'target' },
      ], ctx, (v) => {
        const Xv = [X[0], X[1], [v.x1, v.x2]], Yv = [Y[0], Y[1], [v.y]];
        const f = N.forward(net, Xv), l = N.loss(f.output, Yv, net);
        const hl = (i) => (i === 2 ? 'hl3' : '');
        const m = (t, A, o) => `<div style="text-align:center"><div class="lead b" style="font-size:26px;margin-bottom:4px">${t}</div>${P6.mat(A, Object.assign({ fs: 28, cellW: 84 }, o))}</div>`;
        body.querySelector('.mats').innerHTML = `<style>[data-id="c45-11"] .hl3{background:var(--bias-l)}</style>`
          + m('X', Xv, { fmt: f1, rows: H, cls: (i) => `c-input ${hl(i)}` })
          + m('A⁽¹⁾', f.A[1], { cls: (i) => `c-act ${hl(i)}` })
          + m('Ŷ', f.output, { fmt: f3, cls: (i) => `c-pred ${hl(i)}`, cellW: 100 })
          + m('(ŷ − y)²', f.output.map((r, i) => [(r[0] - Yv[i][0]) ** 2]), { fmt: (q) => S.fmt(q, 3), cls: (i) => `c-loss ${hl(i)}`, cellW: 100 });
        body.querySelector('.lossline').innerHTML = `Batch loss L = <b class="c-loss">${f2(l)}</b>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Independence of rows, felt directly.',
      explain: 'Row 3 is shaded. Moving the sliders changes only row 3 of every array — and the mean loss.',
      experiments: [
        `Default (2.5, 1), y = 5: row 3 of A⁽¹⁾ = (1.65, 0), ŷ₃ = 1.355, L ≈ ${f2(L)}.`,
        'Bedrooms 2: z₂ = −0.5 + 0.8 = 0.3 → h₂ switches on; ŷ₃ = 0.7·1.95 + 0.6·0.3 + 0.2 = 1.745.',
        'Set y₃ = 1.355: house 3’s error is 0 and L = (2.56 + 6.426225)/3 ≈ 3.00.',
        'Make house 3 equal to house 1 (1.0, 2.0, y = 3.0): rows 1 and 3 become identical.',
      ],
      math: 'Computed with NN.network.forward on the modified X; L with NN.network.loss.',
      ask: 'Can any slider here change row 1? (No.)',
      next: 'A common belief about batches.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does batching change the predictions?',
    myth: 'Processing houses together lets them influence each other’s predictions.',
    fact: 'Each row is computed from its own inputs only. Batching just does all rows <b>at once</b>.',
    why: 'Matrix multiplication treats rows independently, and the same W and b serve every row. Only the loss L averages across the batch — and that average is what training will use.',
    spec: {
      id: 'c45-12', objective: 'Recognise that rows of a batch are processed independently in a dense network.',
      concepts: ['Single versus multiple samples', 'Vectorization'],
      notes: {
        explain: 'Belief, fact, why.',
        math: 'Ŷ[i] depends only on X[i]. L depends on all rows.',
        ask: 'Where will the batch matter in Part 7? (The gradient of L averages over houses, so every house influences the weight update.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const X4 = [...X, NN.ex.p06.ch43.check.x], F4 = N.forward(net, X4);
  Deck.slide(T.check({
    question: `Add a 4th house \\((3.0,\\ 1.0)\\) as a new row of X.<p style="margin-top:16px">1. New shapes of X, A⁽¹⁾ and Ŷ?<br>2. Row 4 of Z⁽¹⁾, A⁽¹⁾ and Ŷ?<br>3. Do rows 1–3 change?</p>`,
    answer: `1. (4 × 2), (4 × 2), (4 × 1): one more row each<br>2. \\(z_1 = 0.5\\cdot 3 + 0.3\\cdot 1 + 0.1 = ${tn(F4.Z[0][3][0])}\\)<br>&nbsp;&nbsp;&nbsp;&nbsp;\\(z_2 = -0.2\\cdot 3 + 0.4\\cdot 1 + 0 = ${tn(F4.Z[0][3][1])}\\)<br>&nbsp;&nbsp;&nbsp;&nbsp;A row: \\((${F4.A[1][3].map((q) => tn(q)).join(',\\ ')})\\) after ReLU<br>&nbsp;&nbsp;&nbsp;&nbsp;\\(\\hat{y} = 0.7\\cdot ${tn(F4.A[1][3][0])} + 0.6\\cdot ${tn(F4.A[1][3][1])} + 0.2 = \\mathbf{${tn(F4.output[3][0])}}\\)<br>3. No: each row uses only its own house`,
    spec: {
      id: 'c45-13', objective: 'Extend a batch by one sample and compute the new row.',
      notes: {
        explain: 'This is the Ch 43 knowledge-check house: same answer as a single pass.',
        expect: `z = (1.9, −0.2), h = (1.9, 0), ŷ = ${f2(F4.output[3][0])}. Shapes (4 × 2), (4 × 2), (4 × 1).`,
        mistakes: 'Expecting W or b to grow with the new row.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['several houses at once', 'batch', '\\(\\cx{\\mX}\\)<span style="font-family:Inter,sans-serif"> (n × features)</span>', 'c-input', 'this chapter'],
      ['the same biases for every house', 'broadcasting', '\\(\\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}\\)', 'c-bias', 'Chapter 39'],
      ['all the quoted prices', 'batch predictions', '\\(\\cy{\\hat{\\mathbf{Y}}}\\)<span style="font-family:Inter,sans-serif"> (n × 1)</span>', 'c-pred', 'this chapter'],
      ['how wrong on average', 'batch loss (MSE)', '\\(\\cl{L} = \\tfrac{1}{n}\\sum (\\cy{\\hat{y}_i} - \\ct{y_i})^2\\)', 'c-loss', 'this chapter'],
      ['one array operation instead of a loop', 'vectorisation', '\\(\\mZ = \\cx{\\mX}\\cw{\\mW} + \\cb{\\vb}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c45-14', objective: 'Map the story words to batch-processing terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 45 in four takeaways',
    lines: [
      { h: 'Batch input', d: 'X: one row per house', c: 'input' },
      { h: 'Same parameters', d: 'W and b serve every row', c: 'weight' },
      { h: 'Rows are independent', d: 'row 1 = Chapter 43 exactly', c: 'pred' },
      { h: 'Batch loss', d: `mean of squared errors ≈ ${f2(L)}`, c: 'loss' },
    ],
    next: { num: 46, title: 'Why backpropagation is required', text: 'We can compute L. How do we find how L changes with each of the nine weights — efficiently?' },
    spec: {
      id: 'c45-15', objective: 'Consolidate Part 6 and preview Chapter 46.',
      notes: {
        explain: 'Reveal the takeaways. Part 6 is complete: from one neuron to a batch forward pass through a layered network.',
        ask: '"To reduce L, which way should w₁₁ move?" (We need ∂L/∂w₁₁ — Chapter 46 shows why computing it one weight at a time is too slow.)',
        next: 'Chapter 46 (Part 7): why backpropagation is required.',
      },
    },
  }));
})();
