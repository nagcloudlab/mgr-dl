/* ===========================================================
   Chapter 07 — Understanding weights               (Part 2 · CORE)
   Story: in a new suburb, each unit of size is worth a different amount. The weight
   is the neuron's "price per unit of size": a multiplier, an influence, a slope.
   In this chapter the bias is held at 0 so the weight's effect is seen alone; Chapter 08 frees it.
   Numbers: NN.ex.p02.ch07. Maths: NN.part02 (neuron, fitThroughOrigin), NN.loss.sae.
   =========================================================== */
(function () {
  const E = NN.ex.p02.ch07, S = NN.scalar, P2 = NN.part02, C = Plot.C, H = NN.data.houses5, NS = window.NeuronSeq;
  const f2 = (v) => S.fmt(v, 2);
  const graphH = (svg, box, o = {}) => Plot.graph(svg, Object.assign({ x: H.plot.x, y: [-20, 80], box, xticks: H.plot.xticks, yticks: [-20, 0, 20, 40, 60, 80], xlabel: 'Size x (100 sq. ft.)', ylabel: 'Price (₹ lakh)' }, o));

  Deck.chapter({ id: 'c07', part: 2, num: 7, title: 'Understanding weights', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 7, part: 2, partTitle: 'The single artificial neuron', chapterTitle: 'Understanding weights', questionStep: 1,
    question: 'What does the 2 in Ravi’s neuron actually do — and what if it were 3, 0 or −2?',
    spec: {
      id: 'c07-01', objective: 'Pose the chapter question: how does the weight shape a neuron’s output?',
      notes: {
        explain: 'Chapter 06 built the neuron. Now we turn its first knob, the weight, and watch every prediction respond.',
        ask: '"If w doubled, what would happen to the prediction for a house of size 10?"',
        expect: 'The weighted input doubles (20 → 40); the prediction rises by the same 20.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'A weight multiplies', d: 'and so decides the input’s influence', c: 'weight' },
      { h: 'Sign matters', d: 'positive pushes up, negative pulls down, zero ignores', c: 'input' },
      { h: 'Weight = slope', d: 'change in ŷ per +1 of input', c: 'pred' },
      { h: 'Learned, not chosen', d: 'from an initial guess to a good value', c: 'loss' },
    ],
    footnote: 'In this chapter the bias is held at 0, so we see the weight alone.',
    spec: {
      id: 'c07-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes. Stress the footnote: b = 0 is a teaching simplification for this chapter only.', prereq: 'Chapter 06: z = wx + b, ŷ = z. Chapter 05: scalar multiplication.', next: 'Ravi’s new suburb.' },
    },
  }));

  /* 3 ─ problem: the weight in the neuron */
  Deck.slide(NS.slide({
    id: 'c07-03', stage: 'prediction', scene: 'Scene 1', title: 'One number decides the price per unit of size',
    subtitle: 'In the new suburb, each 100 sq. ft. is worth more. Which box must change?',
    v: { x: [10], w: [2], b: 10 }, hl: ['wA'],
    eq: '\\cy{\\hat{y}} = \\cw{w}\\,\\cx{x} + \\cb{b}', eqStep: 1,
    takeaway: 'The weight sets how much each unit of input is worth.', takeawayStep: 2,
    objective: 'Locate the weight in the neuron and connect it to “price per unit of size”.', concepts: ['Weight as multiplier'],
    notes: {
      explain: 'Same neuron, same positions as Chapter 06; the weight box is highlighted. Step 1: in the formula it is w. Step 2: its meaning.',
      ask: 'If the suburb’s rate were ₹3 lakh per unit of size, which number changes? (w: 2 → 3.)',
      next: 'What a weight does to one input.',
    },
  }));

  /* 4 ─ weight as multiplier (Layout B: table + bars) */
  const WS = E.ws;
  Deck.slide({
    id: 'c07-04', type: 'numerical-example', title: 'The weight scales the input',
    subtitle: `The same house, size ${E.x}; four different weights (bias 0).`,
    objective: 'Compute the weighted input for several weights and see it scale proportionally.',
    concepts: ['Weight as multiplier', 'Weight as feature influence'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <table class="data" style="flex:0.9;font-size:34px">
        <tr><th>weight <span style="text-transform:none">\\(\\cw{w}\\)</span></th><th style="text-transform:none">\\(\\cw{w}\\cx{x}\\)</th></tr>
        ${WS.map((r, i) => `<tr data-step="${i + 1}"><td class="c-weight b">${S.fmt(r.w)}</td><td>${S.fmt(r.w)} × ${r.x} = <b>${S.fmt(r.wx)}</b></td></tr>`).join('')}
      </table>
      <div style="flex:1.1"><svg viewBox="0 0 760 420" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="5" style="margin-top:24px">Double the weight, double the weighted input.</div>`,
    mount(body) {
      const svg = body.querySelector('svg'), max = 30, L = 120, Wd = 600;
      WS.forEach((r, i) => {
        const g = Plot.el('g', { 'data-step': i + 1 }, svg), y = 30 + i * 96;
        Plot.el('text', { x: L - 16, y: y + 44, 'text-anchor': 'end', 'font-size': 28, 'font-weight': 700, fill: C.weight[0], text: `w = ${S.fmt(r.w)}` }, g);
        Plot.el('rect', { x: L, y: y + 14, width: Wd * r.wx / max, height: 46, rx: 4, fill: C.weight[1], stroke: C.weight[0], 'stroke-width': 2 }, g);
        Plot.el('text', { x: L + Wd * r.wx / max + 12, y: y + 47, 'font-size': 28, 'font-weight': 700, fill: C.navy[0], text: S.fmt(r.wx) }, g);
      });
    },
    notes: {
      objective: 'Proportional scaling.',
      explain: 'One row per click; the bar length is the weighted input. 0.5 halves, 1 keeps, 2 doubles, 3 triples the size of 10.',
      math: 'wx is proportional to w for a fixed x: doubling w doubles wx. (With a bias the prediction does not double — the bias stays the same. Chapter 08.)',
      ask: 'Which weight makes the weighted input equal to the input itself? (w = 1.)',
      expect: '5, 10, 20, 30.',
      next: 'Weights can also be zero or negative.',
    },
  });

  /* 5 ─ positive / zero / negative weights */
  const SG = E.signs, AG = E.age;
  Deck.slide({
    id: 'c07-05', type: 'concept', title: 'Positive, zero and negative weights',
    objective: 'Interpret the sign of a weight: push up, ignore, or pull down.',
    concepts: ['Positive, negative and zero weights'],
    html: `
    <div class="col" style="gap:8px;display:flex;flex-direction:column;margin-top:10px">
      ${SG.map((r, i) => `<div class="row" ${i ? `data-step="${i}"` : ''} style="align-items:center;gap:40px;margin-bottom:22px">
        <div style="flex:0 0 640px">${T.compose({ terms: [{ lbl: 'weight', val: S.paren(r.w), c: 'w' }, { lbl: 'size', val: r.x, c: 'x' }, { lbl: 'weighted input', val: S.fmt(r.wx), c: 'z' }], ops: ['×', '='], scale: 0.52 })}</div>
        <p class="lead" style="margin:0">${['<b class="c-pred">Positive</b>: bigger house → higher price.', '<b>Zero</b>: size is ignored completely.', '<b class="c-loss">Negative</b>: bigger input → lower output.'][i]}</p></div>`).join('')}
    </div>
    <div class="statement" data-step="3" style="margin-top:6px">A negative weight in Ravi’s case-study data: age. \\(\\cw{${S.paren(AG.w)}} \\times \\cx{${AG.x}} \\text{ years} = ${S.fmt(AG.wx)}\\) lakh.</div>`,
    notes: {
      objective: 'Meaning of the sign.',
      explain: 'Row 1: w = 2, the usual case. Step 1: w = 0 cuts the input off. Step 2: w = −2 reverses its effect. Step 3: in the case study (stage 3) the true weight for age is −0.3: every year of age lowers the price by ₹0.3 lakh, so a 20-year-old house loses 6.',
      math: 'Sign rules: (+)(+) = +, (−)(+) = −. A zero weight makes wx = 0 for every x.',
      ask: 'Distance to the city centre (Chapter 03) — what sign should its weight have? (Negative.)',
      mistakes: 'Thinking a negative weight is "wrong" or "bad". It simply encodes a falling relationship.',
      next: 'How much does the output change when the input grows by one?',
    },
  });

  /* 6 ─ sensitivity: the weight is the change per unit (Layout C) */
  const SE = E.sensitivity;
  Deck.slide(T.derive({
    title: 'The weight is the change per unit of input',
    intro: `Make the house one unit bigger: from \\(\\cx{${SE.x}}\\) to \\(\\cx{${SE.x2}}\\), with \\(\\cw{w} = ${SE.w}\\). The symbol \\(\\Delta\\) (“delta”) means “change in”.`,
    rows: [
      { lhs: '\\Delta\\cy{\\hat{y}}', rhs: `\\cw{w}(\\cx{x} + 1) - \\cw{w}\\cx{x}`, why: 'new prediction minus old' },
      { lhs: '', rhs: `\\cw{${SE.w}} \\times \\cx{${SE.x2}} - \\cw{${SE.w}} \\times \\cx{${SE.x}}`, why: 'substitute' },
      { lhs: '', rhs: `${SE.y2} - ${SE.y1}`, why: 'multiply' },
      { lhs: '', rhs: `\\cw{${SE.y2 - SE.y1}} = \\cw{w}`, why: 'the change equals the weight' },
    ],
    result: 'A large weight makes the output very sensitive to its input.',
    spec: {
      id: 'c07-06', objective: 'Show that increasing the input by 1 changes the output by exactly w.',
      concepts: ['Small versus large weights'],
      notes: {
        objective: 'w = rate of change of the output with respect to the input.',
        explain: 'General → substitute → multiply → result. Δ (delta) means "change in".',
        math: 'Algebra: w(x + 1) − wx = wx + w − wx = w. The same holds with a bias: (w(x + 1) + b) − (wx + b) = w. In Part 4 this is the derivative dŷ/dx = w.',
        ask: 'With w = 0.1, how much does one more unit of size add? (0.1 lakh — barely anything.)',
        mistakes: 'Confusing "large weight" with "large output": with x = 0 even a huge weight gives 0.',
        next: 'On a graph, change per unit is called slope.',
      },
    },
  }));

  /* 7 ─ weight and slope of the prediction line */
  Deck.slide({
    id: 'c07-07', type: 'graph-exploration', title: 'The weight is the slope of the line',
    subtitle: 'Prediction lines ŷ = wx for three weights (bias 0).',
    objective: 'Relate the weight to the steepness (slope) of the prediction line.',
    concepts: ['Weight and slope of the prediction line'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each line starts at 0.</p>
        <p class="lead" data-step="1">Step right by 1: the line rises by <b class="c-weight">w</b>.</p>
        <p class="lead" data-step="2">Bigger weight, <b>steeper</b> line.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Slope = rise ÷ run = 10 ÷ 5 = 2 = w.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 60, 740, 410], { y: [0, 80], yticks: [0, 20, 40, 60, 80] });
      const cols = [C.op[0], C.weight[0], C.navy[0]];
      E.slopes.forEach((w, i) => {
        G.line(w, 0, { stroke: cols[i], 'stroke-width': 4 });
        Plot.el('text', { x: G.sx(26) + 8, y: G.sy(26 * w) + 34, 'font-size': 26, 'font-weight': 700, fill: cols[i], text: `w = ${w}` }, G.plot);
      });
      const t = Plot.el('g', { 'data-step': 1 }, G.plot), x0 = 15, w = 2;
      Plot.el('line', { x1: G.sx(x0), x2: G.sx(x0 + 5), y1: G.sy(w * x0), y2: G.sy(w * x0), stroke: C.navy[0], 'stroke-width': 3, 'stroke-dasharray': '7 5' }, t);
      Plot.el('line', { x1: G.sx(x0 + 5), x2: G.sx(x0 + 5), y1: G.sy(w * x0), y2: G.sy(w * (x0 + 5)), stroke: C.weight[0], 'stroke-width': 3, 'stroke-dasharray': '7 5' }, t);
      Plot.el('text', { x: G.sx(x0 + 2.5), y: G.sy(w * x0) + 30, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.navy[0], text: 'run 5' }, t);
      Plot.el('text', { x: G.sx(x0 + 5) + 10, y: G.sy(w * (x0 + 2.5)) + 8, 'font-size': 24, 'font-weight': 700, fill: C.weight[0], text: 'rise 10' }, t);
    },
    notes: {
      objective: 'Weight = slope.',
      explain: 'Three lines through the origin: w = 1, 2, 3. Step 1: the triangle on the w = 2 line: run 5, rise 10, so slope 10 ÷ 5 = 2 = w. Step 2: steeper for bigger w. Step 3: definition of slope.',
      math: 'For ŷ = wx + b the slope is w whatever b is. Chapter 18 develops slope in general; Chapter 03’s trend line had slope ≈ 2.17.',
      ask: 'What would the line for w = 0 look like? For w = −1? (Flat; falling.)',
      next: 'Turn the weight yourself.',
    },
  });

  /* 8 ─ weight explorer (Layout D, reference p08) */
  const EXP = E.explorer;
  Deck.slide({
    id: 'c07-08', type: 'interactive-calculator', tag: 'Try it', title: 'Weight explorer: tilt the line',
    subtitle: 'Bias held at 0. Make the total miss as small as you can.',
    objective: 'Adjust the weight and observe the slope, the predictions and the total miss change together.',
    concepts: ['Weight and slope of the prediction line', 'Small versus large weights', 'Positive, negative and zero weights'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.25"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="calc"></div>
        <div class="eqn math-sm" style="margin:6px 0 4px"></div>
        <div style="border-top:1px solid var(--rule);padding-top:10px;margin-top:6px">
          <div class="small muted pl"></div>
          <div class="out" style="font-size:56px;font-weight:700;color:var(--pred);line-height:1.1"></div>
          <div class="miss" style="font-size:30px;font-weight:700;color:var(--loss);margin-top:6px"></div>
        </div>
        <div class="btns no-print" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 50, 740, 410]);
      Plot.legend(svg, 110, 20, [{ kind: 'target', label: 'actual y' }, { kind: 'line', color: C.weight[0], label: 'ŷ = wx' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'residual', label: 'miss' }], 22);
      const gR = G.layer(), ln = G.line(EXP.w, 0, { stroke: C.weight[0], 'stroke-width': 4 }), gT = G.layer(), gP = G.layer();
      H.rows.forEach((r) => Plot.target(G, r.size, r.price, gT, 10));
      const preds = H.rows.map(() => Plot.pred(G, 0, 0, gP, 10));
      const offs = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight w', min: EXP.wRange[0], max: EXP.wRange[1], step: 0.05, value: EXP.w, color: 'weight', decimals: 2 },
        { key: 'x', name: 'Predict for size x', unit: '100 sq. ft.', min: 0, max: 30, step: 0.5, value: EXP.x, color: 'input', decimals: 2 },
      ], ctx, ({ w, x }) => {
        G.setLine(ln, w, 0);
        gR.innerHTML = ''; offs.innerHTML = '';
        const yhat = H.X.map((xi) => P2.neuron(xi, w, 0).yhat);
        H.rows.forEach((r, i) => { Plot.movePred(preds[i], G, r.size, yhat[i]); Plot.residual(G, r.size, r.price, yhat[i], gR); if (!G.inside(r.size, yhat[i])) Plot.offscreen(G, r.size, yhat[i], offs); });
        const n = P2.neuron(x, w, 0);
        Deck.tex(body.querySelector('.eqn'), `\\cy{\\hat{y}} = \\cw{${S.paren(w, 2)}} \\times \\cx{${S.fmt(x, 2)}} = ${S.fmt(n.yhat, 2)}`);
        body.querySelector('.pl').textContent = `Prediction for size ${S.fmt(x, 2)}`;
        body.querySelector('.out').innerHTML = `${S.fmt(n.yhat, 2)} <span style="font-size:28px">lakh</span>`;
        body.querySelector('.miss').textContent = `Total miss = ${S.fmt(NN.loss.sae(H.Y, yhat), 2)}`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the weight.',
      explain: 'The purple line is ŷ = wx. Dashed red lines are the misses; total miss = Σ|y − ŷ| (Chapter 01).',
      experiments: [
        `w = 1 (start): total miss ${S.fmt(E.initial.sae)}.`,
        'w = 2: total miss 50 — every house exactly 10 short.',
        `w ≈ ${f2(E.best0.w)}: total miss ≈ ${f2(E.best0.sae)} — small houses now under-predicted, large ones over-predicted. No weight alone gets to 0.`,
        'w = 0: a flat line at 0; w = −1: the line falls and the arrows at the bottom show predictions below the chart.',
      ],
      math: `The weight ${f2(E.best0.w)} = Σxy / Σx² = 3500 / 1375 is the least-squares best weight when b = 0 (Part 3–4 explain why). Total miss is used here because Chapter 01 introduced it; Chapter 15 replaces it with the mean squared error.`,
      why: 'This is training by hand: change w, watch the miss. Gradient descent (Part 4) does it automatically.',
      next: 'Where training starts and where it ends.',
    },
  });

  /* 9 ─ initial vs learned weight */
  const B0 = E.best0;
  Deck.slide({
    id: 'c07-09', type: 'graph-exploration', title: 'Initial weight, learned weight',
    objective: 'Contrast an initial guess for the weight with the best weight learned from the data.',
    concepts: ['Initial versus learned weights'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Training starts from a guess: <b class="c-op">w = ${S.fmt(E.initial.w)}</b>, total miss ${S.fmt(E.initial.sae)}.</p>
        <p class="lead" data-step="1">It ends at the best weight for these sales: <b class="c-weight">w ≈ ${f2(B0.w)}</b>, total miss ≈ ${S.fmt(B0.sae, 1)}.</p>
        <div class="statement" data-step="2" style="margin-top:20px">Even the best weight misses: a line through 0 cannot reach every sale.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = graphH(svg, [100, 60, 740, 410], { y: [0, 80], yticks: [0, 20, 40, 60, 80] });
      G.line(E.initial.w, 0, { stroke: C.op[0], 'stroke-width': 3.5, 'stroke-dasharray': '10 7' });
      const g = Plot.el('g', { 'data-step': 1 }, G.plot);
      G.line(B0.w, 0, { stroke: C.weight[0], 'stroke-width': 4 }, g);
      H.rows.forEach((r, i) => Plot.residual(G, r.size, r.price, B0.yhat[i], g));
      const t = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, t, 10));
      Plot.legend(svg, 110, 24, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.op[0], dash: '10 7', label: 'initial w = 1' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 1 }, svg), 420, 24, [{ kind: 'line', color: C.weight[0], label: `learned w ≈ ${f2(B0.w)}` }, { kind: 'residual', label: 'miss' }], 22);
    },
    notes: {
      objective: 'Initial vs learned; the limit of weight alone.',
      explain: 'Training begins with some starting weight — here Chapter 01’s w = 1. Step 1: the weight with the smallest error when b = 0, ≈ 2.55. Step 2: it still misses: under at size 5 (12.7 vs 20), over at size 25 (63.6 vs 60).',
      math: `Best weight with b = 0 (least squares through the origin): w = Σxᵢyᵢ / Σxᵢ² = 3500 / 1375 ≈ ${f2(B0.w)}. Total miss ≈ ${f2(B0.sae)}. Why least squares gives this formula: Part 4. Note: least squares minimises the SQUARED error; the weight minimising total absolute miss with b = 0 is 2.5 (miss 17.5). Either way no weight alone reaches 0.`,
      why: 'The learned weight is steeper than the true 2: it is compensating for the missing starting price. That is the motivation for the bias (Chapter 08).',
      ask: 'Why does the best line overshoot large houses? (It must pass through 0, so it tilts up to reach the middle sales.)',
      next: 'One more trap about weights.',
    },
  });

  /* 10 ─ misconception: bigger weight = more important */
  const U = E.units;
  Deck.slide(T.misconception({
    title: 'A bigger weight means a more important feature?',
    myth: 'Bedrooms have weight 4 and size weight 2, so bedrooms matter twice as much.',
    fact: `A weight depends on the input’s <b>unit</b>. Measure size in sq. ft. instead of 100 sq. ft. and its weight drops from ${U.perHundred} to ${U.perSqft} — same houses, same prices.`,
    why: 'Compare influence by the contribution w × x for realistic inputs, or after putting features on the same scale (Chapter 59).',
    spec: {
      id: 'c07-10', objective: 'Recognise that weight size depends on the input’s units.',
      notes: {
        explain: 'Belief, fact (step 1), what to do instead (step 2). Bedroom weight 4 is from Chapter 10’s two-input example.',
        math: `2 lakh per 100 sq. ft. = 0.02 lakh per sq. ft.: w × x is unchanged because x grows 100× when w shrinks 100×. For a 1,200 sq. ft. house: 2 × 12 = 0.02 × 1200 = 24.`,
        ask: 'A size contribution of 24 lakh vs a bedroom contribution of 12 lakh (3 bedrooms × 4): which input moves this price more? (Size.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 11 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `The weight for a house’s age is \\(\\cw{w} = ${S.fmt(K.w)}\\) (lakh per year).<br>1. Weighted input for a ${K.x}-year-old house?<br>2. How does the prediction change if the house were ${K.dx} years older?`,
    answer: `1. \\(\\cw{(${S.fmt(K.w)})} \\times \\cx{${K.x}} = \\mathbf{${S.fmt(K.wx)}}\\) lakh<br>2. \\(\\cw{(${S.fmt(K.w)})} \\times ${K.dx} = \\mathbf{${S.fmt(K.dwx)}}\\): ₹${S.fmt(-K.dwx)} lakh lower.`,
    spec: {
      id: 'c07-11', objective: 'Use a negative weight to compute a contribution and the effect of a change in input.',
      notes: {
        explain: 'Give 45 seconds.',
        expect: '−6 lakh; a further −3 lakh for 10 more years (change = w × change in input).',
        mistakes: 'Dropping the sign; recomputing the whole prediction when only the change was asked.',
        next: 'Summary.',
      },
    },
  }));

  /* 12 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 07 in four takeaways',
    lines: [
      { h: 'A weight multiplies its input', d: 'its influence on the prediction', c: 'weight' },
      { h: 'Sign = direction', d: 'positive up, negative down, zero ignored', c: 'input' },
      { h: 'Weight = slope', d: '+1 input changes ŷ by w', c: 'pred' },
      { h: 'Learned from data', d: `best w with b = 0 ≈ ${f2(B0.w)}, still misses`, c: 'loss' },
    ],
    next: { num: 8, title: 'Understanding bias', text: 'A line forced through zero cannot fit Ravi’s sales. The bias sets it free.' },
    spec: {
      id: 'c07-12', objective: 'Consolidate the chapter and preview Chapter 08.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Which weight ignores its input completely?" (0.)', next: 'Chapter 08: the bias.' },
    },
  }));
})();
