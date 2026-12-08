/* ===========================================================
   Chapter 28 — Step activation and the perceptron     (Part 5 · CORE)
   Story: Ravi's manager asks a yes/no question — will a listing sell within 30 days?
   A threshold on a weighted sum (the perceptron) answers it with a straight decision boundary;
   the perceptron rule learns one; the step's zero derivative blocks gradient descent.
   Numbers: NN.ex.p05.ch28 (SYNTHETIC labelled data, seed 2805).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch28, S = NN.scalar, A = NN.activation, C = Plot.C, P = NN.part05, f2 = P5.f2;
  const ROWS = E.rows, DATA = E.data, HW = E.hand.w, HB = E.hand.b, N = ROWS.length;
  const soldGraph = (svg, box) => Plot.graph(svg, { x: [0, 30], y: [0, 90], box: box || [100, 50, 650, 400], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 15, 30, 45, 60, 75, 90], xlabel: 'Size x₁ (100 sq. ft.)', ylabel: 'Asking price x₂ (₹ lakh)' });
  const pts = (G, layer, r) => ROWS.forEach((h) => P5.classPt(G, h.size, h.price, h.sold, layer, r || 9));
  const leg = (svg, extra) => P5.legend(svg, 105, 16, [{ kind: 'one', label: 'sold in 30 days (1)' }, { kind: 'zero', label: 'not sold (0)' }].concat(extra || []), 20);
  const [HA, HBo] = E.houses, [OA, OB] = E.housesOut;
  const syn = 'Synthetic teaching data (seed 2805): a house “sold” when its price is below ₹(2 × size + 10) lakh.';

  Deck.chapter({ id: 'c28', part: 5, num: 28, title: 'Step activation and the perceptron', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 28, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'Step activation and the perceptron', questionStep: 1,
    question: 'Ravi’s manager wants a yes or no: will this house sell within 30 days?',
    spec: {
      id: 'c28-01', objective: 'Pose the chapter question: how can a neuron give a yes/no answer?',
      notes: {
        explain: 'So far the neuron has output a number (a price). Now the target is a category: sold within 30 days (1) or not (0). Chapter 02 called this classification.',
        ask: '"What would make a house sell fast?"',
        expect: 'A low price for its size. We will build exactly that rule into a neuron.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Threshold a score', d: 'yes when z ≥ 0, no otherwise', c: 'act' },
      { h: 'Compute a perceptron', d: 'weighted sum, then a step', c: 'weight' },
      { h: 'Draw its boundary', d: 'always a straight line', c: 'pred' },
      { h: 'See why steps cannot learn by gradient', d: 'the slope is 0 wherever it exists', c: 'grad' },
    ],
    spec: {
      id: 'c28-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 27: z = w·x + b, a = f(z). Ch 26: one neuron draws a straight boundary.', next: 'Ravi’s labelled houses.' },
    },
  }));

  /* 3 ─ problem: the labelled data */
  Deck.slide({
    id: 'c28-03', type: 'problem-statement', scene: 'Scene 1', title: 'Which listings sold within 30 days?',
    subtitle: `${N} past listings: size, asking price and the outcome.`,
    objective: 'Read a two-feature classification dataset with a 0/1 target.',
    concepts: ['Binary decision'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Cheap for their size → <b>sold</b>.</p>
        <p class="lead" data-step="2">Expensive for their size → <b>not sold</b>.</p>
        <div class="statement" data-step="3" style="margin-top:30px">The answer is 1 or 0, not a price.</div>
        <p class="note" style="margin-top:20px">${syn}</p>
      </div>
    </div>`,
    mount(body) { const svg = body.querySelector('svg'), G = soldGraph(svg); pts(G, G.plot); leg(svg); },
    notes: {
      objective: 'Meet the classification data.',
      explain: `Each point is one past listing: x₁ = size, x₂ = asking price. Filled dots sold within 30 days (target y = 1), hollow squares did not (y = 0). Shapes, not only colour, carry the class. ${E.rows.filter((r) => r.sold).length} of ${N} sold.`,
      why: 'Same features as before, new kind of target. A price-predicting neuron outputs any number; we need 0 or 1.',
      math: 'Target y ∈ {0, 1}. The data are synthetic: labelled by the rule price < 2·size + 10, with a margin so a straight line separates them.',
      ask: 'Can you see a line that separates the dots from the squares?',
      expect: 'Yes — roughly price = 2·size + 10.',
      next: 'Turn that line into a decision.',
    },
  });

  /* 4 ─ threshold idea */
  Deck.slide(T.concept({
    title: 'A score and a threshold',
    hero: `<div style="width:100%">
      ${T.compose({ terms: [{ lbl: 'Score z', val: `2·x₁ − x₂ + 10`, c: 'z' }, { lbl: 'Decision', val: 'z ≥ 0 ?', c: 'a', step: 1 }], ops: ['→'] }).replace(/font-size:124px/g, '')}
      </div>
      <style>[data-id="c28-04"] .expr .val{font-size:84px}</style>`,
    line: 'x₁ = size, x₂ = asking price. Ravi’s fair price is 2·x₁ + 10, so z ≥ 0 means “asking at or below fair”: say <b>yes (1)</b>. Otherwise <b>no (0)</b>.', lineStep: 2,
    takeaway: 'A threshold turns a number into a yes/no decision.', takeawayStep: 3,
    spec: {
      id: 'c28-04', objective: 'Explain a threshold decision: compute a score, answer yes when it is at least 0.',
      concepts: ['Threshold', 'Binary decision'],
      notes: {
        objective: 'The idea before the function.',
        explain: 'Ravi’s fair price is 2·size + 10. The score z = 2·size − price + 10 measures how far the asking price sits BELOW the fair price. Step 1: decide yes when z ≥ 0. Step 2: read it aloud.',
        math: 'z = w₁x₁ + w₂x₂ + b with w₁ = 2, w₂ = −1, b = 10: exactly a neuron’s weighted sum. The threshold is at 0 because the bias already absorbs any other cut-off.',
        ask: 'Why is the weight on price negative? (A higher price should make "sold" less likely.)',
        next: 'The function that applies the threshold.',
      },
    },
  }));

  /* 5 ─ step function table */
  Deck.slide({
    id: 'c28-05', type: 'data-table', title: 'The step function',
    objective: 'Evaluate the step function at a few inputs, including z = 0.',
    concepts: ['Step function'],
    html: `
    <div class="row" style="gap:90px;align-items:center">
      <div class="col"><table class="data" style="width:100%;font-size:34px"><tr><th>Input z</th><th>step(z)</th></tr>
        ${E.stepTable.map((z, i) => `<tr data-step="${i + 1}"><td>${S.fmt(z)}</td><td class="c-act b">${A.step.f(z)}</td></tr>`).join('')}</table></div>
      <div class="col">
        <div class="math-lg" data-step="${E.stepTable.length + 1}">\\(\\operatorname{\\ca{step}}(z) = \\begin{cases} 1 & z \\ge 0 \\\\ 0 & z < 0 \\end{cases}\\)</div>
        <div class="statement" data-step="${E.stepTable.length + 2}" style="margin-top:40px">Only the sign of z matters, not its size.</div>
      </div>
    </div>`,
    notes: {
      objective: 'The step function by hand.',
      explain: 'Ask for each output before revealing. z = 0 belongs to the "1" side in this course (and in NN.activation.step); some books put it on the 0 side — a convention.',
      math: 'step(z) = 1 if z ≥ 0, 0 if z < 0. Also called the Heaviside or threshold function. Range: {0, 1} — two values only.',
      mistakes: 'Thinking step(0.5) = 0.5. The output is always exactly 0 or 1.',
      ask: 'step(−0.001)? step(1000)? (0; 1.)',
      next: 'Its graph — and its derivative.',
    },
  });

  /* 6 ─ graph pair */
  Deck.slide({
    id: 'c28-06', type: 'graph-exploration', title: 'The step function and its derivative',
    subtitle: 'Left: the output for each z. Right: its slope. Open circle = value not taken; filled = value taken.',
    objective: 'Read the step’s jump at z = 0 and its derivative: 0 everywhere else, undefined at the jump.',
    concepts: ['Step function', 'Zero derivative almost everywhere'],
    html: `${P5.pairHtml()}<div class="statement" data-step="1" style="margin-top:4px">Flat on both sides, a jump at 0: the slope is 0 wherever it exists.</div>`,
    mount(body) {
      const { Gf } = P5.pairMount(body, 'step');
      Plot.el('text', { x: Gf.sx(0) + 16, y: Gf.sy(1) - 16, 'font-size': 22, fill: '#2B2F36', text: 'step(0) = 1' }, Gf.plot);
    },
    notes: {
      objective: 'The reference pattern applied to the step.',
      explain: 'Left: 0 for negative z, 1 from z = 0 on. The filled circle at (0, 1) shows which value z = 0 takes; the open circle at (0, 0) shows the value approached from the left. Right: the slope is 0 on both flat pieces; at z = 0 the function jumps, so no derivative exists (open circle).',
      math: 'For z ≠ 0: f′(z) = 0. At z = 0 the step is discontinuous, so it has no derivative there — not even an infinite one in the ordinary sense. NN.activation.step.df returns 0 everywhere as a convention; that does NOT make the step differentiable at 0 (MATHEMATICS-STANDARDS).',
      why: 'A slope of 0 means: nudge z a little and the output does not change. Gradient descent needs exactly that information — and gets nothing.',
      ask: 'If f′ = 0, what is the factor f′(z) in ∂ℓ/∂w = 2(ŷ − y)·f′(z)·x (Ch 27)? (0 — no update.)',
      next: 'Put the step inside a neuron: the perceptron.',
    },
  });

  /* 7 ─ the perceptron architecture */
  Deck.slide({
    id: 'c28-07', type: 'architecture-diagram', valign: 'center', title: 'The perceptron: a neuron with a step',
    subtitle: 'Rosenblatt, 1958 — the first trainable artificial neuron.',
    objective: 'Identify the parts of a perceptron: inputs, weights, bias, weighted sum and step activation.',
    concepts: ['Perceptron'],
    html: `<svg viewBox="0 0 1400 360" style="width:100%"></svg>
      <div class="math-md" data-step="2" style="text-align:center;margin-top:22px">\\(\\cy{\\hat y} = \\operatorname{\\ca{step}}(\\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cb{b})\\)</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      Plot.flow(svg, {
        nodes: [
          { id: 'x1', x: 130, y: 90, w: 220, h: 92, label: 'x₁ = size', color: 'input' },
          { id: 'x2', x: 130, y: 270, w: 220, h: 92, label: 'x₂ = price', color: 'input' },
          { id: 's', x: 600, y: 180, w: 280, h: 110, label: 'weighted sum z', sub: `w₁x₁ + w₂x₂ + b, b = ${HB}`, color: 'op' },
          { id: 'f', x: 950, y: 180, w: 200, h: 110, label: 'step', sub: 'activation', color: 'act', step: 1 },
          { id: 'y', x: 1270, y: 180, w: 200, h: 110, label: 'ŷ ∈ {0, 1}', color: 'pred', step: 1 },
        ],
        edges: [
          { from: 'x1', to: 's', label: `w₁ = ${HW[0]}`, lx: 360, ly: 108 },
          { from: 'x2', to: 's', label: `w₂ = ${S.fmt(HW[1])}`, lx: 360, ly: 290 },
          { from: 's', to: 'f', step: 1 }, { from: 'f', to: 'y', step: 1 },
        ],
      });
      svg.querySelectorAll('text').forEach((t) => { if (/^w/.test(t.textContent)) { t.setAttribute('font-size', 26); t.setAttribute('fill', C.weight[0]); } });
    },
    notes: {
      objective: 'Name the perceptron.',
      explain: 'Same neuron as always — inputs times weights, plus bias — with the step as activation (step 1). Step 2: the whole perceptron in one formula.',
      why: 'Historically the first neuron model that learned from examples (Frank Rosenblatt, 1958). Its limits (Ch 35) shaped the field for decades.',
      math: 'ŷ = step(w·x + b) = step(w₁x₁ + w₂x₂ + b). Weights here: w₁ = 2, w₂ = −1, b = 10 (hand-chosen; learning comes later).',
      next: 'Run two houses through it.',
    },
  });

  /* 8 ─ manual calculation */
  Deck.slide(T.derive({
    title: 'Two houses through the perceptron',
    intro: `\\(\\cw{w_1} = ${HW[0]},\\ \\cw{w_2} = ${S.fmt(HW[1])},\\ \\cb{b} = ${HB}\\). House A: size ${HA.size}, ₹${HA.price} lakh. House B: size ${HBo.size}, ₹${HBo.price} lakh.`,
    rows: [
      { lhs: 'z_A', rhs: `\\cw{${HW[0]}} \\cdot \\cx{${HA.size}} + (\\cw{${S.fmt(HW[1])}}) \\cdot \\cx{${HA.price}} \\cb{+ ${HB}} = ${OA.products[0]} - ${-OA.products[1]} + ${HB} = ${OA.z}`, why: 'house A score' },
      { lhs: '\\cy{\\hat y_A}', rhs: `\\operatorname{\\ca{step}}(${OA.z}) = \\cy{${OA.yhat}}`, why: 'z ≥ 0: sold' },
      { lhs: 'z_B', rhs: `\\cw{${HW[0]}} \\cdot \\cx{${HBo.size}} + (\\cw{${S.fmt(HW[1])}}) \\cdot \\cx{${HBo.price}} \\cb{+ ${HB}} = ${OB.products[0]} - ${-OB.products[1]} + ${HB} = ${S.fmt(OB.z)}`, why: 'house B score' },
      { lhs: '\\cy{\\hat y_B}', rhs: `\\operatorname{\\ca{step}}(${S.fmt(OB.z)}) = \\cy{${OB.yhat}}`, why: 'z < 0: not sold' },
    ],
    result: 'Same size, different price, opposite decision.',
    spec: {
      id: 'c28-08', objective: 'Compute a perceptron’s decision for two houses by hand.',
      concepts: ['Perceptron', 'Binary decision'],
      notes: {
        objective: 'Two complete hand calculations.',
        explain: `House A: z = 30 − 35 + 10 = ${OA.z} → 1. House B: z = 30 − 48 + 10 = ${OB.z} → 0.`,
        mistakes: 'Dropping the sign of w₂: 30 + 35 + 10 = 75. Bracket the negative weight.',
        expect: `${OA.z} → 1; ${OB.z} → 0.`,
        ask: 'At what price would house A (size 15) be exactly on the threshold? (z = 0 → price = 40.)',
        next: 'Where is z = 0 for every size? The decision boundary.',
      },
    },
  }));

  /* 9 ─ decision boundary */
  Deck.slide({
    id: 'c28-09', type: 'graph-exploration', title: 'The decision boundary is a straight line',
    objective: 'Derive the decision boundary z = 0 and see that it is a straight line separating the classes.',
    concepts: ['Linear decision boundary'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cw{${HW[0]}}\\cx{x_1} - \\cx{x_2} \\cb{+ ${HB}} = 0\\)</div>
        <div class="math-md" data-step="1" style="margin-top:14px">\\(\\text{so}\\ \\ \\cx{x_2} = \\cw{${HW[0]}}\\cx{x_1} \\cb{+ ${HB}}\\)</div>
        <p class="lead" data-step="2" style="margin-top:22px">Green side: \\(z \\ge 0\\), predict sold. <b class="c-pred">${E.handCorrect} of ${N}</b> correct.</p>
        <div class="statement" data-step="3" style="margin-top:22px">One perceptron, one straight cut.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = soldGraph(svg);
      const g = Plot.el('g', { 'data-step': 1 }, G.plot);
      Plot.el('path', { d: P5.halfPlane(G, HW, HB), fill: C.pred[1] }, g); P5.boundary(G, HW, HB, {}, g);
      pts(G, G.plot); leg(svg, [{ kind: 'line', color: C.pred[0], label: 'z = 0', step: 1 }]);
    },
    notes: {
      objective: 'From a formula to a picture.',
      explain: 'Set z = 0 and solve for price: price = 2·size + 10. Every house on the line scores exactly 0; above it z < 0 (no); below it z > 0 (yes, shaded).',
      math: 'In general w₁x₁ + w₂x₂ + b = 0 ⇔ x₂ = −(w₁/w₂)x₁ − b/w₂ (for w₂ ≠ 0): slope −w₁/w₂ = 2, intercept −b/w₂ = 10. The weights set the tilt, the bias shifts it — exactly as in Chapter 08.',
      why: 'This is the precise meaning of "one neuron draws one straight cut" (Ch 26).',
      expect: `${E.handCorrect}/${N} correct: the classes are linearly separable.`,
      next: 'Move the line yourself.',
    },
  });

  /* 10 ─ interactive boundary */
  Deck.slide({
    id: 'c28-10', type: 'interactive-calculator', tag: 'Try it', title: 'Perceptron decision boundary',
    objective: 'Explore how each weight and the bias tilt and shift the decision boundary and change the accuracy.',
    concepts: ['Linear decision boundary', 'Perceptron'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.3"><svg viewBox="0 0 790 610" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="math-sm eqn" style="margin:8px 0 4px;font-size:30px"></div>
        <div class="readout"><div class="label">Houses classified correctly</div><div class="v acc"></div></div>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = soldGraph(svg, [100, 50, 650, 420]);
      const shade = Plot.el('path', { fill: C.pred[1] }, G.plot), lineG = G.layer(), gp = G.layer();
      leg(svg, [{ kind: 'line', color: C.pred[0], label: 'z = 0' }]);
      const lr = Plot.el('g', {}, svg);
      Plot.el('circle', { cx: 116, cy: 584, r: 11, fill: 'none', stroke: C.loss[0], 'stroke-width': 3 }, lr);
      Plot.el('text', { x: 136, y: 591, 'font-size': 20, fill: '#2B2F36', text: 'red ring = wrong answer' }, lr);
      Plot.el('rect', { x: 400, y: 575, width: 18, height: 18, rx: 3, fill: C.pred[1], stroke: C.pred[0] }, lr);
      Plot.el('text', { x: 426, y: 591, 'font-size': 20, fill: '#2B2F36', text: 'shaded: predicts sold (z ≥ 0)' }, lr);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w1', name: 'Weight on size <i>w</i>₁', min: -1, max: 4, step: 0.1, value: 1, color: 'weight' },
        { key: 'w2', name: 'Weight on price <i>w</i>₂', min: -2, max: 1, step: 0.1, value: -1, color: 'weight' },
        { key: 'b', name: 'Bias <i>b</i>', min: -30, max: 40, step: 1, value: 10, color: 'bias' },
      ], ctx, ({ w1, w2, b }) => {
        const w = [w1, w2];
        shade.setAttribute('d', P5.halfPlane(G, w, b));
        lineG.innerHTML = ''; P5.boundary(G, w, b, {}, lineG);
        gp.innerHTML = '';
        ROWS.forEach((h, i) => {
          const ok = P.perceptron(w, b, DATA[i].x).yhat === h.sold;
          P5.classPt(G, h.size, h.price, h.sold, gp, 9);
          if (!ok) Plot.el('circle', { cx: G.sx(h.size), cy: G.sy(h.price), r: 17, fill: 'none', stroke: C.loss[0], 'stroke-width': 3 }, gp);
        });
        const n = P.perceptronCorrect(w, b, DATA);
        Deck.tex(body.querySelector('.eqn'), `z = \\cw{${f2(w1)}}\\cx{x_1} ${w2 < 0 ? '-' : '+'} \\cw{${f2(Math.abs(w2))}}\\cx{x_2} \\cb{${S.fmtTerm(b, 2)}}`);
        const acc = body.querySelector('.acc'); acc.textContent = `${n} of ${N}`; acc.className = 'v acc ' + (n === N ? 'c-pred' : 'c-loss');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Hands-on: the weights and bias ARE the boundary.',
      explain: 'Green region: z ≥ 0 (predict sold). Red rings mark misclassified houses. Every number comes from NN.part05.perceptron.',
      experiments: [`Start (1, −1, 10): boundary price = size + 10; ${P.perceptronCorrect([1, -1], 10, DATA)} of ${N} correct.`, `Set w₁ = 2: ${E.handCorrect} of ${N} — the hand-chosen perceptron.`, 'Then change b to 0: the line drops by 10; several sold houses fall on the wrong side.', 'Set w₂ = +1: the "sold" region flips to expensive houses — nonsense.', 'Set w₁ = 4, w₂ = −2, b = 20: the same line as (2, −1, 10)! Scaling all three does not change the boundary.'],
      ask: 'Why does (4, −2, 20) give the same boundary? (z is doubled; its sign is unchanged.)',
      next: 'Can the machine find good weights itself?',
    },
  });

  /* 11 ─ perceptron learning rule */
  const s11 = T.formula({
    title: 'The perceptron learning rule',
    tex: `\\cw{\\mathbf{w}} \\leftarrow \\cw{\\mathbf{w}} + \\eta\\,(\\ct{y} - \\cy{\\hat y})\\,\\cx{\\mathbf{x}} \\qquad \\cb{b} \\leftarrow \\cb{b} + \\eta\\,(\\ct{y} - \\cy{\\hat y})`,
    legend: [
      { tex: '\\ct{y} - \\cy{\\hat y} = 0', meaning: 'correct answer: nothing changes' },
      { tex: '\\ct{y} - \\cy{\\hat y} = +1', meaning: 'missed a sale: add \\(\\eta\\,\\cx{\\mathbf{x}}\\), raising z for this house' },
      { tex: '\\ct{y} - \\cy{\\hat y} = -1', meaning: 'false alarm: subtract \\(\\eta\\,\\cx{\\mathbf{x}}\\), lowering z' },
      { tex: '\\eta', meaning: 'learning rate: the size of each nudge' },
    ],
    reveal: true,
    spec: {
      id: 'c28-11', objective: 'State the perceptron learning rule and interpret its three cases.',
      concepts: ['Perceptron learning intuition'],
      notes: {
        objective: 'Learning without derivatives.',
        explain: 'Visit houses one at a time. When the perceptron is wrong, move the weights toward the correct answer for that house. One legend row per click.',
        math: 'If y = 1 and ŷ = 0, then z was negative. After the update z changes by η(‖x‖² + 1) > 0, so it moves toward the correct side. Rosenblatt’s convergence theorem: if a separating line exists, this rule finds one in a finite number of mistakes.',
        why: 'It works only because the error y − ŷ is used directly — not a gradient. Gradient descent would need the step’s derivative, which is 0.',
        mistakes: 'Updating on correct answers. When y = ŷ the factor is 0, so nothing moves.',
        next: 'Watch one pass over Ravi’s data.',
      },
    },
  });
  s11.html += '<style>[data-id="c28-11"] td.math-md{white-space:nowrap;width:auto!important;padding-right:28px}</style>';
  Deck.slide(s11);

  /* 12 ─ player: one epoch */
  const EP = E.epoch.steps, L0 = E.learn;
  Deck.slide({
    id: 'c28-12', type: 'animation', title: 'One pass of the perceptron rule',
    subtitle: `First guess: w = (${L0.w.map((v) => S.fmt(v)).join(', ')}), b = ${L0.b} (it leaves out the +10). Learning rate η = ${L0.eta}.`,
    objective: 'Follow the perceptron rule house by house and see the boundary move only on mistakes.',
    concepts: ['Perceptron learning intuition'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.25"><svg viewBox="0 0 790 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="pl"></div>
        <div class="calc-steps now" style="font-size:26px;line-height:1.55;margin-top:16px;min-height:220px"></div>
        <div class="readout" style="margin-top:8px"><div class="label">Correct with current weights</div><div class="v acc"></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 90], box: [100, 46, 650, 360], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 15, 30, 45, 60, 75, 90], xlabel: 'Size x₁ (100 sq. ft.)', ylabel: 'Price x₂ (₹ lakh)' });
      const shade = Plot.el('path', { fill: C.pred[1] }, G.plot), lineG = G.layer(), gp = G.layer(), hl = G.layer();
      pts(G, gp);
      P5.legend(svg, 105, 16, [{ kind: 'one', label: 'sold (y = 1)' }, { kind: 'zero', label: 'not sold (y = 0)' }, { kind: 'line', color: C.pred[0], label: 'boundary' }], 20);
      const lr = Plot.el('g', {}, svg);
      Plot.el('circle', { cx: 116, cy: 500, r: 11, fill: 'none', stroke: C.bias[0], 'stroke-width': 3 }, lr);
      Plot.el('text', { x: 136, y: 507, 'font-size': 20, fill: '#2B2F36', text: 'house being visited' }, lr);
      Plot.el('circle', { cx: 356, cy: 500, r: 11, fill: 'none', stroke: C.loss[0], 'stroke-width': 3 }, lr);
      Plot.el('text', { x: 376, y: 507, 'font-size': 20, fill: '#2B2F36', text: '… and it was a mistake' }, lr);
      UI.player(body.querySelector('.pl'), EP.length, (k) => {
        const w = k ? EP[k - 1].wNew : L0.w, b = k ? EP[k - 1].bNew : L0.b;
        shade.setAttribute('d', P5.halfPlane(G, w, b)); lineG.innerHTML = ''; P5.boundary(G, w, b, {}, lineG);
        hl.innerHTML = '';
        const now = body.querySelector('.now');
        if (!k) now.innerHTML = `w = (${f2(w[0])}, ${f2(w[1])}), b = ${f2(b)}<br><span class="muted">Press Next to visit house 1.</span>`;
        else {
          const s = EP[k - 1];
          Plot.el('circle', { cx: G.sx(s.x[0]), cy: G.sy(s.x[1]), r: 18, fill: 'none', stroke: s.err ? C.loss[0] : C.bias[0], 'stroke-width': 4 }, hl);
          now.innerHTML = `House ${k}: size ${S.fmt(s.x[0])}, ₹${S.fmt(s.x[1])} lakh<br>actual y = ${s.y}<br>score z = ${S.fmt(s.z, 3)} → ŷ = ${s.yhat}` +
            (s.err ? `<br><b class="c-loss">Wrong</b>: w ← w + ${s.eta || L0.eta}·(${s.err})·x<br>w = (${S.fmt(s.wNew[0], 4)}, ${S.fmt(s.wNew[1], 4)}), b = ${S.fmt(s.bNew, 3)}` : '<br><b class="c-pred">Correct</b>: no change');
        }
        const acc = body.querySelector('.acc'); const n = P.perceptronCorrect(w, b, DATA); acc.textContent = `${n} of ${N}`; acc.className = 'v acc ' + (n === N ? 'c-pred' : 'c-loss');
      }, ctx);
    },
    notes: {
      objective: 'See learning happen, one exact operation per click.',
      explain: `The houses are visited in table order. Only ${EP.filter((s) => s.err).length} of the ${EP.length} visits are mistakes (houses ${EP.filter((s) => s.err).map((s) => s.i + 1).join(' and ')}); only those move the line. Accuracy: ${E.learnBefore}/${N} before, ${E.learnAfter}/${N} after one pass.`,
      math: `First mistake, house ${EP.find((s) => s.err).i + 1}: x = (25.9, 52.6), z = 2·25.9 − 52.6 + 0 = −0.8 → ŷ = 0 but y = 1. Update: w₁ = 2 + 0.002·25.9 = 2.0518, w₂ = −1 + 0.002·52.6 = −0.8948, b = 0 + 0.002 = 0.002.`,
      why: 'A tiny η is needed because the inputs are large (prices ~50). Chapter 59 (feature scaling) fixes this properly.',
      mistakes: 'Expecting the line to move at every house.',
      ask: 'Why did the line rotate upward after the first mistake? (A sold house lay above it; the update raised z for houses like it.)',
      next: 'What the step cannot tell us.',
    },
  });

  /* 13 ─ limits of hard thresholds */
  const [CA, CB] = E.confidence, [QA, QB] = E.confidenceOut;
  Deck.slide({
    id: 'c28-13', type: 'comparison-table', title: 'A hard threshold hides confidence',
    objective: 'Recognise that the step gives identical answers for barely-positive and strongly-positive scores.',
    concepts: ['Limits of hard thresholds'],
    html: `
    <div class="row" style="gap:56px">
      <div class="col card"><div class="label">House C · size ${CA.size}, ₹${CA.price} lakh</div>
        <div class="math-md">\\(z = ${S.fmt(QA.z, 1)} \\;\\to\\; \\cy{\\hat y = ${QA.yhat}}\\)</div><p class="small muted" style="margin-top:10px">₹0.1 lakh below the fair price.</p></div>
      <div class="col card" data-step="1"><div class="label">House D · size ${CB.size}, ₹${CB.price} lakh</div>
        <div class="math-md">\\(z = ${S.fmt(QB.z)} \\;\\to\\; \\cy{\\hat y = ${QB.yhat}}\\)</div><p class="small muted" style="margin-top:10px">A bargain: ₹40 lakh below.</p></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">Same answer, very different certainty. We want “how likely?”</div>`,
    notes: {
      objective: 'Motivate a graded output (Ch 29).',
      explain: `z = 2·20 − 49.9 + 10 = ${S.fmt(QA.z, 1)} and z = 2·20 − 10 + 10 = ${QB.z}. Both become 1. A tiny change in price (₹0.2 lakh) would flip house C to 0.`,
      why: 'Decisions near the boundary are fragile, and the step cannot express doubt. A smooth activation would say "0.52" for C and "≈ 1" for D.',
      ask: 'Which house would you bet on?',
      next: 'The deeper problem: learning by gradient.',
    },
  });

  /* 14 ─ zero derivative: the staircase */
  const SC = E.staircase;
  Deck.slide({
    id: 'c28-14', type: 'graph-exploration', title: 'Gradient descent sees a flat staircase',
    subtitle: `Mistakes on the ${N} houses as the bias b changes (w fixed at (2, −1)).`,
    objective: 'Explain why the step function blocks gradient descent: the error is flat almost everywhere.',
    concepts: ['Zero derivative almost everywhere'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">On each flat step the slope is <b class="c-grad">0</b>.</p>
        <p class="lead" data-step="2">At each jump there is no slope at all.</p>
        <div class="statement" data-step="3" style="margin-top:26px">No slope, no direction: gradient descent cannot move.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-20, 40], y: [0, 10], box: [100, 40, 650, 390], xticks: [-20, -10, 0, 10, 20, 30, 40], yticks: [0, 2, 4, 6, 8, 10], xlabel: 'Bias b', ylabel: 'Mistakes (of 14)' });
      let d = '';
      SC.forEach((s, i) => { d += (i ? `L${G.sx(s.b)},${G.sy(SC[i - 1].errors)} L` : 'M') + `${G.sx(s.b)},${G.sy(s.errors)}`; });
      Plot.el('path', { d, fill: 'none', stroke: C.loss[0], 'stroke-width': 4 }, G.plot);
      Plot.el('circle', { cx: G.sx(10), cy: G.sy(0), r: 9, fill: C.pred[0] }, G.plot);
      Plot.el('text', { x: G.sx(10), y: G.sy(0) - 18, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.pred[0], text: 'b = 10' }, G.plot);
    },
    notes: {
      objective: 'The decisive weakness of the step, seen as a graph.',
      explain: 'The number of mistakes (computed by NN.part05.perceptronCorrect for b from −20 to 40 in steps of 0.5) changes only when the line crosses a house. In between it is perfectly flat.',
      math: 'Any loss computed from step outputs is piecewise constant in w and b: its derivative is 0 wherever it exists and undefined at the jumps. Formally: ∂ŷ/∂z = step′(z) = 0 (z ≠ 0), so ∂ℓ/∂w = 2(ŷ − y)·0·x = 0.',
      why: 'Gradient descent updates w ← w − η·∂L/∂w. With ∂L/∂w = 0 nothing ever changes, however wrong the model is. The perceptron rule works around this for one neuron, but there is no such rule for hidden layers — they need a smooth activation.',
      ask: 'Standing on a flat step at b = −15 with 8 mistakes, which way should you walk? (The slope cannot tell you.)',
      next: 'A tempting fix that does not work.',
    },
  });

  /* 15 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Can we just define the step’s slope at 0?',
    myth: 'Code returns step′(0) = 0, so the step is differentiable and gradient descent will train it.',
    fact: 'The step <b>jumps</b> at 0: no derivative exists there. Everywhere else the derivative is genuinely 0.',
    why: 'Choosing a value at one point is a computational convention. It changes nothing: every gradient through the step is still 0. A smooth replacement is needed.',
    spec: {
      id: 'c28-15', objective: 'Distinguish a computational convention from differentiability, for the step function.',
      notes: {
        explain: 'Belief, fact (step 1), consequence (step 2).',
        math: 'A function differentiable at a point must be continuous there. lim(z→0⁻) step(z) = 0 ≠ 1 = step(0): not continuous, so not differentiable. MATHEMATICS-STANDARDS: slides say "we use 0 here", never "the derivative is 0".',
        ask: 'What kind of function would give useful slopes? (A smooth S-shape — Chapter 29.)',
        next: 'Check.',
      },
    },
  }));

  /* 16 ─ knowledge check */
  const K = E.check, KO = E.checkOut;
  Deck.slide(T.check({
    question: `Same perceptron (\\(\\cw{w_1} = ${HW[0]},\\ \\cw{w_2} = ${S.fmt(HW[1])},\\ \\cb{b} = ${HB}\\)).<br>A house of size ${K.size} asks ₹${K.price} lakh. Will it sell within 30 days?`,
    prompt: 'Score z = w₁ × size + w₂ × price + b, then apply the step: 1 if z ≥ 0, else 0.',
    answer: `<div class="math-md" style="line-height:1.7">\\(z = ${HW[0]} \\times ${K.size} + (${S.fmt(HW[1])}) \\times ${K.price} + ${HB}\\)<br>\\(\\phantom{z} = ${KO.products[0]} - ${K.price} + ${HB} = ${S.fmt(KO.z)}\\)<br>\\(\\operatorname{\\ca{step}}(${S.fmt(KO.z)}) = \\cy{${KO.yhat}}\\)</div><p class="lead" style="margin-top:8px">Predict: <b>not sold</b> within 30 days.</p>`,
    spec: {
      id: 'c28-16', objective: 'Compute a perceptron decision for a new house.',
      notes: {
        explain: 'Fair price 2·20 + 10 = 50; asking 52 is above it, so "not sold".',
        expect: `z = ${S.fmt(KO.z)}, ŷ = 0.`,
        mistakes: 'Computing 40 + 52 + 10 (sign of w₂ lost) → 102 → 1.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 17 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['yes if the score is at least 0', 'threshold / step activation', 'step(z)', 'c-act', 'this chapter'],
      ['a neuron that answers yes/no', 'perceptron', 'ŷ = step(w·x + b)', 'c-pred', 'this chapter'],
      ['the line where the answer flips', 'decision boundary', 'w·x + b = 0', 'c-pred', 'this chapter'],
      ['one straight cut is enough', 'linearly separable', '', '', 'this chapter, Ch 35'],
      ['nudge weights after a mistake', 'perceptron learning rule', '\\(\\mathbf{w} \\leftarrow \\mathbf{w} + \\eta(y - \\hat y)\\mathbf{x}\\)', 'c-weight', 'this chapter'],
    ],
    spec: {
      id: 'c28-17', objective: 'Map story phrases to classification terminology and symbols.',
      notes: { explain: 'One row per click.', math: 'Linearly separable: some w, b put every class-1 point at z ≥ 0 and every class-0 point at z < 0.', next: 'Summary.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 28 in four takeaways',
    lines: [
      { h: 'Score, then threshold', d: 'step(z) = 1 if z ≥ 0, else 0', c: 'act' },
      { h: 'Perceptron', d: `step(2·size − price + 10): ${E.handCorrect}/${N} correct`, c: 'weight' },
      { h: 'Straight boundary', d: 'w·x + b = 0 is a line', c: 'pred' },
      { h: 'No gradient', d: 'slope 0 everywhere it exists, undefined at the jump', c: 'grad' },
    ],
    next: { num: 29, title: 'Sigmoid', text: 'Smooth the step into an S-curve: graded confidence and a useful slope.' },
    spec: {
      id: 'c28-18', objective: 'Consolidate the chapter and preview Chapter 29.',
      notes: { explain: 'Reveal the takeaways.', ask: '"What two things would a better activation give us?" (A graded answer and a non-zero slope.)', next: 'Chapter 29: the sigmoid σ(z) = 1/(1 + e^−z).' },
    },
  }));
})();
