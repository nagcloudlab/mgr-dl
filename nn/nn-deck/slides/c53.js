/* ===========================================================
   Chapter 53 — Backpropagation using matrices   (Part 7 · DEEP DIVE)
   The nine scalar gradients of Ch 52 as four matrix equations, then a batch of two houses.
   Row-vector convention of the course: Z = XW + b, one example per ROW.
     δ⁽²⁾ = ∂L/∂Z⁽²⁾ ;  ∂W⁽²⁾ = A⁽¹⁾ᵀ δ⁽²⁾ ;  ∂A⁽¹⁾ = δ⁽²⁾ W⁽²⁾ᵀ ;  δ⁽¹⁾ = ∂A⁽¹⁾ ⊙ f′(Z⁽¹⁾) ;  ∂W⁽¹⁾ = Xᵀ δ⁽¹⁾ ;  ∂b = column sums of δ.
   Batch loss L = mean over the batch, so δ⁽²⁾ = (2/n)(Ŷ − Y).
   Numbers: NN.ex.p07.net (one house), ch53 (houses #2 and #3).
   =========================================================== */
(function () {
  const N = NN.ex.p07.net, B = NN.ex.p07.ch53, W = N.w, f = BP.f;
  const TITLE = 'Backpropagation using matrices';
  Deck.chapter({ id: 'c53', part: 7, num: 53, title: TITLE, complete: true });
  const M = (rows, d = 2, c) => `${c ? `\\${c}{` : ''}\\begin{bmatrix} ${rows.map((r) => (Array.isArray(r) ? r : [r]).map((v) => f(v, d)).join(' & ')).join(' \\\\ ')} \\end{bmatrix}${c ? '}' : ''}`;
  const W1 = [[W.w11, W.w12], [W.w21, W.w22]], W2 = [[W.v1], [W.v2]];
  const [G1, G2] = B.grads, [P2, P3] = B.per;

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 53, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'Chapter 52 needed nine separate formulas. A small image network has 235,146 parameters. How do real libraries write backpropagation?',
    spec: {
      id: 'c53-01', objective: 'Pose the chapter question: express backpropagation for a whole layer and a whole batch with matrices.',
      notes: {
        explain: 'Deep dive. Same network, same nine numbers — now produced by four matrix products. Then a batch of two houses at once.',
        prereq: 'Ch 52 (all nine gradients), Ch 37–38 (matrices), Ch 43–45 (matrix forward pass: Z = XW + b, shapes), transpose and element-wise product.',
        ask: '"In Chapter 52 the hidden-weight gradients formed a 2 × 2 grid δⱼxᵢ. Have you seen a product that makes such a grid?"',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Layer-level gradients', d: 'one δ vector per layer', c: 'grad' },
      { h: 'Four matrix equations', d: 'transpose and ⊙ in the right places', c: 'weight' },
      { h: 'Check shapes', d: 'a gradient has its parameter’s shape', c: 'op' },
      { h: 'Whole batches', d: 'one product averages the examples', c: 'input' },
    ],
    footnote: 'Row convention: each example is one row; Z = XW + b.',
    spec: {
      id: 'c53-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes. The forward-pass shape rules from Part 6 are all we need.', next: 'Why matrices.' },
    },
  }));

  /* 3 ─ problem: the grid is an outer product */
  Deck.slide({
    id: 'c53-03', type: 'problem-statement', valign: 'center', title: 'Nine formulas don’t scale — but they have a pattern',
    subtitle: 'Chapter 52’s hidden-weight gradients. X = the input row [x₁, x₂]; δ⁽¹⁾ = the hidden error signals as one row [δ₁, δ₂].',
    objective: 'Recognise the hidden-weight gradient grid of Chapter 52 as an outer product of the input and the error signals.',
    concepts: ['Layer-level gradients', 'Weight gradient matrices'],
    html: `
    <div class="row" style="gap:70px;align-items:center;justify-content:center">
      <table class="data" style="font-size:30px"><tr><th></th><th style="text-transform:none">δ₁ = ${f(N.dz[0])}</th><th style="text-transform:none">δ₂ = ${f(N.dz[1])}</th></tr>
        <tr><td>x₁ = ${f(N.x[0], 1)}</td><td class="c-grad b">${f(N.dW1[0][0])}</td><td class="c-grad b">${f(N.dW1[0][1])}</td></tr>
        <tr><td>x₂ = ${f(N.x[1], 1)}</td><td class="c-grad b">${f(N.dW1[1][0])}</td><td class="c-grad b">${f(N.dW1[1][1])}</td></tr></table>
      <div class="math-lg" data-step="1">\\(= ${M([[N.x[0]], [N.x[1]]], 1, 'cx')}\\, ${M([N.dz], 2, 'cg')} = \\cx{X}^{\\!\\top}\\cg{\\delta^{(1)}}\\)</div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">Entry (i, j) is xᵢ × δⱼ: a column times a row.</div>`,
    notes: {
      objective: 'Discover the matrix form from the scalar table.',
      explain: 'Left: Chapter 52’s four hidden-weight gradients, laid out like W⁽¹⁾ (row = input, column = hidden neuron). Step 1: that grid is a column vector (the input, transposed) times a row vector (the hidden δ’s). Step 2: the general pattern.',
      math: 'Xᵀ is 2 × 1, δ⁽¹⁾ is 1 × 2, so Xᵀδ⁽¹⁾ is 2 × 2 — the shape of W⁽¹⁾. An outer product.',
      why: 'Libraries compute this with one optimized matrix multiplication instead of a loop over every weight.',
      ask: 'What would the grid look like for 784 inputs and 256 hidden neurons? (784 × 256, still Xᵀδ⁽¹⁾.)',
      next: 'Shapes first.',
    },
  });

  /* 4 ─ shapes of everything */
  Deck.slide(T.compare({
    title: 'Every matrix of the forward pass, with its shape',
    cols: ['Quantity', 'Formula', 'Shape (one house)', 'Values'],
    rows: [
      ['Input X', 'one row per example', '1 × 2', `[${f(N.x[0], 1)}, ${f(N.x[1], 1)}]`],
      ['Hidden weights W⁽¹⁾', 'row i = input i', '2 × 2', `[[${f(W.w11)}, ${f(W.w12)}], [${f(W.w21)}, ${f(W.w22)}]]`],
      ['Hidden Z⁽¹⁾, A⁽¹⁾', 'Z = XW⁽¹⁾ + b⁽¹⁾, A = ReLU(Z)', '1 × 2', `[${f(N.z[0])}, ${f(N.z[1])}]`],
      ['Output weights W⁽²⁾', 'column [v₁; v₂]', '2 × 1', `[${f(W.v1)}; ${f(W.v2)}]`],
      ['Prediction Ŷ', 'A⁽¹⁾W⁽²⁾ + c', '1 × 1', `${f(N.yhat)}`],
    ],
    reveal: true,
    statement: 'Backward pass rule: every gradient has the shape of the thing it belongs to.',
    spec: {
      id: 'c53-04', objective: 'List the shapes of all forward-pass matrices of the 2-2-1 network.',
      concepts: ['Shape consistency'],
      notes: {
        explain: 'One row per click. These shapes come from Chapter 43. ∂L/∂W⁽¹⁾ must be 2 × 2, ∂L/∂A⁽¹⁾ must be 1 × 2, and so on.',
        math: 'Course convention (Part 6): examples are rows, so Z = XW + b with W of shape (inputs × neurons).',
        ask: 'What shape must ∂L/∂W⁽²⁾ have? (2 × 1.)',
        next: 'Step 1: the output layer.',
      },
    },
  }));

  /* 5 ─ output layer */
  Deck.slide(T.derive({
    title: 'Step 1 — output layer: ∂W⁽²⁾ = A⁽¹⁾ᵀ δ⁽²⁾',
    intro: 'Shorthand from now on: \\(\\partial W\\) means \\(\\partial L/\\partial W\\), with \\(L\\) the loss (one house: \\(L = \\ell\\)). Superscript (2) = layer 2, the output layer.',
    rows: [
      { lhs: '\\cg{\\delta^{(2)}}', rhs: `2(\\cy{\\hat Y} - \\ct{Y}) = ${M([[N.delta]], 1, 'cg')}`, why: '1 × 1' },
      { lhs: '\\dfrac{\\partial L}{\\partial \\cw{W^{(2)}}}', rhs: `\\ca{A^{(1)}}^{\\!\\top}\\cg{\\delta^{(2)}} = ${M([[N.a[0]], [N.a[1]]], 1, 'ca')}${M([[N.delta]], 1, 'cg')} = ${M([[N.dv[0]], [N.dv[1]]], 2, 'cg')}`, why: '(2 × 1)(1 × 1) = 2 × 1 ✓' },
      { lhs: '\\dfrac{\\partial L}{\\partial \\cb{c}}', rhs: `\\cg{\\delta^{(2)}} = ${f(N.dc)}`, why: 'shape of c' },
    ],
    result: 'Same numbers as Chapter 52: ∂ℓ/∂v₁ = −3.84, ∂ℓ/∂v₂ = −1.92.',
    spec: {
      id: 'c53-05', objective: 'Compute the output weight gradient matrix as A⁽¹⁾ᵀ δ⁽²⁾ and check its shape.',
      concepts: ['Weight gradient matrices', 'Transposition', 'Bias gradients'],
      notes: {
        explain: 'δ⁽²⁾ is the output error signal (one number for one house and one output). The weight gradient is "values that entered the layer" (transposed) times "error signals of the layer".',
        math: '∂L/∂W⁽²⁾ = A⁽¹⁾ᵀδ⁽²⁾. Entry (j, 1) = aⱼ δ — exactly ∂ℓ/∂vⱼ = δaⱼ.',
        mistakes: 'Writing δ⁽²⁾A⁽¹⁾: shapes (1 × 1)(1 × 2) = 1 × 2, the wrong shape for W⁽²⁾.',
        next: 'Send δ back into the hidden layer.',
      },
    },
  }));

  /* 6 ─ into the hidden layer */
  Deck.slide(T.derive({
    title: 'Step 2 — into the hidden layer: ∂A⁽¹⁾ = δ⁽²⁾ W⁽²⁾ᵀ',
    rows: [
      { lhs: '\\dfrac{\\partial L}{\\partial \\ca{A^{(1)}}}', rhs: `\\cg{\\delta^{(2)}}\\,\\cw{W^{(2)}}^{\\!\\top} = ${M([[N.delta]], 1, 'cg')}${M([[W.v1, W.v2]], 1, 'cw')}`, why: '(1 × 1)(1 × 2)' },
      { lhs: '', rhs: M([N.da], 2, 'cg'), why: '1 × 2, the shape of A⁽¹⁾ ✓' },
    ],
    result: 'The transpose sends each output error back along the same weights, in the opposite direction.',
    spec: {
      id: 'c53-06', objective: 'Compute the gradient with respect to the hidden activations as δ⁽²⁾ W⁽²⁾ᵀ.',
      concepts: ['Activation gradients', 'Transposition'],
      notes: {
        explain: 'Forward, W⁽²⁾ took a 1 × 2 activation row to a 1 × 1 output. Backward, W⁽²⁾ᵀ takes a 1 × 1 error back to a 1 × 2 row: [−3.2 × 0.7, −3.2 × 0.6] = [−2.24, −1.92].',
        math: 'Entry j = Σₖ δₖ W⁽²⁾ⱼₖ — the sum over outputs from Chapter 52’s general rule; with one output, one term.',
        why: 'Transposition is how matrices express "go back along the same connections".',
        next: 'Cross the activation.',
      },
    },
  }));

  /* 7 ─ element-wise product with f′ */
  Deck.slide(T.derive({
    title: 'Step 3 — cross ReLU: δ⁽¹⁾ = ∂A⁽¹⁾ ⊙ f′(Z⁽¹⁾)',
    rows: [
      { lhs: '\\ca{f^{\\prime}(Z^{(1)})}', rhs: `\\text{ReLU}^{\\prime}\\big(${M([N.z], 1)}\\big) = ${M([N.fprime], 0, 'ca')}`, why: 'both positive' },
      { lhs: '\\cg{\\delta^{(1)}}', rhs: `${M([N.da], 2, 'cg')} \\odot ${M([N.fprime], 0, 'ca')} = ${M([N.dz], 2, 'cg')}`, why: 'element by element' },
    ],
    result: '⊙ multiplies matching entries: each neuron uses only its own activation slope.',
    spec: {
      id: 'c53-07', objective: 'Apply the activation derivative to the activation gradient with an element-wise product.',
      concepts: ['Element-wise multiplication', 'Layer-level gradients'],
      notes: {
        explain: '⊙ (Hadamard product) is NOT matrix multiplication: [a, b] ⊙ [c, d] = [ac, bd]. Neuron j’s gradient is scaled by neuron j’s slope only.',
        math: 'Shapes must match exactly: (1 × 2) ⊙ (1 × 2) = 1 × 2.',
        mistakes: 'Using a matrix product here; that would mix the neurons’ slopes.',
        ask: 'If z₂ had been −0.6, what would δ⁽¹⁾ be? ([−2.24, 0].)',
        next: 'The hidden weights.',
      },
    },
  }));

  /* 8 ─ hidden weights */
  Deck.slide(T.derive({
    title: 'Step 4 — hidden weights: ∂W⁽¹⁾ = Xᵀ δ⁽¹⁾',
    rows: [
      { lhs: '\\dfrac{\\partial L}{\\partial \\cw{W^{(1)}}}', rhs: `\\cx{X}^{\\!\\top}\\cg{\\delta^{(1)}} = ${M([[N.x[0]], [N.x[1]]], 1, 'cx')}${M([N.dz], 2, 'cg')} = ${M(N.dW1, 2, 'cg')}`, why: '(2 × 1)(1 × 2) = 2 × 2 ✓' },
      { lhs: '\\dfrac{\\partial L}{\\partial \\cb{b^{(1)}}}', rhs: `\\cg{\\delta^{(1)}} = ${M([N.db1], 2, 'cg')}`, why: '1 × 2 ✓' },
    ],
    result: 'Steps 1–4 reproduce all nine gradients of Chapter 52.',
    spec: {
      id: 'c53-08', objective: 'Compute the hidden weight and bias gradients as Xᵀ δ⁽¹⁾ and δ⁽¹⁾.',
      concepts: ['Weight gradient matrices', 'Bias gradients'],
      notes: {
        explain: 'The same "input transposed × error signal" pattern as Step 1, one layer earlier. Result: [[−2.24, −1.92], [−4.48, −3.84]] — Chapter 52’s table, now from one product.',
        math: 'Every layer l: ∂W⁽ˡ⁾ = A⁽ˡ⁻¹⁾ᵀ δ⁽ˡ⁾ with A⁽⁰⁾ = X.',
        next: 'All four equations together.',
      },
    },
  }));

  /* 9 ─ the four equations */
  Deck.slide(T.formula({
    title: 'Backpropagation for one layer, in four lines',
    tex: '\\begin{aligned} \\cg{\\delta^{(l)}} &= \\frac{\\partial L}{\\partial \\ca{A^{(l)}}} \\odot \\ca{f^{\\prime}(Z^{(l)})} \\\\ \\frac{\\partial L}{\\partial \\cw{W^{(l)}}} &= \\ca{A^{(l-1)}}^{\\!\\top}\\,\\cg{\\delta^{(l)}} \\qquad \\frac{\\partial L}{\\partial \\cb{b^{(l)}}} = \\textstyle\\sum_{\\text{rows}} \\cg{\\delta^{(l)}} \\\\ \\frac{\\partial L}{\\partial \\ca{A^{(l-1)}}} &= \\cg{\\delta^{(l)}}\\,\\cw{W^{(l)}}^{\\!\\top} \\end{aligned}',
    legend: [
      { tex: '\\cg{\\delta^{(l)}}', meaning: 'error signals of layer l, one row per example; ∂b adds the rows' },
      { tex: '\\ca{A^{(l-1)}}', meaning: 'values entering layer l (l = 1 hidden, 2 output; A⁽⁰⁾ = X)' },
      { tex: '\\odot', meaning: 'element-wise product' },
    ],
    reveal: true,
    spec: {
      id: 'c53-09', objective: 'State the four matrix equations of backpropagation for one layer.',
      concepts: ['Layer-level gradients', 'Gradient vectors', 'Weight gradient matrices', 'Bias gradients', 'Activation gradients'],
      notes: {
        objective: '§14 item 15: matrix gradients.',
        explain: 'Run these four lines from the last layer to the first; the third line hands ∂L/∂A to the layer below. For the output layer with identity activation and mean squared loss, the first line becomes δ = (2/n)(Ŷ − Y).',
        math: 'This is exactly what NN.network.backward implements (and what PyTorch’s autograd does for a Linear layer).',
        ask: 'Which line contains no parameter of layer l at all? (The first: it only needs ∂L/∂A and Z.)',
        next: 'Check the shapes for any size.',
      },
    },
  }));

  /* 10 ─ shape checker (interactive) */
  Deck.slide({
    id: 'c53-10', type: 'interactive-experiment', tag: 'Try it', title: 'Shape checker',
    objective: 'Change the layer sizes and batch size and verify that every backpropagation product has a valid shape.',
    concepts: ['Shape consistency', 'Transposition'],
    html: `
    <style>[data-id="c53-10"] .shp td{padding:6px 14px} [data-id="c53-10"] .ok{color:#15803D;font-weight:700} [data-id="c53-10"] .bad{color:#C81E1E;font-weight:700}</style>
    <div class="row" style="gap:30px;align-items:center;height:100%">
      <div style="flex:1.7"><table class="data shp" style="font-size:26px;width:100%"><tbody></tbody></table>
        <p class="small muted cnt" style="margin-top:10px"></p></div>
      <div class="col card" style="flex:1">
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:10px"><button class="btn tr">Forget the transposes</button><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const tb = body.querySelector('tbody'), st = { noT: false };
      let cur = null;
      const draw = (v) => {
        cur = v || cur; const { n, d, h, o } = cur, T_ = !st.noT;
        const mul = (a, b) => (a[1] === b[0] ? [a[0], b[1]] : null);
        const sh = (s) => (s ? `${s[0]} × ${s[1]}` : '<span class="bad">undefined</span>');
        const tp = (s) => (T_ ? [s[1], s[0]] : s);
        const X = [n, d], W1 = [d, h], A1 = [n, h], W2 = [h, o], D2 = [n, o];
        const rows = [
          ['Z⁽¹⁾ = X W⁽¹⁾', `(${sh(X)})(${sh(W1)})`, mul(X, W1), A1],
          ['δ⁽²⁾ = (2/n)(Ŷ − Y)', '', D2, D2],
          [`∂W⁽²⁾ = A⁽¹⁾${T_ ? 'ᵀ' : ''} δ⁽²⁾`, `(${sh(tp(A1))})(${sh(D2)})`, mul(tp(A1), D2), W2],
          [`∂A⁽¹⁾ = δ⁽²⁾ W⁽²⁾${T_ ? 'ᵀ' : ''}`, `(${sh(D2)})(${sh(tp(W2))})`, mul(D2, tp(W2)), A1],
          ['δ⁽¹⁾ = ∂A⁽¹⁾ ⊙ f′(Z⁽¹⁾)', `(${sh(A1)}) ⊙ (${sh(A1)})`, A1, A1],
          [`∂W⁽¹⁾ = X${T_ ? 'ᵀ' : ''} δ⁽¹⁾`, `(${sh(tp(X))})(${sh(A1)})`, mul(tp(X), A1), W1],
        ];
        tb.innerHTML = '<tr><th>Equation</th><th>Shapes</th><th>Result</th><th>Needed</th></tr>' + rows.map(([e, s, r, need]) => {
          const ok = r && r[0] === need[0] && r[1] === need[1];
          return `<tr><td>${e}</td><td>${s}</td><td class="${ok ? 'ok' : 'bad'}">${sh(r)}${ok ? ' ✓' : ' ✗'}</td><td>${sh(need)}</td></tr>`;
        }).join('');
        body.querySelector('.tr').textContent = st.noT ? 'Restore the transposes' : 'Forget the transposes';
        body.querySelector('.cnt').textContent = `Parameters: ${d}×${h} + ${h} + ${h}×${o} + ${o} = ${d * h + h + h * o + o}. Batch of ${n}: still the same four products.`;
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'n', name: 'Batch size n', min: 1, max: 8, step: 1, value: 1, color: 'navy', decimals: 0 },
        { key: 'd', name: 'Inputs d', min: 1, max: 6, step: 1, value: 2, color: 'input', decimals: 0 },
        { key: 'h', name: 'Hidden neurons h', min: 1, max: 8, step: 1, value: 2, color: 'act', decimals: 0 },
        { key: 'o', name: 'Outputs o', min: 1, max: 4, step: 1, value: 1, color: 'pred', decimals: 0 },
      ], ctx, draw);
      ctx.on(body.querySelector('.tr'), 'click', () => { st.noT = !st.noT; draw(); });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.noT = false; ctl.reset(); });
    },
    notes: {
      objective: 'Experiment: shapes are a free correctness check.',
      explain: 'Each row shows the shapes being multiplied, the result, and the shape the result must have (the shape of the parameter or activation). Green ✓: valid and correct shape.',
      experiments: ['Defaults (1, 2, 2, 1): everything checks.', 'Press "Forget the transposes" with n = 1, d = 2, h = 2: most products are undefined (red).', 'Find sizes where a forgotten transpose still "works" by accident (all sizes equal, e.g. n = d = h = o = 2) — shapes fit but the numbers are wrong. Shape checks catch many bugs, not all.', 'Raise n: no gradient shape changes — the batch is summed away inside Aᵀδ.'],
      ask: 'Why does ∂W⁽¹⁾ not depend on n? (Xᵀδ⁽¹⁾: (d × n)(n × h) — the n cancels: the product sums over examples.)',
      next: 'A batch of two houses.',
    },
  });

  /* 11 ─ batch forward */
  Deck.slide({
    id: 'c53-11', type: 'numerical-example', valign: 'center', title: 'A batch of two houses, one matrix',
    subtitle: 'House #2 and house #3 (1,500 sq. ft., ₹40 lakh; 3 bedrooms assumed), one per row.',
    objective: 'Run the forward pass for a batch of two examples with the same matrix equations.',
    concepts: ['Batch gradient accumulation'],
    html: `
    <div class="math-md" data-step="0">\\(\\cx{X} = ${M(B.X, 1, 'cx')} \\quad \\ct{Y} = ${M(B.Y, 1, 'ct')} \\quad \\ca{A^{(1)}} = \\text{ReLU}(XW^{(1)} + b^{(1)}) = ${M(B.cache.A[1], 2, 'ca')}\\)</div>
    <div class="math-md" data-step="1" style="margin-top:34px">\\(\\cy{\\hat Y} = A^{(1)}W^{(2)} + c = ${M(B.cache.output, 3, 'cy')} \\qquad \\cl{L} = \\frac{1}{2}\\big[(${f(B.cache.output[0][0])} - 3)^2 + (${f(B.cache.output[1][0], 3)} - 4)^2\\big] = \\cl{${f(B.loss, 4)}}\\)</div>
    <div class="statement" data-step="2" style="margin-top:40px">Same equations; X just has two rows.</div>`,
    notes: {
      objective: 'Batch forward pass.',
      explain: 'Row 1 is Chapter 52’s house: hidden [1.2, 0.6], ŷ = 1.4. Row 2 (house #3, a synthetic example): z = 1.5 × [0.5, −0.2] + 3 × [0.3, 0.4] + [0.1, 0] = [1.75, 0.9]; ŷ = 0.7 × 1.75 + 0.6 × 0.9 + 0.2 = 1.965. Batch loss: mean of 2.56 and 4.141225 = 3.3506125.',
      math: 'L = (1/n) Σᵢ (ŷᵢ − yᵢ)², the mean squared error of Chapter 15.',
      ask: 'Which house has the larger loss? (House #3: 4.14.)',
      next: 'Backward for the batch.',
    },
  });

  /* 12 ─ batch backward */
  Deck.slide(T.derive({
    title: 'Backward for the batch: the products add up the houses',
    rows: [
      { lhs: '\\cg{\\delta^{(2)}}', rhs: `\\frac{2}{n}(\\cy{\\hat Y} - \\ct{Y}) = ${M(G2.dZ, 3, 'cg')}`, why: 'n = 2: mean loss' },
      { lhs: '\\cg{\\delta^{(1)}}', rhs: `\\big(\\cg{\\delta^{(2)}}\\cw{W^{(2)}}^{\\!\\top}\\big) \\odot \\ca{f^{\\prime}} = ${M(G1.dZ, 3, 'cg')}`, why: '2 × 2: one row per house' },
      { lhs: '\\dfrac{\\partial L}{\\partial \\cw{W^{(1)}}}', rhs: `\\cx{X}^{\\!\\top}\\cg{\\delta^{(1)}} = ${M(G1.dW, 3, 'cg')}`, why: '(2 × 2)(2 × 2): sums over houses' },
      { lhs: '\\dfrac{\\partial L}{\\partial \\cb{b^{(1)}}}', rhs: `\\textstyle\\sum_{\\text{rows}}\\cg{\\delta^{(1)}} = ${M([G1.db], 3, 'cg')}`, why: 'column sums' },
    ],
    result: `Output layer: ∂W⁽²⁾ = A⁽¹⁾ᵀδ⁽²⁾ = [${f(G2.dW[0][0], 3)}; ${f(G2.dW[1][0], 3)}], ∂c = ${f(G2.db[0], 3)}.`,
    spec: {
      id: 'c53-12', objective: 'Compute the batch gradients with the matrix equations, including summing bias gradients over rows.',
      concepts: ['Batch gradient accumulation', 'Bias gradients'],
      notes: {
        explain: 'δ⁽²⁾ = (2/2)[1.4 − 3; 1.965 − 4] = [−1.6; −2.035]. Back through W⁽²⁾ᵀ and ReLU′ (all active): δ⁽¹⁾ = [[−1.12, −0.96], [−1.4245, −1.221]]. Then Xᵀδ⁽¹⁾ adds x-weighted rows: ∂w₁₁ = 1 × (−1.12) + 1.5 × (−1.4245) = −3.25675.',
        math: 'The matrix product Xᵀδ automatically sums over the batch dimension; the 1/n of the mean loss sits inside δ⁽²⁾. Bias gradients need an explicit sum over rows.',
        mistakes: 'Dividing by n twice (once in δ⁽²⁾, again after Xᵀδ).',
        next: 'Is this really the average of the two houses?',
      },
    },
  }));

  /* 13 ─ batch = mean of per-example gradients */
  Deck.slide(T.compare({
    title: 'Batch gradient = average of the per-house gradients',
    cols: ['Parameter', 'House #2 alone', 'House #3 alone', 'Average', 'Batch product'],
    rows: [
      ['w₁₁', f(P2[0].dW[0][0]), f(P3[0].dW[0][0], 4), f((P2[0].dW[0][0] + P3[0].dW[0][0]) / 2, 5), `<b class="c-grad">${f(G1.dW[0][0], 5)}</b>`],
      ['w₂₂', f(P2[0].dW[1][1]), f(P3[0].dW[1][1], 4), f((P2[0].dW[1][1] + P3[0].dW[1][1]) / 2, 5), `<b class="c-grad">${f(G1.dW[1][1], 5)}</b>`],
      ['v₁', f(P2[1].dW[0][0]), f(P3[1].dW[0][0], 4), f((P2[1].dW[0][0] + P3[1].dW[0][0]) / 2, 5), `<b class="c-grad">${f(G2.dW[0][0], 5)}</b>`],
      ['c', f(P2[1].db[0]), f(P3[1].db[0], 4), f((P2[1].db[0] + P3[1].db[0]) / 2, 5), `<b class="c-grad">${f(G2.db[0], 5)}</b>`],
    ],
    reveal: true,
    statement: 'One matrix product = backprop on every house, then the average.',
    spec: {
      id: 'c53-13', objective: 'Verify that the batch gradient equals the average of the per-example gradients.',
      concepts: ['Batch gradient accumulation'],
      notes: {
        explain: 'Columns 2–3: backprop on each house alone (n = 1). Column 4: their mean. Column 5: the batch matrix computation. Identical — the tests check all nine parameters.',
        math: 'L = (1/n)Σᵢ ℓᵢ ⇒ ∇L = (1/n)Σᵢ ∇ℓᵢ (the gradient of a sum is the sum of gradients — Chapter 48’s accumulation again).',
        why: 'This is why mini-batch training (Chapter 55, Part 8) can process 32 or 256 examples in one go on a GPU.',
        ask: 'Which house pulls harder on v₁? (House #3: −7.12 vs −3.84; it is further from its target.)',
        next: 'A tempting shortcut.',
      },
    },
  }));

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'The order of the factors doesn’t matter?',
    myth: '∂W⁽¹⁾ = δ⁽¹⁾ X works just as well as Xᵀ δ⁽¹⁾ — it is the same numbers multiplied.',
    fact: 'Matrix products don’t commute. δ⁽¹⁾X is (1 × 2)(1 × 2): <b>undefined</b>. Xᵀδ⁽¹⁾ is (2 × 1)(1 × 2) = 2 × 2, the shape of W⁽¹⁾.',
    why: 'Use the shape of the parameter to decide where the transpose goes: the gradient must match it.',
    spec: {
      id: 'c53-14', objective: 'Use shape consistency to place transposes correctly in the backpropagation equations.',
      notes: {
        explain: 'A shape check before running anything catches most matrix-backprop bugs. When all sizes are equal (square matrices), a wrong order can run without error and give wrong numbers — then a finite-difference check (Chapter 46) is the safety net.',
        ask: 'What shape would δ⁽¹⁾ᵀX have? ((2 × 1)(1 × 2) = 2 × 2 — right shape, but it is the TRANSPOSE of the gradient: entry (i, j) = δᵢxⱼ.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ check */
  Deck.slide(T.check({
    question: 'A network 3-4-1 (3 inputs, 4 hidden neurons, 1 output) trains on a batch of 5 houses. Give the shapes of δ⁽²⁾, ∂A⁽¹⁾, δ⁽¹⁾, ∂W⁽¹⁾ and ∂b⁽¹⁾.',
    answer: 'δ⁽²⁾: one row per house → <b>5 × 1</b><br>∂A⁽¹⁾ = δ⁽²⁾W⁽²⁾ᵀ: (5 × 1)(1 × 4) = <b>5 × 4</b><br>δ⁽¹⁾ = ∂A⁽¹⁾ ⊙ f′(Z⁽¹⁾): <b>5 × 4</b><br>∂W⁽¹⁾ = Xᵀδ⁽¹⁾: (3 × 5)(5 × 4) = <b>3 × 4</b><br>∂b⁽¹⁾ = column sums of δ⁽¹⁾: <b>1 × 4</b>',
    spec: {
      id: 'c53-15', objective: 'Predict the shapes of all backpropagation matrices for a given architecture and batch size.',
      notes: {
        explain: 'Error signals have one row per example; parameter gradients have the parameter’s shape and no batch dimension.',
        expect: '5 × 1, 5 × 4, 5 × 4, 3 × 4, 1 × 4.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 16 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['blame for a whole layer', 'layer error signal', '\\(\\delta^{(l)}\\)', 'c-grad', 'this chapter'],
      ['back along the same wires', 'transpose', '\\(W^{(l)\\top}\\)', 'c-weight', 'Chapter 37'],
      ['each neuron its own slope', 'element-wise product', '\\(\\odot\\)', '', 'this chapter'],
      ['all houses at once', 'batch gradient', '\\(\\frac{1}{n}\\sum_i \\nabla\\ell_i\\)', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c53-16', objective: 'Map story words to the terms of matrix backpropagation.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 53 in four takeaways',
    lines: [
      { h: 'Weights: Aᵀδ', d: 'values in (transposed) × error out', c: 'weight' },
      { h: 'Back: δWᵀ', d: 'then ⊙ f′(Z) for the layer below', c: 'grad' },
      { h: 'Shapes check everything', d: 'gradient shape = parameter shape', c: 'op' },
      { h: 'Batches for free', d: 'the product averages the examples', c: 'input' },
    ],
    next: { num: 54, title: 'Gradient flow', text: 'Each layer multiplies the gradient by Wᵀ and f′. What happens after ten layers?' },
    spec: {
      id: 'c53-17', objective: 'Consolidate the chapter and preview Chapter 54.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"If every layer multiplied the gradient by 0.25, what would be left after 10 layers?" (≈ 10⁻⁶.)', next: 'Chapter 54.' },
    },
  }));
})();
