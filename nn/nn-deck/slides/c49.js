/* ===========================================================
   Chapter 49 — Backpropagation through one neuron         (Part 7 · CORE)
   Story: Ravi's smallest neuron (visual reference p13): x = 2 (2,000 sq. ft.), w = 3, b = 1,
   target y = 9 (₹90 lakh), identity activation → ŷ = 7, ℓ = 4.
   Sequence (§14 items 8–10, then 16–18 for one neuron): ∂ℓ/∂ŷ → gradient of one weight →
   gradient of one bias → the whole neuron backwards → calculator → update → new forward pass → old vs new.
   Numbers: NN.ex.p07.one, oneG, ch49.
   =========================================================== */
(function () {
  const S = NN.scalar, O = NN.ex.p07.one, R = O.r, G = NN.ex.p07.oneG, C = NN.ex.p07.ch49, f = BP.f;
  const TITLE = 'Backpropagation through one neuron';
  Deck.chapter({ id: 'c49', part: 7, num: 49, title: TITLE, complete: true });
  const SUB = `x = ${f(O.x)}, w = ${f(O.w)}, b = ${f(O.b)}, target y = ${f(O.y)}; identity activation.`;

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 49, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: `Ravi’s neuron says ${f(R.yhat)} where the answer is ${f(O.y)}. Which way should w and b move — and how strongly does each matter?`,
    spec: {
      id: 'c49-01', objective: 'Pose the chapter question: compute the weight and bias gradients of one neuron by backpropagation.',
      notes: {
        explain: 'Chapters 47–48 gave us local derivatives, the chain rule and graphs. Today we use all three on the model learners know best: one neuron with squared loss.',
        prereq: 'Ch 47 (rules for ×, +, square; chain rule), Ch 48 (backward pass on a graph), Ch 21 (gradient descent update).',
        ask: '"The prediction is too low. Should w go up or down? And b?"',
        expect: 'Both up. Today we find by how much each matters.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Start at the loss', d: '∂ℓ/∂ŷ = 2(ŷ − y)', c: 'loss' },
      { h: 'Gradient of one weight', d: 'error signal × input', c: 'weight' },
      { h: 'Gradient of one bias', d: 'the error signal itself', c: 'bias' },
      { h: 'Update and re-check', d: 'all gradients first, then change parameters', c: 'pred' },
    ],
    footnote: `Same neuron throughout: ${SUB}`,
    spec: {
      id: 'c49-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Chain rule; graph backward pass.', next: 'The forward pass, once more.' },
    },
  }));

  /* 3 ─ forward pass recap */
  Deck.slide({
    id: 'c49-03', type: 'problem-statement', scene: 'Scene 1', valign: 'center', title: 'Forward pass: the neuron misses by 2',
    subtitle: SUB,
    objective: 'Recall the forward pass of the neuron and its loss before going backwards.',
    concepts: ['z = wx + b, ŷ = z', 'L = (ŷ − y)²'],
    html: `
    <svg viewBox="0 30 1400 260" style="width:100%"></svg>
    <div class="row" style="gap:60px;margin-top:40px;align-items:baseline">
      <div class="math-md" data-step="1">\\(z = \\cw{w}\\cx{x} + \\cb{b} = ${f(R.z)},\\quad \\cy{\\hat y} = z = ${f(R.yhat)}\\)</div>
      <div class="math-md" data-step="2">\\(\\cl{\\ell} = (\\cy{\\hat y} - \\ct{y})^2 = \\cl{${f(R.loss)}}\\)</div>
    </div>
    <div class="statement" data-step="3" style="margin-top:40px">Every value is kept: the backward pass will need it.</div>`,
    mount(body) { BP.oneChain(body.querySelector('svg'), {}); },
    notes: {
      objective: 'Have all forward values on the board before going backwards.',
      explain: 'Weight 3 times input 2 is 6; plus bias 1 is 7; the error 7 − 9 = −2; squared, 4. Identity activation: the prediction is z itself (Chapter 50 adds a real activation).',
      math: 'z = w·x + b = 7, ŷ = z = 7, e = ŷ − y = −2, ℓ = e² = 4. ℓ is the loss of this one sample; with one training example the dataset loss L is the same number. Units: x in 1,000 sq. ft., y in ₹10 lakh: the neuron says ₹70 lakh for a ₹90 lakh house.',
      mistakes: 'Writing the error as 9 − 7 = +2 and then getting every gradient with the wrong sign.',
      expect: '7 and 4.',
      ask: 'Which forward values will the local derivatives need? (x = 2 for the weight, e = −2 for the square.)',
      next: 'Start the backward pass at the loss.',
    },
  });

  /* 4 ─ ∂ℓ/∂ŷ (Layout C) */
  Deck.slide(T.derive({
    title: 'Step 1: how the loss reacts to the prediction',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}}', rhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial e}\\cdot\\dfrac{\\partial e}{\\partial \\cy{\\hat y}} = 2e \\cdot 1', why: 'square, then subtract y' },
      { lhs: '', rhs: '2(\\cy{\\hat y} - \\ct{y})', why: 'e = ŷ − y' },
      { lhs: '', rhs: `2(\\cy{${f(R.yhat)}} - \\ct{${f(O.y)}}) = 2 \\times (${f(R.error)})`, why: 'forward values' },
      { lhs: '', rhs: `\\cg{${f(R.dl_da)}}`, why: 'negative: raising ŷ lowers ℓ' },
    ],
    result: `The prediction is too low: pushing ŷ up would lower the loss, 4 units per unit.`,
    spec: {
      id: 'c49-04', objective: 'Compute ∂ℓ/∂ŷ = 2(ŷ − y) for the neuron and interpret its sign.',
      concepts: ['∂L/∂ŷ'],
      notes: {
        objective: 'The first link of every backward pass.',
        explain: 'Two local derivatives (square: 2e; subtraction: 1) multiply to 2(ŷ − y). With the numbers: 2 × (−2) = −4.',
        math: 'ℓ = (ŷ − y)². This is Rule 3 of Chapter 47. Course convention: inside derivatives we write ŷ − y (prediction minus target).',
        why: 'Everything upstream (bias, weight, and in bigger networks every hidden parameter) is this number times further local derivatives.',
        mistakes: 'Dropping the 2; writing 2(y − ŷ) = +4.',
        expect: '−4.',
        ask: 'What would ∂ℓ/∂ŷ be if the neuron had predicted 10? (+2: too high, push down.)',
        next: 'Step 2: the weight.',
      },
    },
  }));

  /* 5 ─ gradient of one weight (Layout C) */
  const hW = C.h;
  Deck.slide(T.derive({
    title: 'The gradient of one weight',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}}', rhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}}\\cdot\\dfrac{\\partial \\cy{\\hat y}}{\\partial p}\\cdot\\dfrac{\\partial p}{\\partial \\cw{w}}', why: 'loss ← add bias ← multiply' },
      { lhs: '', rhs: `(${f(R.dl_da)}) \\times 1 \\times \\cx{${f(O.x)}}`, why: 'the input x is the multiply rule’s “other factor”' },
      { lhs: '', rhs: `\\cg{${f(R.dw)}}`, why: 'gradient of the weight' },
    ],
    result: `Check: nudge w to ${f(O.w + hW)} → ℓ = ${f(C.nudgeW.loss, 4)}, slope ≈ ${f((C.nudgeW.loss - R.loss) / hW, 2)}. Raise w and the loss falls.`,
    spec: {
      id: 'c49-05', objective: 'Compute ∂ℓ/∂w for one neuron with the chain rule and verify it by nudging.',
      concepts: ['∂ŷ/∂w and ∂ŷ/∂b', 'Chain rule', 'Weight and bias gradients'],
      notes: {
        objective: '§14 item 8: the gradient of one weight.',
        explain: 'Three factors: −4 from the loss, 1 from the bias addition, 2 from the multiplication (x). Product −8. Check: w = 3.01 gives ŷ = 7.02, ℓ = (−1.98)² = 3.9204; (3.9204 − 4)/0.01 = −7.96 ≈ −8.',
        math: '∂ℓ/∂w = 2(ŷ − y)·x. Matches Chapter 20’s formula for one sample. The design reference writes it in one line: ∂ℓ/∂w = 2(7 − 9) × 2 = −8.',
        why: 'The input x scales the weight’s responsibility: a bigger house size means the weight had more effect on this prediction.',
        mistakes: 'Using w instead of x as the last factor. ∂p/∂w is the OTHER factor, x.',
        expect: '−8 (check −7.96).',
        ask: 'If x were 0, what would the weight gradient be? (0: the weight played no part in this prediction.)',
        next: 'The bias.',
      },
    },
  }));

  /* 6 ─ gradient of one bias (Layout C) */
  Deck.slide(T.derive({
    title: 'The gradient of one bias',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{b}}', rhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cy{\\hat y}}\\cdot\\dfrac{\\partial \\cy{\\hat y}}{\\partial \\cb{b}}', why: 'loss ← add bias' },
      { lhs: '', rhs: `(${f(R.dl_da)}) \\times 1`, why: 'addition passes the gradient unchanged' },
      { lhs: '', rhs: `\\cg{${f(R.db)}}`, why: 'gradient of the bias' },
    ],
    result: `Check: nudge b to ${f(O.b + hW)} → ℓ = ${f(C.nudgeB.loss, 4)}, slope ≈ ${f((C.nudgeB.loss - R.loss) / hW, 2)}. No input multiplies the bias gradient.`,
    spec: {
      id: 'c49-06', objective: 'Compute ∂ℓ/∂b for one neuron with the chain rule and verify it by nudging.',
      concepts: ['∂ŷ/∂w and ∂ŷ/∂b', 'Weight and bias gradients'],
      notes: {
        objective: '§14 item 9: the gradient of one bias.',
        explain: 'Only two factors: −4 from the loss and 1 from the addition. Check: b = 1.01 gives ŷ = 7.01, ℓ = 3.9601; (3.9601 − 4)/0.01 = −3.99 ≈ −4.',
        math: '∂ℓ/∂b = 2(ŷ − y). Compared with the weight: ∂ℓ/∂w = ∂ℓ/∂b × x. A bias behaves like a weight on a constant input of 1.',
        mistakes: 'Thinking the bias gradient must be multiplied by b. The bias is added, so its local derivative is 1.',
        expect: '−4 (check −3.99).',
        ask: 'Why is the weight’s gradient exactly twice the bias’s? (x = 2.)',
        next: 'The whole neuron backwards, in one picture.',
      },
    },
  }));

  /* 7 ─ the whole neuron backwards (design reference p13) */
  Deck.slide({
    id: 'c49-07', type: 'architecture-diagram', title: 'Follow the gradient through one neuron',
    subtitle: SUB,
    objective: 'Run the complete backward pass through one neuron, multiplying local derivatives from the loss back to the weight.',
    concepts: ['Chain rule', 'Weight and bias gradients'],
    html: `
    <svg viewBox="0 30 1400 410" style="width:100%"></svg>
    <div class="math-md" data-step="6" style="text-align:center;margin-top:0">\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}} = 2(${f(R.yhat)} - ${f(O.y)}) \\times ${f(O.x)} = \\cg{${f(R.dw)}}\\)</div>
    <div class="statement" data-step="7" style="margin-top:14px;font-size:34px">Compute all gradients before changing any parameter.</div>`,
    mount(body) { BP.oneChain(body.querySelector('svg'), { noSubs: true, showLocals: true, localTitle: true, showGrads: [5, 4, 3, 2, 1], backArrow: 1 }); },
    notes: {
      objective: '§14 item 10: backpropagation through one neuron, as the design reference shows it.',
      explain: 'Step 1: the orange arrow — we now walk right to left, starting with ∂ℓ/∂ℓ = 1. Steps 2–5: each box’s gradient is the gradient to its right times the local derivative on the arrow between them: 1 × (−4) = −4; −4 × 1 = −4; −4 × 1 = −4; −4 × 2 = −8. Step 6: the one-line formula. Step 7: the rule for the rest of the course.',
      math: 'The boxes’ gradients: ∂ℓ/∂ℓ = 1, ∂ℓ/∂e = −4, ∂ℓ/∂ŷ = −4, ∂ℓ/∂p = −4, ∂ℓ/∂w = −8. The bias receives the gradient at the Add box: ∂ℓ/∂b = −4.',
      why: 'Step 7 matters because every gradient was computed from the forward values of the SAME parameters. Change w first and the forward values (and so the other gradients) no longer belong together (slide 13).',
      mistakes: 'Moving left to right in the backward pass; adding local derivatives instead of multiplying.',
      expect: '1, −4, −4, −4, −8.',
      whiteboard: 'Copy the five boxes; write the local derivatives under the arrows; walk back multiplying aloud.',
      next: 'The two results as general formulas.',
    },
  });

  /* 8 ─ the formulas, and the error signal δ */
  Deck.slide(T.formula({
    title: 'One neuron, two gradients, one shared signal',
    tex: '\\cg{\\delta} = \\frac{\\partial \\cl{\\ell}}{\\partial z} = 2(\\cy{\\hat y} - \\ct{y}) \\qquad \\frac{\\partial \\cl{\\ell}}{\\partial \\cw{w}} = \\cg{\\delta}\\,\\cx{x} \\qquad \\frac{\\partial \\cl{\\ell}}{\\partial \\cb{b}} = \\cg{\\delta}',
    legend: [
      { tex: '\\cg{\\delta}', meaning: `error signal at the neuron (“delta”): here ${f(R.dl_dz)}` },
      { tex: 'z', meaning: 'weighted sum plus bias, z = wx + b; identity activation: ŷ = z' },
      { tex: '\\cg{\\delta}\\,\\cx{x}', meaning: `weight gradient: ${f(R.dl_dz)} × ${f(O.x)} = ${f(R.dw)}` },
      { tex: '\\cg{\\delta}', meaning: `bias gradient: ${f(R.db)}` },
    ],
    reveal: true,
    spec: {
      id: 'c49-08', objective: 'Express a neuron’s weight and bias gradients through one shared error signal δ.',
      concepts: ['Weight and bias gradients', 'Chain rule'],
      notes: {
        objective: 'Name the shared factor δ, used in every later chapter.',
        explain: 'δ is the gradient that arrives at the neuron’s weighted sum z. The weight gradient multiplies it by the weight’s input; the bias gradient is δ itself.',
        math: 'δ = ∂ℓ/∂z. With identity activation ∂ŷ/∂z = 1, so δ = ∂ℓ/∂ŷ = 2(ŷ − y). With an activation f (Ch 50): δ = ∂ℓ/∂a · f′(z).',
        why: 'Computing δ once and re-using it for every parameter of the neuron is exactly the "sharing" promised in Chapter 46.',
        mistakes: 'Reading δ as a small change (as in "delta-x"). Here δ is a gradient, named by tradition.',
        ask: 'A neuron has three inputs x₁, x₂, x₃. What are its three weight gradients? (δx₁, δx₂, δx₃.)',
        next: 'Weight and bias side by side.',
      },
    },
  }));

  /* 9 ─ weight vs bias (comparison) */
  Deck.slide(T.compare({
    title: 'Weight and bias gradients side by side',
    cols: ['', 'Weight w', 'Bias b'],
    rows: [
      ['Path to the loss', 'multiply → add → error → square', 'add → error → square'],
      ['Local factor at the start', `x = ${f(O.x)}`, '1'],
      ['Gradient', `<b class="c-grad">${f(R.dw)}</b> = δ · x`, `<b class="c-grad">${f(R.db)}</b> = δ`],
      ['Meaning', 'raise w; larger houses blame w more', 'raise b; same push for every house'],
    ],
    reveal: true,
    statement: 'Same error signal, different local factor.',
    spec: {
      id: 'c49-09', objective: 'Compare the backward paths and gradients of a weight and a bias.',
      concepts: ['Weight and bias gradients'],
      notes: {
        explain: 'One row per click. Both gradients are negative, so gradient descent will increase both. The weight’s gradient is scaled by the input.',
        math: '∂ℓ/∂w / ∂ℓ/∂b = x.',
        ask: 'For house #2 of Chapter 01 (x = 10), how would the ratio change? (The weight gradient would be 10× the bias gradient.)',
        next: 'Try it with any numbers.',
      },
    },
  }));

  /* 10 ─ backpropagation calculator (Layout D) */
  Deck.slide({
    id: 'c49-10', type: 'interactive-calculator', tag: 'Try it', title: 'Backpropagation calculator: one neuron',
    objective: 'Change the input, parameters and target of a neuron and watch every forward value and gradient update together.',
    concepts: ['Chain rule', 'Weight and bias gradients'],
    html: `
    <div class="row" style="gap:30px;align-items:center;height:100%">
      <div style="flex:1.75"><svg viewBox="0 30 1400 380" style="width:100%"></svg>
        <div class="row" style="gap:40px;margin-top:14px;justify-content:center">
          <div class="readout"><div class="label">Weight gradient</div><div class="v gw" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Bias gradient</div><div class="v gb" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Loss</div><div class="v ll" style="color:var(--loss-t)"></div></div>
        </div>
        <p class="small muted chk" style="text-align:center;margin-top:8px"></p></div>
      <div class="col card" style="flex:.9">
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const draw = (v) => {
        const r = NN.part07.neuron({ x: v.x, w: v.w, b: v.b, y: v.y, act: 'identity' });
        svg.innerHTML = '';
        BP.oneChain(svg, { noSubs: true, showLocals: true, showGrads: true, values: { w: v.w, p: r.wx, yhat: r.yhat, e: r.error, l: r.loss },
          grads: { w: r.dw, p: r.dl_dz, yhat: r.dl_da, e: r.dl_da, l: 1 }, locals: [v.x, 1, 1, 2 * r.error] });
        body.querySelector('.gw').textContent = f(r.dw); body.querySelector('.gb').textContent = f(r.db); body.querySelector('.ll').textContent = f(r.loss, 3);
        const L = (w, b) => NN.part07.neuron({ x: v.x, w, b, y: v.y }).loss;
        body.querySelector('.chk').textContent = `nudge checks (h = 0.001): ∂ℓ/∂w ≈ ${f(NN.derivative.numeric((w) => L(w, v.b), v.w, 1e-3), 3)}, ∂ℓ/∂b ≈ ${f(NN.derivative.numeric((b) => L(v.w, b), v.b, 1e-3), 3)}`;
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'w', name: 'Weight w', min: -5, max: 8, step: 0.1, value: O.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', min: -10, max: 10, step: 0.1, value: O.b, color: 'bias', decimals: 2 },
        { key: 'x', name: 'Input x', min: 0, max: 5, step: 0.1, value: O.x, color: 'input', decimals: 2, unit: '1,000 sq. ft.' },
        { key: 'y', name: 'Target y', min: 0, max: 20, step: 0.1, value: O.y, color: 'navy', decimals: 2, unit: '₹10 lakh' },
      ], ctx, draw);
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: 'Experiment: the backward pass responds to every forward value.',
      explain: 'Everything is computed by NN.part07.neuron (forward values, local derivatives, gradients) and checked against central differences.',
      experiments: ['Set w = 4: ŷ = 9, the error is 0 and every gradient is 0 — nothing to learn.', 'Set x = 0: the weight gradient vanishes but the bias gradient does not.', 'Set y = 5: ŷ is now too high; both gradients turn positive.', 'Double x: the weight gradient more than doubles (x appears in ŷ and as the local factor).'],
      ask: 'Find a setting where ∂ℓ/∂w is positive but ∂ℓ/∂b is negative. (Impossible with x > 0: they share the sign of δ.)',
      expect: 'Default: −8, −4, loss 4.',
      next: 'Use the gradients: one update.',
    },
  });

  /* 11 ─ parameter update (Layout C) */
  Deck.slide(T.derive({
    title: 'Use the gradients: one update',
    intro: `Gradient descent with learning rate \\(\\eta = ${O.lr}\\). Both updates use the gradients from the same forward pass:`,
    rows: [
      { lhs: '\\cw{w}_{\\text{new}}', rhs: `\\cw{w} - \\eta\\,\\cg{\\dfrac{\\partial \\ell}{\\partial w}} = ${f(O.w)} - ${O.lr} \\times (${f(R.dw)})`, why: 'subtract η × gradient' },
      { lhs: '', rhs: `${f(O.w)} + ${f(-O.lr * R.dw)} = \\cw{${f(O.wNew)}}`, why: 'negative gradient → w goes up' },
      { lhs: '\\cb{b}_{\\text{new}}', rhs: `\\cb{b} - \\eta\\,\\cg{\\dfrac{\\partial \\ell}{\\partial b}} = ${f(O.b)} - ${O.lr} \\times (${f(R.db)})`, why: 'same rule for the bias' },
      { lhs: '', rhs: `${f(O.b)} + ${f(-O.lr * R.db)} = \\cb{${f(O.bNew)}}`, why: 'b goes up' },
    ],
    result: 'Backpropagation found the gradients. The update is a separate step.',
    spec: {
      id: 'c49-11', objective: 'Update a neuron’s weight and bias by gradient descent using the gradients from one backward pass.',
      concepts: ['Parameter update'],
      notes: {
        objective: '§14 item 16 for one neuron.',
        explain: 'w ← w − η ∂ℓ/∂w = 3 − 0.05 × (−8) = 3.4. b ← b − η ∂ℓ/∂b = 1 − 0.05 × (−4) = 1.2. Minus a negative number adds.',
        math: 'η (eta) is the learning rate from Chapter 21. Both updates are computed from gradients that came from the ORIGINAL w = 3, b = 1.',
        mistakes: 'Adding η × gradient (moving uphill). Forgetting the brackets around −8 and writing 3 − 0.4 = 2.6.',
        expect: 'w = 3.4, b = 1.2.',
        ask: 'Which parameter moved further, and why? (w by 0.4, b by 0.2: w’s gradient is twice as large.)',
        next: 'Did it help? Run the forward pass again.',
      },
    },
  }));

  /* 12 ─ new forward pass, old vs new loss */
  Deck.slide({
    id: 'c49-12', type: 'numerical-example', valign: 'center', title: 'New forward pass: the loss falls from 4 to 1',
    objective: 'Run the forward pass with the updated parameters and compare the old and new loss.',
    concepts: ['Parameter update'],
    html: `
    <svg viewBox="0 30 1400 260" style="width:100%"></svg>
    <table class="data" data-step="1" style="margin:34px auto 0;font-size:32px"><tr><th style="text-transform:none"></th><th style="text-transform:none">w</th><th style="text-transform:none">b</th><th style="text-transform:none">Prediction ŷ</th><th style="text-transform:none">Loss ℓ</th></tr>
      <tr><td>Before</td><td>${f(O.w)}</td><td>${f(O.b)}</td><td>${f(R.yhat)}</td><td class="c-loss b">${f(R.loss)}</td></tr>
      <tr><td>After one update</td><td class="c-weight b">${f(O.wNew)}</td><td class="c-bias b">${f(O.bNew)}</td><td class="c-pred b">${f(O.after.yhat)}</td><td class="c-loss b">${f(O.after.loss)}</td></tr></table>
    <div class="statement" data-step="2" style="margin-top:34px">One backward pass, one update: the miss shrinks from 2 to 1.</div>`,
    mount(body) {
      const A = O.after;
      BP.oneChain(body.querySelector('svg'), { values: { w: O.wNew, p: A.wx, yhat: A.yhat, e: A.error, l: A.loss },
        subs: ['w (new)', `p = w·x  (x = ${f(O.x)})`, `ŷ = p + b  (b = ${f(O.bNew)})`, `e = ŷ − y  (y = ${f(O.y)})`, 'ℓ = e²'] });
    },
    notes: {
      objective: '§14 items 17–18 for one neuron.',
      explain: '3.4 × 2 = 6.8; + 1.2 = 8.0; error 8 − 9 = −1; squared, 1. Step 1: the table compares old and new. Step 2: the loss fell by 75%.',
      math: 'New loss 1 = (−1)². The step did not overshoot: ŷ moved from 7 to 8, toward 9. A larger η (0.1) would land exactly on 9 here; even larger would overshoot (Ch 23).',
      ask: 'What would a second update do? (New gradients: ∂ℓ/∂w = 2(8 − 9) × 2 = −4, ∂ℓ/∂b = −2 — smaller steps as we approach the target.)',
      expect: 'ŷ = 8, ℓ = 1.',
      next: 'The most common mistake in this step.',
    },
  });

  /* 13 ─ common mistake: gradients from mixed parameters */
  Deck.slide({
    id: 'c49-13', valign: 'center', type: 'misconception', tag: 'Common mistake', title: 'Update one parameter, then compute the next gradient?',
    objective: 'See that computing a gradient after another parameter was already updated gives a different, wrong gradient.',
    concepts: ['Parameter update'],
    html: `
    <div class="row" style="gap:60px">
      <div class="col myth"><div class="label">Wrong order</div>
        <div class="math-sm" style="line-height:2">
          <div>1. update w first: \\(\\cw{w}: ${f(O.w)} \\to ${f(O.wNew)}\\)</div>
          <div>2. new \\(\\cy{\\hat y} = ${f(O.wNew)} \\times ${f(O.x)} + ${f(O.b)} = ${f(C.wrong.yhat)}\\)</div>
          <div>3. \\(\\dfrac{\\partial \\ell}{\\partial b} = 2(${f(C.wrong.yhat)} - ${f(O.y)}) = \\cl{${f(C.wrong.db)}}\\)</div></div></div>
      <div class="col fact" data-step="1"><div class="label">Right order</div>
        <div class="math-sm" style="line-height:2">
          <div>1. one forward pass: \\(\\cy{\\hat y} = ${f(R.yhat)}\\)</div>
          <div>2. \\(\\dfrac{\\partial \\ell}{\\partial w} = ${f(R.dw)},\\; \\dfrac{\\partial \\ell}{\\partial b} = \\cy{${f(R.db)}}\\)</div>
          <div>3. then update w and b together</div></div></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">All gradients come from one forward pass with the original parameters.</div>`,
    notes: {
      objective: 'Make "compute all gradients first" concrete with numbers.',
      explain: 'Left: updating w first changes ŷ to 7.8, so the bias gradient becomes −2.4 instead of −4 — a gradient of a different point. Right: one forward pass, all gradients, then all updates.',
      why: 'Gradient descent moves all parameters together along the gradient measured at ONE point. Mixing points is not gradient descent; in networks it also corrupts the hidden-layer gradients (Ch 52).',
      math: 'Correct: θ_new = θ − η ∇ℓ(θ), with the whole gradient evaluated at the old θ.',
      mistakes: 'Writing code that updates each weight as soon as its gradient is known, inside the backward loop.',
      ask: 'Is −2.4 "wrong" mathematically? (It is the correct gradient at w = 3.4, b = 1 — but that is not the point we started from.)',
      next: 'Check yourself on Ravi’s house #2.',
    },
  });

  /* 14 ─ knowledge check */
  const RV = C.ravi;
  Deck.slide(T.check({
    question: `Ravi’s house #2 in Chapter 1’s units: size \\(x = ${RV.x}\\) (hundred sq. ft.), price \\(y = ${RV.y}\\) (₹ lakh). A neuron has \\(w = ${RV.w},\\ b = ${RV.b}\\) (identity). Find \\(\\hat y\\), \\(\\ell\\), \\(\\partial\\ell/\\partial w\\) and \\(\\partial\\ell/\\partial b\\).`,
    answer: `\\(\\hat y = ${RV.w} \\times ${RV.x} + ${RV.b} = \\mathbf{${f(RV.r.yhat)}}\\)<br>\\(\\ell = (${f(RV.r.yhat)} - ${RV.y})^2 = \\mathbf{${f(RV.r.loss)}}\\)<br>\\(\\delta = 2(${f(RV.r.yhat)} - ${RV.y}) = ${f(RV.r.dl_dz)}\\)<br>\\(\\partial\\ell/\\partial w = \\delta x = ${f(RV.r.dl_dz)} \\times ${RV.x} = \\mathbf{${f(RV.r.dw)}}\\)<br>\\(\\partial\\ell/\\partial b = \\delta = \\mathbf{${f(RV.r.db)}}\\)`,
    spec: {
      id: 'c49-14', objective: 'Compute the forward pass, loss and both gradients of a neuron for a new example.',
      notes: {
        explain: 'Chapter 01’s units: size in 100 sq. ft., price in ₹ lakh. Same procedure, bigger numbers.',
        expect: 'ŷ = 24, ℓ = 36, δ = −12, ∂ℓ/∂w = −120, ∂ℓ/∂b = −12.',
        mistakes: 'Forgetting to multiply by x for the weight. Note how large the weight gradient is when x is large — one reason inputs are scaled (Ch 59).',
        next: 'A tempting misreading of a gradient.',
      },
    },
  }));

  /* 15 ─ misconception: gradient value ≠ step */
  Deck.slide(T.misconception({
    title: 'What does ∂ℓ/∂w = −8 tell us?',
    myth: 'w should change by −8 (become 3 − 8 = −5).',
    fact: 'The gradient is a <b>slope</b>: its sign gives the direction (negative → increase w), its size the sensitivity. The step is η × gradient.',
    why: `With η = ${O.lr}: Δw = −${O.lr} × (${f(R.dw)}) = +${f(-O.lr * R.dw)}. A step of −8 would send ŷ to −9 and the loss to 324.`,
    spec: {
      id: 'c49-15', objective: 'Distinguish a gradient (slope) from a parameter step (η × gradient).',
      notes: {
        explain: 'Belief, fact, consequence. The gradient answers "if w moves a tiny bit, how fast does ℓ move?", not "how far should w move?".',
        math: 'w = −5 gives ŷ = −10 + 1 = −9, ℓ = (−9 − 9)² = 324.',
        ask: 'Who decides the step size? (The optimizer, through η — Part 8.)',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 16 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['how wrong, in which direction', 'error signal δ = ∂ℓ/∂z', '\\(\\delta = 2(\\hat y - y)\\)', 'c-grad', 'this chapter'],
      ['blame on the weight', 'weight gradient', '\\(\\partial\\ell/\\partial w = \\delta x\\)', 'c-grad', 'this chapter'],
      ['blame on the bias', 'bias gradient', '\\(\\partial\\ell/\\partial b = \\delta\\)', 'c-grad', 'this chapter'],
      ['walk back from the loss', 'backpropagation', '←', 'c-grad', 'Chapter 46'],
      ['take a small step downhill', 'parameter update', '\\(\\theta \\leftarrow \\theta - \\eta\\, \\partial\\ell/\\partial\\theta\\)', '', 'Chapter 21'],
    ],
    spec: {
      id: 'c49-16', objective: 'Map story words to the terms and formulas of one-neuron backpropagation.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 49 in four takeaways',
    lines: [
      { h: 'Start at the loss', d: `∂ℓ/∂ŷ = 2(ŷ − y) = ${f(R.dl_da)}`, c: 'loss' },
      { h: 'Weight: δ × input', d: `${f(R.dl_dz)} × ${f(O.x)} = ${f(R.dw)}`, c: 'weight' },
      { h: 'Bias: δ', d: `${f(R.db)}`, c: 'bias' },
      { h: 'Gradients first, then update', d: `loss ${f(R.loss)} → ${f(O.after.loss)}`, c: 'pred' },
    ],
    next: { num: 50, title: 'Backpropagation through activation functions', text: 'Add an activation between z and the prediction: one more local derivative in the chain — and it can switch the gradient off.' },
    spec: {
      id: 'c49-17', objective: 'Consolidate the chapter and preview Chapter 50.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Where in the chain would an activation function go?" (Between z and ŷ.)', next: 'Chapter 50.' },
    },
  }));
})();
