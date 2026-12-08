/* ===========================================================
   Chapter 35 — XOR and nonlinearity                  (Part 5 · CORE)
   Leaves the house domain briefly: four points, labels "exactly one of two". No single line
   separates them (proof by inequalities); a hidden layer of two step neurons (OR, AND) with
   hand-chosen weights solves it, verified with NN.network.forward; ReLU works too; a linear
   hidden layer collapses and fails.
   Numbers: NN.ex.p05.ch35.
   =========================================================== */
(function () {
  const E = NN.ex.p05.ch35, S = NN.scalar, A = NN.activation, C = Plot.C, P = NN.part05;
  const X = E.X, XOR = E.xor, SF = E.stepFwd, RF = E.reluFwd, LF = E.linearFwd;
  const H = E.stepNet.layers[0], O = E.stepNet.layers[1];
  const unit = (svg, box, o) => Plot.graph(svg, Object.assign({ x: [-0.4, 1.4], y: [-0.4, 1.4], box, xticks: [0, 1], yticks: [0, 1], xlabel: 'x₁', ylabel: 'x₂', fs: 22 }, o || {}));
  const pts = (G, ys, layer, r) => X.forEach((x, i) => P5.classPt(G, x[0], x[1], ys[i], layer || G.plot, r || 13));

  Deck.chapter({ id: 'c35', part: 5, num: 35, title: 'XOR and nonlinearity', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 35, part: 5, partTitle: 'Activation functions and nonlinearity', chapterTitle: 'XOR and nonlinearity', questionStep: 1,
    question: 'What is the smallest problem that one neuron cannot solve?',
    spec: {
      id: 'c35-01', objective: 'Pose the chapter question: find the simplest pattern a single neuron cannot learn.',
      notes: {
        explain: 'Ch 26 claimed that straight lines are not enough and Ch 28 showed that a perceptron draws one straight line. Now the cleanest possible proof: four points.',
        why: 'Historically decisive: Minsky & Papert (1969) highlighted XOR-type limits of single-layer perceptrons; hidden layers trained by backpropagation (1986) answered it.',
        next: 'Learning outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Build AND and OR', d: 'one perceptron each', c: 'weight' },
      { h: 'Prove XOR needs more', d: 'no single line separates it', c: 'loss' },
      { h: 'Solve XOR with a hidden layer', d: 'hand-chosen weights, checked by the engine', c: 'act' },
      { h: 'See why the bend matters', d: 'a linear hidden layer still fails', c: 'grad' },
    ],
    spec: {
      id: 'c35-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', prereq: 'Ch 28 perceptron and decision boundary; Ch 26 collapse of linear layers; Ch 31 ReLU.', next: 'Why we leave the houses for a moment.' },
    },
  }));

  /* 3 ─ leaving the domain */
  Deck.slide({
    id: 'c35-03', type: 'problem-statement', valign: 'center', title: 'A client’s rule: exactly one of two',
    subtitle: 'A toy rule to isolate the idea; we return to houses in Part 6.',
    objective: 'Translate an “exactly one of two” rule into four labelled 0/1 points.',
    concepts: ['XOR'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div class="col"><p class="lead">A client likes a flat with a <b>garden</b> or a <b>balcony</b> — but not both (too much upkeep) and not neither.</p>
        <p class="lead" data-step="1" style="margin-top:20px">x₁ = has garden (0/1), x₂ = has balcony (0/1).</p></div>
      <div class="col" data-step="2"><table class="data" style="width:100%;font-size:32px"><tr><th>x₁</th><th>x₂</th><th>Likes?</th></tr>
        ${X.map((x, i) => `<tr><td>${x[0]}</td><td>${x[1]}</td><td class="b ${XOR[i] ? 'c-pred' : 'c-loss'}">${XOR[i]}</td></tr>`).join('')}</table></div>
    </div>
    <div class="statement" data-step="3" style="margin-top:36px">This is XOR: “exclusive or”.</div>`,
    notes: {
      objective: 'A small, exact problem.',
      explain: 'Four possible flats, four labels. Inputs are 0/1 so every number in the chapter can be done by hand.',
      why: 'Real data hide this pattern among many features (e.g. the premium-area interaction in Ch 26: the effect of size depends on another feature). XOR is the pattern stripped to its bones.',
      next: 'First, two rules a perceptron CAN learn.',
    },
  });

  /* 4 ─ AND / OR */
  const pAnd = E.andP, pOr = E.orP;
  Deck.slide({
    id: 'c35-04', type: 'graph-exploration', title: 'AND and OR: one line each',
    objective: 'Show that single perceptrons compute AND and OR, with straight decision boundaries.',
    concepts: ['Linear separability'],
    html: `
    <div class="row" style="gap:60px;justify-content:center">
      <div class="col" style="align-items:center"><svg class="g1" viewBox="0 0 520 420" style="width:520px;max-width:100%"></svg>
        <div class="math-sm" style="font-size:28px">\\(\\operatorname{step}(\\cx{x_1} + \\cx{x_2} \\cb{${S.fmtTerm(pAnd.b)}})\\)</div></div>
      <div class="col" style="align-items:center" data-step="1"><svg class="g2" viewBox="0 0 520 420" style="width:520px;max-width:100%"></svg>
        <div class="math-sm" style="font-size:28px">\\(\\operatorname{step}(\\cx{x_1} + \\cx{x_2} \\cb{${S.fmtTerm(pOr.b)}})\\)</div></div>
    </div>`,
    mount(body) {
      [['.g1', pAnd, E.andOut, 'AND: both'], ['.g2', pOr, E.orOut, 'OR: at least one']].forEach(([sel, p, ys, t]) => {
        const svg = body.querySelector(sel), G = unit(svg, [90, 50, 390, 290]);
        Plot.el('path', { d: P5.halfPlane(G, p.w, p.b), fill: C.pred[1] }, G.plot); P5.boundary(G, p.w, p.b);
        pts(G, ys);
        Plot.el('text', { x: 90, y: 32, 'font-size': 26, 'font-weight': 700, fill: C.pred[2], text: t }, svg);
      });
    },
    notes: {
      objective: 'Warm-up: separable cases.',
      explain: 'Filled circle = 1, hollow square = 0; green = region where the perceptron says 1. AND: only (1, 1) is above x₁ + x₂ = 1.5. OR: everything except (0, 0) is above x₁ + x₂ = 0.5.',
      math: `AND outputs (${E.andOut.join(', ')}); OR outputs (${E.orOut.join(', ')}) — computed by NN.part05.perceptron. Same weights (1, 1); only the bias differs.`,
      next: 'Now XOR.',
    },
  });

  /* 5 ─ XOR plot */
  Deck.slide({
    id: 'c35-05', type: 'graph-exploration', title: 'XOR: the 1s sit on opposite corners',
    objective: 'See that the XOR labels lie on a diagonal so no straight line separates them.',
    concepts: ['XOR', 'Linear separability'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 600 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">1s: (0, 1) and (1, 0).<br>0s: (0, 0) and (1, 1).</p>
        <p class="lead" data-step="1">Any line that puts both 1s on one side also catches a 0.</p>
        <div class="statement" data-step="2" style="margin-top:26px">Not linearly separable.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = unit(svg, [100, 60, 460, 370]);
      pts(G, XOR);
      P5.legend(svg, 110, 22, [{ kind: 'one', label: 'likes (1)' }, { kind: 'zero', label: 'does not (0)' }], 21);
    },
    notes: {
      objective: 'The picture that defines the problem.',
      explain: 'Ask the room to draw one straight line with both circles on one side and both squares on the other. Let them try.',
      ask: 'Is a curve or two lines allowed? (Yes — and that is exactly what a hidden layer provides.)',
      next: 'Try with the sliders.',
    },
  });

  /* 6 ─ Try it: one perceptron */
  Deck.slide({
    id: 'c35-06', type: 'interactive-calculator', tag: 'Try it', title: 'Separate XOR with one perceptron',
    objective: 'Experience that no setting of one perceptron classifies all four XOR points.',
    concepts: ['Linear separability'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1"><svg viewBox="0 0 600 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div class="readout"><div class="label">Correct</div><div class="v acc"></div></div>
        <p class="small muted" style="margin:4px 0 0">Green area: the neuron says 1. Red ring: a point it gets wrong. Best possible: 3 of 4.</p>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = unit(svg, [100, 40, 460, 390]);
      const sh = Plot.el('path', { fill: C.pred[1] }, G.plot), ln = G.layer(), lay = G.layer();
      UI.controls(body.querySelector('.calc'), [
        { key: 'w1', name: 'Weight on garden <i>w</i>₁', min: -2, max: 2, step: 0.1, value: 1, color: 'weight' },
        { key: 'w2', name: 'Weight on balcony <i>w</i>₂', min: -2, max: 2, step: 0.1, value: 1, color: 'weight' },
        { key: 'b', name: 'Bias <i>b</i>', min: -2, max: 2, step: 0.1, value: -0.5, color: 'bias' },
      ], ctx, ({ w1, w2, b }) => {
        const w = [w1, w2];
        sh.setAttribute('d', P5.halfPlane(G, w, b)); ln.innerHTML = ''; P5.boundary(G, w, b, {}, ln);
        lay.innerHTML = ''; pts(G, XOR, lay);
        X.forEach((x, i) => { if (P.perceptron(w, b, x).yhat !== XOR[i]) Plot.el('circle', { cx: G.sx(x[0]), cy: G.sy(x[1]), r: 24, fill: 'none', stroke: C.loss[0], 'stroke-width': 3 }, lay); });
        const n = P.perceptronCorrect(w, b, E.xorData), el = body.querySelector('.acc');
        el.textContent = `${n} of 4`; el.className = 'v acc ' + (n === 4 ? 'c-pred' : 'c-loss');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Let them fail — productively.',
      explain: 'Green: where the perceptron says 1. Red rings: misclassified points. Start = the OR perceptron: 3 of 4 (it wrongly accepts (1, 1)).',
      experiments: ['Start (1, 1, −0.5): OR, 3 of 4.', 'b = −1.5: AND, 2 of 4.', 'w = (1, −1), b = −0.5: catches (1, 0) only, 3 of 4.', 'Search freely: 4 of 4 never appears. The test suite checks a full grid of weights and confirms the maximum is 3.'],
      next: 'Why 4 of 4 is impossible — a four-line proof.',
    },
  });

  /* 7 ─ proof */
  Deck.slide(T.derive({
    title: 'Proof: no single line works',
    intro: 'Suppose \\(\\operatorname{step}(\\cw{w_1}x_1 + \\cw{w_2}x_2 + \\cb{b})\\) fits all four points:',
    rows: [
      { lhs: '(0,0) \\to 0', rel: ':', rhs: '\\cb{b} < 0', why: 'needs z < 0' },
      { lhs: '(1,0),\\,(0,1) \\to 1', rel: ':', rhs: '\\cw{w_1} + \\cb{b} \\ge 0,\\quad \\cw{w_2} + \\cb{b} \\ge 0', why: 'needs z ≥ 0' },
      { lhs: '\\text{add them}', rel: ':', rhs: '\\cw{w_1} + \\cw{w_2} + \\cb{b} \\ge -\\cb{b} > 0', why: 'because b < 0' },
      { lhs: '(1,1) \\to 0', rel: ':', rhs: '\\cw{w_1} + \\cw{w_2} + \\cb{b} < 0 \\quad \\text{— contradiction}', why: 'needs z < 0' },
    ],
    result: 'No weights and bias can satisfy all four conditions.',
    spec: {
      id: 'c35-07', objective: 'Prove algebraically that no single perceptron computes XOR.',
      concepts: ['Linear separability'],
      notes: {
        objective: 'Turn the picture into a proof.',
        explain: 'Each point gives one inequality. Adding the two middle ones: w₁ + w₂ + 2b ≥ 0, so w₁ + w₂ + b ≥ −b, which is positive because b < 0. But (1, 1) needs it to be negative.',
        why: 'The proof works for any monotone threshold activation, including a sigmoid thresholded at 0.5: the limit is the straight boundary, not the step.',
        next: 'Name the property.',
      },
    },
  }));

  /* 8 ─ linear separability */
  Deck.slide(T.concept({
    title: 'Linear separability',
    hero: `<div style="display:block;width:100%"><p class="lead" style="text-align:center;margin:0 0 18px">Linearly separable: some weights and bias make</p><div class="math-lg" style="text-align:center">\\(\\cw{w_1}\\cx{x_1} + \\cw{w_2}\\cx{x_2} + \\cb{b} \\ge 0\\)</div><p class="lead" style="text-align:center;margin:18px 0 0">for every 1, and below 0 for every 0: one straight line splits them.</p></div>`,
    line: 'AND and OR: yes. XOR: no. A single neuron can only learn linearly separable patterns.', lineStep: 1,
    takeaway: 'To go beyond one straight cut we need more neurons — and a bend between them.', takeawayStep: 2,
    spec: {
      id: 'c35-08', objective: 'Define linear separability and classify AND, OR and XOR.',
      concepts: ['Linear separability'],
      notes: {
        explain: 'Read it as: "there are weights and a bias such that the score is at least 0 exactly for the class-1 points". Textbooks write this with ∃ ("there exists") and vectors w·x; we keep two inputs here.',
        math: 'In two dimensions the boundary is a line; in three a plane; in general a hyperplane.',
        next: 'The idea of a hidden layer.',
      },
    },
  }));

  /* 9 ─ OR and not AND */
  const hid = SF.A[1];
  Deck.slide({
    id: 'c35-09', type: 'data-table', title: 'XOR = OR, but not AND',
    objective: 'Decompose XOR into two linearly separable parts: OR and AND.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div class="col" style="flex:1.3"><table class="data" style="width:100%;font-size:32px"><tr><th>x₁</th><th>x₂</th><th>OR</th><th>AND</th><th>XOR</th></tr>
        ${X.map((x, i) => `<tr><td>${x[0]}</td><td>${x[1]}</td><td class="c-act b" data-step="1">${E.orOut[i]}</td><td class="c-act b" data-step="2">${E.andOut[i]}</td><td class="c-pred b" data-step="3">${XOR[i]}</td></tr>`).join('')}</table></div>
      <div class="col"><div class="statement" data-step="3">XOR is 1 exactly when OR is 1 and AND is 0.</div>
        <p class="lead" data-step="4" style="margin-top:24px">Two neurons for OR and AND, then one neuron to combine them.</p></div>
    </div>`,
    notes: {
      objective: 'The plan, in a truth table.',
      explain: 'Step 1: OR column. Step 2: AND column. Step 3: compare with XOR. Step 4: the architecture this suggests.',
      math: 'XOR(x₁, x₂) = OR(x₁, x₂) ∧ ¬AND(x₁, x₂). Each piece is linearly separable, so each is one perceptron.',
      next: 'Choose the weights.',
    },
  });

  /* 10 ─ the hand-chosen network */
  Deck.slide({
    id: 'c35-10', type: 'architecture-diagram', valign: 'center', title: 'A 2-2-1 network with hand-chosen weights',
    objective: 'Read a two-layer step network that computes XOR, with every weight and bias.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `<svg viewBox="0 0 1400 420" style="width:100%"></svg>`,
    mount(body) {
      const svg = body.querySelector('svg');
      Plot.flow(svg, {
        nodes: [
          { id: 'x1', x: 140, y: 110, w: 170, h: 84, label: 'x₁', color: 'input' },
          { id: 'x2', x: 140, y: 310, w: 170, h: 84, label: 'x₂', color: 'input' },
          { id: 'h1', x: 640, y: 110, w: 290, h: 100, label: 'h₁ = OR', sub: `step(x₁ + x₂ ${S.fmtTerm(H.b[0])})`, color: 'act', step: 1 },
          { id: 'h2', x: 640, y: 310, w: 290, h: 100, label: 'h₂ = AND', sub: `step(x₁ + x₂ ${S.fmtTerm(H.b[1])})`, color: 'act', step: 1 },
          { id: 'y', x: 1170, y: 210, w: 340, h: 110, label: 'ŷ = XOR', sub: `step(h₁ − ${-O.W[1][0]}h₂ ${S.fmtTerm(O.b[0])})`, color: 'pred', step: 2 },
        ],
        edges: [
          { from: 'x1', to: 'h1', step: 1 }, { from: 'x1', to: 'h2', step: 1 }, { from: 'x2', to: 'h1', step: 1 }, { from: 'x2', to: 'h2', step: 1 },
          { from: 'h1', to: 'y', label: `+${O.W[0][0]}`, step: 2 }, { from: 'h2', to: 'y', label: `${S.fmt(O.W[1][0])}`, step: 2 },
        ],
      });
    },
    notes: {
      objective: 'The solution, with all parameters visible.',
      explain: 'Step 1: hidden layer. All four input weights are 1; biases −0.5 (OR) and −1.5 (AND). Step 2: output weights +1 and −2, bias −0.5: "fire if h₁ is on, unless h₂ is also on".',
      math: 'Hidden W = [[1, 1], [1, 1]], b = (−0.5, −1.5); output W = (1, −2), b = −0.5; activations step, step. Stored as NN.ex.p05.ch35.stepNet and run by NN.network.forward.',
      why: 'Chosen by hand here. Part 7 (backpropagation) shows how a network finds weights like these itself — which needs a smooth activation instead of the step.',
      next: 'Run all four inputs through it.',
    },
  });

  /* 11 ─ player: forward pass */
  Deck.slide({
    id: 'c35-11', type: 'animation', title: 'Forward pass on all four inputs',
    subtitle: 'Hidden: z = (x₁ + x₂ − 0.5, x₁ + x₂ − 1.5), h = step(z). Output: z = h₁ − 2h₂ − 0.5, ŷ = step(z).',
    objective: 'Trace the forward pass of the XOR network for each input and confirm all four outputs.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `
    <div class="pl"></div>
    <table class="data tb" style="width:100%;font-size:30px;margin-top:20px"><tr><th>x₁</th><th>x₂</th><th>z (hidden)</th><th>h₁, h₂</th><th>z (output)</th><th>ŷ</th><th>target</th></tr>
      ${X.map((x, i) => `<tr class="r${i}"><td>${x[0]}</td><td>${x[1]}</td><td>${SF.Z[0][i].map((v) => S.fmt(v)).join(', ')}</td><td class="c-act b">${hid[i].join(', ')}</td><td>${S.fmt(SF.Z[1][i][0])}</td><td class="c-pred b">${SF.output[i][0]}</td><td>${XOR[i]}</td></tr>`).join('')}</table>
    <div class="statement fin" style="margin-top:26px"></div>`,
    mount(body, ctx) {
      UI.player(body.querySelector('.pl'), 4, (k) => {
        X.forEach((x, i) => { const r = body.querySelector('.r' + i); r.style.visibility = i < k ? 'visible' : 'hidden'; r.style.background = i === k - 1 ? 'var(--hl, #F1F5F9)' : ''; });
        body.querySelector('.fin').textContent = k === 4 ? `All four outputs match XOR: (${SF.output.map((o) => o[0]).join(', ')}).` : 'Press Next to run the next input.';
      }, ctx);
    },
    notes: {
      objective: 'Verification, row by row.',
      explain: 'Each Next runs one input. Hidden z = (x₁ + x₂ − 0.5, x₁ + x₂ − 1.5); h = step of that; output z = h₁ − 2h₂ − 0.5; ŷ = step(z).',
      math: `Output z values: ${SF.Z[1].map((r) => S.fmt(r[0])).join(', ')} → (${SF.output.map((o) => o[0]).join(', ')}). Check (1, 1): h = (1, 1), z = 1 − 2 − 0.5 = −1.5 → 0.`,
      expect: '0, 1, 1, 0.',
      next: 'Why does it work? Look at the hidden layer’s view.',
    },
  });

  /* 12 ─ hidden space */
  Deck.slide({
    id: 'c35-12', type: 'graph-exploration', title: 'The hidden layer moves the points',
    objective: 'See that the hidden layer maps XOR into a space where one straight line separates the classes.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div class="col" style="align-items:center"><svg class="g1" viewBox="0 0 520 420" style="width:520px;max-width:100%"></svg></div>
      <div class="col" style="align-items:center" data-step="1"><svg class="g2" viewBox="0 0 520 420" style="width:520px;max-width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:10px">In (h₁, h₂) space one line separates them: the output neuron draws it.</div>`,
    mount(body) {
      const s1 = body.querySelector('.g1'), G1 = unit(s1, [90, 50, 390, 290]);
      pts(G1, XOR); Plot.el('text', { x: 90, y: 32, 'font-size': 26, 'font-weight': 700, fill: C.input[2], text: 'Input space (x₁, x₂)' }, s1);
      const s2 = body.querySelector('.g2'), G2 = unit(s2, [90, 50, 390, 290], { xlabel: 'h₁ (OR)', ylabel: 'h₂ (AND)' });
      Plot.el('path', { d: P5.halfPlane(G2, [O.W[0][0], O.W[1][0]], O.b[0]), fill: C.pred[1] }, G2.plot);
      P5.boundary(G2, [O.W[0][0], O.W[1][0]], O.b[0]);
      // (0,1) and (1,0) both map to (1,0): draw the shared point once, labelled ×2
      [[0, 0, 0], [1, 0, 1], [1, 1, 0]].forEach(([a, b, y]) => P5.classPt(G2, a, b, y, G2.plot, 13));
      Plot.el('text', { x: G2.sx(1) + 20, y: G2.sy(0) + 34, 'font-size': 22, fill: '#2B2F36', text: '×2' }, G2.plot);
      Plot.el('text', { x: 90, y: 32, 'font-size': 26, 'font-weight': 700, fill: C.act[2], text: 'Hidden space (h₁, h₂)' }, s2);
    },
    notes: {
      objective: 'The key insight of the chapter.',
      explain: 'Left: original points. Right (step 1): the same four inputs after the hidden layer: (0, 0) → (0, 0); (0, 1) and (1, 0) → (1, 0) (they land on the same spot, marked ×2); (1, 1) → (1, 1). Now the 1 (circle) and the 0s (squares) are separated by the output line h₁ − 2h₂ − 0.5 = 0.',
      why: 'This is what hidden layers do in general: re-represent the data so that the next layer’s straight cut works. Deep learning stacks many such re-representations.',
      next: 'Change the weights yourself.',
    },
  });

  /* 13 ─ XOR explorer */
  Deck.slide({
    id: 'c35-13', type: 'interactive-calculator', tag: 'Try it', title: 'XOR explorer: the network’s regions',
    subtitle: 'Green: inputs where the 2-2-1 step network says 1.',
    objective: 'Explore how hidden biases and output weights shape the network’s nonlinear decision region.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `
    <div class="row" style="gap:44px;align-items:flex-start">
      <div style="flex:1"><svg viewBox="0 0 600 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc"></div>
        <div class="readout"><div class="label">Correct</div><div class="v acc"></div></div>
        <div class="btns" style="justify-content:flex-end;margin-top:4px"><button class="btn reset no-print">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = unit(svg, [100, 40, 460, 390]);
      const reg = G.layer(), lay = G.layer(), N = 46;
      UI.controls(body.querySelector('.calc'), [
        { key: 'b1', name: 'Hidden bias <i>b</i>₁ (OR)', min: -2, max: 1, step: 0.1, value: H.b[0], color: 'bias' },
        { key: 'b2', name: 'Hidden bias <i>b</i>₂ (AND)', min: -2, max: 1, step: 0.1, value: H.b[1], color: 'bias' },
        { key: 'v2', name: 'Output weight on <i>h</i>₂', min: -3, max: 1, step: 0.1, value: O.W[1][0], color: 'weight' },
        { key: 'c', name: 'Output bias <i>c</i>', min: -2, max: 1, step: 0.1, value: O.b[0], color: 'bias' },
      ], ctx, ({ b1, b2, v2, c }) => {
        const net = { layers: [{ W: [[1, 1], [1, 1]], b: [b1, b2], act: 'step' }, { W: [[1], [v2]], b: [c], act: 'step' }] };
        const grid = [];
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) grid.push([-0.4 + (i + 0.5) * 1.8 / N, -0.4 + (j + 0.5) * 1.8 / N]);
        const out = NN.network.forward(net, grid).output;
        reg.innerHTML = '';
        const cw = G.W / N + 0.6, chh = G.H / N + 0.6;
        grid.forEach((p, k) => { if (out[k][0] === 1) Plot.el('rect', { x: G.sx(p[0]) - G.W / N / 2, y: G.sy(p[1]) - G.H / N / 2, width: cw, height: chh, fill: C.pred[1] }, reg); });
        lay.innerHTML = ''; pts(G, XOR, lay);
        const o4 = NN.network.forward(net, X).output.map((r) => r[0]);
        X.forEach((x, i) => { if (o4[i] !== XOR[i]) Plot.el('circle', { cx: G.sx(x[0]), cy: G.sy(x[1]), r: 24, fill: 'none', stroke: C.loss[0], 'stroke-width': 3 }, lay); });
        const n = o4.filter((v, i) => v === XOR[i]).length, el = body.querySelector('.acc');
        el.textContent = `${n} of 4`; el.className = 'v acc ' + (n === 4 ? 'c-pred' : 'c-loss');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See a nonlinear region produced by two lines and a combination.',
      explain: 'The green region is computed by running NN.network.forward on a 46 × 46 grid of inputs. With the default weights it is a diagonal band between the lines x₁ + x₂ = 0.5 and x₁ + x₂ = 1.5 — two straight cuts combined.',
      experiments: ['Default: 4 of 4, a band.', 'Output weight on h₂ = 0: the AND neuron is ignored → OR, 3 of 4.', 'b₂ = −0.5 (same as b₁): both hidden neurons are OR → the band disappears.', 'Move b₁ and b₂ to change the band’s width.'],
      next: 'Smooth versions.',
    },
  });

  /* 14 ─ ReLU version and linear collapse */
  const LO = E.linearOne;
  const coef = (v, x, first) => { const m = Math.abs(v) === 1 ? '' : S.fmt(Math.abs(v)); return first ? `${v < 0 ? '−' : ''}${m}${x}` : `${v < 0 ? '−' : '+'} ${m}${x}`; };
  Deck.slide({
    id: 'c35-14', type: 'comparison-table', title: 'With ReLU it works; without a bend it fails',
    subtitle: 'Hidden: h₁ = f(x₁ + x₂), h₂ = f(x₁ + x₂ − 1). Output: ŷ = h₁ − 2h₂. Try f = ReLU, then f = identity (no bend).',
    objective: 'Compare the XOR network with ReLU hidden units and with identity hidden units.',
    concepts: ['Hidden layers create nonlinear boundaries'],
    html: `
    <table class="data" style="width:100%;font-size:30px"><tr><th style="text-align:left">Input</th>${X.map((x) => `<th>(${x.join(', ')})</th>`).join('')}</tr>
      <tr><td style="text-align:left">Target (XOR)</td>${XOR.map((v) => `<td>${v}</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left">ReLU hidden: h</td>${RF.A[1].map((h) => `<td>(${h.join(', ')})</td>`).join('')}</tr>
      <tr data-step="1"><td style="text-align:left">ReLU hidden: ŷ</td>${RF.output.map((o) => `<td class="c-pred b">${S.fmt(o[0])}</td>`).join('')}</tr>
      <tr data-step="2"><td style="text-align:left">Identity hidden: ŷ</td>${LF.output.map((o) => `<td class="c-loss b">${S.fmt(o[0])}</td>`).join('')}</tr></table>
    <div class="statement" data-step="3" style="margin-top:34px">Identity hidden layer collapses to ŷ = ${coef(LO.W[0][0], 'x₁', true)} ${coef(LO.W[1][0], 'x₂')} ${S.fmtTerm(LO.b[0])}: one line again.</div>`,
    notes: {
      objective: 'Connect to Ch 26 (collapse) and Ch 31 (ReLU).',
      explain: 'Same weights as slide 10, but bias 0 and −1 and no output bias. Step 1: with ReLU, h = (0,0), (1,0), (1,0), (2,1) and ŷ = h₁ − 2h₂ = 0, 1, 1, 0 exactly. Step 2: same weights, identity hidden layer: 2, 1, 1, 0 — wrong at (0, 0). Step 3: the identity network collapses to a single affine function (NN.part05.collapseNet).',
      math: `Collapse: W = W₁W₂ = [[1, 1], [1, 1]]·(1, −2)ᵀ = (−1, −1); b = b₁W₂ + b₂ = 0·1 + (−1)(−2) + 0 = 2. So ŷ = −x₁ − x₂ + 2 — a plane, which no threshold can turn into XOR (slide 7).`,
      why: 'Only the corner of ReLU at 0 distinguishes (1, 1) (h₂ = 1) from (0, 0) (h₂ = 0 after cutting −1).',
      next: 'A misconception.',
    },
  });

  /* 15 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does any hidden layer solve XOR?',
    myth: 'Adding a hidden layer always makes the network more powerful.',
    fact: `Only with a nonlinear activation. With identity, the 2-2-1 network outputs (${LF.output.map((o) => S.fmt(o[0])).join(', ')}): still one straight-line formula.`,
    why: 'Layers without bends collapse into one weighted sum plus bias (Ch 26). The activation function is what makes the extra layer count.',
    spec: {
      id: 'c35-15', objective: 'Correct the belief that a hidden layer adds power without a nonlinear activation.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'Any composition of affine maps is affine; any affine map thresholded gives a straight boundary; XOR has no straight boundary.',
        next: 'Check.',
      },
    },
  }));

  /* 16 ─ check */
  Deck.slide(T.check({
    question: 'Run this network on input (1, 1):<br>\\(h_1 = \\mathrm{ReLU}(x_1 + x_2)\\)<br>\\(h_2 = \\mathrm{ReLU}(x_1 + x_2 - 1)\\)<br>\\(\\hat y = h_1 - 2h_2\\)',
    prompt: 'Work out h₁ and h₂ first, then ŷ. Does it match XOR(1, 1) = 0?',
    answer: `<div class="math-md" style="line-height:1.75;font-size:31px">\\(h_1 = \\mathrm{ReLU}(1 + 1) = ${RF.A[1][3][0]}\\)<br>\\(h_2 = \\mathrm{ReLU}(1 + 1 - 1) = ${RF.A[1][3][1]}\\)<br>\\(\\hat y = ${RF.A[1][3][0]} - 2 \\times ${RF.A[1][3][1]} = \\cy{${S.fmt(RF.output[3][0])}}\\)<br>\\(\\text{matches XOR}(1, 1) = 0\\)</div>`,
    spec: {
      id: 'c35-16', objective: 'Compute a forward pass of the ReLU XOR network by hand.',
      notes: {
        expect: '(2, 1) → (2, 1) → 0.',
        mistakes: 'Forgetting the hidden bias −1 on the second neuron: h₂ = 2, ŷ = −2.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 17 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['exactly one of two', 'XOR (exclusive or)', '\\(x_1 \\oplus x_2\\)', 'c-pred', 'this chapter'],
      ['one straight cut is enough', 'linearly separable', '\\(w_1x_1 + w_2x_2 + b = 0\\)', '', 'Ch 28, this chapter'],
      ['neurons between input and output', 'hidden layer', '\\(h = f(\\text{weighted sum})\\)', 'c-act', 'this chapter, Part 6'],
      ['a new view of the data', 'hidden representation', '\\((h_1, h_2)\\)', 'c-act', 'this chapter'],
    ],
    spec: {
      id: 'c35-17', objective: 'Map story phrases to the terminology of separability and hidden layers.',
      notes: { explain: 'One row per click.', next: 'Summary and the end of Part 5.' },
    },
  }));

  /* 18 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 35 in four takeaways',
    lines: [
      { h: 'AND, OR: one neuron', d: 'linearly separable', c: 'weight' },
      { h: 'XOR: no single line', d: 'four inequalities contradict', c: 'loss' },
      { h: 'Hidden layer solves it', d: `OR and not AND → (${SF.output.map((o) => o[0]).join(', ')})`, c: 'act' },
      { h: 'The bend is essential', d: 'identity hidden layer collapses', c: 'grad' },
    ],
    next: { num: 36, title: 'Multiple neurons', text: 'Part 6 begins: layers of many neurons, written with vectors and matrices.' },
    spec: {
      id: 'c35-18', objective: 'Consolidate the chapter and Part 5, and preview Chapter 36.',
      notes: { explain: 'Reveal the takeaways. End of Part 5: activations give networks their bends; Part 6 organises many neurons into layers.', ask: '"How many hidden neurons did XOR need?" (Two.)', next: 'Chapter 36: Multiple neurons.' },
    },
  }));
})();
