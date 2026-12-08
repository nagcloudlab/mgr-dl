/* ===========================================================
   Chapter 22 — Gradient descent: complete walkthrough   (Part 4 · CORE)
   Three scenes:
     1. the reference table on L(w) = (w − 3)², w0 = −2, η = 0.1  → −2, −1, −0.2, 0.44, 0.952
     2. ONE training iteration of Ravi's neuron on ONE house, every intermediate value
     3. full-batch gradient descent on all five houses (NN.part04.runGD) — w settles fast, b crawls
   Numbers: NN.ex.p04.ch22.
   =========================================================== */
(function () {
  const S = NN.scalar, Gr = NN.gradient, Opt = NN.optimizer, P = NN.part04, H = NN.data.houses5, P4E = NN.ex.p04, E = P4E.ch22, Q = P4E.q, P4 = window.P4;
  const TAB = E.table, SM = E.sample, F = SM.fwd, A = SM.after, BT = E.batch;
  const f2 = (v) => S.fmt(v, 2), f4 = (v) => S.fmt(v, 4);

  Deck.chapter({ id: 'c22', part: 4, num: 22, title: 'Gradient descent: complete walkthrough', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 22, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Gradient descent: complete walkthrough', questionStep: 1,
    question: 'Prediction, error, loss, slopes, update, new loss: can we follow one training iteration from start to finish without skipping a number?',
    spec: {
      id: 'c22-01', objective: 'Pose the chapter goal: carry out complete training iterations with every intermediate value.',
      notes: {
        prereq: 'Chapter 21: w ← w − η ∂L/∂w; one update on (w − 3)² from w = 0; Ravi\'s first step (1, 5) → (1.7, 5.04).',
        explain: 'No new ideas today — only completeness. Three scenes: the reference table on the simple bowl, one full iteration of Ravi\'s neuron on one house, then many iterations on all five houses.',
        ask: '"Name, in order, the operations in one training step." (Predict, error, loss, slopes, update.)',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Iterate a table', d: 'w, loss, gradient, adjustment, step by step', c: 'weight' },
      { h: 'Forward', d: 'wx, + b, ŷ, error, loss', c: 'pred' },
      { h: 'Backward', d: '∂ℓ/∂ŷ, ∂ŷ/∂w, ∂ŷ/∂b, then the gradients', c: 'grad' },
      { h: 'Update and compare', d: 'new w and b, new prediction, new loss', c: 'loss' },
    ],
    footnote: 'Outcome: you can carry out one complete training iteration of a neuron by hand.',
    spec: {
      id: 'c22-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'Scene 1: the reference table.' },
    },
  }));

  /* 3 ─ reference table (Layout B: graph + table) */
  Deck.slide({
    id: 'c22-03', type: 'data-table', scene: 'Scene 1', title: 'Four iterations on L(w) = (w − 3)²',
    subtitle: `Start w₀ = ${S.fmt(TAB[0].w)}, learning rate η = ${S.fmt(P4E.ch21.one.lr)}.`,
    objective: 'Iterate the gradient-descent update and record every value in a table.',
    concepts: ['Adjustments and updates', 'Compare losses'],
    html: `
    <div class="row" style="gap:44px;align-items:center">
      <div style="flex:0.95"><svg viewBox="0 0 700 500" style="width:100%"></svg></div>
      <table class="data" style="flex:1.15">
        <tr><th>Step</th><th>w</th><th>Loss</th><th>Gradient</th><th>Adjustment η × gradient</th></tr>
        ${TAB.map((r, i) => `<tr ${i ? `data-step="${i}"` : ''}><td>${r.step}</td><td class="c-weight b">${S.fmt(r.w, 3)}</td><td class="c-loss">${S.fmt(r.loss, 4)}</td><td class="c-grad">${S.fmt(r.grad, 3)}</td><td>${i < TAB.length - 1 ? S.fmt(0.1 * r.grad, 4) : '…'}</td></tr>`).join('')}
      </table>
    </div>
    <div class="statement" data-step="${TAB.length}" style="margin-top:20px">Each new w = previous w − the adjustment in its row.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 560, 380]);
      const gs = TAB.map((r, i) => {
        const g = Plot.el('g', {}, G.over);
        if (i) P4.seg(G, TAB[i - 1].w, TAB[i - 1].loss, r.w, r.loss, Plot.C.grad[0], { w: 2.5, dash: '6 5', parent: g });
        P4.dot(G, r.w, r.loss, Plot.C.grad[0], i === 0 ? 11 : 8, g, i > 0);
        return g;
      });
      ctx.onStep((s) => gs.forEach((g, i) => { g.style.opacity = ctx.print || s >= i ? 1 : 0; }));
    },
    notes: {
      objective: 'The course\'s reference gradient-descent table (pinned in tests/math.test.cjs and part04.test.cjs).',
      explain: 'One row per click. Read along a row: w gives the loss (w − 3)² and the gradient 2(w − 3); the adjustment is 0.1 × gradient; the next row\'s w is this w minus that adjustment.',
      math: 'w: −2 → −2 − (−1) = −1 → −1 − (−0.8) = −0.2 → −0.2 − (−0.64) = 0.44 → 0.44 − (−0.512) = 0.952. Loss: 25, 16, 10.24, 6.5536, 4.194304.',
      expect: 'w = −2, −1, −0.2, 0.44, 0.952.',
      whiteboard: 'Let the class fill rows 2–4 in pairs before revealing.',
      mistakes: 'Subtracting the adjustment from the wrong row. Using the new w to compute the gradient of the same row.',
      ask: 'What is the next w? (0.952 − 0.1 × (−4.096) = 1.3616.)',
      next: 'Why the numbers shrink by the same factor.',
    },
  });

  /* 4 ─ the pattern (Layout C) */
  Deck.slide(T.derive({
    title: 'Why every step keeps 80% of the distance',
    rows: [
      { lhs: 'w_{\\text{new}} - 3', rhs: 'w - \\eta \\cdot 2(w-3) - 3', why: 'the update, minus 3 on both sides' },
      { lhs: '', rhs: '(w-3)(1 - 2\\eta)', why: 'factor out (w − 3)' },
      { lhs: '', rhs: '0.8\\,(w-3)', why: 'η = 0.1' },
      { lhs: '', rhs: `-5 \\to -4 \\to -3.2 \\to -2.56 \\to -2.048`, why: 'w − 3, row by row: each is 0.8 × the one before' },
    ],
    result: 'The factor 1 − 2η decides everything. Chapter 23 changes η.',
    spec: {
      id: 'c22-04', objective: 'Show algebraically that each step multiplies the distance to the minimum by 1 − 2η.',
      concepts: ['Adjustments and updates'],
      notes: {
        objective: 'A one-line explanation of the whole table.',
        explain: 'Subtract 3 from both sides of the update, factor. With η = 0.1 the distance to the minimum is multiplied by 0.8 every iteration.',
        math: 'w_t − 3 = (1 − 2η)ᵗ (w₀ − 3) = 0.8ᵗ × (−5). After 30 steps: 0.8³⁰ × 5 ≈ 0.0062 from the minimum.',
        ask: 'What η would make the factor 0? (η = 0.5: one step lands on 3.) Negative? (η > 0.5: overshoot.)',
        next: 'Scene 2: one iteration of Ravi\'s real neuron.',
      },
    },
  }));

  /* 5 ─ scene 2 setup */
  Deck.slide({
    id: 'c22-05', type: 'problem-statement', scene: 'Scene 2', title: 'One house, one complete iteration',
    objective: 'Set up a single-sample training iteration: parameters, sample and learning rate.',
    concepts: ['Initialize w and b', 'Select a sample'],
    html: `
    <div class="row" style="gap:80px;justify-content:center;margin-top:40px">
      ${T.compose({ terms: [
        { lbl: 'weight w', val: S.fmt(SM.w), c: 'w' },
        { lbl: 'bias b', val: S.fmt(SM.b), c: 'b' },
        { lbl: 'size x', val: S.fmt(SM.x), c: 'x', step: 1 },
        { lbl: 'price y', val: S.fmt(SM.y), c: 't', step: 1 },
        { lbl: 'learning rate η', val: S.fmt(SM.lr, 3), c: 'z', step: 2 },
      ], ops: ['', '', '', ''] })}
    </div>
    <div class="statement" data-step="3" style="margin-top:70px">Every value that follows is computed from these five numbers.</div>`,
    notes: {
      objective: 'Fix the inputs of the walkthrough.',
      explain: 'Initialise w = 1, b = 5 (Ravi\'s starting knobs since Chapter 15). Step 1: select house 2 — size 10 (1,000 sq. ft.), price ₹30 lakh. Step 2: η = 0.001, the rate that worked in Chapter 21.',
      why: 'Using ONE sample keeps the arithmetic small. Chapter 24 explains when we use one sample, a few, or all of them.',
      math: 'For one sample the loss is ℓ = (ŷ − y)² (no averaging). Its gradients are the n = 1 case of Chapter 20\'s formulas.',
      next: 'Forward: the prediction.',
    },
  });

  /* 6 ─ forward pass */
  Deck.slide(T.concept({
    title: 'Forward: weighted input, bias, prediction',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'input x', val: S.fmt(SM.x), c: 'x' },
        { lbl: 'weight w', val: S.fmt(SM.w), c: 'w' },
        { lbl: 'weighted input', val: S.fmt(F.wx), c: 'z', step: 1 },
        { lbl: 'bias b', val: S.fmt(SM.b), c: 'b', step: 2 },
        { lbl: 'prediction ŷ', val: S.fmt(F.yhat), c: 'y', step: 3 },
      ],
      ops: ['×', '=', '+', '='],
      tex: `\\cy{\\hat y} = \\cw{w}\\cx{x} + \\cb{b} = ${SM.w}\\times${SM.x} + ${SM.b} = ${S.fmt(F.yhat)}`, capStep: 3,
    })}</div>`,
    takeaway: `The neuron predicts ₹${S.fmt(F.yhat)} lakh; the house sold for ₹${S.fmt(SM.y)} lakh.`, takeawayStep: 4,
    spec: {
      id: 'c22-06', objective: 'Compute the weighted input, add the bias and obtain the prediction.',
      concepts: ['Weighted input, bias, prediction'],
      notes: {
        objective: 'The forward pass, one operation per click.',
        explain: 'Click 1: 10 × 1 = 10 (weighted input). Click 2: add the bias 5. Click 3: ŷ = 15. Click 4: compare with the target 30.',
        math: 'Identity activation: the output IS wx + b (Part 5 adds nonlinear activations).',
        expect: '10, then 15.',
        next: 'How wrong is it?',
      },
    },
  }));

  /* 7 ─ error and loss */
  Deck.slide(T.concept({
    title: 'Error and squared loss',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'prediction ŷ', val: S.fmt(F.yhat), c: 'y' },
        { lbl: 'target y', val: S.fmt(SM.y), c: 't' },
        { lbl: 'error ŷ − y', val: S.fmt(F.error), c: 'l', step: 1 },
      ],
      ops: ['−', '='],
    })}
    <div class="math-lg" data-step="2" style="text-align:center;margin-top:44px">\\(\\cl{\\ell} = (\\cy{\\hat y} - \\ct{y})^2 = (${S.fmt(F.error)})^2 = \\cl{${S.fmt(F.loss)}}\\)</div></div>`,
    takeaway: 'Negative error: the prediction is too low.', takeawayStep: 3,
    spec: {
      id: 'c22-07', objective: 'Compute the error and the squared loss of one prediction.',
      concepts: ['Error and squared loss'],
      notes: {
        objective: 'Measure the miss.',
        explain: 'Click 1: error = 15 − 30 = −15. Click 2: squared loss 225. Click 3: the sign tells the direction of the miss.',
        math: 'We use the error e = ŷ − y inside derivatives (MATHEMATICS-STANDARDS). The residual y − ŷ = +15 describes the same miss with the opposite sign. The square removes the sign from the loss but the gradient keeps it.',
        expect: '−15, 225 (₹ lakh)².',
        mistakes: '(−15)² = −225.',
        next: 'Backward: local slopes.',
      },
    },
  }));

  /* 8 ─ local slopes */
  Deck.slide({
    id: 'c22-08', type: 'step-calculation', scene: 'Scene 2', title: 'Backward: three local slopes',
    subtitle: 'How the loss reacts to ŷ, and how ŷ reacts to w and to b.',
    objective: 'Compute ∂ℓ/∂ŷ, ∂ŷ/∂w and ∂ŷ/∂b for one sample.',
    concepts: ['∂L/∂ŷ, ∂ŷ/∂w, ∂ŷ/∂b'],
    html: `
    <div class="derive math-md" style="margin-top:20px">
      <div class="lhs">\\(\\cg{\\dfrac{\\partial \\ell}{\\partial \\hat y}}\\)</div><div class="rel">\\(=\\)</div><div class="rhs">\\(2(\\cy{\\hat y} - \\ct{y}) = 2\\times(${S.fmt(F.error)}) = \\cg{${S.fmt(F.dl_dyhat)}}\\)</div><div class="why">power rule on (ŷ − y)²</div>
      <div class="lhs" data-step="1">\\(\\cg{\\dfrac{\\partial \\hat y}{\\partial w}}\\)</div><div class="rel" data-step="1">\\(=\\)</div><div class="rhs" data-step="1">\\(\\cx{x} = \\cg{${S.fmt(F.dyhat_dw)}}\\)</div><div class="why" data-step="1">ŷ = wx + b: slope in w is x</div>
      <div class="lhs" data-step="2">\\(\\cg{\\dfrac{\\partial \\hat y}{\\partial b}}\\)</div><div class="rel" data-step="2">\\(=\\)</div><div class="rhs" data-step="2">\\(\\cg{${S.fmt(F.dyhat_db)}}\\)</div><div class="why" data-step="2">slope in b is 1</div>
    </div>
    <div class="statement" data-step="3" style="margin-top:44px">Each slope is about one small piece of the calculation.</div>`,
    notes: {
      objective: 'Break the gradient into local pieces.',
      explain: 'Line 1: if the prediction rose by a little, the loss would change at rate 2(ŷ − y) = −30. Line 2: if w rose by a little, ŷ would change at rate x = 10. Line 3: if b rose, ŷ would change at rate 1.',
      math: 'Each is an ordinary derivative of one simple formula: ℓ = (ŷ − y)² in ŷ; ŷ = wx + b in w (x is a constant) and in b.',
      why: 'Splitting the work into local slopes is exactly how backpropagation organises gradients in big networks (Part 7: the chain rule).',
      expect: '−30, 10, 1.',
      next: 'Combine them.',
    },
  });

  /* 9 ─ gradients */
  Deck.slide(T.derive({
    title: 'Weight and bias gradients',
    rows: [
      { lhs: '\\cg{\\dfrac{\\partial \\ell}{\\partial w}}', rhs: `\\cg{\\dfrac{\\partial \\ell}{\\partial \\hat y}} \\times \\cg{\\dfrac{\\partial \\hat y}{\\partial w}} = ${S.paren(F.dl_dyhat)} \\times ${S.fmt(F.dyhat_dw)} = \\cg{${S.fmt(F.dw)}}`, why: 'multiply the local slopes' },
      { lhs: '\\cg{\\dfrac{\\partial \\ell}{\\partial b}}', rhs: `\\cg{\\dfrac{\\partial \\ell}{\\partial \\hat y}} \\times \\cg{\\dfrac{\\partial \\hat y}{\\partial b}} = ${S.paren(F.dl_dyhat)} \\times ${S.fmt(F.dyhat_db)} = \\cg{${S.fmt(F.db)}}`, why: 'same, with ∂ŷ/∂b = 1' },
      { lhs: '\\text{check}', rhs: `2(\\cy{\\hat y}-\\ct{y})\\cx{x} = 2\\times(${S.fmt(F.error)})\\times ${SM.x} = ${S.fmt(F.dw)}`, why: 'Chapter 20 formula agrees' },
    ],
    result: 'Both gradients negative: raise w and b.',
    spec: {
      id: 'c22-09', objective: 'Combine local slopes into ∂ℓ/∂w and ∂ℓ/∂b and check them against Chapter 20.',
      concepts: ['Weight and bias gradients'],
      notes: {
        objective: 'Gradients from local slopes.',
        explain: 'Multiplying the local slopes gives exactly the formula derived by expansion in Chapter 20: 2(ŷ − y)x and 2(ŷ − y). Part 7 proves that this multiplication (the chain rule) always works.',
        math: '−30 × 10 = −300; −30 × 1 = −30.',
        expect: '−300 and −30.',
        mistakes: 'Adding the local slopes instead of multiplying them.',
        next: 'Update the knobs.',
      },
    },
  }));

  /* 10 ─ adjustments and updates */
  Deck.slide(T.derive({
    title: 'Adjustments and updates',
    rows: [
      { lhs: '\\text{adjust } w', rhs: `\\eta \\times \\cg{\\partial \\ell / \\partial w} = ${SM.lr} \\times (${S.fmt(F.dw)}) = ${S.fmt(SM.adjW)}`, why: 'learning rate × gradient' },
      { lhs: '\\cw{w}', rhs: `${SM.w} - (${S.fmt(SM.adjW)}) = \\cw{${S.fmt(SM.w1)}}`, why: 'subtract the adjustment' },
      { lhs: '\\text{adjust } b', rhs: `${SM.lr} \\times (${S.fmt(F.db)}) = ${S.fmt(SM.adjB)}`, why: 'learning rate × gradient' },
      { lhs: '\\cb{b}', rhs: `${SM.b} - (${S.fmt(SM.adjB)}) = \\cb{${S.fmt(SM.b1)}}`, why: 'subtract the adjustment' },
    ],
    result: `New values: w = ${S.fmt(SM.w1)}, b = ${S.fmt(SM.b1)} — both gradients came from the OLD w and b.`,
    spec: {
      id: 'c22-10', objective: 'Compute the adjustments and the updated weight and bias.',
      concepts: ['Adjustments and updates'],
      notes: {
        objective: 'The optimisation step, separated from the gradient computation.',
        explain: 'Adjustments −0.3 and −0.03; subtracting a negative raises both knobs.',
        math: 'Backpropagation (Part 7) computes gradients; optimisation (this step) uses them. Keep the two apart: all gradients first, from the same forward pass, then all updates.',
        expect: 'w = 1.3, b = 5.03.',
        mistakes: 'Updating w, then recomputing ŷ before computing ∂ℓ/∂b (see the misconception later).',
        next: 'Did it help?',
      },
    },
  }));

  /* 11 ─ new prediction, new loss */
  Deck.slide(T.concept({
    title: 'New prediction, new loss',
    hero: `<div style="width:100%">
      <div class="math-md" style="text-align:center">\\(\\cy{\\hat y} = ${S.fmt(SM.w1)}\\times${SM.x} + ${S.fmt(SM.b1)} = \\cy{${S.fmt(A.yhat)}}\\qquad \\text{error } = ${S.fmt(A.yhat)} - ${SM.y} = ${S.fmt(A.error)}\\)</div>
      <div style="margin-top:40px" data-step="1">${T.compose({
        terms: [{ lbl: 'loss before', val: S.fmt(F.loss), c: 'l' }, { lbl: 'loss after', val: f2(A.loss), c: 'l' }],
        ops: ['→'],
        tex: `\\cl{\\ell} = (${S.fmt(A.error)})^2 = ${S.fmt(A.loss, 4)}`,
      })}</div></div>`,
    takeaway: 'One iteration: the loss on this house fell by about 36%.', takeawayStep: 2,
    spec: {
      id: 'c22-11', objective: 'Recompute the prediction and the loss with the new parameters and compare.',
      concepts: ['New prediction and loss', 'Compare losses'],
      notes: {
        objective: 'Close the loop.',
        explain: 'Run the forward pass again with w = 1.3, b = 5.03: ŷ = 13 + 5.03 = 18.03, error −11.97, loss 143.2809.',
        math: `225 → 143.2809 is a drop of 36.3%. On the WHOLE dataset the MSE also fell: ${f2(SM.mseBefore)} → ${f4(SM.mseAfter)} (not guaranteed in general when updating from one house).`,
        expect: '18.03; −11.97; ≈ 143.28.',
        next: 'Do it yourself, any house, any start.',
      },
    },
  }));

  /* 12 ─ training-step calculator (Layout D) */
  const ROWS = [
    ['wx', 'weighted input', 'z'], ['yhat', 'prediction ŷ', 'pred'], ['error', 'error ŷ − y', 'loss'], ['loss', 'loss ℓ', 'loss'],
    ['dl_dyhat', '∂ℓ/∂ŷ', 'grad'], ['dw', '∂ℓ/∂w', 'grad'], ['db', '∂ℓ/∂b', 'grad'], ['w1', 'new w', 'weight'], ['b1', 'new b', 'bias'], ['loss1', 'new loss ℓ', 'loss'],
  ];
  Deck.slide({
    id: 'c22-12', type: 'interactive-calculator', tag: 'Try it', title: 'Training-step calculator',
    subtitle: 'Choose a house and the starting w and b; every intermediate value updates.',
    objective: 'Carry out a complete single-sample training iteration for any house and parameters.',
    concepts: ['Initialize w and b', 'Select a sample', 'Weight and bias gradients', 'Adjustments and updates', 'Compare losses'],
    html: `
    <div class="row" style="gap:44px">
      <div class="col card" style="padding:18px 24px;flex:1"><div class="calc"></div><div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset</button></div></div>
      <div class="col" style="flex:1.05"><table class="data compact out" style="width:100%"></table></div>
    </div>`,
    mount(body, ctx) {
      const tab = body.querySelector('.out');
      UI.controls(body.querySelector('.calc'), [
        { key: 'i', name: 'House', hint: '1–5', min: 1, max: 5, step: 1, value: SM.i + 1, color: 'input', decimals: 0 },
        { key: 'w', name: 'Weight', hint: 'w', min: -2, max: 5, step: 0.1, value: SM.w, color: 'weight', decimals: 3 },
        { key: 'b', name: 'Bias', hint: 'b', min: -20, max: 30, step: 1, value: SM.b, color: 'bias', decimals: 3 },
        { key: 'eta', name: 'Learning rate', hint: 'η', min: 0.0001, max: 0.01, step: 0.0001, value: SM.lr, color: 'op', decimals: 4 },
      ], ctx, ({ i, w, b, eta }) => {
        const h = H.rows[Math.round(i) - 1], s = Gr.linearSample(w, b, h.size, h.price);
        const [w1, b1] = Opt.sgd({ lr: eta }).step([w, b], [s.dw, s.db]);
        const a = Gr.linearSample(w1, b1, h.size, h.price);
        const v = Object.assign({}, s, { w1, b1, loss1: a.loss });
        tab.innerHTML = `<tr><th>House ${Math.round(i)}: x = ${h.size}, y = ${h.price}</th><th>Value</th></tr>` +
          ROWS.map(([k, name, c]) => `<tr><td class="c-${c === 'z' ? 'op' : c}">${name}</td><td class="b">${f4(v[k])}</td></tr>`).join('');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Practise the complete iteration on any house.',
      explain: 'Choose a house (1–5), the starting knobs and η. The table shows each value in the order we computed it, using NN.gradient.linearSample and NN.optimizer.sgd.',
      experiments: [
        'Defaults (house 2, w = 1, b = 5, η = 0.001): 10, 15, −15, 225, −30, −300, −30, 1.3, 5.03, 143.2809.',
        'House 1: ŷ 10, error −10, ∂ℓ/∂w −100, new w 1.1, new b 5.02, new loss 89.8704 (the knowledge check).',
        'w = 2, b = 10 (the true rule): every error and gradient is 0 — nothing to learn.',
        'House 5 with η = 0.01: ∂ℓ/∂w = −1500, new w = 16, new loss ≈ 133,000 — far worse. Too big a step for a big house (Chapter 23).',
      ],
      ask: 'Why does house 5 give a much bigger ∂ℓ/∂w than house 1 at the same knobs? (Bigger error AND bigger x.)',
      next: 'Scene 3: all five houses, many iterations.',
    },
  });

  /* 13 ─ full-batch training on five houses (Layout B) */
  const MS = BT.milestones.map((k) => BT.rows[k]);
  Deck.slide({
    id: 'c22-13', type: 'data-table', scene: 'Scene 3', title: 'All five houses, many iterations',
    subtitle: `Gradient of the MSE over all five sales each step; start (1, 5), η = ${BT.lr}.`,
    objective: 'Follow full-batch gradient descent on Ravi’s data over many iterations.',
    concepts: ['Compare losses'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <table class="data compact" style="flex:1.25">
        <tr><th>Step</th><th>w</th><th>b</th><th>MSE</th></tr>
        ${MS.map((r, i) => `<tr ${i > 1 ? `data-step="${i - 1}"` : ''}><td>${r.update.toLocaleString('en-IN')}</td><td class="c-weight b">${f4(r.w)}</td><td class="c-bias b">${f4(r.b)}</td><td class="c-loss">${f4(r.loss)}</td></tr>`).join('')}
      </table>
      <div class="col">
        <p class="lead" data-step="4"><b class="c-weight">w</b> is close to 2 after just two steps.</p>
        <p class="lead" data-step="${MS.length - 1}"><b class="c-bias">b</b> is still crawling towards 10.</p>
      </div>
    </div>`,
    notes: {
      objective: 'Real training: fast at first, then slow.',
      explain: 'Each step uses the gradient of the MSE over all five houses (NN.part04.runGD with batch size 5). The loss collapses 450 → 94 → 22 → 8 in three steps, then the progress becomes slow.',
      math: `Exact values from the library: step 10 L ≈ ${f4(BT.rows[10].loss)}; step 1,000 b ≈ ${f4(BT.rows[1000].b)}; step 5,000 w ≈ ${f4(BT.rows[5000].w)}, b ≈ ${f4(BT.rows[5000].b)}, L ≈ ${f4(BT.rows[5000].loss)}. The exact minimum is w = 2, b = 10 with L = 0 (least-squares fit, NN.part04.lsFit).`,
      ask: 'Why does w settle so quickly but b so slowly? (Next slide.)',
      next: 'See the path on the contour map.',
    },
  });

  /* 14 ─ the path on the contour map: why b crawls */
  Deck.slide({
    id: 'c22-14', type: 'graph-exploration', title: 'Why b crawls: a long, narrow valley',
    subtitle: 'Zoom on Ravi’s loss map. Rings, inside out: L = 2, 5, 25, 100, 450. Orange: the 5,000 steps of the last slide.',
    objective: 'Explain slow progress in b from the shape of the loss surface.',
    concepts: ['Compare losses'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 800 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Steps 1–3 move mostly in <b class="c-weight">w</b>, straight into the valley.</p>
        <p class="lead" data-step="1">Along the valley floor the loss barely changes: tiny slope, tiny steps.</p>
        <div class="statement" data-step="2" style="margin-top:24px">Chapter 59 fixes this by rescaling the inputs.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0.8, 2.6], y: [4, 11], box: [110, 30, 640, 420], xticks: [1, 1.5, 2, 2.5], yticks: [4, 6, 8, 10], xlabel: 'weight w', ylabel: 'bias b', fs: 24 });
      [2, 5, 25, 100, 450].forEach((lv) => {
        const pts = P.contour(H.X, H.Y, lv, 360);
        Plot.el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p.w).toFixed(1)},${G.sy(p.b).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: Plot.C.loss[0], 'stroke-width': 2, opacity: 0.55 }, G.plot);
        // label the three outer rings on their left side, in the empty upper-left area (the two inner rings are named in the subtitle)
        const at = { 25: 9.3, 100: 9.3, 450: 7.2 }[lv];
        if (at) {   // left crossing of the ring with the line b = at: solve mean((wx + b − y)²) = lv for w (smaller root)
          const n = H.X.length, A = H.X.reduce((t, x) => t + x * x, 0) / n, Bq = H.X.reduce((t, x, i) => t + x * (at - H.Y[i]), 0) / n, C = H.Y.reduce((t, y) => t + (at - y) ** 2, 0) / n;
          const wl = (-Bq - Math.sqrt(Bq * Bq - A * (C - lv))) / A;
          const right = lv === 450;   // the 450 ring hugs the left axis: label it on its right side
          P4.text(G.over, G.sx(wl) + (right ? 10 : -8), G.sy(at) + 7, `L = ${lv}`, { anchor: right ? 'start' : 'end', fill: Plot.C.loss[2], fs: 20 });
        }
      });
      const pick = BT.rows.filter((r, k) => k <= 10 || k % 100 === 0);
      Plot.el('path', { d: pick.map((r, i) => `${i ? 'L' : 'M'}${G.sx(r.w).toFixed(1)},${G.sy(r.b).toFixed(1)}`).join(''), fill: 'none', stroke: Plot.C.grad[0], 'stroke-width': 3 }, G.plot);
      [0, 1, 2, 3, 1000, 5000].forEach((k) => P4.dot(G, BT.rows[k].w, BT.rows[k].b, Plot.C.grad[0], k ? 6 : 10, G.over, k > 0));
      Plot.el('path', { d: `M${G.sx(2) - 9},${G.sy(10)} L${G.sx(2) + 9},${G.sy(10)} M${G.sx(2)},${G.sy(10) - 9} L${G.sx(2)},${G.sy(10) + 9}`, stroke: Plot.C.pred[0], 'stroke-width': 3 }, G.over);
      P4.text(svg, G.sx(2) - 14, G.sy(10) - 14, 'minimum', { anchor: 'end', fill: Plot.C.pred[2], fs: 22 });
      P4.text(svg, G.sx(BT.rows[1000].w) + 14, G.sy(BT.rows[1000].b) + 8, 'step 1,000', { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
      P4.text(svg, G.sx(BT.rows[5000].w) + 14, G.sy(BT.rows[5000].b) + 8, 'step 5,000', { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
      P4.text(svg, G.sx(1) + 14, G.sy(5) + 30, 'start', { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
      [1, 2, 3].forEach((k) => P4.text(svg, G.sx(BT.rows[k].w), G.sy(BT.rows[k].b) - 16, String(k), { fill: Plot.C.grad[2], fs: 22 }));
    },
    notes: {
      objective: 'Connect slow training to geometry.',
      explain: 'Orange: the path of the 5,000 updates. The first three steps cross the rings quickly (mostly in w). After that the path turns and creeps along the narrow valley floor towards (2, 10).',
      math: 'Along w the loss curves steeply (second derivative 2·mean(x²) = 550); along the valley it curves very gently (about 0.36). A learning rate small enough to be stable in the steep direction is tiny for the gentle one. This ratio is the condition number of the problem — Chapter 59 (feature scaling) reduces it.',
      ask: 'Would a larger η help? (Only up to η ≈ 0.0036; beyond that the steep w-direction diverges — Chapter 23.)',
      next: 'A subtle mistake when updating two knobs.',
    },
  });

  /* 15 ─ misconception: update order */
  Deck.slide(T.misconception({
    title: 'Update w first, then compute b’s gradient?',
    myth: 'Update w, recompute ŷ with the new w, then use it for ∂ℓ/∂b.',
    fact: `All gradients come from the <b>same</b> forward pass. Mixing gives ∂ℓ/∂b = ${S.fmt(SM.wrong.db)} and b = ${S.fmt(SM.wrongB, 3)}, not ${S.fmt(F.db)} and ${S.fmt(SM.b1)}.`,
    why: 'Gradient descent moves the whole point (w, b) along −∇L measured at one place. Updating in between measures b’s slope somewhere else.',
    spec: {
      id: 'c22-15', objective: 'Compute every gradient from the original parameters before applying any update.',
      notes: {
        explain: 'Belief, fact with numbers (step 1), why (step 2).',
        math: 'Wrong order: with w = 1.3 and b = 5, ŷ = 18, error −12, ∂ℓ/∂b = −24, b = 5 + 0.024 = 5.024. Correct: ∂ℓ/∂b = −30 (from w = 1), b = 5.03.',
        why: 'The same rule is essential in backpropagation (Part 7): all gradients are computed from the forward-pass parameters, then all parameters are updated.',
        mistakes: 'Writing code that updates parameters inside the gradient loop.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 16 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `House 1 (size ${K.x}, price ${K.y}). Start at w = ${K.w}, b = ${K.b} with η = ${K.lr}. Find the new w, the new b and the new loss.`,
    work: `\\(\\cy{\\hat y} = \\,?\\quad \\text{error} = \\,?\\)<br>\\(\\cg{\\partial \\ell/\\partial w} = 2 \\times \\text{error} \\times \\cx{x}\\)<br>\\(\\cg{\\partial \\ell/\\partial b} = 2 \\times \\text{error}\\)`,
    answer: `<div class="math-md" style="line-height:1.7">\\(\\cy{\\hat y} = ${S.fmt(K.fwd.yhat)},\\; \\text{error} = ${S.fmt(K.fwd.error)}\\)<br>\\(\\cg{\\partial \\ell/\\partial w} = ${S.fmt(K.fwd.dw)},\\; \\cg{\\partial \\ell/\\partial b} = ${S.fmt(K.fwd.db)}\\)<br>\\(\\cw{w} = \\cw{${S.fmt(K.w1)}},\\; \\cb{b} = \\cb{${S.fmt(K.b1)}}\\)<br>\\(\\cy{\\hat y} = ${S.fmt(K.after.yhat)},\\; \\cl{\\ell}: ${S.fmt(K.fwd.loss)} \\to \\cl{${S.fmt(K.after.loss, 4)}}\\)</div>`,
    spec: {
      id: 'c22-16', objective: 'Carry out a complete single-sample training iteration independently.',
      notes: {
        explain: 'Give 2 minutes. Learners can verify with the calculator (house 1).',
        expect: 'ŷ 10, error −10, gradients −100 and −20, w 1.1, b 5.02, new ŷ 10.52, loss 100 → 89.8704.',
        mistakes: 'Forgetting to recompute ŷ with BOTH new knobs.',
        next: 'Summary.',
      },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 22 in four takeaways',
    lines: [
      { h: 'The reference table', d: '−2, −1, −0.2, 0.44, 0.952 (×0.8 each step)', c: 'weight' },
      { h: 'Forward', d: 'wx → ŷ → error → loss: 10, 15, −15, 225', c: 'pred' },
      { h: 'Backward, then update', d: '−30 × 10 = −300 → w 1.3, b 5.03', c: 'grad' },
      { h: 'Compare', d: 'loss 225 → 143.28; repeat', c: 'loss' },
    ],
    next: { num: 23, title: 'Understanding learning rate', text: 'η = 0.1 worked. What do 0.01, 0.5, 1.0 and 1.1 do? Slow, perfect, stuck, exploding.' },
    spec: {
      id: 'c22-17', objective: 'Consolidate the chapter and preview Chapter 23.',
      notes: {
        explain: 'Four takeaways, matching the objectives.',
        ask: '"Which single number did we choose, rather than compute?" (η.)',
        next: 'Chapter 23: the learning-rate experiment.',
      },
    },
  }));
})();
