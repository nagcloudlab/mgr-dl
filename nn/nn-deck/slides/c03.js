/* ===========================================================
   Chapter 03 — Understanding relationships        (Part 1 · CORE)
   Story: before writing any rule, Ravi learns to SEE how price moves with size.
   Data: case-study stage 1 (exact line), stage 2 (noisy sales), stage 4 (a curve),
   stage-6 population (listing number: no relationship). Numbers: NN.ex.p01.ch03.
   Maths: NN.part01 (correlation, least-squares trend line, sides of a line).
   =========================================================== */
(function () {
  const E = NN.ex.p01.ch03, S = NN.scalar, P1 = NN.part01, C = Plot.C;
  const EX = E.exact, NZ = E.noisy, CV = E.curve, NO = E.none;
  const unit = (u) => `<span class="unit">${u}</span>`;
  const f1 = (v) => S.fmt(v, 1), f2 = (v) => S.fmt(v, 2);
  const sizeG = (svg, box, o = {}) => Plot.graph(svg, Object.assign({ x: NZ.plot.x, y: NZ.plot.y, box, xticks: NZ.plot.xticks, yticks: NZ.plot.yticks, xlabel: 'House size (100 sq. ft.)', ylabel: 'Price (₹ lakh)' }, o));
  const xsOf = (rows, k) => rows.map((r) => r[k]);

  Deck.chapter({ id: 'c03', part: 1, num: 3, title: 'Understanding relationships', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 3, part: 1, partTitle: 'The learning problem', chapterTitle: 'Understanding relationships', questionStep: 1,
    question: 'Bigger houses cost more. But how much more — and is that always true?',
    spec: {
      id: 'c03-01', objective: 'Pose the chapter question: how can we see how one quantity changes with another?',
      notes: {
        explain: 'Chapter 02 turned sales into rows of numbers. Before anyone writes a rule, we must be able to see whether — and how — price moves when size moves.',
        ask: '"Does a bigger house always cost more? Can you think of a big house that sold cheaply?"',
        expect: 'Yes on average, not always: old houses, far-away houses. Keep both answers: a trend, and exceptions to it.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Read a scatter plot', d: 'one dot per sale', c: 'input' },
      { h: 'Direction and shape', d: 'positive or negative, straight or curved', c: 'weight' },
      { h: 'Predict from a trend', d: 'read a price off a trend line', c: 'pred' },
      { h: 'Correlation ≠ causation', d: 'moving together is not making happen', c: 'loss' },
    ],
    footnote: 'Outcome: you can describe the relationship any scatter plot shows.',
    spec: {
      id: 'c03-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Chapter 02: rows are samples; size is a feature, price the target.', next: 'Ravi’s five sales as a table.' },
    },
  }));

  /* 3 ─ problem: a table hides the pattern (Layout B, reference p07) */
  Deck.slide({
    id: 'c03-03', type: 'problem-statement', scene: 'Scene 1', title: 'Can we see the relationship?',
    subtitle: 'Ravi’s five synthetic sales. Size is measured in units of 100 sq. ft.',
    objective: 'Turn a two-column table into a scatter plot to reveal the relationship.',
    concepts: ['Size–price relationship', 'Scatter plots'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:0.8">
        <table class="data" style="width:100%"><tr><th>Size${unit('100 sq. ft.')}</th><th>Price${unit('₹ lakh')}</th></tr>
          ${EX.rows.map((r) => `<tr><td class="c-input">${r.size}</td><td>${r.price}</td></tr>`).join('')}</table>
      </div>
      <div style="flex:1.2" data-step="1"><svg viewBox="0 0 860 540" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:26px">Five dots on one straight line: price rises steadily with size.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 720, 410]);
      const g = G.layer(); EX.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 11));
    },
    notes: {
      objective: 'A table lists facts; a plot shows the pattern.',
      explain: 'Read two rows aloud. Step 1: the same five rows as dots. Step 2: the dots sit on one straight line — that is a relationship you can see at a glance.',
      why: 'Every model in this course is a relationship between inputs and a target. We look before we model.',
      ask: 'In the table, how much does price rise from one row to the next? (10 each time, for +5 size.)',
      expect: 'Constant steps — the visual straight line.',
      next: 'How exactly does one row become one dot?',
    },
  });

  /* 4 ─ building a scatter plot (Layout A, one dot explained) */
  Deck.slide({
    id: 'c03-04', type: 'graph-exploration', title: 'A scatter plot: one dot per sale',
    objective: 'Place a sample on a scatter plot using its feature (horizontal) and target (vertical).',
    concepts: ['Scatter plots'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b class="c-input">Across:</b> the feature, size.</p>
        <p class="lead" data-step="2"><b>Up:</b> the target, price.</p>
        <p class="lead" data-step="3">Sale (<span class="c-input">${EX.pick.size}</span>, ${EX.pick.price}) becomes one dot.</p>
        <div class="statement" data-step="4" style="margin-top:30px">Every row becomes exactly one dot.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 740, 430]);
      const pk = EX.pick;
      const gx = Plot.el('g', { 'data-step': 1 }, G.plot);
      Plot.el('line', { x1: G.sx(pk.size), x2: G.sx(pk.size), y1: G.sy(0), y2: G.sy(pk.price), stroke: C.input[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, gx);
      const gy = Plot.el('g', { 'data-step': 2 }, G.plot);
      Plot.el('line', { x1: G.sx(0), x2: G.sx(pk.size), y1: G.sy(pk.price), y2: G.sy(pk.price), stroke: C.navy[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, gy);
      const g3 = Plot.el('g', { 'data-step': 3 }, svg);
      Plot.target(G, pk.size, pk.price, g3, 13);
      Plot.el('text', { x: G.sx(pk.size) + 22, y: G.sy(pk.price) - 16, 'font-size': 26, 'font-weight': 700, fill: C.navy[0], text: `(${pk.size}, ${pk.price})` }, g3);
      const g4 = Plot.el('g', { 'data-step': 4 }, G.plot);
      EX.rows.filter((r) => r !== pk).forEach((r) => Plot.target(G, r.size, r.price, g4, 11));
      void ctx;
    },
    notes: {
      objective: 'Plot a point from a row.',
      explain: 'Step 1: go across to size 15. Step 2: go up to price 40. Step 3: put the dot where they meet: the pair (15, 40). Step 4: the other four sales.',
      math: 'A point is written (x, y): feature first, target second. The horizontal axis is the x-axis, the vertical one the y-axis.',
      mistakes: 'Swapping the axes. Convention: the input (what we know) goes across, the target (what we predict) goes up.',
      whiteboard: 'Draw two axes, label them with units, plot (15, 40) with dashed guides.',
      next: 'What can we read from the dots?',
    },
  });

  /* 5 ─ reading the exact relationship: equal steps */
  Deck.slide({
    id: 'c03-05', type: 'concept', title: 'Equal steps across, equal steps up',
    objective: 'Recognise a linear relationship as constant change: every +5 in size adds the same +10 in price.',
    concepts: ['Size–price relationship', 'Linear and nonlinear relationships'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <div data-step="1">${T.compose({ terms: [{ lbl: 'size', val: '+5', c: 'x' }, { lbl: 'price', val: '+10', c: 't' }], ops: ['→'], scale: 0.7 })}</div>
        <p class="lead" data-step="2" style="margin-top:34px">The same step every time.</p>
        <div class="statement" data-step="3" style="margin-top:20px">Constant steps make a straight line: a <b>linear</b> relationship.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 740, 430]);
      const R = EX.rows;
      const st = Plot.el('g', { 'data-step': 1 }, G.plot);
      for (let i = 0; i < R.length - 1; i++) {
        const a = R[i], b = R[i + 1];
        Plot.el('line', { x1: G.sx(a.size), y1: G.sy(a.price), x2: G.sx(b.size), y2: G.sy(a.price), stroke: C.input[0], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, st);
        Plot.el('line', { x1: G.sx(b.size), y1: G.sy(a.price), x2: G.sx(b.size), y2: G.sy(b.price), stroke: C.navy[0], 'stroke-width': 3, 'stroke-dasharray': '7 6' }, st);
      }
      G.line(EX.rule.w, EX.rule.b, { stroke: C.op[0], 'stroke-width': 2.5, 'data-step': 3 });
      const g = G.layer(); R.forEach((r) => Plot.target(G, r.size, r.price, g, 11));
    },
    notes: {
      objective: 'Linear = constant rate of change.',
      explain: 'Step 1: walk the staircase — +5 across, +10 up, four times. Step 2: the step never changes. Step 3: that is what makes the dots line up: a linear relationship.',
      math: `Rate of change = 10 ÷ 5 = 2 lakh per unit of size. These synthetic sales follow price = 2 × size + 10 exactly (case-study stage 1); r = ${f2(EX.r)}.`,
      ask: 'If size rose by 1 instead of 5, how much would price rise? (2.)',
      expect: '₹2 lakh per 100 sq. ft.',
      next: 'Real sales are never this tidy.',
    },
  });

  /* 6 ─ noisy sales (stage 2) */
  Deck.slide({
    id: 'c03-06', type: 'graph-exploration', scene: 'Scene 2', title: 'Real sales scatter around a line',
    subtitle: 'Twenty synthetic sales: the same rule, plus random noise of a few lakh.',
    objective: 'See that noise blurs a relationship without removing it.',
    concepts: ['Scatter plots', 'Size–price relationship'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">No longer one exact line.</p>
        <p class="lead" data-step="1">But the cloud still <b>rises to the right</b>.</p>
        <p class="lead" data-step="2">Noise: everything size does not capture.</p>
        <div class="statement" data-step="3" style="margin-top:24px">Noise blurs a relationship; it does not erase it.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 740, 430]);
      const band = Plot.el('g', { 'data-step': 1 }, G.plot);
      const m = NZ.rule.w, c = NZ.rule.b, s = 2 * NZ.sigma;
      Plot.el('path', { d: `M${G.sx(0)},${G.sy(c + s)} L${G.sx(30)},${G.sy(m * 30 + c + s)} L${G.sx(30)},${G.sy(m * 30 + c - s)} L${G.sx(0)},${G.sy(c - s)} Z`, fill: C.op[1], stroke: 'none' }, band);
      Plot.el('text', { x: G.sx(30) - 6, y: G.sy(20), 'text-anchor': 'end', 'font-size': 22, fill: C.op[2], text: 'shaded band: where most sales fall' }, band);
      const g = G.layer(); NZ.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 9));
    },
    notes: {
      objective: 'Accept noise as normal.',
      explain: 'Same rule as before (2 × size + 10), but each price has a random amount added (seeded, so everyone sees the same dots). Step 1: the shaded band shows where most sales lie. Step 2: noise = location, condition, negotiation, timing… Step 3: the takeaway.',
      math: `The band is the rule ± 2σ = ± ${2 * NZ.sigma} lakh. Correlation of these 20 sales: r ≈ ${f2(NZ.r)} (defined later in this chapter).`,
      ask: 'Two houses of size 25 sold for different prices. Is the rule wrong?',
      expect: 'No — size explains most of the price, not all of it.',
      mistakes: 'Concluding "there is no pattern" because the dots do not touch one line.',
      next: 'A relationship has a direction.',
    },
  });

  /* 7 ─ positive / negative / none (three panels) */
  Deck.slide({
    id: 'c03-07', type: 'graph-exploration', title: 'Positive, negative, or no relationship',
    objective: 'Classify the direction of a relationship from a scatter plot.',
    concepts: ['Positive and negative relationships'],
    html: `
    <svg viewBox="0 0 1500 600" style="width:100%"></svg>
    <div class="statement" data-step="3" style="margin-top:10px">Direction: does the target go up, down, or neither as the feature grows?</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const panel = (k, L, title, color, o, rows, xk, step) => {
        const g = Plot.el('g', step ? { 'data-step': step } : {}, svg);
        const G = Plot.graph(g, Object.assign({ box: [L, 70, 360, 400], fs: 22 }, o));
        Plot.el('text', { x: L + 180, y: 36, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: color, text: title }, g);
        const pg = G.layer(); rows.forEach((r) => Plot.target(G, r[xk], r.price, pg, 7));
        return G;
      };
      panel(0, 110, 'Positive ↗', C.pred[2], { x: NZ.plot.x, y: NZ.plot.y, xticks: [0, 10, 20, 30], yticks: [0, 40, 80], xlabel: 'Size (100 sq. ft.)', ylabel: 'Price (₹ lakh)' }, NZ.rows, 'size');
      panel(1, 610, 'Negative ↘', C.loss[2], { x: CV.plot.x, y: CV.plot.y, xticks: [0, 10, 20], yticks: [0, 50, 100], xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)' }, CV.rows, 'distance', 1);
      panel(2, 1110, 'None →', C.op[2], { x: NO.plot.x, y: NO.plot.y, xticks: NO.plot.xticks, yticks: [0, 40, 80], xlabel: 'Listing number', ylabel: 'Price (₹ lakh)' }, NO.rows, 'id', 2);
    },
    notes: {
      objective: 'Name the direction.',
      explain: 'Left: size vs price — up to the right, positive. Step 1: distance to the city centre vs price — down to the right, negative (case-study stage 4). Step 2: listing number vs price — no pattern at all (the identifier from Chapter 02).',
      math: `Correlations: size ${f2(NZ.r)}, distance ${f2(CV.r)}, listing number ${f2(NO.r)}. Positive r: both rise together; negative r: one rises as the other falls; r near 0: no straight-line pattern.`,
      ask: 'What direction would you expect for age of a house vs price? (Negative — older houses tend to sell for less, other things equal.)',
      mistakes: 'Reading "negative relationship" as "bad" or "weak". Negative is a direction, not a strength.',
      next: 'Direction is one property; shape is another.',
    },
  });

  /* 8 ─ linear vs nonlinear (stage 4) */
  Deck.slide({
    id: 'c03-08', type: 'graph-exploration', scene: 'Scene 3', title: 'When a straight line is not enough',
    subtitle: 'Thirty synthetic sales: price against distance to the city centre.',
    objective: 'Recognise a nonlinear relationship: the rate of change itself changes.',
    concepts: ['Linear and nonlinear relationships'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">The best straight line misses in a <b>pattern</b>: too low, too high, too low.</p>
        <p class="lead" data-step="2">Prices fall fast near the centre, slowly far out.</p>
        <div class="statement" data-step="3" style="margin-top:22px">A curve: a <b>nonlinear</b> relationship.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: CV.plot.x, y: CV.plot.y, box: [100, 60, 740, 410], xticks: CV.plot.xticks, yticks: CV.plot.yticks, xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)' });
      G.line(CV.fit.m, CV.fit.c, { stroke: C.op[0], 'stroke-width': 3, 'stroke-dasharray': '10 7', 'data-step': 1 });
      G.curve(CV.truthFn, { stroke: C.pred[0], 'stroke-width': 4, 'data-step': 3 });
      const miss = Plot.el('g', { 'data-step': 1 }, G.plot);
      [[0.5, 40, 'start', 'line too low'], [12.4, 45, 'middle', 'line too high'], [22.4, 25, 'middle', 'line too low']].forEach(([d, p, a, t]) =>
        Plot.el('text', { x: G.sx(d), y: G.sy(p), 'text-anchor': a, 'font-size': 22, 'font-weight': 700, fill: C.loss[2], text: t }, miss));
      const g = G.layer(); CV.rows.forEach((r) => Plot.target(G, r.distance, r.price, g, 8));
      const lg = Plot.el('g', {}, svg);
      Plot.legend(lg, 110, 22, [{ kind: 'target', label: 'sale' }], 22);
      const l1 = Plot.el('g', { 'data-step': 1 }, svg); Plot.legend(l1, 250, 22, [{ kind: 'line', color: C.op[0], dash: '10 7', label: 'best straight line' }], 22);
      const l2 = Plot.el('g', { 'data-step': 3 }, svg); Plot.legend(l2, 545, 22, [{ kind: 'line', color: C.pred[0], label: 'curve' }], 22);
    },
    notes: {
      objective: 'Linear vs nonlinear.',
      explain: 'Step 1: the best straight line (least squares — how it is found comes in Parts 3–4). Look at the misses: dots above the line near the centre, below it in the middle, above it far out. Step 2: the drop per km is not constant. Step 3: the curve that generated the data.',
      math: `Synthetic rule (case-study stage 4): ${CV.ruleText}. Near d = 0 the line says ≈ ${f1(CV.probe[0].line)} but the curve says ≈ ${f1(CV.probe[0].curve)}; at d = ${CV.probe[1].d}: line ≈ ${f1(CV.probe[1].line)}, curve ≈ ${f1(CV.probe[1].curve)}; at d = ${CV.probe[2].d}: line ≈ ${f1(CV.probe[2].line)}, curve ≈ ${f1(CV.probe[2].curve)}. Even so r ≈ ${f2(CV.r)} — a strong NEGATIVE correlation: r measures straight-line fit, not whether a curve would fit better.`,
      why: 'One neuron draws straight lines. Curves like this one are why we later need activation functions and hidden layers (Part 5).',
      ask: 'Is the line ever right? (It crosses the curve twice — right at two distances, wrong in a systematic way elsewhere.)',
      mistakes: 'Judging a fit by "most dots are close". Look for a PATTERN in the misses.',
      next: 'Your turn: build a scatter plot yourself.',
    },
  });

  /* 9 ─ interactive scatter plot with editable points (Layout D) */
  Deck.slide({
    id: 'c03-09', type: 'interactive-calculator', tag: 'Try it', title: 'Make your own scatter plot',
    subtitle: 'Click to add a sale, drag a dot to move it, or type exact values for the selected dot.',
    objective: 'Change individual points and observe how direction, strength and the trend line respond.',
    concepts: ['Scatter plots', 'Positive and negative relationships', 'Trend lines'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.25"><svg class="sp" viewBox="0 0 880 560" style="width:100%;cursor:crosshair;touch-action:none"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="label c-input sel-lbl" style="margin-bottom:4px"></div>
        <div class="calc"></div>
        <div class="btns no-print" style="margin:8px 0 6px">
          <button class="btn" data-a="del">Remove dot</button><button class="btn" data-a="ravi">Ravi’s 5</button><button class="btn" data-a="noisy">Noisy 20</button><button class="btn reset">Reset</button>
        </div>
        <div style="border-top:1px solid var(--rule);margin-top:10px;padding-top:12px">
          <div class="label">Relationship</div>
          <div class="desc" style="font-size:34px;font-weight:700;color:var(--navy);line-height:1.2"></div>
          <div class="rline" style="font-size:26px;color:var(--muted);margin-top:8px"></div>
          <div class="small muted" style="margin-top:10px">Correlation \\(r\\) runs from −1 to 1: 1 = dots on a rising line, −1 = on a falling line, 0 = no straight-line pattern.</div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state;
      const start = () => E.editable.start.map((p) => Object.assign({}, p));
      if (!st.pts) { st.pts = start(); st.sel = 2; }
      const svg = body.querySelector('.sp');
      const R = E.editable.range;
      const G = sizeG(svg, [100, 50, 740, 410], { x: R.x, y: R.y });
      Plot.legend(svg, 110, 20, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.op[0], dash: '10 7', label: 'trend line' }], 22);
      const tl = G.line(0, 0, { stroke: C.op[0], 'stroke-width': 3, 'stroke-dasharray': '10 7' });
      const gp = G.layer(), ring = Plot.el('circle', { r: 19, fill: 'none', stroke: C.input[0], 'stroke-width': 3 }, G.plot);
      const clampX = (v) => S.round(Math.min(R.x[1], Math.max(R.x[0], v)), 1), clampY = (v) => S.round(Math.min(R.y[1], Math.max(R.y[0], v)), 1);
      let api, dragging = -1;
      const draw = () => {
        gp.innerHTML = '';
        st.pts.forEach((p, i) => { const c = Plot.target(G, p.x, p.y, gp, i === st.sel ? 12 : 10); c.dataset.i = i; c.style.cursor = 'grab'; });
        const sp = st.pts[st.sel];
        ring.style.display = sp ? '' : 'none';
        if (sp) { ring.setAttribute('cx', G.sx(sp.x)); ring.setAttribute('cy', G.sy(sp.y)); }
        body.querySelector('.sel-lbl').textContent = sp ? `Selected dot ${st.sel + 1} of ${st.pts.length}` : 'No dot selected';
        const X = st.pts.map((p) => p.x), Y = st.pts.map((p) => p.y);
        const r = st.pts.length >= 2 ? P1.correlation(X, Y) : null, fit = st.pts.length >= 2 ? P1.fitLine(X, Y) : null;
        tl.style.display = fit ? '' : 'none'; if (fit) G.setLine(tl, fit.m, fit.c);
        const d = P1.describe(r);
        body.querySelector('.desc').innerHTML = r == null ? 'Not enough spread to tell' : d.direction === 'none' ? '<span class="c-op">No straight-line pattern</span>' : `<span class="${d.direction === 'positive' ? 'c-pred' : 'c-loss'}">${d.strength[0].toUpperCase() + d.strength.slice(1)} ${d.direction}</span>`;
        body.querySelector('.rline').innerHTML = `${st.pts.length} dots${r == null ? '' : ` · correlation r ≈ <b class="mono">${f2(r)}</b>`}${fit ? ` · trend rises <b class="mono">${f2(fit.m)}</b> per unit` : ''}`;
      };
      const select = (i) => { st.sel = i; const p = st.pts[i]; if (p && api) { api.set('x', p.x); api.set('y', p.y); } draw(); };
      api = UI.controls(body.querySelector('.calc'), [
        { key: 'x', name: 'Size', unit: '100 sq. ft.', min: R.x[0], max: R.x[1], step: 0.1, value: start()[2].x, color: 'input', decimals: 1 },
        { key: 'y', name: 'Price', unit: '₹ lakh', min: R.y[0], max: R.y[1], step: 0.1, value: start()[2].y, color: 'navy', decimals: 1 },
      ], ctx, (v, key) => {
        const p = st.pts[st.sel];
        if (p && key) { p.x = v.x; p.y = v.y; }
        draw();
      });
      const toData = (ev) => {
        const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        const q = pt.matrixTransform(svg.getScreenCTM().inverse());
        return { x: R.x[0] + (q.x - G.L) / G.W * (R.x[1] - R.x[0]), y: R.y[0] + (G.T + G.H - q.y) / G.H * (R.y[1] - R.y[0]), inside: q.x >= G.L && q.x <= G.L + G.W && q.y >= G.T && q.y <= G.T + G.H };
      };
      ctx.on(svg, 'pointerdown', (ev) => {
        const t = ev.target.closest('[data-i]');
        if (t) { dragging = +t.dataset.i; select(dragging); svg.setPointerCapture(ev.pointerId); return; }
        const d = toData(ev); if (!d.inside) return;
        st.pts.push({ x: clampX(d.x), y: clampY(d.y) }); select(st.pts.length - 1);
      });
      ctx.on(svg, 'pointermove', (ev) => {
        if (dragging < 0) return;
        const d = toData(ev), p = st.pts[dragging]; p.x = clampX(d.x); p.y = clampY(d.y);
        api.set('x', p.x); api.set('y', p.y);
      });
      ctx.on(svg, 'pointerup', () => { dragging = -1; });
      const load = (pts) => { st.pts = pts; select(Math.min(2, pts.length - 1)); };
      body.querySelectorAll('[data-a]').forEach((b) => ctx.on(b, 'click', () => {
        const a = b.dataset.a;
        if (a === 'del' && st.pts[st.sel]) { st.pts.splice(st.sel, 1); select(Math.max(0, st.sel - 1)); }
        if (a === 'ravi') load(start());
        if (a === 'noisy') load(NZ.rows.map((r) => ({ x: r.size, y: r.price })));
      }));
      ctx.on(body.querySelector('.reset'), 'click', () => { st.pts = start(); st.sel = 2; api.reset(); draw(); });
      draw();
    },
    notes: {
      objective: 'Feel how each point shapes the relationship.',
      explain: 'Starts with Ravi’s five exact sales: very strong positive, r = 1. Click empty space to add a sale; drag a dot; type exact size and price for the selected dot. The trend line and the description update together.',
      experiments: [
        'Drag the top-right dot (25, 60) down to (25, 10): r drops sharply — one unusual sale changes the picture.',
        'Press "Noisy 20": strong positive, r ≈ 0.98, trend ≈ 2.17 per unit.',
        'Add dots that fall to the right: watch the direction turn negative.',
        'Remove dots until two are left: r is always ±1 with two points — two sales prove nothing.',
      ],
      math: 'The description uses r (Pearson correlation), −1 ≤ r ≤ 1: |r| ≥ 0.9 very strong, ≥ 0.7 strong, ≥ 0.4 moderate, ≥ 0.1 weak (teaching thresholds, not laws). The dashed trend line is the least-squares line — Part 3 explains "least squares".',
      mistakes: 'Trusting r from a handful of points; letting one outlier decide.',
      next: 'Name that dashed line: the trend line.',
    },
  });

  /* 10 ─ trend line on the noisy sales */
  Deck.slide({
    id: 'c03-10', type: 'graph-exploration', title: 'A trend line summarises the cloud',
    objective: 'Describe a noisy relationship with one straight trend line and its rate of change.',
    concepts: ['Trend lines'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">One straight line through the middle of the cloud.</p>
        <p class="lead" data-step="2"><b>${NZ.sides.above}</b> sales above it, <b>${NZ.sides.below}</b> below.</p>
        <p class="lead" data-step="3">It rises about <b class="c-pred">${f2(NZ.fit.m)}</b> lakh per unit of size.</p>
        <div class="statement" data-step="4" style="margin-top:20px">A trend line keeps the pattern and ignores the noise.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 740, 430]);
      G.line(NZ.fit.m, NZ.fit.c, { stroke: C.pred[0], 'stroke-width': 4, 'data-step': 1 });
      const res = Plot.el('g', { 'data-step': 2 }, G.plot);
      NZ.rows.forEach((r) => Plot.residual(G, r.size, r.price, NZ.fit.m * r.size + NZ.fit.c, res));
      const g = G.layer(); NZ.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 9));
    },
    notes: {
      objective: 'The trend line as a summary.',
      explain: 'Step 1: the line. Step 2: the gaps (dashed) — about half the sales above, half below. Step 3: its rate of change. Step 4: takeaway.',
      math: `This is the least-squares line ŷ ≈ ${f2(NZ.fit.m)}x + ${f2(NZ.fit.c)}: it makes the sum of squared vertical gaps as small as possible (Part 3). The true rule used to generate the data is 2x + 10 — noise moves the fitted line a little.`,
      ask: 'Why is the fitted slope 2.17 and not exactly 2?',
      expect: 'Twenty noisy sales only estimate the rule; more data would bring it closer.',
      mistakes: 'Drawing the line through the first and last dots. A trend line balances ALL the dots.',
      next: 'Use the line to price a house.',
    },
  });

  /* 11 ─ prediction from a trend (Layout C-ish: graph + reading) */
  const PR = E.predict;
  Deck.slide({
    id: 'c03-11', type: 'graph-exploration', scene: 'Scene 4', title: 'Prediction from a trend',
    subtitle: `A customer’s house: size ${PR.x} (1,200 sq. ft.). No sale of that size exists.`,
    objective: 'Read a prediction off a trend line for an input that is not in the data.',
    concepts: ['Prediction from a trend'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Go up from size <b class="c-input">${PR.x}</b> to the line…</p>
        <p class="lead" data-step="2">…then across to the price axis.</p>
        <div data-step="3" style="margin:14px 0 26px"><span class="label">Predicted price</span><div style="font-size:80px;font-weight:700;color:var(--pred);line-height:1.05">≈ ${S.fmt(PR.yhat, 0)} <span style="font-size:32px">lakh</span></div></div>
        <div class="statement" data-step="4">A trend turns past sales into a price for a new house.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 40, 740, 430]);
      const g = G.layer(); NZ.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 8));
      G.line(NZ.fit.m, NZ.fit.c, { stroke: C.pred[0], 'stroke-width': 3.5 });
      Plot.el('line', { x1: G.sx(PR.x), x2: G.sx(PR.x), y1: G.sy(0), y2: G.sy(PR.yhat), stroke: C.input[0], 'stroke-width': 3, 'stroke-dasharray': '8 6', 'data-step': 1 }, G.plot);
      Plot.el('line', { x1: G.sx(PR.x), x2: G.sx(0), y1: G.sy(PR.yhat), y2: G.sy(PR.yhat), stroke: C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '8 6', 'data-step': 2 }, G.plot);
      const p = Plot.pred(G, PR.x, PR.yhat, G.plot, 14); p.setAttribute('data-step', 1);
      Plot.legend(svg, 110, 14, [{ kind: 'target', label: 'past sale' }, { kind: 'pred', label: 'prediction' }, { kind: 'line', color: C.pred[0], label: 'trend line' }], 22);
    },
    notes: {
      objective: 'Predict by reading the trend.',
      explain: 'Steps 1–2: up to the line, across to the axis. Step 3: about ₹32 lakh. Step 4: this is what Ravi will automate.',
      math: `Exact reading: ${f2(NZ.fit.m)} × ${PR.x} + ${f2(NZ.fit.c)} ≈ ${f2(PR.yhat)}, shown rounded as ≈ 32. Chapter 01’s exact rule gave ${PR.ruleYhat}; the difference comes from the noise in these 20 sales.`,
      ask: 'How confident should Ravi be in "32"?',
      expect: 'Roughly ± 8 lakh: real sales of that size scatter that much around the line.',
      mistakes: 'Reporting the reading as exact (31.91…) — false precision. And predicting far outside 4–29: the trend may not continue.',
      next: 'Now you choose the line.',
    },
  });

  /* 12 ─ linear relationship explorer (Layout D, reference p08) */
  Deck.slide({
    id: 'c03-12', type: 'interactive-calculator', tag: 'Try it', title: 'Fit a trend line by eye',
    subtitle: 'Tilt and lift the line until it runs through the middle of the twenty sales.',
    objective: 'Adjust the slope and starting value of a straight line to follow a noisy relationship.',
    concepts: ['Trend lines', 'Prediction from a trend', 'Linear and nonlinear relationships'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.25"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="calc"></div>
        <div class="eqn math-sm" style="margin:6px 0 4px"></div>
        <div style="border-top:1px solid var(--rule);padding-top:10px;margin-top:6px">
          <div class="small muted pl"></div>
          <div class="out" style="font-size:56px;font-weight:700;color:var(--pred);line-height:1.1"></div>
          <div class="bal" style="font-size:26px;margin-top:6px"></div>
        </div>
        <div class="btns no-print" style="margin-top:10px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const X = xsOf(NZ.rows, 'size'), Y = xsOf(NZ.rows, 'price'), D = E.explorer;
      const svg = body.querySelector('svg');
      const G = sizeG(svg, [100, 50, 740, 410]);
      Plot.legend(svg, 110, 20, [{ kind: 'target', label: 'sale' }, { kind: 'line', color: C.pred[0], label: 'your line' }, { kind: 'pred', label: 'prediction' }], 22);
      const g = G.layer(); NZ.rows.forEach((r) => Plot.target(G, r.size, r.price, g, 8));
      const ln = G.line(D.m, D.c, { stroke: C.pred[0], 'stroke-width': 4 });
      const guide = Plot.el('path', { fill: 'none', stroke: C.input[0], 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, G.plot);
      const pt = Plot.pred(G, D.x, 0, G.plot, 13);
      const offs = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'm', name: 'Rise per unit of size', unit: '₹ lakh', min: D.mRange[0], max: D.mRange[1], step: 0.05, value: D.m, color: 'pred', decimals: 2 },
        { key: 'c', name: 'Starting value', unit: '₹ lakh', min: D.cRange[0], max: D.cRange[1], step: 0.5, value: D.c, color: 'pred', decimals: 2 },
        { key: 'x', name: 'Predict at size', unit: '100 sq. ft.', min: 0, max: 30, step: 0.5, value: D.x, color: 'input', decimals: 2 },
      ], ctx, ({ m, c, x }) => {
        G.setLine(ln, m, c);
        const y = P1.linear(m, c, x).fx;
        Plot.movePred(pt, G, x, y, 13);
        offs.innerHTML = ''; if (!G.inside(x, y)) Plot.offscreen(G, x, y, offs);
        guide.setAttribute('d', `M${G.sx(x)},${G.sy(0)} L${G.sx(x)},${G.sy(y)}`);
        Deck.tex(body.querySelector('.eqn'), `\\text{price} \\approx ${S.fmt(m, 2)}\\,\\cx{x} ${S.fmtTerm(c, 2)}`);
        body.querySelector('.pl').textContent = `Prediction for size ${S.fmt(x, 2)}`;
        body.querySelector('.out').innerHTML = `${S.fmt(y, 1)} <span style="font-size:28px">lakh</span>`;
        const sd = P1.sides(X, Y, m, c);
        const ok = Math.abs(sd.above - sd.below) <= 2;
        body.querySelector('.bal').innerHTML = `<b>${sd.above}</b> above · <b>${sd.below}</b> below <span class="${ok ? 'c-pred' : 'c-loss'} b">${ok ? '— balanced' : '— not balanced'}</span>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Fit by eye, then predict.',
      explain: 'Start: rise 1, starting value 10 — far too flat, almost every sale is above the line. Hand the controls to the class.',
      experiments: [
        'Rise 2, starting value 10 (Chapter 01’s rule): about balanced; prediction at 12 = 34.',
        `Rise ${f2(NZ.fit.m)}, starting value ${f1(NZ.fit.c)} (the least-squares line): 10 above, 10 below; prediction ≈ ${f1(PR.yhat)}.`,
        'Rise 3, starting value −10: balanced overall but wrong at both ends — counting alone is not enough; look along the whole line.',
        'Type size 30, rise 4, starting value 40: the prediction leaves the chart; the arrow shows its true value.',
      ],
      math: '“Balanced” = the counts above and below differ by at most 2. It is a rough eye-test; Chapter 15 replaces it with a loss that measures how far off the line is.',
      why: 'This is exactly the job a neuron will do: choose a rise (weight) and a starting value (bias). Here a human turns the knobs.',
      next: 'A trap: reading cause into a relationship.',
    },
  });

  /* 13 ─ correlation vs causation (Layout A, flow diagram) */
  const CA = E.cause;
  Deck.slide({
    id: 'c03-13', type: 'concept', title: 'Correlation is not causation',
    objective: 'Distinguish two variables moving together (correlation) from one causing the other.',
    concepts: ['Correlation versus causation'],
    html: `
    <svg viewBox="0 0 1500 430" style="width:100%"></svg>
    <p class="lead" style="text-align:center;margin:10px 0 0" data-step="2">Opening a café will not raise the price of the house next door.</p>
    <div class="takeaway" data-step="3">Moving together does not mean making happen.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const N = Plot.flow(svg, {
        nodes: [
          { id: 'a', x: 300, y: 330, w: 420, h: 110, label: CA.a, color: 'input', fs: 30 },
          { id: 'b', x: 1200, y: 330, w: 420, h: 110, label: CA.b, color: 'navy', fs: 30 },
          { id: 'h', x: 750, y: 75, w: 560, h: 110, label: CA.hidden, sub: 'drives both', color: 'op', fs: 30, step: 1 },
        ],
        edges: [{ from: 'h', to: 'a', step: 1, dir: 'v' }, { from: 'h', to: 'b', step: 1, dir: 'v' }],
      });
      void N;
      Plot.el('line', { x1: 515, x2: 985, y1: 330, y2: 330, stroke: C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '10 8' }, svg);
      Plot.el('text', { x: 750, y: 312, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.loss[2], text: 'move together (correlated)' }, svg);
      Plot.el('text', { x: 750, y: 372, 'text-anchor': 'middle', 'font-size': 24, fill: C.op[2], text: 'more cafés ↔ higher prices' }, svg);
    },
    notes: {
      objective: 'Correlation vs causation.',
      explain: 'Start: in Ravi’s city, houses with many cafés nearby sell for more — a real, positive correlation. Step 1: both are driven by a third factor, closeness to the centre (a confounder). Step 2: so building a café does not raise prices. Step 3: takeaway.',
      why: 'A neural network learns correlations from data. It will happily use a feature that merely moves with the target. That is fine for prediction, but wrong for decisions about what to change.',
      ask: 'Size and price: correlation, causation, or both? (Plausibly both — more space costs more to build — but the plot alone cannot prove it.)',
      mistakes: 'Using a model’s weights as evidence of cause.',
      next: 'A related trap about noisy clouds.',
    },
  });

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'A scattered cloud means no relationship?',
    myth: 'If the dots do not sit on one line, size and price are unrelated.',
    fact: `The twenty noisy sales still have a strong trend (r ≈ ${f2(NZ.r)}). <b>Noise blurs</b> a relationship; only a shapeless cloud means none.`,
    why: `And a strong curve can fool straight-line measures too: distance vs price is clearly related, but no straight line follows it.`,
    spec: {
      id: 'c03-14', objective: 'Separate "noisy" and "nonlinear" from "unrelated".',
      notes: {
        explain: 'Belief, fact (step 1), extension (step 2). Point back at slide 7: only the listing-number panel had no relationship.',
        math: `r for listing number vs price ≈ ${f2(NO.r)} (none). r for distance ≈ ${f2(CV.r)}: strongly related, but curved.`,
        ask: 'Which of today’s plots showed NO relationship? (Listing number vs price.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  Deck.slide(T.check({
    question: `Describe this plot in three words — <b>direction</b>, <b>shape</b>, <b>strength</b> — and read off roughly the price at 2 km.
      <svg class="ck" viewBox="0 0 820 400" style="width:100%;margin-top:14px"></svg>`,
    answer: `<b class="c-loss">Negative</b>, <b>nonlinear</b> (curved), <b>strong</b>.<br>At 2 km the dots sit near <b class="c-pred">₹70 lakh</b> — read the dots or the curve, not the straight line.`,
    spec: {
      id: 'c03-15', objective: 'Describe a scatter plot by direction, shape and strength, and predict from it.',
      mount(body) {
        const svg = body.querySelector('.ck');
        const G = Plot.graph(svg, { x: CV.plot.x, y: CV.plot.y, box: [100, 50, 690, 290], xticks: CV.plot.xticks, yticks: CV.plot.yticks, xlabel: 'Distance to centre (km)', ylabel: 'Price (₹ lakh)' });
        Plot.el('line', { x1: G.sx(2), x2: G.sx(2), y1: G.sy(0), y2: G.sy(100), stroke: C.input[0], 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, G.plot);
        Plot.el('text', { x: G.sx(2) + 8, y: G.sy(100) + 22, 'font-size': 20, fill: C.input[0], text: '2 km' }, G.plot);
        const g = G.layer(); CV.rows.forEach((r) => Plot.target(G, r.distance, r.price, g, 7));
        Plot.legend(svg, 110, 18, [{ kind: 'target', label: 'sale (the thirty sales from slide 8)' }], 20);
      },
      notes: {
        explain: 'The thirty distance–price sales from slide 8 are on screen; the dashed line marks 2 km. Give 30 seconds.',
        expect: `Sales at 2.2–2.5 km sold for 66.6–68.8; the curve gives ≈ ${f1(CV.truthFn(2))} at 2 km. The straight line would say ≈ ${f1(CV.fit.m * 2 + CV.fit.c)} — too low.`,
        mistakes: 'Calling it weak because it is curved; reading the prediction off the straight line.',
        next: 'The vocabulary of the chapter.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From what Ravi sees to the course’s words',
    rows: [
      ['dots for past sales', 'scatter plot', '\\((x, y)\\)', 'c-input', 'this chapter'],
      ['up together / one up, one down', 'positive / negative relationship', '\\(r > 0\\) / \\(r < 0\\)', '', 'this chapter'],
      ['steady steps vs bending', 'linear / nonlinear', '', '', 'this chapter, Part 5'],
      ['line through the cloud', 'trend line (rise \\(m\\), starting value \\(c\\))', '\\(\\hat{y} = mx + c\\)', 'c-pred', 'Ch 09 (as \\(wx + b\\))'],
      ['how tightly they move together', 'correlation', '\\(r\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c03-16', objective: 'Map everyday descriptions of a plot to the formal terms.',
      notes: { explain: 'One row per click. The trend line ŷ = mx + c becomes the neuron ŷ = wx + b in Chapter 09: m will be called the weight, c the bias.', math: 'r is the Pearson correlation coefficient, between −1 and 1. It measures straight-line association only.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 03 in four takeaways',
    lines: [
      { h: 'One dot per sale', d: 'feature across, target up', c: 'input' },
      { h: 'Direction and shape', d: 'positive / negative; linear / curved', c: 'weight' },
      { h: 'Trend lines predict', d: 'read a price for a size never sold', c: 'pred' },
      { h: 'Correlation ≠ causation', d: 'a third factor can drive both', c: 'loss' },
    ],
    next: { num: 4, title: 'Understanding functions', text: 'A trend line is a rule: size in, price out. Mathematics calls such a rule a function.' },
    spec: {
      id: 'c03-17', objective: 'Consolidate the chapter and preview Chapter 04.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"Which plot today could one straight line NOT describe?" (Distance vs price.)',
        next: 'Chapter 04: the rule "price = 2 × size + 10" written as a function f(x).',
      },
    },
  }));
})();
