/* ===========================================================
   Chapter 08 — Understanding bias                  (Part 2 · CORE)
   Story: with the weight alone (Chapter 07) Ravi's line is pinned to (0, 0) and cannot
   reach every sale. The bias — the "starting price" — shifts the whole line up or down.
   Numbers: NN.ex.p02.ch08. Maths: NN.part02 (neuron, neuronMulti), NN.loss.sae.
   =========================================================== */
(function () {
  const E = NN.ex.p02.ch08, S = NN.scalar, P2 = NN.part02, C = Plot.C, H = NN.data.houses5, NS = window.NeuronSeq;
  const f2 = (v) => S.fmt(v, 2), B0 = E.best0;
  const graphH = (svg, box, o = {}) => Plot.graph(svg, Object.assign({ x: H.plot.x, y: [0, 80], box, xticks: H.plot.xticks, yticks: [0, 20, 40, 60, 80], xlabel: 'Size x (100 sq. ft.)', ylabel: 'Price (₹ lakh)' }, o));

  Deck.chapter({ id: 'c08', part: 2, num: 8, title: 'Understanding bias', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 8, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Understanding bias', questionStep: 1,
    question: 'Chapter 07’s best weight still missed every sale. What is missing from the neuron?',
    spec: {
      id: 'c08-01', objective: 'Pose the chapter question: why does a neuron need a bias?',
      notes: {
        explain: 'Chapter 07 held the bias at 0. Even the best weight left a total miss of about 18. Today we find out why, and fix it.',
        ask: '"What price does ŷ = wx predict for a house of size 0, whatever w is?"',
        expect: 'Zero. That is the problem.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why a bias is needed', d: 'without it every line passes through 0', c: 'bias' },
      { h: 'Bias = vertical shift', d: 'same amount added to every prediction', c: 'pred' },
      { h: 'Any sign', d: 'positive lifts, negative lowers, zero pins', c: 'input' },
      { h: 'Weight vs bias', d: 'slope vs starting value', c: 'weight' },
    ],
    footnote: 'Outcome: you can explain what the bias does to the prediction line, and compute with it.',
    spec: {
      id: 'c08-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Chapter 07: weight = slope; best w with b = 0 ≈ 2.55, still misses.', next: 'Prediction without a bias.' },
    },
  }));

  /* 3 ─ problem: prediction without bias */
  Deck.slide({
    id: 'c08-03', type: 'problem-statement', scene: 'Scene 1', title: 'Prediction without a bias',
    subtitle: `Chapter 07’s best weight with the bias at 0: w ≈ ${f2(B0.w)}.`,
    objective: 'See that the best weight-only line still misses every sale in a systematic way.',
    concepts: ['Prediction without bias'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Small houses: predicted <b>too low</b>.</p>
        <p class="lead" data-step="1">Large houses: predicted <b>too high</b>.</p>
        <p class="lead" data-step="2">Total miss ≈ <b class="c-loss">${S.fmt(B0.sae, 1)}</b>, and no weight alone reaches 0.</p>
        <div class="statement" data-step="3" style="margin-top:18px">Tilting alone cannot fit these sales.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 60, 740, 410]);
      G.line(B0.w, 0, { stroke: C.weight[0], 'stroke-width': 4 });
      const gr = G.layer(); H.rows.forEach((r, i) => Plot.residual(G, r.size, r.price, B0.yhat[i], gr));
      const gt = G.layer(); H.rows.forEach((r, i) => { Plot.target(G, r.size, r.price, gt, 10); Plot.pred(G, r.size, B0.yhat[i], gt, 10); });
      Plot.legend(svg, 110, 24, [{ kind: 'target', label: 'actual y' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'residual', label: 'miss' }], 22);
    },
    notes: {
      objective: 'A systematic failure, not bad luck.',
      explain: `Purple: ŷ = ${f2(B0.w)}x. At size 5 it predicts ${S.fmt(B0.yhat[0], 1)} for a ₹20 lakh sale; at size 25 it predicts ${S.fmt(B0.yhat[4], 1)} for ₹60 lakh. The misses change sign along the line — a pattern, like Chapter 03’s curve.`,
      math: `w = Σxy / Σx² = 3500/1375 ≈ ${f2(B0.w)} minimises the squared error among lines through the origin. Total miss (SAE) ≈ ${f2(B0.sae)}.`,
      ask: 'Where would the line have to cross the price axis to fit? (At 10.)',
      next: 'Why every weight-only line fails the same way.',
    },
  });

  /* 4 ─ limitation of a zero intercept */
  Deck.slide({
    id: 'c08-04', type: 'concept', title: 'Every weight-only line is pinned at zero',
    objective: 'Explain that ŷ = wx always predicts 0 for x = 0, which forces every line through the origin.',
    concepts: ['Limitation of a zero intercept'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-lg">\\[\\cw{w} \\times \\cx{0} = 0\\]</div>
        <p class="lead" data-step="1">Whatever the weight, size 0 gives price 0.</p>
        <p class="lead" data-step="2">But Ravi’s sales point to <b class="c-bias">₹10 lakh</b> at size 0: land, fees, location.</p>
        <div class="statement" data-step="3" style="margin-top:16px">The neuron needs a starting value it can choose.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 60, 740, 410]);
      [1.5, 2, B0.w, 3].forEach((w) => G.line(w, 0, { stroke: C.weight[0], 'stroke-width': 2.5, opacity: 0.75 }));
      Plot.el('circle', { cx: G.sx(0), cy: G.sy(0), r: 9, fill: 'none', stroke: C.loss[0], 'stroke-width': 4 }, G.over);
      const g = Plot.el('g', { 'data-step': 2 }, G.plot);
      G.line(2, 10, { stroke: C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '10 7' }, g);
      Plot.el('circle', { cx: G.sx(0), cy: G.sy(10), r: 11, fill: C.bias[0] }, g);
      const gt = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, gt, 10));
      Plot.legend(svg, 110, 24, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.weight[0], label: 'ŷ = wx, w = 1.5 to 3' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 2 }, svg), 480, 24, [{ kind: 'line', color: C.pred[0], dash: '10 7', label: 'trend of the sales' }], 22);
    },
    notes: {
      objective: 'The root cause.',
      explain: 'Four weight-only lines (w = 1.5, 2, 2.55, 3): a fan pinned at the origin (red circle). Step 1: w × 0 = 0 always. Step 2: extending the sales back to size 0 reaches ₹10 lakh (amber dot) — the dashed line. Step 3: the neuron needs its own adjustable starting value.',
      math: 'The point where a line crosses the vertical axis is its intercept. ŷ = wx has intercept 0 for every w. One parameter controls slope; nothing controls the intercept.',
      ask: 'Does a 0 sq. ft. house exist? (No — the intercept is an extrapolation, but it still decides where the line sits over the real sizes.)',
      next: 'Add the missing parameter.',
    },
  });

  /* 5 ─ why bias: the bias box in the neuron (sequence diagram, same positions) */
  Deck.slide(NS.slide({
    id: 'c08-05', stage: 'prediction', title: 'The bias: the neuron’s starting value',
    subtitle: 'Feed in a house of size 0: only the bias is left.',
    v: { x: [0], w: [2], b: 10 }, hl: ['bias'],
    eq: '\\cy{\\hat{y}} = \\cw{2} \\times \\cx{0} + \\cb{10} = \\cy{10}', eqStep: 1,
    takeaway: 'The bias is the prediction when the input is 0.', takeawayStep: 2,
    objective: 'Identify the bias as the output of the neuron when the input is zero.', concepts: ['Why bias is needed'],
    notes: {
      explain: 'Input 0 enters; the weight gives 0; the bias adds 10; the prediction is 10. Step 1: the calculation. Step 2: the definition that follows.',
      math: 'ŷ = w·0 + b = b. The bias is the intercept of the prediction line. In the neuron it is added after the multiplication (Chapter 06).',
      ask: 'For any input, how much of the prediction comes from the bias? (Always exactly b.)',
      next: 'What the bias does to the whole line.',
    },
  }));

  /* 6 ─ bias as vertical shift (graph) */
  const BS = E.biases;
  Deck.slide({
    id: 'c08-06', type: 'graph-exploration', title: 'The bias shifts the line up and down',
    subtitle: 'Same weight w = 2; three biases. Dots: Ravi’s five sales.',
    objective: 'See that changing b moves the prediction line vertically without changing its slope.',
    concepts: ['Bias as vertical shift'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        ${BS.map((r, i) => `<p class="lead" ${i ? `data-step="${i}"` : ''}>\\(\\cb{b = ${r.b}}\\): line crosses at <b class="c-bias">${r.b}</b>.</p>`).join('')}
        <div class="statement" data-step="3" style="margin-top:18px">Same slope, different height: parallel lines.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 60, 740, 410]);
      const cols = [C.weight[0], C.pred[0], C.bias[0]];
      BS.forEach((r, i) => {
        const g = Plot.el('g', i ? { 'data-step': i } : {}, G.plot);
        G.line(2, r.b, { stroke: cols[i], 'stroke-width': 4 }, g);
        Plot.el('circle', { cx: G.sx(0), cy: G.sy(r.b), r: 9, fill: C.bias[0] }, g);
        Plot.el('text', { x: G.sx(30) + 10, y: G.sy(60 + r.b) + 9, 'font-size': 26, 'font-weight': 700, fill: cols[i], text: `b = ${r.b}` }, Plot.el('g', i ? { 'data-step': i } : {}, svg));
      });
      const gt = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, gt, 9));
      const ar = Plot.arrowMarker(svg, C.bias[0]);
      Plot.el('line', { 'data-step': 2, x1: G.sx(12), x2: G.sx(12), y1: G.sy(24), y2: G.sy(44) + 8, stroke: C.bias[0], 'stroke-width': 3, 'marker-end': `url(#${ar})` }, G.plot);
    },
    notes: {
      objective: 'Bias = vertical shift.',
      explain: 'b = 0 (purple): the weight-only line. Step 1: b = 10 (green) lifts every point by 10 and passes through all five sales. Step 2: b = 20 lifts by another 10 (arrow). Step 3: all three are parallel — the slope is still w = 2.',
      math: 'Changing b by Δb changes every prediction by Δb: (wx + b + Δb) − (wx + b) = Δb. The slope does not depend on b.',
      ask: 'Which bias fits Ravi’s sales? (10.)',
      next: 'The same in numbers.',
    },
  });

  /* 7 ─ shift table (Layout B) */
  const ST = E.shiftTable;
  Deck.slide({
    id: 'c08-07', type: 'numerical-example', title: 'Every prediction moves by the same amount',
    objective: 'Verify numerically that adding a bias adds the same amount to every prediction.',
    concepts: ['Bias as vertical shift', 'Positive, negative and zero bias'],
    html: `
    <table class="data" style="width:100%;font-size:34px">
      <tr><th>size</th>${ST.map((r) => `<th class="c-input" style="font-size:26px">${r.x}</th>`).join('')}</tr>
      <tr><td class="math-sm">\\(2\\cx{x}\\)</td>${ST.map((r) => `<td>${r.b0}</td>`).join('')}</tr>
      <tr data-step="1"><td class="math-sm">\\(2\\cx{x} + \\cb{10}\\)</td>${ST.map((r) => `<td class="c-pred b">${r.b10}</td>`).join('')}</tr>
      <tr data-step="2"><td>change</td>${ST.map((r) => `<td class="c-bias b">+${r.b10 - r.b0}</td>`).join('')}</tr>
      <tr data-step="3"><td>actual price</td>${H.rows.map((r) => `<td>${r.price}</td>`).join('')}</tr>
    </table>
    <div class="statement" data-step="4" style="margin-top:40px">The bias adds the same ${E.shiftTable[0].b10 - E.shiftTable[0].b0} to every house. Total miss: ${E.sae.b0} → ${E.sae.b10}.</div>`,
    notes: {
      objective: 'Constant shift, by hand.',
      explain: 'Row 1: weight only. Step 1: with b = 10. Step 2: the change is +10 in every column. Step 3: the actual prices — the second row matches them exactly. Step 4: total miss 50 → 0.',
      expect: '2x: 10, 20, 30, 40, 50; 2x + 10: 20, 30, 40, 50, 60.',
      ask: 'What would b = −10 do to each prediction? (Subtract 10: 0, 10, 20, 30, 40.)',
      next: 'Negative biases, written correctly.',
    },
  });

  /* 8 ─ negative bias (Layout C) */
  const NG = E.negative;
  Deck.slide(T.derive({
    title: 'A negative bias lowers every prediction',
    intro: `\\(\\cx{x} = ${NG.x}\\), \\(\\cw{w} = ${NG.w}\\), \\(\\cb{b} = ${S.fmt(NG.b)}\\):`,
    rows: [
      { lhs: '\\cy{\\hat{y}}', rhs: '\\cw{w}\\cx{x} + \\cb{b}', why: 'the neuron' },
      { lhs: '', rhs: `\\cw{${NG.w}} \\times \\cx{${NG.x}} + \\cb{(${S.fmt(NG.b)})}`, why: 'substitute; bracket the negative' },
      { lhs: '', rhs: `${NG.wx} - \\cb{${-NG.b}}`, why: 'multiply; adding −10 is subtracting 10' },
      { lhs: '', rhs: `\\cy{${NG.yhat}}`, why: 'result' },
    ],
    result: 'Positive bias lifts, negative bias lowers, zero bias pins the line at 0.',
    spec: {
      id: 'c08-08', objective: 'Compute a prediction with a negative bias using the sign conventions.',
      concepts: ['Positive, negative and zero bias'],
      notes: {
        objective: 'Negative bias, by hand.',
        explain: 'General → substitute → multiply and rewrite → result.',
        math: 'z = 20 + (−10) = 20 − 10 = 10. Written "− 10", never "+ −10" (Chapter 05 convention).',
        mistakes: '20 + 10 = 30 (sign lost); −(20 + 10) = −30.',
        expect: `${NG.yhat}.`,
        next: 'Turn both knobs.',
      },
    },
  }));

  /* 9 ─ weight and bias explorer (Layout D, reference p08) */
  const X = E.explorer;
  Deck.slide({
    id: 'c08-09', type: 'interactive-calculator', tag: 'Try it', title: 'Weight changes slope. Bias changes intercept.',
    subtitle: 'Intercept = where the line crosses the price axis (the amber dot).',
    objective: 'Use the weight and bias together to fit a line to Ravi’s sales.',
    concepts: ['Bias as vertical shift', 'Weight versus bias'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.25"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="calc"></div>
        <div class="eqn math-sm" style="margin:6px 0 4px"></div>
        <div style="border-top:1px solid var(--rule);padding-top:8px;margin-top:6px">
          <div class="small muted pl"></div>
          <div class="out" style="font-size:54px;font-weight:700;color:var(--pred);line-height:1.1"></div>
          <div class="miss" style="font-size:30px;font-weight:700;color:var(--loss);margin-top:4px"></div>
        </div>
        <div class="btns no-print" style="margin-top:10px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 50, 740, 410], { y: [-20, 80], yticks: [-20, 0, 20, 40, 60, 80] });
      Plot.legend(svg, 110, 20, [{ kind: 'target', label: 'actual y' }, { kind: 'line', color: C.pred[0], label: 'ŷ = wx + b' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'residual', label: 'miss' }], 22);
      const gR = G.layer(), ln = G.line(X.w, X.b, { stroke: C.pred[0], 'stroke-width': 4 }), gT = G.layer(), gP = G.layer();
      const bdot = Plot.el('circle', { r: 10, fill: C.bias[0], stroke: '#fff', 'stroke-width': 2 }, G.plot);
      H.rows.forEach((r) => Plot.target(G, r.size, r.price, gT, 10));
      const preds = H.rows.map(() => Plot.pred(G, 0, 0, gP, 10));
      const offs = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight w', min: X.wRange[0], max: X.wRange[1], step: 0.05, value: X.w, color: 'weight', decimals: 2 },
        { key: 'b', name: 'Bias b', unit: '₹ lakh', min: X.bRange[0], max: X.bRange[1], step: 0.5, value: X.b, color: 'bias', decimals: 2 },
        { key: 'x', name: 'Predict for size x', unit: '100 sq. ft.', min: 0, max: 30, step: 0.5, value: X.x, color: 'input', decimals: 2 },
      ], ctx, ({ w, b, x }) => {
        G.setLine(ln, w, b); bdot.setAttribute('cx', G.sx(0)); bdot.setAttribute('cy', G.sy(b));
        gR.innerHTML = ''; offs.innerHTML = '';
        const yhat = H.X.map((xi) => P2.neuron(xi, w, b).yhat);
        H.rows.forEach((r, i) => { Plot.movePred(preds[i], G, r.size, yhat[i]); Plot.residual(G, r.size, r.price, yhat[i], gR); if (!G.inside(r.size, yhat[i])) Plot.offscreen(G, r.size, yhat[i], offs); });
        const n = P2.neuron(x, w, b);
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat{y}} = \\cw{${S.paren(w, 2)}} \\times \\cx{${S.fmt(x, 2)}} \\cb{${S.fmtTerm(b, 2)}} = ${S.fmt(n.yhat, 2)}`);
        body.querySelector('.pl').textContent = `Prediction for x = ${S.fmt(x, 2)}`;
        body.querySelector('.out').innerHTML = `${S.fmt(n.yhat, 2)} <span style="font-size:28px">lakh</span>`;
        body.querySelector('.miss').textContent = `Total miss = ${S.fmt(NN.loss.sae(H.Y, yhat), 2)}`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Both knobs together.',
      explain: 'Starts at w = 2, b = 0: total miss 50, every sale 10 above its prediction. The amber dot marks the intercept (0, b).',
      experiments: [
        'Raise b to 10: total miss 0; prediction for size 12 = 34.',
        'b = 20: every diamond moves up 10; total miss 50 again (now all predictions too high).',
        'w = 1.5, b = 10 (reference p08): prediction 28 for size 12; misses grow with size.',
        `w = ${f2(B0.w)}, b = 0: Chapter 07’s best weight-only line, miss ≈ ${S.fmt(B0.sae, 1)}.`,
        'b = −20, w = −1: predictions fall below the chart; arrows show their true values.',
      ],
      math: 'Prediction ŷ = wx + b; total miss = Σ|yᵢ − ŷᵢ| over the five sales. Chapter 15 replaces total miss with the mean squared error (MSE).',
      why: 'Two parameters, two independent jobs: w tilts, b lifts. Training (Part 4) adjusts both at once.',
      next: 'Side by side.',
    },
  });

  /* 10 ─ weight vs bias (comparison) */
  Deck.slide(T.compare({
    title: 'Weight versus bias',
    cols: ['', '<span class="c-weight">Weight <span style="text-transform:none">w</span></span>', '<span class="c-bias">Bias <span style="text-transform:none">b</span></span>'],
    rows: [
      ['Operation', 'multiplies the input', 'is added after multiplying'],
      ['On the graph', 'slope: tilts the line', 'intercept: shifts the line'],
      ['Depends on the input?', 'yes: contributes w × x', 'no: always contributes b'],
      ['Unit (Ravi)', '₹ lakh per 100 sq. ft.', '₹ lakh'],
      ['Ravi’s value', '2', '10'],
    ],
    reveal: true,
    statement: 'Both are parameters: both are learned from data.',
    spec: {
      id: 'c08-10', objective: 'Compare the roles of weight and bias in a neuron.',
      concepts: ['Weight versus bias'],
      notes: { explain: 'One row per click.', ask: 'Which parameter would change if every house in a city cost ₹5 lakh more because of a new tax? (The bias.) If houses got pricier per square foot? (The weight.)', next: 'A neat way to see the bias as a weight.' },
    },
  }));

  /* 11 ─ deep dive: bias as a weight on a constant input of 1 */
  const AW = E.asWeight;
  Deck.slide(T.derive({
    title: 'Deep dive: the bias is a weight on the constant 1',
    intro: 'Give the neuron an extra input that is always 1:',
    rows: [
      { lhs: '\\cy{\\hat{y}}', rhs: '\\cw{w}\\cx{x} + \\cb{b}', why: 'the neuron' },
      { lhs: '', rhs: '\\cw{w}\\cx{x} + \\cb{b} \\times \\cx{1}', why: 'multiplying by 1 changes nothing' },
      { lhs: '', rhs: `\\cw{${AW.w[0]}} \\times \\cx{${AW.x[0]}} + \\cb{${AW.w[1]}} \\times \\cx{1} = ${AW.contributions[0]} + ${AW.contributions[1]}`, why: 'two weighted inputs' },
      { lhs: '', rhs: `\\cy{${AW.yhat}}`, why: 'same prediction' },
    ],
    result: 'A bias behaves like a weight whose input is always 1.',
    spec: {
      id: 'c08-11', objective: 'Rewrite the bias as a weight on a constant input of 1.',
      concepts: ['Why bias is needed'],
      notes: {
        objective: 'An equivalent view used later with vectors and matrices.',
        explain: 'DEEP_DIVE slide — skip with beginners. b = b × 1, so the bias is a weight attached to an input that never changes.',
        math: 'With vectors (Chapter 11–12): ŷ = w·x + b = [w, b]·[x, 1]. Some books fold the bias into the weights this way. This course keeps b separate, because it is learned and interpreted separately.',
        ask: 'Why can the constant-1 input not replace the bias’s role of "shifting the line"? (It does exactly that — it IS the shift.)',
        next: 'The word "bias" has another meaning.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does “bias” mean the neuron is unfair?',
    myth: 'A neuron with a bias is prejudiced: it favours some houses.',
    fact: 'Here bias is just the <b>starting value</b> \\(\\cb{b}\\): the same amount added to every prediction. It treats every house identically.',
    why: 'Unfairness in data or models is a different idea, also called bias — and statistical bias of an estimator is a third (Chapter 70). Same word, three meanings.',
    spec: {
      id: 'c08-12', objective: 'Separate the bias parameter from social and statistical meanings of “bias”.',
      notes: { explain: 'Belief, fact (step 1), the other meanings (step 2).', ask: 'If b = 10 for one house, what is it for the next? (10.)', next: 'Check yourself.' },
    },
  }));

  /* 13 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A neuron has \\(\\cw{w} = ${K.w}\\) and \\(\\cb{b} = ${S.fmt(K.b)}\\).<br>1. Predict for \\(\\cx{x} = 0\\) and \\(\\cx{x} = 3\\).<br>2. Where does its line cross the price axis?`,
    answer: `1. \\(\\cw{${K.w}} \\times 0 − ${-K.b} = \\mathbf{${S.fmt(K.at0)}}\\);&nbsp; \\(\\cw{${K.w}} \\times 3 − ${-K.b} = \\mathbf{${S.fmt(K.at3)}}\\)<br>2. At \\(\\cb{${S.fmt(K.b)}}\\): the bias.`,
    spec: {
      id: 'c08-13', objective: 'Compute predictions with a negative bias and read the intercept.',
      notes: { explain: 'Give 45 seconds.', expect: '−4 and 2; intercept −4.', mistakes: '2 × (3 − 4) = −2; reading the intercept as w.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 08 in four takeaways',
    lines: [
      { h: 'Without a bias: through 0', d: `best weight alone still misses ≈ ${S.fmt(B0.sae, 1)}`, c: 'bias' },
      { h: 'The bias shifts the line', d: 'same amount added to every prediction', c: 'pred' },
      { h: 'Any sign', d: 'b = output when x = 0 (the intercept)', c: 'input' },
      { h: 'w tilts, b lifts', d: 'two parameters, two jobs, both learned', c: 'weight' },
    ],
    next: { num: 9, title: 'The complete single-input neuron', text: 'Weight and bias together: ŷ = wx + b, computed by hand and on a live calculator.' },
    spec: {
      id: 'c08-14', objective: 'Consolidate the chapter and preview Chapter 09.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"What does the bias predict for a house of size 0?" (b itself.)', next: 'Chapter 09: the complete single-input neuron.' },
    },
  }));
})();
