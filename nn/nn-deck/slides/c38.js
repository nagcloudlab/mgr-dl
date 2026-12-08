/* ===========================================================
   Chapter 38 — Matrix multiplication             (Part 6 · CORE, math)
   Story: Ravi has three houses and two neurons: six dot products. Matrix
   multiplication does all six in one operation, cell by cell.
   Numbers: NN.data.examples.matmul via NN.ex.p06.ch38 (X 3 × 2, W 2 × 2), NN.matrix.cellSteps.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch38, S = NN.scalar, M = NN.matrix, P6 = window.P6, f2 = P6.f2;
  const X = E.X, W = E.W, Z = M.matmul(X, W);
  const [n, k] = M.shape(X), [, m] = M.shape(W);
  const xCls = () => 'c-input', wCls = () => 'c-weight b', zCls = () => 'b';
  const big = (sym) => `<span style="font-size:52px;color:var(--op);padding:0 6px">${sym}</span>`;

  Deck.chapter({ id: 'c38', part: 6, num: 38, title: 'Matrix multiplication', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 38, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Matrix multiplication', questionStep: 1,
    question: 'Three houses, two neurons: six dot products. Can one operation do them all?',
    spec: {
      id: 'c38-01', objective: 'Pose the chapter question: how can many dot products be done in one operation?',
      notes: {
        prereq: 'Dot product (Ch 12): multiply matching entries, then add. Matrices, rows, columns and shapes (Ch 37).',
        explain: 'Every neuron output starts with a dot product: inputs · weights. Matrix multiplication is simply a table of dot products.',
        ask: '"How many multiplications for 3 houses, 2 features and 2 neurons?"',
        expect: '3 × 2 × 2 = 12 multiplications, grouped into 6 dot products of 2 terms each.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Row times column', d: 'every cell is one dot product', c: 'weight' },
      { h: 'Multiply by hand', d: 'a 3 × 2 matrix times a 2 × 2 matrix', c: 'input' },
      { h: 'The shape rule', d: '(n × k)(k × m) → n × m', c: 'op' },
      { h: 'Order matters', d: 'XW is not WX', c: 'loss' },
    ],
    footnote: 'Outcome: you can multiply small matrices by hand and check shape compatibility.',
    spec: {
      id: 'c38-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in order.', prereq: 'Ch 12 dot product; Ch 37 matrices.', next: 'The problem.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c38-03', type: 'problem-statement', scene: 'Scene 1', title: 'Three houses meet two neurons',
    subtitle: 'Three small example houses (size in 100 sq. ft.) and two neurons’ weights.',
    objective: 'See that applying several neurons to several houses requires many dot products.',
    concepts: ['Matrix multiplication as many dot products'],
    valign: 'center',
    html: `<div class="row" style="gap:90px;align-items:center;justify-content:center">
      <div style="text-align:center"><div class="label">Houses \\(\\mX\\)</div>${P6.mat(X, { rows: E.rowNames, cols: E.colNames, cls: xCls, fs: 44, cellW: 100, lfs: 22 })}</div>
      <div style="text-align:center" data-step="1"><div class="label">Neurons \\(\\mW\\)</div>${P6.mat(W, { rows: E.colNames, cols: ['neuron 1', 'neuron 2'], cls: wCls, fs: 44, cellW: 120, lfs: 22 })}</div>
    </div>
    <p class="lead" data-step="2" style="text-align:center;margin-top:40px">Each house × each neuron = one dot product: \\(${n} \\times ${m} = ${n * m}\\).</p>
    <div class="statement" data-step="3" style="margin-top:20px">Six dot products. We want one operation.</div>`,
    notes: {
      objective: 'Motivate X·W.',
      explain: 'Left: three toy houses (size in 100 sq. ft., bedrooms). Step 1: two neurons, one column each (Ch 37). Step 2: count the dot products. Step 3: the goal.',
      math: 'House A with neuron 1: 5·2 + 1·4 = 14. That is one of six such numbers.',
      ask: 'Before we start: what shape should the table of answers have? (3 houses × 2 neurons: 3 × 2.)',
      next: 'Warm-up: the simplest products.',
    },
  });

  /* 4 ─ vector times scalar */
  const SC = E.scalar;
  Deck.slide(T.concept({
    title: 'Warm-up: a vector times a number',
    hero: `<div class="math-lg" style="font-size:60px">\\(${SC.k} \\cdot \\begin{bmatrix} \\cx{${SC.v[0]}} & \\cx{${SC.v[1]}} \\end{bmatrix} = \\begin{bmatrix} ${SC.k}\\cdot\\cx{${SC.v[0]}} & ${SC.k}\\cdot\\cx{${SC.v[1]}} \\end{bmatrix} = \\begin{bmatrix} ${SC.k * SC.v[0]} & ${SC.k * SC.v[1]} \\end{bmatrix}\\)</div>`,
    line: 'Every entry is multiplied by the same number.',
    takeaway: 'A scalar stretches a vector; the shape does not change.', takeawayStep: 1,
    spec: {
      id: 'c38-04', objective: 'Multiply a vector by a scalar entry by entry.',
      concepts: ['Vector times scalar'],
      notes: {
        objective: 'The simplest product.',
        explain: 'House A doubled: twice the size, twice the bedrooms. 2·(5, 1) = (10, 2), which is house B.',
        math: 'k·(v₁, v₂) = (k v₁, k v₂). Shape 1 × 2 in, 1 × 2 out.',
        ask: 'What is 3·(5, 1)? (15, 3: house C.)',
        next: 'The product we really need: the dot product.',
      },
    },
  }));

  /* 5 ─ dot product recap (products before the sum) */
  const cA = M.cellSteps(X, W, 0, 0);
  Deck.slide({
    id: 'c38-05', type: 'numerical-example', title: 'Recall: the dot product',
    subtitle: 'House A’s row with neuron 1’s column. Products first, then the sum.',
    objective: 'Compute a dot product of a row and a column with the products shown before the sum.',
    concepts: ['Vector dot product'],
    valign: 'center',
    html: `${P6.productTable(E.colNames.map((nm, i) => ({ name: nm, x: cA.row[i], w: cA.col[i], p: cA.products[i] })), { wsym: 'w_{i1}', pStep: 1, fs: 36 })}
      <div data-step="2" style="text-align:center;font-size:72px;font-weight:700;color:var(--navy);margin-top:30px">${cA.products.map(f2).join(' + ')} = ${f2(cA.sum)}</div>
      <div class="statement" data-step="3" style="margin-top:20px">One house, one neuron: one number, ${f2(cA.sum)}.</div>`,
    notes: {
      objective: 'Refresh Ch 12 with the numbers of this chapter.',
      explain: 'Step 1 fills the products, step 2 adds them, step 3 interprets.',
      math: `x·w = 5·2 + 1·4 = 10 + 4 = 14. Both vectors must have the same length (2).`,
      mistakes: 'Multiplying 5·4 and 1·2 (crossing the pairs). Match the first with the first, the second with the second.',
      expect: '14.',
      next: 'Now the same row against both columns at once.',
    },
  });

  /* 6 ─ row vector times matrix */
  const r0 = M.matmul([X[0]], W)[0];
  Deck.slide({
    id: 'c38-06', type: 'step-calculation', title: 'One row times a matrix: one dot product per column',
    objective: 'Multiply a row vector by a matrix, one column at a time.',
    concepts: ['Matrix times vector'],
    valign: 'center',
    html: `<div class="row" style="gap:20px;align-items:center;justify-content:center">
      ${P6.mat([X[0]], { cls: xCls, fs: 46, cellW: 80 })}${big('·')}<span class="wm">${P6.mat(W, { cls: wCls, fs: 46, cellW: 90, cols: ['col 1', 'col 2'], lfs: 20 })}</span>${big('=')}
      <span class="res">${P6.mat([r0], { cls: zCls, fs: 46, cellW: 90 })}</span></div>
    <div class="calc-steps" style="text-align:center;margin-top:44px;font-size:38px">
      <div data-step="1">column 1: ${X[0][0]}·${W[0][0]} + ${X[0][1]}·${W[1][0]} = <b>${f2(r0[0])}</b></div>
      <div data-step="2">column 2: ${X[0][0]}·${W[0][1]} + ${X[0][1]}·${W[1][1]} = <b>${f2(r0[1])}</b></div></div>
    <div class="statement" data-step="3" style="margin-top:30px">(1 × 2) · (2 × 2) → (1 × 2): one output per neuron.</div>`,
    mount(body, ctx) {
      const w = body.querySelector('.wm .p6m'), r = body.querySelector('.res .p6m');
      const show = (s) => {
        const j = s === 1 ? 0 : s === 2 ? 1 : -1;
        P6.hlCells(w, j < 0 ? [] : [[0, j], [1, j]], 'var(--weight-l)');
        P6.hlCells(r, j < 0 ? [] : [[0, j]]);
        r.querySelectorAll('td[data-ij]').forEach((td) => { const c = +td.dataset.ij.split('-')[1]; td.style.opacity = s === 0 || c < s || s >= 3 ? (s === 0 ? 0.15 : 1) : 0.15; });
      };
      ctx.onStep(show); show(ctx.step || 0);
      if (ctx.print) show(3);
    },
    notes: {
      objective: 'Vector × matrix = several dot products.',
      explain: 'Step 1: the row meets column 1 (neuron 1) → 14. Step 2: the same row meets column 2 → 8. Step 3: the shape rule in miniature.',
      math: 'x W = (x·w_{:,1}, x·w_{:,2}) = (5·2 + 1·4, 5·1 + 1·3) = (14, 8). w_{:,j} means "column j of W".',
      why: 'This is one house going through a layer of two neurons (before the bias). Chapter 39 adds b and the activation.',
      mistakes: 'Using a row of W instead of a column. The house row always meets a column of W.',
      ask: 'Do the same for house B = (10, 2). (28, 16.)',
      next: 'Now all three houses: matrix times matrix.',
    },
  });

  /* 7 ─ matrix times matrix, cell by cell (UI.player) */
  const cells = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) cells.push([i, j]);
  const NF = cells.length * 2;
  Deck.slide({
    id: 'c38-07', type: 'animation', title: 'Matrix times matrix, cell by cell',
    subtitle: 'Row i of X meets column j of W: the result goes in row i, column j.',
    objective: 'Compute every cell of XW as the dot product of a row of X and a column of W.',
    concepts: ['Matrix times matrix', 'Matrix multiplication as many dot products'],
    html: `<div class="row" style="gap:18px;align-items:center;justify-content:center;margin-top:6px">
      <span class="mx"></span>${big('·')}<span class="mw"></span>${big('=')}<span class="mz"></span></div>
      <div class="now calc-steps" style="text-align:center;margin-top:30px;font-size:38px;min-height:64px"></div>
      <div class="pl" style="margin-top:18px;justify-content:center"></div>`,
    mount(body, ctx) {
      const render = (f) => {
        const c = Math.min(cells.length, Math.ceil(f / 2)), cur = f ? cells[c - 1] : null, half = f % 2 === 1;
        const filled = (i, j) => { const idx = i * m + j; return idx < c - 1 || (idx === c - 1 && !half); };
        body.querySelector('.mx').innerHTML = P6.mat(X, { rows: E.rowNames, cls: xCls, fs: 42, cellW: 90, lfs: 22 });
        body.querySelector('.mw').innerHTML = P6.mat(W, { cls: wCls, fs: 42, cellW: 90 });
        body.querySelector('.mz').innerHTML = P6.mat(Z.map((r, i) => r.map((v, j) => (filled(i, j) ? v : null))), { cls: zCls, fs: 42, cellW: 100, fmt: (v) => (v == null ? '·' : f2(v)) });
        if (cur) {
          const [i, j] = cur, st = M.cellSteps(X, W, i, j);
          P6.hlCells(body.querySelector('.mx .p6m'), [[i, 0], [i, 1]], 'var(--input-l)');
          P6.hlCells(body.querySelector('.mw .p6m'), [[0, j], [1, j]], 'var(--weight-l)');
          P6.hlCells(body.querySelector('.mz .p6m'), [[i, j]]);
          body.querySelector('.now').innerHTML = `row ${i + 1} · column ${j + 1}: ${st.row.map((v, q) => `${f2(v)}×${f2(st.col[q])}`).join(' + ')} = ${half ? st.products.map(f2).join(' + ') : `${st.products.map(f2).join(' + ')} = <b>${f2(st.sum)}</b>`}`;
        } else body.querySelector('.now').innerHTML = '<span class="muted" style="font-family:var(--font)">Press Next: row 1 meets column 1.</span>';
      };
      UI.player(body.querySelector('.pl'), NF, render, ctx);
    },
    notes: {
      objective: 'The full procedure, one cell at a time.',
      explain: `${NF} frames: for each of the 6 cells, first the products, then the sum. The highlighted row of X and column of W produce the highlighted cell of the result.`,
      math: `XW = [[${Z.map((r) => r.join(', ')).join('], [')}]]. Cell (2,1): 10·2 + 2·4 = 20 + 8 = 28. Cell (3,2): 15·1 + 3·3 = 15 + 9 = 24.`,
      why: 'Every cell is "house i through neuron j" (before bias). The whole table is every house through every neuron.',
      mistakes: 'Filling the result column by column and then losing track of the indices. Always: row of the left matrix, column of the right matrix.',
      ask: 'Pause at frame 5: predict cell (3,1). (15·2 + 3·4 = 42.)',
      whiteboard: 'Write X and W; draw a horizontal finger on row i of X and a vertical finger on column j of W; they "meet" in cell (i, j) of the result.',
      next: 'Write the rule as a formula.',
    },
  });

  /* 8 ─ formula */
  Deck.slide(T.formula({
    title: 'Each cell is a sum of products',
    tex: `(\\cx{\\mX}\\cw{\\mW})_{ij} = \\sum_{k=1}^{K} \\cx{x_{ik}}\\,\\cw{w_{kj}}`,
    legend: [
      { tex: 'i', meaning: 'row of the result = row of X (which house)' },
      { tex: 'j', meaning: 'column of the result = column of W (which neuron)' },
      { tex: '\\textstyle\\sum_{k=1}^{K}', meaning: `add up one product for each feature k = 1 … K (here K = ${k})` },
      { tex: `(\\cx{\\mX}\\cw{\\mW})_{21}`, meaning: `\\(= \\cx{${X[1][0]}}\\cdot\\cw{${W[0][0]}} + \\cx{${X[1][1]}}\\cdot\\cw{${W[1][0]}} = ${Z[1][0]}\\)` },
    ],
    reveal: true,
    spec: {
      id: 'c38-08', objective: 'Write matrix multiplication with the summation formula and read each index.',
      concepts: ['Matrix times matrix'],
      notes: {
        objective: 'Summation notation for the procedure.',
        explain: 'Reveal one symbol per click. Σ means "add up for k = 1 to K". k walks along row i of X and down column j of W at the same time.',
        math: 'For our example K = 2: (XW)ᵢⱼ = xᵢ₁w₁ⱼ + xᵢ₂w₂ⱼ. Exactly the formula for neuron j from Chapter 36 without the bias.',
        mistakes: 'Writing w_{jk}: the summed index k must be the column index of X and the row index of W.',
        ask: 'Write (XW)₃₂ in full. (15·1 + 3·3 = 24.)',
        next: 'When is the product allowed at all?',
      },
    },
  }));

  /* 9 ─ the shape rule */
  Deck.slide(T.concept({
    title: 'The shape rule: the inner sizes must match',
    hero: `<div style="text-align:center">
      <div class="math-lg" style="font-size:66px">\\(\\underset{${n}\\times \\boxed{${k}}}{\\cx{\\mX}}\\;\\cdot\\;\\underset{\\boxed{${k}}\\times ${m}}{\\cw{\\mW}} \\;=\\; \\underset{${n}\\times ${m}}{\\mZ}\\)</div>
      <div class="lead" data-step="1" style="margin-top:30px">Inner sizes (boxed) must be equal: features of X = inputs of W.</div>
      <div class="lead" data-step="2">Outer sizes give the result: houses × neurons.</div></div>`,
    takeaway: '(n × k) · (k × m) → (n × m): the inner k’s match and drop out.', takeawayStep: 3,
    spec: {
      id: 'c38-09', objective: 'Check whether two matrices can be multiplied and predict the result’s shape.',
      concepts: ['Shape compatibility'],
      notes: {
        objective: 'Compatibility before computation.',
        explain: 'Step 1: the inner sizes must match because each dot product pairs a row of length k with a column of length k. Step 2: the outer sizes survive. Step 3: the rule.',
        math: '(3 × 2)·(2 × 2) → 3 × 2. In a network: (houses × features)·(inputs × neurons) → houses × neurons, and features = inputs.',
        why: 'Checking shapes first catches most mistakes in network calculations — before any arithmetic.',
        ask: 'Can a 3 × 2 matrix multiply a 3 × 2 matrix? (No: inner 2 ≠ 3.)',
        next: 'Practise the rule.',
      },
    },
  }));

  /* 10 ─ shape practice */
  Deck.slide({
    id: 'c38-10', type: 'numerical-example', title: 'Shape check before any arithmetic',
    objective: 'Apply the shape rule to several pairs of matrices.',
    concepts: ['Shape compatibility'],
    valign: 'center',
    html: `<table class="data" style="width:100%;font-size:36px">
      <tr><th>Left</th><th>Right</th><th>Inner sizes</th><th>Result</th></tr>
      ${E.shapes.map(([a, b, c, d], i) => `<tr><td>${a} × ${b}</td><td>${c} × ${d}</td><td data-step="${i + 1}">${b} ${b === c ? '=' : '≠'} ${c}</td><td data-step="${i + 1}" class="b ${b === c ? 'c-pred' : 'c-loss'}">${b === c ? `${a} × ${d}` : 'not defined'}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="${E.shapes.length + 1}" style="margin-top:44px">A (1 × 2)·(2 × 1) product is a single dot product.</div>`,
    notes: {
      objective: 'Fluency with the shape rule.',
      explain: 'One row per click: decide before revealing.',
      math: 'Row 4: (1 × 2)(2 × 1) → 1 × 1. A row vector times a column vector is exactly the dot product of Ch 12.',
      ask: 'For row 3 (2 × 3 times 2 × 3): what would make it work? (Transpose one of them: (2 × 3)(3 × 2) → 2 × 2.)',
      expect: '3 × 2; 4 × 5; not defined; 1 × 1.',
      next: 'Try it with your own weights.',
    },
  });

  /* 11 ─ matrix multiplication simulator (Layout D) */
  Deck.slide({
    id: 'c38-11', type: 'interactive-calculator', tag: 'Try it', title: 'Matrix multiplication simulator',
    objective: 'Change the weights and see every cell of XW update; inspect any cell’s dot product.',
    concepts: ['Matrix times matrix', 'Matrix multiplication as many dot products'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.45">
        <div class="row" style="gap:14px;align-items:center;justify-content:center"><span class="mx"></span>${big('·')}<span class="mw"></span>${big('=')}<span class="mz"></span></div>
        <div class="now calc-steps" style="text-align:center;margin-top:30px;font-size:32px"></div>
        <p class="small muted" style="text-align:center;margin-top:8px">Press a result cell to inspect it.</p>
      </div>
      <div class="col card" style="padding:16px 22px"><div class="calc io-in"></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div></div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.cell = st.cell || [0, 0];
      let Wc = W;
      const draw = () => {
        const Zc = M.matmul(X, Wc), [i, j] = st.cell, c = M.cellSteps(X, Wc, i, j);
        body.querySelector('.mx').innerHTML = P6.mat(X, { cls: xCls, fs: 34, cellW: 66 });
        body.querySelector('.mw').innerHTML = P6.mat(Wc, { cls: wCls, fs: 34, cellW: 76 });
        body.querySelector('.mz').innerHTML = P6.mat(Zc, { cls: zCls, fs: 34, cellW: 86 });
        body.querySelectorAll('.mz td[data-ij]').forEach((td) => { td.setAttribute('role', 'button'); td.tabIndex = 0; td.style.cursor = 'pointer'; });
        P6.hlCells(body.querySelector('.mx .p6m'), [[i, 0], [i, 1]], 'var(--input-l)');
        P6.hlCells(body.querySelector('.mw .p6m'), [[0, j], [1, j]], 'var(--weight-l)');
        P6.hlCells(body.querySelector('.mz .p6m'), [[i, j]]);
        body.querySelector('.now').innerHTML = `row ${i + 1}, column ${j + 1}: ${c.row.map((v, q) => `${f2(v)}×${S.paren(c.col[q])}`).join(' + ')} = ${c.products.map((p, q) => (q ? S.fmtTerm(p) : f2(p))).join(' ')} = <b>${f2(c.sum)}</b>`;
      };
      UI.controls(body.querySelector('.calc'), [
        { key: 'w11', name: 'w₁₁ size → neuron 1', min: E.range[0], max: E.range[1], step: 0.5, value: W[0][0], color: 'weight' },
        { key: 'w12', name: 'w₁₂ size → neuron 2', min: E.range[0], max: E.range[1], step: 0.5, value: W[0][1], color: 'weight' },
        { key: 'w21', name: 'w₂₁ bedrooms → neuron 1', min: E.range[0], max: E.range[1], step: 0.5, value: W[1][0], color: 'weight' },
        { key: 'w22', name: 'w₂₂ bedrooms → neuron 2', min: E.range[0], max: E.range[1], step: 0.5, value: W[1][1], color: 'weight' },
      ], ctx, (v) => { Wc = [[v.w11, v.w12], [v.w21, v.w22]]; draw(); }, { resetButton: body.querySelector('.reset') });
      const pick = (e) => { const td = e.target.closest('.mz td[data-ij]'); if (!td) return; st.cell = td.dataset.ij.split('-').map(Number); draw(); };
      ctx.on(body, 'click', pick);
      ctx.on(body, 'keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mz td[data-ij]')) { e.preventDefault(); e.stopPropagation(); pick(e); } });
    },
    notes: {
      objective: 'Explore how each weight affects the result.',
      explain: 'Four weight fields; X is fixed. The selected result cell shows its dot product; press another cell to inspect it.',
      experiments: ['Default: XW = [[14, 8], [28, 16], [42, 24]].', 'Set w₂₁ = 0: column 1 becomes 2 × size only: 10, 20, 30. Bedrooms no longer matter to neuron 1.', 'Set w₁₂ = −1: column 2 = −size + 3·bedrooms = −2, −4, −6.', 'Change only w₁₁: only column 1 changes — each column of W affects only its own column of the result.'],
      math: 'Computed by NN.matrix.matmul and NN.matrix.cellSteps; the formula is never retyped in the slide.',
      ask: 'Which weights would make column 2 equal to column 1? (w₁₂ = w₁₁ and w₂₂ = w₂₁.)',
      next: 'Does the order of the factors matter?',
    },
  });

  /* 12 ─ misconception: order matters */
  const AB = M.matmul(E.A, E.B), BA = M.matmul(E.B, E.A);
  const bm = (A) => `\\begin{bmatrix} ${A.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{bmatrix}`;
  Deck.slide(T.misconception({
    title: 'Does the order of multiplication matter?',
    myth: 'Like ordinary numbers, XW and WX are the same.',
    fact: `WX is not even defined here: (2&nbsp;×&nbsp;2)(3&nbsp;×&nbsp;2) fails the shape rule.<br>Even for square matrices, \\(\\mathbf{AB} \\ne \\mathbf{BA}\\) in general.`,
    why: `<span class="math-md" style="color:var(--ink)">\\(\\mathbf{A} = ${bm(E.A)},\\; \\mathbf{B} = ${bm(E.B)}:\\quad \\mathbf{AB} = ${bm(AB)} \\ne \\mathbf{BA} = ${bm(BA)}\\)</span>`,
    spec: {
      id: 'c38-12', objective: 'Recognise that matrix multiplication is not commutative.',
      concepts: ['Shape compatibility'],
      notes: {
        explain: 'Belief, then fact (step 1), then a numerical counter-example (step 2).',
        math: 'AB: row 1 of A (1, 2) with column 1 of B (1, 3) = 1 + 6 = 7. BA: row 1 of B (1, 0) with column 1 of A (1, 0) = 1. Different.',
        why: 'In a network the order is fixed by meaning: data on the left (houses as rows), weights on the right.',
        ask: 'Which product is defined for X (3 × 2) and W (2 × 2)? (Only XW.)',
        next: 'What the result means for a network.',
      },
    },
  }));

  /* 13 ─ connection: every house through every neuron */
  Deck.slide({
    id: 'c38-13', type: 'concept', title: 'XW: every house through every neuron',
    objective: 'Interpret each cell of XW as one house’s weighted sum for one neuron.',
    concepts: ['Matrix multiplication as many dot products'],
    valign: 'center',
    html: `<div class="row" style="gap:70px;align-items:center;justify-content:center">
      ${P6.mat(Z, { rows: E.rowNames, cols: ['neuron 1', 'neuron 2'], cls: zCls, fs: 52, cellW: 150, lfs: 24 })}
      <div class="col" style="flex:0.8">
        <p class="lead" data-step="1">Row = one house’s weighted sums.</p>
        <p class="lead" data-step="2">Column = one neuron across all houses.</p>
      </div></div>
    <div class="statement" data-step="3" style="margin-top:50px">Add the biases and an activation, and this is a layer (Chapter 39).</div>`,
    notes: {
      objective: 'Bridge from algebra to networks.',
      explain: 'Step 1: row 2 = (28, 16) is house B seen by both neurons. Step 2: column 1 = (14, 28, 42) is neuron 1 across the houses. Step 3: the next chapter.',
      why: 'One matrix product replaces 6 separate dot products — and on a computer it runs as one fast, parallel operation.',
      math: 'Z = XW (no bias yet). Next chapter: Z = XW + b, A = f(Z).',
      ask: 'Why is column 1 proportional to the sizes? (Houses B and C are 2× and 3× house A, so every product scales too.)',
      next: 'Check yourself.',
    },
  });

  /* 14 ─ knowledge check */
  const KX = [[1, 2], [3, 0]], KW = [[2, 1], [1, -1]], KZ = M.matmul(KX, KW);
  Deck.slide(T.check({
    question: `1. Shape of \\((4 \\times 3)\\cdot(3 \\times 5)\\)?<br>2. Compute \\(\\begin{bmatrix} 1 & 2 \\\\ 3 & 0 \\end{bmatrix} \\begin{bmatrix} 2 & 1 \\\\ 1 & -1 \\end{bmatrix}\\).`,
    answer: `1. \\(4 \\times 5\\)<br>2. \\(\\begin{bmatrix} ${KZ[0].map((v) => S.fmt(v).replace('−', '-')).join(' & ')} \\\\ ${KZ[1].map((v) => S.fmt(v).replace('−', '-')).join(' & ')} \\end{bmatrix}\\)<div style="margin-top:10px;font-size:24px;line-height:1.7">${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => { const c = M.cellSteps(KX, KW, i, j); return `row ${i + 1} · column ${j + 1}: \\(${c.row.map((v, q) => `${P6.tn(v, 0)}\\cdot${c.col[q] < 0 ? `(${P6.tn(c.col[q], 0)})` : P6.tn(c.col[q], 0)}`).join(' + ')} = ${P6.tn(c.sum, 0)}\\)`; }).join('<br>')}</div>`,
    spec: {
      id: 'c38-14', objective: 'Predict a product’s shape and multiply two 2 × 2 matrices by hand.',
      notes: {
        explain: 'Two questions. Give a minute for the arithmetic.',
        expect: `1: 4 × 5. 2: [[${KZ.map((r) => r.join(', ')).join('], [')}]].`,
        mistakes: 'Cell (1,2): 1·1 + 2·(−1) = 1 − 2 = −1, not 3.',
        next: 'Summary.',
      },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 38 in four takeaways',
    lines: [
      { h: 'Row times column', d: 'each cell is one dot product', c: 'weight' },
      { h: 'By hand', d: `${E.rowNames[1]} · neuron 1: ${X[1][0]}·${W[0][0]} + ${X[1][1]}·${W[1][0]} = ${Z[1][0]}`, c: 'input' },
      { h: 'Shape rule', d: '(n × k)(k × m) → n × m', c: 'op' },
      { h: 'Order matters', d: 'XW ≠ WX', c: 'loss' },
    ],
    next: { num: 39, title: 'Dense layers', text: 'Add biases and an activation: a whole layer in one line, Z = XW + b.' },
    spec: {
      id: 'c38-15', objective: 'Consolidate the chapter and preview Chapter 39.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"What is still missing from XW to be a layer of neurons?" (Bias and activation.)',
        next: 'Chapter 39: dense layers.',
      },
    },
  }));
})();
