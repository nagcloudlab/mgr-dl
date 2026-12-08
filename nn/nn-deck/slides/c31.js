/* ===========================================================
   Chapter 31 — ReLU                                  (Part 5 · CORE)
   Story: an agent's commission (pay only on sales above target) is a ReLU. Slope 1 for positive z
   means no saturation; the corner at 0 has no derivative (0 is a convention); a single hinge
   already bends Ravi's distance–price line; dead neurons output 0 for every house.
   Numbers: NN.ex.p05.ch31 (stage-4 data from ch26).
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch31, E26 = NN.ex.p05.ch26, S = NN.scalar, A = NN.activation, C = Plot.C, f2 = P5.f2, f3 = P5.f3, f4 = P5.f4;
  const relu = A.relu, S4 = E26.stage4, D4 = S4.rows.map((r) => r.distance), Y4 = S4.rows.map((r) => r.price);
  const CM = E.commission, bonus = CM.sale.map((s) => relu.f(s - CM.target));
  const g4 = (svg, box) => Plot.graph(svg, { x: [0, 25], y: [0, 100], box: box || [100, 50, 650, 400], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 20, 40, 60, 80, 100], xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)' });

  Deck.chapter({ id: 'c31', part: 5, num: 31, title: 'ReLU', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 31, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'ReLU', questionStep: 1,
    question: 'Sigmoid and tanh flatten out. Is there an activation whose slope never fades for positive inputs?',
    spec: {
      id: 'c31-01', objective: 'Pose the chapter question: can an activation avoid saturation for positive inputs?',
      notes: {
        explain: 'Chapters 29–30 ended with saturation: slopes near 0 for large |z|, vanishing through layers. The answer is surprisingly simple.',
        ask: '"What is the simplest nonlinear function you can think of?"',
        expect: 'Answers vary; many will think of x² or |x|. ReLU is simpler still.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Compute ReLU(z)', d: 'max(0, z): keep positives, zero negatives', c: 'act' },
      { h: 'State its derivative', d: '1 for z > 0, 0 for z < 0, undefined at 0', c: 'grad' },
      { h: 'Bend a line with one ReLU', d: 'fit Ravi’s distance curve', c: 'pred' },
      { h: 'Recognise dead neurons', d: 'z < 0 for every input → no learning', c: 'loss' },
    ],
    spec: {
      id: 'c31-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 29–30: saturation and the 0.25ⁿ chain. Ch 26: the two-bend model.', next: 'The problem, in numbers.' },
    },
  }));

  /* 3 ─ problem: slopes multiply */
  const cs = E.chainSigmoid, cr = E.chainRelu;
  Deck.slide({
    id: 'c31-03', type: 'problem-statement', title: 'Slopes multiply through layers',
    subtitle: 'Best-case slope of each activation, multiplied over five layers.',
    objective: 'Compare the best-case gradient factor after five sigmoid layers with five layers of slope 1.',
    concepts: ['Saturation'],
    html: `
    <div class="row" style="gap:56px">
      <div class="col card"><div class="label">Sigmoid: slope ≤ 0.25</div>
        <div class="math-md">\\(0.25^{5} \\approx \\cg{${f4(cs[4])}}\\)</div><p class="small muted" style="margin-top:10px">about 1/1000 of the signal survives</p></div>
      <div class="col card" data-step="1"><div class="label">An activation with slope 1</div>
        <div class="math-md">\\(1^{5} = \\cg{${cr[4]}}\\)</div><p class="small muted" style="margin-top:10px">the whole signal survives</p></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:50px">We want slope 1 where the neuron is active — and still a bend.</div>`,
    notes: {
      objective: 'Motivation in one multiplication.',
      explain: 'Left: the Ch 29 chain. Right (step 1): if the activation’s slope were exactly 1, the product stays 1.',
      why: 'The identity has slope 1 everywhere — but it is linear, so useless between layers (Ch 26). We need slope 1 on part of the line, and a bend somewhere.',
      math: `0.25⁵ = ${cs[4]}; 1⁵ = 1.`,
      ask: 'What is the simplest way to combine "slope 1" and "a bend"? (Slope 1 on one side, flat on the other.)',
      next: 'An everyday example of exactly that.',
    },
  });

  /* 4 ─ commission analogy */
  Deck.slide({
    id: 'c31-04', type: 'concept', title: 'Intuition: commission above a target',
    subtitle: `An agent earns a bonus only on sales above ₹${CM.target} lakh.`,
    objective: 'Recognise ReLU in an everyday rule: pay nothing below a threshold, pay one-for-one above it.',
    concepts: ['Positive region (slope 1)', 'Negative region (zero output)'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 500" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%;font-size:32px"><tr><th>Sales (₹ lakh)</th><th>Sales − ${CM.target}</th><th>Bonus</th></tr>
          ${CM.sale.map((s, i) => `<tr data-step="${i + 1}"><td>${s}</td><td>${S.fmt(s - CM.target)}</td><td class="c-act b">${bonus[i]}</td></tr>`).join('')}</table>
        <div class="statement" data-step="4" style="margin-top:30px">Below target: nothing. Above: every extra lakh counts.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [30, 80], y: [-5, 30], box: [100, 30, 650, 380], xticks: [30, 40, 50, 60, 70, 80], yticks: [0, 10, 20, 30], xlabel: 'Sales (₹ lakh)', ylabel: 'Bonus (₹ lakh)' });
      Plot.el('path', { d: `M${G.sx(30)},${G.sy(0)} L${G.sx(50)},${G.sy(0)} L${G.sx(80)},${G.sy(30)}`, fill: 'none', stroke: C.act[0], 'stroke-width': 5 }, G.plot);
      CM.sale.forEach((s, i) => Plot.el('circle', { cx: G.sx(s), cy: G.sy(bonus[i]), r: 9, fill: C.act[0], stroke: '#fff', 'stroke-width': 3, 'data-step': i + 1 }, G.plot));
    },
    notes: {
      objective: 'A familiar rule with the exact shape of ReLU.',
      explain: 'Bonus = max(0, sales − 50). Sales 40 → 0 (not negative: the agent never pays back). 55 → 5. 70 → 20.',
      math: 'With z = sales − target, bonus = max(0, z) = ReLU(z). Slope: 0 below the target, 1 above.',
      ask: 'What is the bonus for sales of exactly 50? (0.)',
      next: 'The same rule as an activation.',
    },
  });

  /* 5 ─ table */
  Deck.slide({
    id: 'c31-05', type: 'data-table', title: 'ReLU at a few inputs',
    objective: 'Evaluate ReLU at negative, zero and positive inputs.',
    concepts: ['ReLU(z) = max(0, z)'],
    html: `
    <div class="row" style="gap:90px;align-items:center">
      <div class="col"><table class="data" style="width:100%;font-size:34px"><tr><th>Input z</th><th>ReLU(z) = max(0, z)</th></tr>
        ${E.table.map((z, i) => `<tr data-step="${i + 1}"><td>${S.fmt(z)}</td><td class="c-act b">${S.fmt(relu.f(z))}</td></tr>`).join('')}</table></div>
      <div class="col">
        <div class="statement" data-step="${E.table.length + 1}">Positive: passed through unchanged.<br>Negative: replaced by 0.</div>
      </div>
    </div>`,
    notes: {
      objective: 'ReLU by hand.',
      explain: 'Ask for each output before revealing. No exponentials, no division: compare with 0.',
      math: 'ReLU(z) = max(0, z). Range [0, ∞): unbounded above, unlike sigmoid and tanh.',
      mistakes: 'ReLU(−3) = 3 (confusing with absolute value |z|).',
      ask: 'ReLU(−0.5)? ReLU(7)? (0; 7.)',
      next: 'Formula and graphs.',
    },
  });

  /* 6 ─ formula */
  Deck.slide(T.formula({
    title: 'Rectified Linear Unit',
    tex: '\\operatorname{\\ca{ReLU}}(z) = \\max(0,\\, z) = \\begin{cases} z & z > 0 \\\\ 0 & z \\le 0 \\end{cases}',
    legend: [
      { tex: 'z', meaning: 'pre-activation \\(\\cw{\\mathbf{w}} \\cdot \\cx{\\mathbf{x}} + \\cb{b}\\)' },
      { tex: 'z > 0', meaning: 'active: output equals input (slope 1)' },
      { tex: 'z \\le 0', meaning: 'inactive: output 0 (slope 0)' },
      { tex: '[0, \\infty)', meaning: 'output range: never negative, no upper limit' },
    ],
    reveal: true,
    spec: {
      id: 'c31-06', objective: 'State the ReLU formula with each case explained.',
      concepts: ['ReLU(z) = max(0, z)'],
      notes: {
        explain: 'One legend row per click. "Rectified": negative parts are cut off, as in an electrical rectifier. "Linear unit": on each side it is a straight line.',
        why: 'Popularised for deep networks by Nair & Hinton (2010) and Glorot, Bordes & Bengio (2011); AlexNet (2012) trained several times faster with ReLU than with tanh.',
        next: 'Graph and derivative.',
      },
    },
  }));

  /* 7 ─ graph pair (reference p11) */
  Deck.slide({
    id: 'c31-07', type: 'graph-exploration', title: 'ReLU and its derivative',
    subtitle: 'Left: the output ReLU(z). Right: its slope — 0 on the left, 1 on the right, a jump at 0.',
    objective: 'Read ReLU’s corner at 0 and its step-shaped derivative, undefined at z = 0.',
    concepts: ['Positive region (slope 1)', 'Negative region (zero output)', 'Derivative and the convention at zero'],
    html: `${P5.pairHtml()}<div class="statement" data-step="1" style="margin-top:4px">ReLU passes positive values and maps negative values to zero.</div>`,
    mount(body) { P5.pairMount(body, 'relu'); },
    notes: {
      objective: 'The reference slide (p11).',
      explain: 'Left: flat at 0 for negative z, the line y = z for positive z, a corner at the origin. Right: the slope is 0 on the left, 1 on the right; at z = 0 the two one-sided slopes disagree, so there is no derivative (open circles).',
      math: 'Left-hand slope at 0: 0. Right-hand slope: 1. They differ, so ReLU is not differentiable at 0 — but it IS continuous there (no jump, unlike the step).',
      why: 'Slope exactly 1 on the active side: gradients pass through unchanged, however large z is. No saturation for z > 0.',
      next: 'What code does at z = 0.',
    },
  });

  /* 8 ─ derivative convention */
  Deck.slide({
    id: 'c31-08', type: 'formula', valign: 'center', title: 'The derivative, and a convention at 0',
    objective: 'State the ReLU derivative and distinguish the mathematical fact at z = 0 from the coding convention.',
    concepts: ['Derivative and the convention at zero'],
    html: `
    <div class="math-lg" style="text-align:center">\\(\\operatorname{\\ca{ReLU}}'(z) = \\begin{cases} \\cg{1} & z > 0 \\\\ \\cg{0} & z < 0 \\\\ \\text{undefined} & z = 0 \\end{cases}\\)</div>
    <div class="row" style="gap:56px;margin-top:44px">
      <div class="col card" data-step="1"><div class="label">Mathematics</div><p class="lead">At z = 0 the derivative <b>does not exist</b>.</p></div>
      <div class="col card" data-step="2"><div class="label">Code</div><p class="lead">Software <b>uses 0</b> there by convention.</p></div>
    </div>
    <div class="statement" data-step="3" style="margin-top:36px">A convention for computing, not a derivative.</div>`,
    notes: {
      objective: 'Precision about the corner (MATHEMATICS-STANDARDS).',
      explain: 'Step 1: the fact. Step 2: what PyTorch, TensorFlow and NN.activation.relu.df do: return 0 at exactly z = 0.',
      math: `NN.activation.relu.df(0) = ${relu.df(0)}. Any value in [0, 1] is a valid "subgradient" at the corner; 0 is a common choice.`,
      why: 'z is a sum of real-valued products, so hitting exactly 0.000… is rare in practice. The convention just prevents a crash.',
      mistakes: 'Saying "the derivative of ReLU at 0 is 0". Say: "we use 0 there".',
      next: 'Explore it.',
    },
  });

  /* 9 ─ explorer */
  Deck.slide({
    id: 'c31-09', type: 'interactive-calculator', tag: 'Try it', title: 'Activation explorer: ReLU',
    objective: 'Explore ReLU and its derivative, including the corner at z = 0.',
    concepts: ['Positive region (slope 1)', 'Negative region (zero output)', 'Derivative and the convention at zero'],
    html: P5.explorerHtml({ id: 'c31-09' }),
    mount(body, ctx) { P5.explorerMount(body, ctx, { act: 'relu', z: 2, zmin: -4, zmax: 4 }); },
    notes: {
      objective: 'Feel the two regions and the corner.',
      explain: 'Move z across 0 and watch the derivative jump from 0 to 1.',
      experiments: ['z = 2: f = 2, f′ = 1 — the tangent lies on the curve.', 'z = −2: f = 0, f′ = 0 — flat.', 'z = 0: the readout says undefined and explains the convention.', 'z = 4: still slope 1 — compare tanh′(4) ≈ 0.0013.'],
      ask: 'Is there any z > 0 where ReLU saturates? (No.)',
      next: 'Why ReLU is also fast.',
    },
  });

  /* 10 ─ computational cost */
  Deck.slide(((s) => Object.assign(s, { html: s.html + `<style>[data-id="c31-10"] table.data th{text-align:left}</style>` }))(T.compare({
    title: 'Cheap to compute',
    cols: ['Activation', 'To compute the output', 'To compute the slope'],
    rows: [
      ['Sigmoid', 'one exponential, one addition, one division', 'σ(1 − σ): subtract, multiply'],
      ['Tanh', 'two exponentials (or one), add, divide', '1 − tanh²: square, subtract'],
      ['<b class="c-act">ReLU</b>', '<b>one comparison with 0</b>', '<b>one comparison: 1 or 0</b>'],
    ],
    reveal: true,
    statement: 'Millions of neurons × billions of steps: the cheapest function wins.',
    spec: {
      id: 'c31-10', objective: 'Compare the computational cost of sigmoid, tanh and ReLU.',
      concepts: ['Computational efficiency'],
      notes: {
        explain: 'One row per click.',
        why: 'An exponential costs tens of basic operations; a comparison costs one. ReLU outputs are also exactly 0 for about half the inputs (sparse activations), which can be exploited.',
        next: 'Use one ReLU on Ravi’s data.',
      },
    },
  })));

  /* 11 ─ Try it: one hinge on stage 4 */
  const H0 = E.hinge;
  Deck.slide({
    id: 'c31-11', type: 'interactive-calculator', tag: 'Try it', title: 'One ReLU bends the line',
    subtitle: 'Prediction ŷ = c + v · ReLU(k − distance): flat beyond k km, rising towards the centre.',
    objective: 'Fit Ravi’s curved distance–price data with one ReLU hinge and compare its error with the best straight line.',
    concepts: ['ReLU(z) = max(0, z)'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1.3"><svg viewBox="0 0 790 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="readout"><div class="label">Mean squared error</div><div class="v mse"></div></div>
        <p class="small muted" style="margin:4px 0 0">Best straight line: ${S.fmt(E26.lineMse, 1)}</p>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = g4(svg, [100, 50, 650, 430]);
      const lay = G.layer();
      D4.forEach((d, i) => Plot.target(G, d, Y4[i]));
      P5.legend(svg, 110, 18, [{ kind: 'one', label: 'sale' }, { kind: 'line', color: C.pred[0], label: 'one-ReLU model' }, { kind: 'dot', color: C.act[0], label: 'the bend (at k)' }], 20);
      UI.controls(body.querySelector('.calc'), [
        { key: 'c', name: 'Base price <i>c</i>', unit: '₹ lakh', min: 0, max: 40, step: 1, value: H0.c, color: 'bias' },
        { key: 'v', name: 'Slope <i>v</i>', unit: '₹ lakh per km closer', min: 0, max: 8, step: 0.5, value: H0.v, color: 'weight' },
        { key: 'k', name: 'Bend at <i>k</i>', unit: 'km', min: 0, max: 25, step: 0.5, value: H0.k, color: 'act' },
      ], ctx, (o) => {
        lay.innerHTML = '';
        Plot.el('path', { d: G.fnPath((d) => o.c + o.v * relu.f(o.k - d), 400), fill: 'none', stroke: C.pred[0], 'stroke-width': 4 }, lay);
        if (o.k > 0 && o.k < 25) Plot.el('circle', { cx: G.sx(o.k), cy: G.sy(o.c), r: 8, fill: C.act[0], stroke: '#fff', 'stroke-width': 3 }, lay);
        const m = E.hingeMse(o), el = body.querySelector('.mse');
        el.textContent = S.fmt(m, 1); el.className = 'v mse ' + (m < E26.lineMse ? 'c-pred' : 'c-loss');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'ReLU earns its place: one hinge beats the best line.',
      explain: 'z = k − distance is positive inside the bend point k (close to the centre), so the ReLU is active there and adds v per km closer. Beyond k the model is flat at c. The teal dot marks the corner.',
      experiments: [`Default (c ${H0.c}, v ${H0.v}, k ${H0.k}): MSE ${S.fmt(E.hingeDefaultMse, 1)}, already below the line’s ${S.fmt(E26.lineMse, 1)}.`, `Set k = 25: active everywhere — a straight line again (MSE ${S.fmt(E.hingeMse({ c: H0.c, v: H0.v, k: 25 }), 1)}).`, `Set v = 0: a flat line at c (MSE ${S.fmt(E.hingeMse({ c: H0.c, v: 0, k: H0.k }), 1)}).`, 'Try to beat the default by moving k between 8 and 16.'],
      math: 'Written as a 1-1-1 network: hidden z = −1·d + k, a = ReLU(z); output ŷ = v·a + c. Chapter 26’s two-bend model added a second hinge and reached MSE 9.4.',
      next: 'A ReLU risk.',
    },
  });

  /* 12 ─ dying ReLU */
  const DZ = E.deadZ, dz = E.dead;
  Deck.slide({
    id: 'c31-12', type: 'graph-exploration', title: 'A dead neuron: z < 0 for every house',
    subtitle: `A hidden neuron with weight ${dz.w} and bias ${S.fmt(dz.b)}: z = ${dz.w} × distance ${S.fmtTerm(dz.b)}, for Ravi’s ${D4.length} houses.`,
    objective: 'Explain the dying-ReLU problem: if z is negative for every input, the output and its gradient are always 0.',
    concepts: ['Dying ReLU'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 790 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Largest z: <b>${S.fmt(Math.max(...DZ), 2)}</b>. All negative.</p>
        <p class="lead" data-step="2">Output 0 and slope 0 for every house.</p>
        <div class="statement" data-step="3" style="margin-top:26px">No gradient reaches w or b: the neuron never recovers.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 25], y: [-25, 5], box: [100, 40, 650, 380], xticks: [0, 5, 10, 15, 20, 25], yticks: [-20, -10, 0], xlabel: 'Distance to centre (km)', ylabel: 'Weighted sum z' });
      Plot.el('rect', { x: G.L, y: G.sy(0), width: G.W, height: G.sy(-25) - G.sy(0), fill: C.loss[1] }, G.plot);
      Plot.el('text', { x: G.sx(1), y: G.sy(-3.5), 'font-size': 22, 'font-weight': 700, fill: C.loss[0], text: 'z < 0: ReLU outputs 0, slope 0' }, G.plot);
      D4.forEach((d, i) => Plot.el('circle', { cx: G.sx(d), cy: G.sy(DZ[i]), r: 7, fill: C.op[0] }, G.plot));
      const g = Plot.el('g', { 'data-step': 2 }, G.plot);
      Plot.el('line', { x1: G.sx(0), x2: G.sx(25), y1: G.sy(0), y2: G.sy(0), stroke: C.act[0], 'stroke-width': 5 }, g);
      P5.legend(svg, 110, 14, [{ kind: 'dot', color: C.op[0], label: 'z for each house' }, { kind: 'line', color: C.act[0], label: 'ReLU(z) = 0', step: 2 }], 21);
    },
    notes: {
      objective: 'The main weakness of ReLU.',
      explain: `Grey dots: z = 0.5·d − 20 for each house; the largest distance gives z = ${S.fmt(Math.max(...DZ), 2)}. Red region: z < 0, where ReLU outputs 0 with slope 0.`,
      why: 'The gradient for w is (upstream) × ReLU′(z) × d = 0 for every house, and likewise for b. Gradient descent never changes w or b, so the neuron stays dead. This happens after a large update pushes b far negative, or with a bad initialisation.',
      math: 'z < 0 for all inputs ⇒ ∂L/∂w = Σ (…)·0·x = 0 and ∂L/∂b = 0.',
      ask: 'How could the negative side keep a small slope? (Chapter 32: leaky ReLU.)',
      next: 'A misconception about "piecewise linear".',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'ReLU is made of straight lines. Is it linear?',
    myth: 'ReLU is linear on each side, so a ReLU network is just a linear model.',
    fact: 'The <b>corner</b> makes ReLU nonlinear: ReLU(−2) + ReLU(2) = 2, but ReLU(−2 + 2) = 0.',
    why: 'A linear function satisfies f(a + b) = f(a) + f(b). ReLU does not. Each corner adds a bend, so ReLU networks build curves from straight pieces (Ch 26, slide 14).',
    spec: {
      id: 'c31-13', objective: 'Show with numbers that ReLU is nonlinear although it is piecewise linear.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: `ReLU(−2) + ReLU(2) = ${relu.f(-2)} + ${relu.f(2)} = 2 ≠ ReLU(0) = ${relu.f(0)}. Piecewise linear with a corner ⇒ not linear ⇒ layers do not collapse.`,
        ask: 'How many bends can a layer of 10 ReLU neurons with one input make? (Up to 10.)',
        next: 'Check.',
      },
    },
  }));

  /* 14 ─ check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A layer’s pre-activations are \\(z = (${K.join(',\\ ')})\\).<br>Give ReLU(z) and the derivative value used for each.`,
    prompt: 'Negative → 0, positive → unchanged. Slope: 0 on the left, 1 on the right; at exactly 0 there is none.',
    answer: `<style>[data-id="c31-14"] .answer td{text-align:center}</style><table class="data compact" style="font-size:28px;width:100%"><tr><th>z</th>${K.map((z) => `<td>\\(${S.fmt(z)}\\)</td>`).join('')}</tr>
      <tr><th>ReLU(z)</th>${K.map((z) => `<td class="c-act b">\\(${S.fmt(relu.f(z))}\\)</td>`).join('')}</tr>
      <tr><th>slope</th>${K.map((z) => `<td class="c-grad b">${z === 0 ? 'none (code: 0)' : `\\(${relu.df(z)}\\)`}</td>`).join('')}</tr></table>`,
    spec: {
      id: 'c31-14', objective: 'Apply ReLU and its derivative, including the convention at zero.',
      notes: {
        expect: '(0, 0, 3); slopes 0, undefined (code uses 0), 1.',
        mistakes: 'Saying ReLU′(0) = 0 as a mathematical fact.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['pay only above target', 'ReLU (rectified linear unit)', 'max(0, z)', 'c-act', 'this chapter'],
      ['passing values through', 'active region', 'z > 0, slope 1', 'c-grad', 'this chapter'],
      ['the bend at zero', 'non-differentiable point', 'z = 0', 'c-loss', 'this chapter'],
      ['a value code agrees to use', 'convention', 'use 0 for ReLU′(0)', '', 'this chapter'],
      ['a neuron that never fires', 'dead ReLU', 'z < 0 for all inputs', 'c-loss', 'this chapter'],
    ],
    spec: {
      id: 'c31-15', objective: 'Map story phrases to ReLU terminology.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 31 in four takeaways',
    lines: [
      { h: 'ReLU(z) = max(0, z)', d: 'passes positives, maps negatives to 0', c: 'act' },
      { h: 'Slope 1 when active', d: 'no saturation for z > 0', c: 'grad' },
      { h: 'Corner at 0', d: 'no derivative there; code uses 0', c: 'loss' },
      { h: 'Dead neurons', d: 'z < 0 everywhere → never learns', c: 'loss' },
    ],
    next: { num: 32, title: 'ReLU variants', text: 'Leaky ReLU, PReLU, ELU, GELU, SiLU, softplus: keep a little slope on the negative side.' },
    spec: {
      id: 'c31-16', objective: 'Consolidate the chapter and preview Chapter 32.',
      notes: { explain: 'Reveal the takeaways.', ask: '"How would you stop a ReLU from dying?" (Give the negative side a small slope.)', next: 'Chapter 32: ReLU variants.' },
    },
  }));
})();
