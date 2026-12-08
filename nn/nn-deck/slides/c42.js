/* ===========================================================
   Chapter 42 — Hidden layer representations      (Part 6 · CORE)
   Story: what do hidden neurons compute? NEW FEATURES. The output neuron is just
   a linear model on those features.
     · XOR (Ch 35): h₁ = ReLU(x₁ + x₂), h₂ = ReLU(x₁ + x₂ − 1), ŷ = h₁ − 2h₂ → the four
       points become separable by a line in hidden space. Without ReLU they lie on a line.
     · Stage 5: one hidden neuron builds "size, only in premium areas".
     · Stage 4: m hidden hinge neurons ReLU(kⱼ − distance) bend a curve; more neurons, lower MSE.
   Numbers: NN.ex.p06.ch42, NN.caseStudy (cs4-nonlinear, cs5-interaction), NN.part06.hingeFit.
   =========================================================== */
(function () {
  const E = NN.ex.p06.ch42, S = NN.scalar, N = NN.network, P6 = window.P6, C = Plot.C, f2 = P6.f2;
  const XR = E.xor, H0 = XR.net.layers[0], O = XR.net.layers[1];
  const xorNet = (b2, act) => ({ layers: [{ W: H0.W, b: [H0.b[0], b2], act }, O] });
  const xf = N.forward(XR.net, XR.X), Hx = xf.A[1], Yx = xf.output.map((r) => r[0]);
  const I = E.interaction, If = N.forward(I.net, I.rows.map((r) => [r.size, r.premium]));
  const cs4 = NN.caseStudy.byId['cs4-nonlinear'], R4 = cs4.rows, CU = E.curve;
  const fits = Array.from({ length: CU.maxHidden }, (_, k) => NN.part06.hingeFit(R4, k + 1, CU.span));

  /** class markers: y = 1 filled green circle, y = 0 hollow navy square (shape-distinct) */
  const mark = (G, x, y, cls, parent) => (cls
    ? Plot.el('circle', { cx: G.sx(x), cy: G.sy(y), r: 14, fill: C.pred[0], stroke: '#fff', 'stroke-width': 3 }, parent || G.plot)
    : Plot.el('rect', { x: G.sx(x) - 12, y: G.sy(y) - 12, width: 24, height: 24, fill: '#fff', stroke: C.navy[0], 'stroke-width': 4 }, parent || G.plot));
  const keyHtml = `<span style="display:inline-block;width:20px;height:20px;border-radius:50%;background:${C.pred[0]};vertical-align:-2px"></span> XOR = 1 &nbsp; <span style="display:inline-block;width:18px;height:18px;border:4px solid ${C.navy[0]};vertical-align:-2px"></span> XOR = 0`;

  Deck.chapter({ id: 'c42', part: 6, num: 42, title: 'Hidden layer representations', complete: true });

  /* 1 ─ opener */
  Deck.slide(T.opener({
    num: 42, part: 6, partTitle: 'From neurons to layered networks', chapterTitle: 'Hidden layer representations', questionStep: 1,
    question: 'Nobody tells a hidden neuron what to compute. So what does it compute?',
    spec: {
      id: 'c42-01', objective: 'Pose the chapter question: what do hidden layers represent?',
      notes: {
        prereq: 'XOR is not linearly separable and a 2–2–1 network solves it (Ch 35). Dense layers (Ch 39), architecture (Ch 40).',
        explain: 'Today we open the hidden layer and look at its numbers for three problems: XOR, the premium-area interaction (stage 5) and the curved distance effect (stage 4).',
        ask: '"If you could add one new column to Ravi’s data, what would it be?"',
        expect: 'Ideas like "size in a premium area" or "close to the centre" — exactly what hidden neurons can build.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'New features', d: 'hidden neurons compute new columns', c: 'act' },
      { h: 'XOR, solved', d: 'a line works in hidden space', c: 'input' },
      { h: 'Interactions', d: 'one neuron builds “size × premium”', c: 'weight' },
      { h: 'Curves', d: 'more hidden neurons, better fit', c: 'pred' },
    ],
    footnote: 'Outcome: you can compute a hidden representation and explain why it helps the output neuron.',
    spec: {
      id: 'c42-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Ch 35, 39–41.', next: 'Back to XOR.' },
    },
  }));

  /* 3 ─ problem: XOR in input space */
  Deck.slide({
    id: 'c42-03', type: 'problem-statement', title: 'XOR: no straight line separates the classes',
    objective: 'Recall why a single neuron cannot solve XOR.',
    concepts: ['What a hidden neuron computes'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1"><svg viewBox="0 0 640 560" style="width:100%;max-height:560px"></svg></div>
      <div class="col"><p class="lead">${keyHtml}</p><p class="lead" style="margin-top:24px">Opposite corners share a class. Any line leaves one point on the wrong side.</p>
      <div class="statement" data-step="1" style="margin-top:30px">Change the features, not the line.</div></div></div>`,
    mount(body) {
      const G = Plot.graph(body.querySelector('svg'), { x: [-0.5, 1.5], y: [-0.5, 1.5], box: [120, 30, 480, 440], xticks: [0, 1], yticks: [0, 1], xlabel: 'x₁', ylabel: 'x₂', fs: 24 });
      XR.X.forEach(([a, b], i) => mark(G, a, b, XR.y[i]));
    },
    notes: {
      objective: 'Set up the puzzle hidden layers solve.',
      explain: 'The four XOR inputs: (0,0) and (1,1) give 0 (squares); (0,1) and (1,0) give 1 (circles).',
      why: 'A single neuron draws one straight boundary (Ch 34–35). No straight line puts both circles on one side and both squares on the other.',
      ask: 'Try to draw one line with your finger that separates them.',
      next: 'Compute new features for the four points.',
    },
  });

  /* 4 ─ the hidden representation, by hand */
  Deck.slide({
    id: 'c42-04', type: 'worked-example', title: 'Two hidden neurons compute two new features',
    subtitle: 'h₁ = ReLU(x₁ + x₂), h₂ = ReLU(x₁ + x₂ − 1), ŷ = h₁ − 2h₂',
    objective: 'Compute the hidden representation of the four XOR points.',
    concepts: ['What a hidden neuron computes', 'Intermediate representations'],
    valign: 'center',
    html: `<table class="data" style="width:100%;font-size:32px">
      <tr style="text-transform:none"><th style="text-transform:none">x₁</th><th style="text-transform:none">x₂</th><th style="text-transform:none">x₁ + x₂</th><th class="c-act" style="text-transform:none" data-step="1">h₁</th><th class="c-act" style="text-transform:none" data-step="2">h₂</th><th class="c-pred" style="text-transform:none" data-step="3">ŷ = h₁ − 2h₂</th><th data-step="3">XOR</th></tr>
      ${XR.X.map(([a, b], i) => `<tr><td class="c-input">${a}</td><td class="c-input">${b}</td><td>${a + b}</td><td class="c-act b" data-step="1">${f2(Hx[i][0])}</td><td class="c-act b" data-step="2">ReLU(${S.fmt(a + b - 1)}) = ${f2(Hx[i][1])}</td><td class="c-pred b" data-step="3">${f2(Hx[i][0])} − ${f2(2 * Hx[i][1])} = ${f2(Yx[i])}</td><td data-step="3">${XR.y[i]}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="4" style="margin-top:34px">h₂ switches on only for (1, 1): “both inputs on”.</div>`,
    notes: {
      objective: 'Hidden values for every point, column by column.',
      explain: 'Step 1: h₁ = ReLU(x₁ + x₂) counts the inputs that are on. Step 2: h₂ = ReLU(x₁ + x₂ − 1) is 0 unless both are on — the bias −1 sets the threshold. Step 3: the output neuron computes h₁ − 2h₂ (weights v = (1, −2), bias 0).',
      math: 'Hidden W = [[1, 1], [1, 1]], b = (0, −1). H = [[0, 0], [1, 0], [1, 0], [2, 1]]. ŷ = (0, 1, 1, 0) = XOR exactly.',
      why: 'The output neuron is still a linear model — but on (h₁, h₂) instead of (x₁, x₂). The hidden layer changed the features.',
      mistakes: 'Forgetting ReLU for (0, 0): x₁ + x₂ − 1 = −1 → 0, not −1.',
      ask: 'What does h₂ "detect"? (The AND of the inputs.)',
      next: 'See the new features as a picture, and change them.',
    },
  });

  /* 5 ─ XOR transformation viewer (Layout D) */
  Deck.slide({
    id: 'c42-05', type: 'interactive-experiment', tag: 'Experiment', title: 'XOR in hidden space',
    subtitle: 'Right: each input point redrawn at its new features (h₁, h₂).',
    objective: 'See the hidden layer move the XOR points so that one line separates them, and see why ReLU and the bias are needed.',
    concepts: ['Learned feature transformations', 'Intermediate representations'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.6"><svg viewBox="0 0 980 500" style="width:100%"></svg><p class="lead" style="margin:4px 0 0;font-size:26px">${keyHtml} &nbsp; <span class="c-pred">- - -</span> ŷ = 0.5</p></div>
      <div class="col card" style="padding:14px 22px">
        <div class="calc io-in"></div>
        <div class="btns no-print" style="margin-top:8px"><span class="small muted">Hidden activation:</span><button class="btn" data-act="relu">ReLU</button><button class="btn" data-act="identity">identity</button></div>
        <div class="io-out out small" style="margin-top:10px"></div>
        <div class="btns no-print" style="margin-top:8px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const st = ctx.state; st.act = st.act || H0.act;
      const svg = body.querySelector('svg');
      let api;
      const draw = (v) => {
        svg.innerHTML = '';
        const f = N.forward(xorNet(v.b2, st.act), XR.X), H = f.A[1], Y = f.output.map((r) => r[0]);
        const Gi = Plot.graph(svg, { x: [-0.5, 1.5], y: [-0.5, 1.5], box: [90, 50, 340, 360], xticks: [0, 1], yticks: [0, 1], xlabel: 'x₁', ylabel: 'x₂', fs: 22 });
        const Gh = Plot.graph(svg, { x: [-0.5, 2.5], y: [-2, 2], box: [640, 50, 300, 360], xticks: [0, 1, 2], yticks: [-2, -1, 0, 1, 2], xlabel: 'h₁', ylabel: 'h₂', fs: 22 });
        Plot.el('text', { x: 260, y: 30, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.input[2], text: 'Input space' }, svg);
        Plot.el('text', { x: 790, y: 30, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.act[2], text: 'Hidden space' }, svg);
        Plot.el('path', { d: 'M458,230 L530,230', stroke: C.navy[0], 'stroke-width': 4, 'marker-end': `url(#${Plot.arrowMarker(svg, C.navy[0])})` }, svg);
        // the output neuron's boundary ŷ = threshold:  h₁ − 2h₂ = t  →  h₂ = (h₁ − t)/2
        Gh.line(0.5, -XR.threshold / 2, { stroke: C.pred[0], 'stroke-dasharray': '10 7', 'stroke-width': 3.5 });
        XR.X.forEach(([a, b], i) => { mark(Gi, a, b, XR.y[i]); mark(Gh, H[i][0], H[i][1], XR.y[i]); });
        if (Math.abs(H[1][0] - H[2][0]) < 1e-9 && Math.abs(H[1][1] - H[2][1]) < 1e-9 && Gh.inside(H[1][0], H[1][1])) Plot.el('text', { x: Gh.sx(H[1][0]) + 20, y: Gh.sy(H[1][1]) + 36, 'font-size': 22, 'font-weight': 700, fill: C.pred[2], text: '2 points' }, svg);
        const ok = Y.map((y, i) => (y > XR.threshold ? 1 : 0) === XR.y[i]), nOk = ok.filter(Boolean).length;
        body.querySelector('.out').innerHTML = `ŷ = ${Y.map(f2).join(', ')}<br><b class="${nOk === 4 ? 'c-pred' : 'c-loss'}">${nOk} of 4 correct</b> (ŷ &gt; ${XR.threshold} means 1)`;
        body.querySelectorAll('[data-act]').forEach((bt) => bt.classList.toggle('primary', bt.dataset.act === st.act));
      };
      api = UI.controls(body.querySelector('.calc'), [
        { key: 'b2', name: 'Bias of h₂', min: -1.5, max: 0.5, step: 0.5, value: H0.b[1], color: 'bias' },
      ], ctx, draw);
      ctx.on(body, 'click', (e) => { const bt = e.target.closest('[data-act]'); if (bt) { st.act = bt.dataset.act; draw(api.values()); } });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.act = H0.act; api.reset(); });
    },
    notes: {
      objective: 'Make "the hidden layer changes the features" visible.',
      explain: 'Left: the inputs. Right: the same four houses described by (h₁, h₂). The dashed green line is where the output neuron gives ŷ = 0.5. (0, 1) and (1, 0) land on the SAME hidden point (1, 0).',
      experiments: [
        'Default (b₂ = −1, ReLU): circles below the line, squares above → 4 of 4 correct.',
        'Switch to identity: hidden points (0, −1), (1, 0), (1, 0), (2, 1) lie on ONE straight line (h₂ = h₁ − 1). A linear layer only stretches and slides the points; ŷ = 2, 1, 1, 0 → 2 of 4.',
        'ReLU with b₂ = 0: h₂ = h₁, points on the diagonal → ŷ = 0, −1, −1, −2 → 2 of 4.',
        'ReLU with b₂ = −1.5: h₂ = 0.5 only for (1, 1): ŷ = 0, 1, 1, 1 → 3 of 4.',
      ],
      why: 'ReLU bends: it folds (0, 0) up from (0, −1) to (0, 0), off the line of the other points. That fold is what a linear map cannot do.',
      math: 'Identity hidden layer: ŷ = (xW₁ + b₁)W₂ + b₂ = x(W₁W₂) + (b₁W₂ + b₂) — still one linear neuron (Ch 33).',
      ask: 'Which value of b₂ makes h₂ a detector of "both inputs on"? (Any value in (−2, −1], e.g. −1.)',
      next: 'The same idea on Ravi’s data.',
    },
  });

  /* 6 ─ stage 5: an interaction feature */
  const ip = I.net.layers;
  Deck.slide({
    id: 'c42-06', type: 'worked-example', title: 'One hidden neuron builds “size in a premium area”',
    subtitle: 'Case study stage 5 (synthetic): premium = 1 in a premium area, 0 elsewhere.',
    objective: 'Compute a hidden neuron that represents an interaction between two features.',
    concepts: ['What a hidden neuron computes', 'Combining simpler features'],
    valign: 'center',
    html: `<p class="lead" style="margin:0 0 18px">h₁ = ReLU(size), &nbsp; h₂ = ReLU(size + 30·premium − 30), &nbsp; ŷ = 1.5h₁ + 1.2h₂ + 10</p>
    <table class="data" style="width:100%;font-size:32px">
      <tr><th>Size (100 sq. ft.)</th><th>Premium</th><th class="c-act" style="text-transform:none">h₁</th><th class="c-act" style="text-transform:none" data-step="1">h₂</th><th class="c-pred" style="text-transform:none" data-step="2">ŷ (prediction)</th><th data-step="2">Price (₹ lakh)</th></tr>
      ${I.rows.map((r, i) => `<tr><td class="c-input">${f2(r.size)}</td><td class="c-input">${r.premium}</td><td class="c-act">${f2(If.A[1][i][0])}</td><td class="c-act b" data-step="1">${f2(If.A[1][i][1])}</td><td class="c-pred b" data-step="2">${f2(If.output[i][0])}</td><td data-step="2">${f2(r.price)}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="3" style="margin-top:30px">h₂ = size in premium areas, 0 elsewhere: a feature nobody recorded.</div>`,
    notes: {
      objective: 'A hidden neuron as an interaction detector.',
      explain: 'The first four stage-5 houses. h₁ copies the size. Step 1: h₂ — for a premium house, size + 30 − 30 = size; otherwise size − 30 < 0 → 0. Step 2: the output adds 1.5 per unit of size everywhere and 1.2 extra in premium areas.',
      math: `ŷ = 1.5·size + 1.2·size·premium + 10 = (1.5 + 1.2·premium)·size + 10: the stage-5 rule exactly. House 2: 1.5·25.7 + 1.2·25.7 + 10 = ${f2(If.output[1][0])}.`,
      why: 'A linear model on (size, premium) cannot represent size × premium. With the hidden neuron, the output layer is linear in (h₁, h₂) and fits the rule.',
      mistakes: 'Thinking the −30 is arbitrary: it must be larger than any size in the data (sizes are below 30) so that h₂ is 0 for every non-premium house.',
      ask: 'What is h₂ for a 35-size non-premium house? (5 — the trick breaks: a reason the network should learn its own weights.)',
      next: 'Hidden neurons can also bend a curve.',
    },
  });

  /* 7 ─ stage 4: hinge features, experiment with the number of hidden neurons */
  const D = R4.map((r) => r.distance), P = R4.map((r) => r.price);
  Deck.slide({
    id: 'c42-07', type: 'interactive-experiment', tag: 'Experiment', title: 'More hidden neurons, more bends',
    subtitle: 'Case study stage 4 (synthetic): price falls fast near the centre, then levels off.',
    objective: 'See that each hidden ReLU neuron adds one bend, and that more neurons fit the curve better.',
    concepts: ['Combining simpler features', 'Learned feature transformations'],
    html: `<div class="row" style="gap:30px;align-items:flex-start">
      <div style="flex:1.6"><svg viewBox="0 0 960 500" style="width:100%"></svg>
        <p class="lead" style="margin:4px 0 0 60px;font-size:24px"><span style="white-space:nowrap"><span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${C.navy[0]}"></span> house sold</span> &nbsp; <span style="white-space:nowrap"><span style="display:inline-block;width:30px;border-top:5px solid ${C.pred[0]};vertical-align:middle"></span> prediction</span> &nbsp; <span style="white-space:nowrap"><span style="display:inline-block;width:30px;border-top:3px dashed ${C.act[0]};vertical-align:middle"></span> bend (one hidden neuron)</span></p></div>
      <div class="col card" style="padding:16px 22px">
        <div class="calc io-in"></div>
        <div class="io-out out" style="margin-top:12px"></div>
        <div class="btns no-print" style="margin-top:10px;justify-content:flex-end"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      UI.controls(body.querySelector('.calc'), [
        { key: 'm', name: 'Hidden neurons', min: 1, max: CU.maxHidden, step: 1, value: CU.defaultHidden, color: 'act', decimals: 0 },
      ], ctx, (v) => {
        const m = Math.round(v.m), F = fits[m - 1];
        svg.innerHTML = '';
        const G = Plot.graph(svg, { x: [0, 25], y: [0, 100], box: [110, 20, 820, 380], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 25, 50, 75, 100], xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)', fs: 22 });
        F.knots.forEach((k) => Plot.el('line', { x1: G.sx(k), x2: G.sx(k), y1: G.T, y2: G.T + G.H, stroke: C.act[0], 'stroke-width': 2, 'stroke-dasharray': '4 6' }, G.plot));
        D.forEach((d, i) => Plot.target(G, d, P[i], null, 8));
        G.curve(F.predict, { stroke: C.pred[0], 'stroke-width': 5 });
        body.querySelector('.out').innerHTML = `<div>bends at ${F.knots.map((k) => f2(k)).join(', ')} km</div><div style="margin-top:8px">training MSE <b class="c-loss">${f2(F.mse)}</b></div>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'The number of hidden neurons controls how flexible the curve is.',
      explain: 'Each hidden neuron is hⱼ = ReLU(kⱼ − distance): zero beyond kⱼ km, rising linearly closer in. The output is ŷ = c + Σ vⱼhⱼ, with c and vⱼ fitted by least squares (dashed teal lines mark the bends kⱼ). The hidden weights are fixed here so we can see the effect of width alone; in Part 7 they are learned too.',
      experiments: [
        '1 neuron (bend at 25): a straight line, MSE ≈ 75.39.',
        '2 neurons: MSE ≈ 14.14 — one bend already captures most of the drop.',
        '3 neurons (default): MSE ≈ 7.93.',
        '6 neurons: MSE ≈ 5.09. Each extra neuron helps less; the remainder is mostly noise (σ = 3, so the best achievable MSE is about 9 on average — fitting below it starts to chase noise).',
      ],
      math: 'MSE for m = 1 … 6: 75.39, 14.14, 7.93, 6.57, 5.53, 5.09 (NN.part06.hingeFit, pinned in tests). The truth is 15 + 80e^(−d/6).',
      why: 'A sum of ReLU hinges is a piecewise-linear curve. With enough hinges it can follow any reasonable curve — the idea behind universal approximation.',
      ask: 'Why does MSE keep falling even when the curve looks right? (Extra bends start fitting the noise: training error always falls with more capacity — Part 8.)',
      next: 'The general picture.',
    },
  });

  /* 8 ─ formula: output = linear model on learned features */
  Deck.slide(T.formula({
    title: 'The output layer is a linear model on new features',
    tex: `\\cy{\\hat{y}} = \\underbrace{\\cw{v_1}\\,\\ca{h_1} + \\cw{v_2}\\,\\ca{h_2} + \\dots + \\cw{v_m}\\,\\ca{h_m} + \\cb{c}}_{\\text{linear, as in Part 2}}, \\qquad \\ca{h_j} = \\ca{f}(\\cx{\\vx}\\,\\cw{\\mathbf{w}_j} + \\cb{b_j})`,
    legend: [
      { tex: '\\ca{h_j}', meaning: 'hidden feature j: built from the inputs' },
      { tex: '\\cw{v_j},\\ \\cb{c}', meaning: 'output weights and bias: combine the features' },
      { tex: '\\ca{f}', meaning: 'a non-linear activation (ReLU): without it, no new shapes' },
    ],
    reveal: true,
    spec: {
      id: 'c42-08', objective: 'Describe a one-hidden-layer network as linear regression on learned features.',
      concepts: ['Learned feature transformations', 'Hierarchical and distributed representations'],
      notes: {
        objective: 'One sentence that explains hidden layers.',
        explain: 'The output neuron is exactly the linear model of Part 2. The hidden layer decides WHICH features it sees.',
        why: 'Before neural networks, people engineered features by hand (log of distance, size × premium …). A network learns its features from data: representation learning.',
        math: 'XOR: v = (1, −2), c = 0. Stage 5: v = (1.5, 1.2), c = 10. Stage 4: v and c from least squares.',
        ask: 'In a deep network, what does the second hidden layer read? (The first layer’s features: it builds features of features.)',
        next: 'A tempting but wrong belief.',
      },
    },
  }));

  /* 9 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does every hidden neuron mean something?',
    myth: 'Each hidden neuron learns a clear human concept, like “premium size”.',
    fact: 'Ours are <b>hand-chosen</b> to be readable. Trained neurons are usually mixtures that no single word describes.',
    why: 'Training only asks the OUTPUT to be good. Any hidden features that help are acceptable, readable or not. Interpreting them is a research field of its own.',
    spec: {
      id: 'c42-09', objective: 'Recognise that learned hidden features need not be interpretable.',
      concepts: ['Hidden neurons need not be human-interpretable'],
      notes: {
        explain: 'Belief, fact, why.',
        math: 'Many different hidden weights give the same output: swap h₁ and h₂ (and v₁, v₂) and nothing changes. So a neuron’s "meaning" is not even unique.',
        ask: 'In the 2–2–1 XOR network, could h₁ and h₂ swap roles? (Yes — swap columns of W and entries of b and v.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 10 ─ knowledge check */
  const KN = N.forward(xorNet(0, 'relu'), XR.X);
  Deck.slide(T.check({
    question: 'XOR network with the bias of h₂ changed from −1 to <b>0</b> (so h₂ = ReLU(x₁ + x₂)).<p style="margin-top:16px">1. Hidden points (h₁, h₂) for the four inputs?<br>2. Outputs ŷ = h₁ − 2h₂? Does it solve XOR?</p>',
    answer: `<div class="small muted" style="margin-bottom:6px">Now h₁ = h₂ = ReLU(x₁ + x₂). E.g. (0, 1): h₁ = h₂ = 1, ŷ = 1 − 2·1 = −1.</div>1. ${KN.A[1].map((h) => `(${h.map(f2).join(', ')})`).join(', ')}<br>2. ŷ = ${KN.output.map((r) => f2(r[0])).join(', ')}: no — h₂ = h₁, so the points lie on one line.`,
    spec: {
      id: 'c42-10', objective: 'Compute a hidden representation and judge whether it makes the problem linearly separable.',
      notes: {
        explain: 'Same as the experiment with b₂ = 0.',
        expect: 'H = (0,0), (1,1), (1,1), (2,2); ŷ = 0, −1, −1, −2. Two identical features add nothing new.',
        mistakes: 'Thinking more neurons always help: two neurons computing the same thing are one neuron.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 11 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['a new column the network invents', 'hidden feature', '\\(\\ca{h_j} = \\ca{f}(\\cx{\\vx}\\cw{\\mathbf{w}_j} + \\cb{b_j})\\)', 'c-act', 'this chapter'],
      ['the house described by those columns', 'hidden representation', '\\(\\ca{\\mathbf{h}}\\) <span style="font-family:Inter,sans-serif">(or</span> \\(\\ca{\\mathbf{A}^{(1)}}\\)<span style="font-family:Inter,sans-serif">)</span>', 'c-act', 'this chapter'],
      ['“value of size depends on area”', 'interaction', '<span style="font-family:Inter,sans-serif">size × premium</span>', '', 'this chapter'],
      ['learning the columns from data', 'representation learning', '<span style="font-family:Inter,sans-serif">trained </span>\\(\\cw{\\mW^{(1)}}, \\cb{\\vb^{(1)}}\\)', '', 'Part 7'],
    ],
    spec: {
      id: 'c42-11', objective: 'Map the story words to representation terms.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 12 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 42 in four takeaways',
    lines: [
      { h: 'Hidden = new features', d: 'each neuron computes a new column', c: 'act' },
      { h: 'XOR', d: 'separable by a line in hidden space', c: 'input' },
      { h: 'Interactions and curves', d: 'size × premium; one bend per neuron', c: 'weight' },
      { h: 'ReLU matters', d: 'without it, nothing new can be built', c: 'pred' },
    ],
    next: { num: 43, title: 'Forward propagation', text: 'Follow one house through the 2–2–1 network, every operation, up to its loss.' },
    spec: {
      id: 'c42-12', objective: 'Consolidate the chapter and preview Chapter 43.',
      notes: {
        explain: 'Reveal the takeaways.',
        ask: '"Can you list every multiplication a 2–2–1 network does for one house?" (Chapter 43: 6 of them, plus sums, biases, activations and the loss.)',
        next: 'Chapter 43: forward propagation.',
      },
    },
  }));
})();
