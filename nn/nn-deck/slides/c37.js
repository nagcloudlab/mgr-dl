/* ===========================================================
   Chapter 37 — Matrices                          (Part 6 · CORE, math)
   Story: three neurons now carry six weights. Ravi needs one tidy object for
   them: a grid with one ROW per input and one COLUMN per neuron (W is inputs × neurons).
   The same grid idea stores his houses: X is samples × features.
   Numbers: NN.ex.p06.ch37 (W, b from Ch 36; four stage-3 houses; one adjustment ΔW).
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch37, S = NN.scalar, M = NN.matrix, P6 = window.P6, f2 = P6.f2;
  const Wm = E.W, Xm = E.X, dW = E.dW, Wn = M.add(Wm, dW), Wt = M.transpose(Wm);
  const [wr, wc] = M.shape(Wm), [xr, xc] = M.shape(Xm);
  const neuronCols = E.colNames, inRows = E.rowNames;
  const wCls = () => 'c-weight b';

  Deck.chapter({ id: 'c37', part: 6, num: 37, title: 'Matrices', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 37, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Matrices', questionStep: 1,
    question: 'Three neurons carry six weights. How do we keep track of them all in one object?',
    spec: {
      id: 'c37-01', objective: 'Pose the chapter question: how can many weights be organised as one object?',
      notes: {
        prereq: 'Chapter 36: three neurons, weights wᵢⱼ (input i → neuron j), biases bⱼ. Chapter 11: vectors as lists of numbers.',
        explain: 'With one neuron we had a weight vector. With three neurons we have three weight vectors. Today we stack them into a grid: a matrix.',
        ask: '"How would you write six weights on a page so nobody mixes them up?"',
        expect: 'A table. A matrix is exactly a table of numbers with fixed positions.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Rows and columns', d: 'W: one row per input, one column per neuron', c: 'weight' },
      { h: 'Shape', d: 'rows × columns, e.g. 2 × 3', c: 'op' },
      { h: 'Entries', d: 'wᵢⱼ sits in row i, column j', c: 'input' },
      { h: 'Add and transpose', d: 'entry by entry; rows ↔ columns', c: 'act' },
    ],
    footnote: 'Outcome: you can write several neurons’ weights as one matrix and state its shape.',
    spec: {
      id: 'c37-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in order.', prereq: 'Weights with two indices (Ch 36).', next: 'The problem: six loose numbers.' },
    },
  }));

  /* 3 ─ problem */
  const flat = [];
  for (let j = 0; j < wc; j++) for (let i = 0; i < wr; i++) flat.push({ i, j, v: Wm[i][j] });
  Deck.slide({
    id: 'c37-03', type: 'problem-statement', scene: 'Scene 1', title: 'Six weights, two indices each',
    objective: 'See that the weights of several neurons need an organised layout.',
    concepts: ['Why matrices are needed'],
    valign: 'center',
    html: `
    <div class="row" style="gap:80px;align-items:center">
      <div class="col math-md" style="line-height:1.9;column-count:2;column-gap:60px">
        ${flat.map((e) => `<div>\\(\\cw{w_{${e.i + 1}${e.j + 1}}} = ${f2(e.v)}\\)</div>`).join('')}
      </div>
      <div class="col">
        <p class="lead" data-step="1">Which ones belong to neuron 2?<br>Which ones read the size?</p>
        <p class="lead" data-step="2">A list hides the structure.</p>
      </div>
    </div>
    <div class="statement" data-step="3" style="margin-top:56px">Put each weight in a fixed place: a grid.</div>`,
    notes: {
      objective: 'Motivate the matrix as an organising device.',
      explain: 'The six weights of Chapter 36, listed neuron by neuron. Step 1 asks two questions that the list makes awkward. Step 2 names the problem. Step 3 the idea.',
      why: 'Real layers have thousands of weights. Their position — which input, which neuron — is the information. A grid keeps it.',
      math: 'w₁₂ = 1 means input 1 (size) → neuron 2. The two indices are a row number and a column number waiting for a grid.',
      ask: 'Answer the two questions from the list. (Neuron 2: w₁₂ = 1, w₂₂ = −5. Size: w₁₁, w₁₂, w₁₃.)',
      next: 'Build the grid.',
    },
  });

  /* 4 ─ build W column by column */
  Deck.slide({
    id: 'c37-04', type: 'concept', title: 'Stack the neurons side by side',
    subtitle: 'Each column is one neuron’s weight vector.',
    objective: 'Build the weight matrix W by placing each neuron’s weights in its own column.',
    concepts: ['Rows and columns', 'Matrix notation'],
    valign: 'center',
    html: `<div class="row" style="gap:70px;align-items:center;justify-content:center">
      <div class="math-lg" style="font-size:52px">\\(\\mW =\\)</div>
      <div class="wm">${P6.mat(Wm, { rows: inRows, cols: neuronCols, cls: wCls, fs: 52, cellW: 150, lfs: 22 })}</div>
    </div>
    <div class="statement" data-step="4" style="margin-top:50px">Rows are inputs. Columns are neurons.</div>`,
    mount(body, ctx) {
      const tds = body.querySelectorAll('.wm td[data-ij]');
      const show = (s) => tds.forEach((td) => { const j = +td.dataset.ij.split('-')[1]; td.style.opacity = j < s ? 1 : 0.12; td.style.background = j === s - 1 && s <= wc ? 'var(--weight-l)' : ''; });
      ctx.onStep(show); show(ctx.step || 0);
      if (ctx.print) show(wc + 1);
    },
    steps: 4,
    notes: {
      objective: 'W is built from the neurons, one column each.',
      explain: 'Steps 1–3 fill neuron 1, 2, 3 as columns: (2, 4), (1, −5), (0.5, 2). Step 4: the reading rule.',
      why: 'Putting neurons in columns and inputs in rows is the course convention (MATHEMATICS-STANDARDS). It makes Z = XW work with houses as rows (Chapter 39).',
      math: `W = [[${Wm.map((r) => r.map(f2).join(', ')).join('], [')}]]. Column j = (w₁ⱼ, w₂ⱼ) = neuron j's weight vector.`,
      mistakes: 'Writing each neuron as a row. Both layouts exist in books; this course always uses inputs × neurons.',
      ask: 'Which column would a fourth neuron go into? (A new fourth column; W becomes 2 × 4.)',
      next: 'Read a row and a column.',
    },
  });

  /* 5 ─ rows and columns */
  Deck.slide({
    id: 'c37-05', type: 'concept', title: 'Reading a row, reading a column',
    objective: 'Interpret a row of W (one input’s weights) and a column of W (one neuron’s weights).',
    concepts: ['Rows and columns'],
    valign: 'center',
    html: `<div class="row" style="gap:80px;align-items:center;justify-content:center">
      <div class="wm">${P6.mat(Wm, { rows: inRows, cols: neuronCols, cls: wCls, fs: 50, cellW: 140, lfs: 22 })}</div>
      <div class="col" style="flex:0.9">
        <p class="lead" data-step="1"><b>Row 1</b>: how much every neuron uses the <span class="c-input b">size</span>.</p>
        <p class="lead" data-step="2" style="margin-top:30px"><b>Column 2</b>: all the weights of <span class="c-act b">neuron 2</span>.</p>
      </div>
    </div>`,
    mount(body, ctx) {
      const t = body.querySelector('.p6m');
      const show = (s) => P6.hlCells(t, s === 1 ? [[0, 0], [0, 1], [0, 2]] : s >= 2 ? [[0, 1], [1, 1]] : []);
      ctx.onStep(show); show(ctx.step || 0);
    },
    notes: {
      objective: 'Rows ↔ inputs, columns ↔ neurons.',
      explain: 'Step 1 highlights row 1: (2, 1, 0.5) — the size feeds all three neurons with these weights. Step 2 highlights column 2: (1, −5) — neuron 2.',
      math: 'Row i of W: (wᵢ₁, wᵢ₂, wᵢ₃). Column j: (w₁ⱼ, w₂ⱼ). The first index always names the row.',
      ask: 'What does row 2 contain? (Bedroom weights for neurons 1–3: 4, −5, 2.)',
      whiteboard: 'Draw the grid; trace a horizontal arrow along row 1 ("one input fans out") and a vertical arrow down column 2 ("one neuron collects").',
      next: 'How big is this grid?',
    },
  });

  /* 6 ─ dimensions */
  Deck.slide(T.concept({
    title: 'The shape of a matrix: rows × columns',
    hero: `<div class="row" style="gap:90px;align-items:center;justify-content:center">
      ${P6.mat(Wm, { cls: wCls, fs: 48, cellW: 120 })}
      <div style="text-align:center">
        <div class="math-lg" style="font-size:64px">\\(\\mW \\in \\mathbb{R}^{${wr} \\times ${wc}}\\)</div>
        <div class="small muted" style="margin-top:8px">read: “W is a ${wr}-by-${wc} grid of numbers”</div>
        <div class="lead" data-step="1" style="margin-top:22px">${wr} rows (inputs) × ${wc} columns (neurons)</div>
        <div class="lead" data-step="2" style="margin-top:10px">${wr} × ${wc} = <b>${wr * wc}</b> weights</div>
      </div></div>`,
    takeaway: 'Shape = inputs × neurons. Always rows first.', takeawayStep: 3,
    spec: {
      id: 'c37-06', objective: 'State the shape of a matrix as rows × columns.',
      concepts: ['Matrix dimensions'],
      notes: {
        objective: 'Shape vocabulary.',
        explain: `"2 by 3": 2 rows, 3 columns. ℝ^{2×3} reads "a 2-by-3 grid of real numbers". Step 2: the number of entries is rows × columns.`,
        math: 'For a layer: rows = number of inputs n_in, columns = number of neurons n_out. Number of weights = n_in · n_out (Chapter 41 adds the biases).',
        mistakes: 'Saying "3 × 2" for this W. Order matters: rows first.',
        ask: 'A layer with 5 inputs and 8 neurons: shape of W? (5 × 8, 40 weights.)',
        next: 'Name every entry.',
      },
    },
  }));

  /* 7 ─ notation (formula) */
  Deck.slide(T.formula({
    title: 'Matrix notation',
    tex: `\\mW = \\begin{bmatrix} \\cw{w_{11}} & \\cw{w_{12}} & \\cw{w_{13}} \\\\ \\cw{w_{21}} & \\cw{w_{22}} & \\cw{w_{23}} \\end{bmatrix}`,
    legend: [
      { tex: '\\mW', meaning: 'a matrix: bold capital letter' },
      { tex: '\\cw{w_{ij}}', meaning: `entry in row i, column j, e.g. \\(\\cw{w_{22}} = ${f2(Wm[1][1])}\\)` },
      { tex: '\\vw,\\ \\vb', meaning: 'vectors: bold lower-case (one row or column)' },
      { tex: 'w,\\ b', meaning: 'scalars: plain italic (one number)' },
    ],
    reveal: true,
    spec: {
      id: 'c37-07', objective: 'Read matrix notation: bold capital, entries wᵢⱼ, and the scalar / vector / matrix typography.',
      concepts: ['Matrix notation'],
      notes: {
        objective: 'Notation that will be used to the end of the course.',
        explain: 'Reveal one line per click. The typography tells you the kind of object: italic = one number, bold lower-case = a list, bold capital = a grid.',
        math: 'Here w₁₃ = 0.5, w₂₃ = 2, w₂₂ = −5. The bias vector b = (6, 2, −4) has one entry per neuron (= per column of W).',
        mistakes: 'Writing w₂₂ = 1 by reading column first. Row index first, always.',
        ask: 'What is w₁₃? (0.5: size → neuron 3.)',
        next: 'Houses can be stored the same way.',
      },
    },
  }));

  /* 8 ─ data matrix X */
  Deck.slide({
    id: 'c37-08', type: 'numerical-example', title: 'Ravi’s houses form a matrix too',
    subtitle: 'Four of Ravi’s sales (synthetic case study): size in 100 sq. ft., age in years.',
    objective: 'Write a dataset as a matrix X with samples as rows and features as columns.',
    concepts: ['Rows and columns', 'Matrix dimensions'],
    html: `<div class="row" style="gap:80px;align-items:center;justify-content:center;margin-top:10px">
      <div style="display:flex;align-items:center;gap:28px"><div class="math-lg">\\(\\mX =\\)</div>
      ${P6.mat(Xm, { rows: E.houses.map((_, i) => `house ${i + 1}`), cols: ['size', 'bedrooms', 'age'], cls: () => 'c-input', fs: 42, cellW: 120, lfs: 22, fmt: (v) => S.fmt(v, 1) })}</div>
      <div class="col" style="flex:0.75">
        <p class="lead" data-step="1">\\(\\mX \\in \\mathbb{R}^{${xr} \\times ${xc}}\\)</p>
        <p class="lead" data-step="2">houses × features<br><span class="small muted">(each house is one sample)</span></p>
      </div>
    </div>
    <div class="statement" data-step="3" style="margin-top:44px">X: one row per house. W: one row per input.</div>`,
    notes: {
      objective: 'Second matrix of the course: the data matrix.',
      explain: 'Same houses as Chapter 02 (synthetic stage-3 data). Step 1: shape 4 × 3. Step 2: rows are samples, columns are features. Step 3: the two conventions side by side.',
      why: 'The number of columns of X (features) equals the number of rows of W (inputs). That match is what makes X·W possible (Chapter 38).',
      math: `x₂₁ = ${S.fmt(Xm[1][0], 1)}: house 2, feature 1 (size). x₄₃ = ${Xm[3][2]}: house 4's age.`,
      ask: 'What is x₃₂? (House 3, bedrooms: 2.)',
      mistakes: 'Mixing up the two indices of X: first = which house, second = which feature.',
      next: 'Explore the entries yourself.',
    },
  });

  /* 9 ─ matrix explorer (interactive) */
  Deck.slide({
    id: 'c37-09', type: 'interactive-calculator', tag: 'Try it', title: 'Matrix explorer',
    objective: 'Locate any entry of X or W from its row and column index and say what it means.',
    concepts: ['Rows and columns', 'Matrix notation'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.3;display:flex;justify-content:center;align-items:center;gap:24px"><div class="math-lg mname"></div><div class="mhost"></div></div>
      <div class="col card" style="padding:18px 24px">
        <div class="btns no-print" style="margin-bottom:10px"><button class="btn" data-mx="X">Houses X</button><button class="btn" data-mx="W">Weights W</button></div>
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:14px"><div class="ent" style="font-size:40px;color:var(--navy)"></div><div class="mean small" style="margin-top:6px"></div><div class="shp small muted" style="margin-top:6px"></div></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.mx = st.mx || 'X';
      const feat = ['size', 'bedrooms', 'age'], featU = ['100 sq. ft.', 'bedrooms', 'years'];
      let api = null;
      const draw = (v) => {
        const isX = st.mx === 'X', A = isX ? Xm : Wm, [r, c] = M.shape(A);
        const i = Math.min(r, Math.round(v.i)) - 1, j = Math.min(c, Math.round(v.j)) - 1;
        body.querySelector('.mhost').innerHTML = P6.mat(A, isX ? { rows: E.houses.map((_, k) => `house ${k + 1}`), cols: feat, cls: () => 'c-input', fs: 40, cellW: 110, lfs: 22, fmt: (x) => S.fmt(x, 1) } : { rows: inRows, cols: neuronCols, cls: wCls, fs: 44, cellW: 120, lfs: 22 });
        P6.hlCells(body.querySelector('.p6m'), [[i, j]]);
        Deck.tex(body.querySelector('.mname'), isX ? '\\mX =' : '\\mW =');
        const sym = isX ? 'x' : 'w', val = A[i][j];
        Deck.tex(body.querySelector('.ent'), `${isX ? '\\cx' : '\\cw'}{${sym}_{${i + 1}${j + 1}}} = ${isX ? S.fmt(val, 1) : f2(val)}`);
        body.querySelector('.mean').textContent = isX ? `house ${i + 1}, ${feat[j]}: ${j === 0 ? `${S.fmt(val, 1)} × 100 = ${Math.round(val * 100).toLocaleString('en-US')} sq. ft.` : `${S.fmt(val, 1)} ${featU[j]}`}` : `weight from ${['size', 'bedrooms'][i]} (input ${i + 1}) to neuron ${j + 1}`;
        body.querySelector('.shp').textContent = `${isX ? 'X' : 'W'} is ${r} × ${c}${(Math.round(v.i) > r || Math.round(v.j) > c) ? ` — index clipped to the last ${Math.round(v.i) > r ? 'row' : 'column'}` : ''}`;
        body.querySelectorAll('[data-mx]').forEach((b) => b.classList.toggle('primary', b.dataset.mx === st.mx));
      };
      api = UI.controls(body.querySelector('.calc'), [
        { key: 'i', name: 'Row i', min: 1, max: 4, step: 1, value: 2, color: 'navy', decimals: 0 },
        { key: 'j', name: 'Column j', min: 1, max: 3, step: 1, value: 1, color: 'navy', decimals: 0 },
      ], ctx, draw);
      ctx.on(body, 'click', (e) => { const b = e.target.closest('[data-mx]'); if (b) { st.mx = b.dataset.mx; draw(api.values()); } });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.mx = 'X'; api.reset(); });
    },
    notes: {
      objective: 'Practise index → position → meaning.',
      explain: 'Choose X or W, then a row i and a column j. The entry is highlighted and named in words.',
      experiments: ['X, i = 2, j = 1: x₂₁ = 17.8 — house 2’s size.', 'X, i = 4, j = 3: x₄₃ = 32 — house 4 is 32 years old.', 'W, i = 2, j = 2: w₂₂ = −5 — bedrooms → neuron 2.', 'W with row 4: W has only 2 rows, so the explorer clips to the last row and says so.'],
      ask: 'Ask a learner to name a cell (e.g. "bedrooms of house 3"); another sets i and j to find it.',
      mistakes: 'Entering (column, row). The fields are labelled in the order of the subscript: row first.',
      next: 'Adding matrices.',
    },
  });

  /* 10 ─ matrix addition */
  Deck.slide({
    id: 'c37-10', type: 'step-calculation', title: 'Adding matrices: entry by entry',
    subtitle: 'Training nudges every weight. ΔW (“change in W”) holds one nudge per weight.',
    objective: 'Add two matrices of the same shape entry by entry.',
    concepts: ['Matrix addition'],
    valign: 'center',
    html: `<div class="row" style="gap:28px;align-items:center;justify-content:center">
      <div style="text-align:center">${P6.mat(Wm, { cls: wCls, fs: 42, cellW: 92 })}<div class="lead" style="margin-top:10px">\\(\\mW\\)</div></div><span style="font-size:56px;color:var(--op)">+</span>
      <div style="text-align:center" data-step="1">${P6.mat(dW, { cls: () => 'c-op', fs: 42, cellW: 92 })}<div class="lead" style="margin-top:10px">\\(\\Delta\\mW\\) <span class="small muted">(nudges)</span></div></div><span data-step="2" style="font-size:56px;color:var(--op)">=</span>
      <div style="text-align:center" data-step="2" class="res">${P6.mat(Wn, { cls: wCls, fs: 42, cellW: 92 })}<div class="lead" style="margin-top:10px">new \\(\\mW\\)</div></div>
    </div>
    <p class="lead" data-step="3" style="text-align:center;margin-top:36px;font-size:38px">row 2, column 1:&nbsp; \\(${P6.tn(Wm[1][0])} ${dW[1][0] < 0 ? '-' : '+'} ${P6.tn(Math.abs(dW[1][0]))} = \\mathbf{${P6.tn(Wn[1][0])}}\\)</p>
    <div class="statement" data-step="4" style="margin-top:30px">Add matching cells. Both must have the same shape (here ${wr} × ${wc}).</div>`,
    mount(body, ctx) {
      const ts = body.querySelectorAll('.p6m');
      ctx.onStep((s) => ts.forEach((t) => P6.hlCells(t, s === 3 ? [[1, 0]] : [])));
    },
    notes: {
      objective: 'Element-wise addition.',
      explain: 'Step 1: an adjustment matrix ΔW of the same shape (think: one gradient-descent step, Part 4). Step 2: the result. Step 3: one entry worked out. Step 4: the shape rule.',
      math: `(W + ΔW)ᵢⱼ = wᵢⱼ + Δwᵢⱼ. Here: ${Wm.map((r, i) => r.map((v, j) => `${f2(v)} ${S.fmtTerm(dW[i][j])} = ${f2(Wn[i][j])}`).join('; ')).join('; ')}.`,
      mistakes: 'Adding matrices of different shapes. 2 × 3 + 3 × 2 is undefined — there is no partner for some entries.',
      ask: 'Which entries did not change? (Those where ΔW is 0: w₁₂ and w₂₃.)',
      whiteboard: 'Overlay the two grids; add matching cells.',
      expect: `New W = [[${Wn[0].map(f2).join(', ')}], [${Wn[1].map(f2).join(', ')}]].`,
      next: 'Turning a matrix on its side.',
    },
  });

  /* 11 ─ transpose */
  Deck.slide({
    id: 'c37-11', type: 'concept', title: 'The transpose: rows become columns',
    objective: 'Transpose a matrix and state the new shape.',
    concepts: ['Transpose'],
    valign: 'center',
    html: `<div class="row" style="gap:70px;align-items:center;justify-content:center">
      <div style="text-align:center">${P6.mat(Wm, { cls: wCls, fs: 46, cellW: 104 })}<div class="lead" style="margin-top:14px">\\(\\mW\\): ${wr} × ${wc}</div></div>
      <div style="font-size:60px;color:var(--op)" data-step="1">→</div>
      <div style="text-align:center" data-step="1">${P6.mat(Wt, { rows: ['neuron 1', 'neuron 2', 'neuron 3'], cols: ['size', 'bedrooms'], cls: wCls, fs: 46, cellW: 104, lfs: 22 })}<div class="lead" style="margin-top:14px">\\(\\mW^{\\top}\\): ${wc} × ${wr} <span class="small muted">(read “W transpose”)</span></div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">Each column of \\(\\mW\\) becomes a row of \\(\\mW^{\\top}\\). The numbers do not change; only their places do.</div>`,
    notes: {
      objective: 'Transpose and shape swap.',
      explain: 'Step 1: write each column of W as a row. W is 2 × 3; Wᵀ is 3 × 2. Each row of Wᵀ is one neuron — exactly the table of Chapter 36. Step 2: the rule.',
      math: `Wᵀ = [[${Wt.map((r) => r.map(f2).join(', ')).join('], [')}]]. Transposing twice gives W back: (Wᵀ)ᵀ = W.`,
      why: 'Backpropagation (Part 7) multiplies by Wᵀ to send gradients backwards through a layer.',
      ask: 'Shape of Xᵀ for the 4 × 3 house matrix? (3 × 4.)',
      mistakes: 'Transposing changes the numbers. It does not: it only moves them.',
      next: 'A common confusion about orientation.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is a neuron a row or a column?',
    myth: 'Each row of W is one neuron.',
    fact: 'In this course W is <b>inputs × neurons</b>: each <b>column</b> is one neuron, each row one input.',
    why: 'Some books store the grid the other way round (neurons × inputs, our Wᵀ). Both work if used consistently. This course always puts inputs in the rows of W, to match the houses in the rows of X (Chapter 38 shows why).',
    spec: {
      id: 'c37-12', objective: 'Fix the course convention: columns of W are neurons.',
      notes: {
        explain: 'Belief, then the course convention (step 1), then why both appear in the literature (step 2).',
        math: 'Course: Z = X·W + b with X (n × n_in), W (n_in × n_out). Other books: z = W′x + b with W′ = Wᵀ (n_out × n_in) and x a column.',
        ask: 'If a book shows a 3 × 2 weight matrix for 2 inputs and 3 neurons, what convention is it using? (Neurons × inputs — our Wᵀ.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `Ravi’s next layer reads <b>${K.inputs}</b> features (size, bedrooms, age) with <b>${K.neurons}</b> neurons.
      <p style="margin-top:18px">1. What is the shape of \\(\\mW\\)?<br>2. How many weights?<br>3. What does \\(\\cw{w_{23}}\\) connect?</p>`,
    answer: `1. \\(${K.inputs} \\times ${K.neurons}\\) (inputs × neurons)<br>2. \\(${K.inputs} \\times ${K.neurons} = ${K.inputs * K.neurons}\\)<br>3. input 2 (bedrooms) → neuron 3`,
    spec: {
      id: 'c37-13', objective: 'Determine the shape of a weight matrix and interpret an entry.',
      notes: {
        explain: 'Three quick questions; reveal together.',
        expect: `${K.inputs} × ${K.neurons}; ${K.inputs * K.neurons} weights; w₂₃: bedrooms → neuron 3.`,
        mistakes: 'Answering 4 × 3 (neurons × inputs).',
        next: 'The vocabulary of this chapter.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the grid of all weights', 'weight matrix', '\\(\\mW\\)', 'c-weight', 'this chapter'],
      ['the table of houses', 'data matrix', '\\(\\mX\\)', 'c-input', 'this chapter'],
      ['one cell of the grid', 'entry', '\\(\\cw{w_{ij}}\\) <span style="font-family:Inter,sans-serif;font-size:24px">(row i, column j)</span>', 'c-weight', 'this chapter'],
      ['how big the grid is', 'shape', '<span style="font-family:Inter,sans-serif">rows × columns</span>', '', 'this chapter'],
      ['turning the grid on its side', 'transpose', '\\(\\mW^{\\top}\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c37-14', objective: 'Map story words to matrix terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 37 in four takeaways',
    lines: [
      { h: 'Rows and columns', d: 'W: rows = inputs, columns = neurons', c: 'weight' },
      { h: 'Shape', d: `rows × columns: W is ${wr} × ${wc}, X is ${xr} × ${xc}`, c: 'op' },
      { h: 'Entries', d: 'wᵢⱼ: row i, column j', c: 'input' },
      { h: 'Add and transpose', d: 'same shape, cell by cell; Wᵀ swaps rows and columns', c: 'act' },
    ],
    next: { num: 38, title: 'Matrix multiplication', text: 'All neurons for all houses in one operation: X times W.' },
    spec: {
      id: 'c37-15', objective: 'Consolidate the chapter and preview Chapter 38.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"X has 3 columns and W has 3 rows. Coincidence?" (No — it is what lets them multiply, Chapter 38.)',
        next: 'Chapter 38: matrix multiplication, cell by cell.',
      },
    },
  }));
})();
