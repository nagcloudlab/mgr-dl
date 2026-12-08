/* ===========================================================
   Chapter 14 — Prediction errors            (Part 3 · CORE)
   Story: Ravi's neuron starts from a guess (Chapter 01's knobs w = 1, b = 0 → ŷ = x). Every prediction
   misses. Before he can improve, he measures each miss: the residual r = y − ŷ (actual minus predicted).
   Numbers: NN.ex.p03.ch14 (houses5 + case-study stage 2). Maths: NN.part03.evaluate → NN.loss.residuals.
   Shared Part 3 graph helpers are published as window.P03 for Chapters 15–17.
   =========================================================== */
(function () {
  const E = NN.ex.p03.ch14, S = NN.scalar, P3 = NN.part03, H = NN.data.houses5;
  const ROWS = H.rows, X = H.X, Y = H.Y, G0 = E.guess, CR = E.cross;
  const f = (v) => S.fmt(v, 2);
  const sg = (v) => (S.round(v, 2) > 0 ? '+' : '') + f(v);           // signed: +10, 0, −5
  const tx = (t) => String(t).replace(/−/g, '-');                    // plain text with real minus signs → TeX

  /* ---------- shared helpers for Part 3 (Chapters 14–17) ---------- */
  const P03 = window.P03 = {
    f, sg,
    /** the house-price graph (true coordinates, clipped) */
    graph(svg, box, o = {}) {
      return Plot.graph(svg, Object.assign({ x: H.plot.x, y: H.plot.y, box: box || [96, 50, 740, 430], xticks: H.plot.xticks, yticks: H.plot.yticks, xlabel: `House size x (${H.feature.unit})`, ylabel: `Price (${H.target.unit})`, fs: 22 }, o));
    },
    /** live layer: line, targets, predictions, residuals (+ optional signed labels) and off-chart arrows */
    fit(G, Xs, Ys, o = {}) {
      const gR = G.layer(), line = G.line(1, 0, { stroke: Plot.C.pred[0], 'stroke-width': 3.5 }), gT = G.layer(), gP = G.layer(), gL = G.layer(G.over), off = G.layer(G.over);
      Xs.forEach((x, i) => Plot.target(G, x, Ys[i], gT, o.r || 10));
      const preds = Xs.map(() => Plot.pred(G, 0, 0, gP, o.r || 10));
      const res = Xs.map(() => Plot.el('line', { stroke: Plot.C.loss[0], 'stroke-width': 3, 'stroke-dasharray': '6 5' }, gR));
      return {
        update(w, b) {
          const e = P3.evaluate(w, b, Xs, Ys);
          G.setLine(line, w, b); off.innerHTML = ''; gL.innerHTML = '';
          Xs.forEach((x, i) => {
            Plot.movePred(preds[i], G, x, e.yhat[i], o.r || 10);
            Object.entries({ x1: G.sx(x), x2: G.sx(x), y1: G.sy(Ys[i]), y2: G.sy(e.yhat[i]) }).forEach(([k, v]) => res[i].setAttribute(k, v));
            if (!G.inside(x, e.yhat[i])) Plot.offscreen(G, x, e.yhat[i], off);
            if (o.labels && Math.abs(e.r[i]) > 1e-9) {
              const lo = G.o.y[0], hi = G.o.y[1], mid = (Math.min(hi, Math.max(lo, Ys[i])) + Math.min(hi, Math.max(lo, e.yhat[i]))) / 2;
              // labelAtTarget: put the label beside the actual dot, on the side away from the line (keeps small gaps readable)
              const ly = o.labelAtTarget ? G.sy(Ys[i]) + (e.r[i] > 0 ? -14 : 30) : G.sy(mid) + 8;
              Plot.el('text', { x: G.sx(x) + (o.labelAtTarget ? 0 : 12), y: ly, 'text-anchor': o.labelAtTarget ? 'middle' : 'start', 'font-size': o.labelSize || 24, 'font-weight': 700, fill: Plot.C.loss[2], text: o.labelText ? o.labelText(e, i) : sg(e.r[i]) }, gL);
            }
          });
          return e;
        },
      };
    },
    legend(svg, x, y, extra, fs) {
      return Plot.legend(svg, x, y, [{ kind: 'target', label: 'actual y' }, { kind: 'pred', label: 'prediction ŷ' }, { kind: 'residual', label: 'residual r' }].concat(extra || []), fs || 22);
    },
    thStyle: (id) => `<style>[data-id="${id}"] table.data th{text-transform:none;letter-spacing:0;font-size:24px}</style>`,
  };

  Deck.chapter({ id: 'c14', part: 3, num: 14, title: 'Prediction errors', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 14, part: 3, partTitle: 'Measuring mistakes', chapterTitle: 'Prediction errors', questionStep: 1,
    question: 'Ravi’s untrained neuron prices every house wrongly. Before he can do better: by how much is each price wrong, and in which direction?',
    spec: {
      id: 'c14-01', objective: 'Open Part 3: learning begins by measuring how wrong each prediction is.',
      notes: {
        prereq: 'Chapter 13: parameters start as a guess; Chapter 01: Ravi’s five sales and the knobs w = 1, b = 0.',
        explain: 'Part 2 built the neuron. Part 3 measures its mistakes: one number per house today (the residual), one number for the whole dataset next chapter (the loss).',
        ask: '"Ravi predicts ₹15 lakh for a house that sold at ₹40 lakh. How would you describe his mistake?"',
        expect: '"25 lakh too low." That sentence has a size (25) and a direction (too low). Today both become one signed number.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Target versus prediction', d: 'y is what happened; ŷ is what the neuron said', c: 'pred' },
      { h: 'Residual r = y − ŷ', d: 'one signed miss per house', c: 'loss' },
      { h: 'Sign tells direction', d: 'r > 0 too low · r < 0 too high', c: 'input' },
      { h: 'Magnitude tells size', d: '|r|: how far, ignoring direction', c: 'weight' },
    ],
    footnote: 'Data: Ravi’s five sales (synthetic, exactly price = 2 × size + 10).',
    spec: {
      id: 'c14-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapters 01, 13.', next: 'Ravi’s first predictions.' },
    },
  }));

  /* 3 ─ problem: the untrained guess (Layout B) */
  Deck.slide({
    id: 'c14-03', type: 'problem-statement', title: 'Ravi’s starting neuron gets every price wrong',
    subtitle: `Starting parameters: w = ${f(G0.w)}, b = ${f(G0.b)} (Chapter 01’s first guess), so ŷ = x.`,
    objective: 'See that a neuron with guessed parameters produces wrong predictions for every sample.',
    concepts: ['why initial predictions are wrong', 'actual value (target y)', 'predicted value (ŷ)'],
    html: `${P03.thStyle('c14-03')}
    <div class="row" style="gap:70px;align-items:center">
      <div class="col">
        <table class="data" style="width:100%"><tr><th>House</th><th>Size <i>x</i></th><th>Actual <i>y</i></th><th>Predicted <i>ŷ</i></th></tr>
          ${ROWS.map((r, i) => `<tr><td>#${i + 1}</td><td class="c-input">${f(r.size)}</td><td class="c-target b">${f(r.price)}</td><td class="c-pred" data-step="1">${f(G0.yhat[i])}</td></tr>`).join('')}</table>
      </div>
      <div class="col">
        <p class="lead" data-step="1">Every prediction is too low.</p>
        <p class="lead" data-step="2">Some by a little, some by a lot.</p>
        <div class="statement" data-step="3" style="margin-top:30px">To improve, Ravi first needs one number for each miss.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Feel the need for a per-house error measure.',
      explain: 'The actual prices are known (these houses sold). Step 1 adds what the starting neuron predicts: ŷ = 1 × x + 0. Steps 2–3: misses differ in size — we need to measure each.',
      why: 'Training adjusts parameters to reduce misses; it cannot reduce what it has not measured.',
      math: 'ŷᵢ = w xᵢ + b with w = 1, b = 0. Identity activation: the neuron’s output is the price.',
      ask: 'Which house is predicted worst? (#5: 25 instead of 60.)',
      expect: 'Misses 15, 20, 25, 30, 35 lakh.',
      next: 'Name the two prices we are comparing.',
    },
  });

  /* 4 ─ concept: one house (Layout A, open composition) */
  const k = E.focus;
  Deck.slide(T.concept({
    title: 'Actual minus predicted: the residual',
    hero: T.compose({
      terms: [
        { lbl: 'Actual price y', val: f(Y[k]), c: 't' },
        { lbl: 'Predicted ŷ', val: f(G0.yhat[k]), c: 'y', step: 1 },
        { lbl: 'Residual r', val: sg(G0.r[k]), c: 'l', step: 2 },
      ],
      ops: ['−', '='], name: `House #${k + 1}: size ${f(X[k])}`, tex: '\\cl{r} = \\ct{y} - \\cy{\\hat y}', capStep: 3,
    }),
    takeaway: 'The residual is what is left over after the prediction.', takeawayStep: 4,
    spec: {
      id: 'c14-04', objective: 'Compute one residual as actual minus predicted.',
      concepts: ['actual value (target y)', 'predicted value (ŷ)', 'residual'],
      notes: {
        objective: 'One residual, by hand.',
        explain: `House #${k + 1} sold for ${f(Y[k])} lakh (navy: the target). The neuron said ${f(G0.yhat[k])} (green: the prediction). The residual is ${f(Y[k])} − ${f(G0.yhat[k])} = +${f(G0.r[k])}: the price still left to explain.`,
        why: '"Residual" means "remainder": what the model did not account for.',
        math: 'r = y − ŷ (actual minus predicted) is the course convention (MATHEMATICS-STANDARDS). Units: ₹ lakh, the same as the prices.',
        mistakes: 'Subtracting the other way (15 − 40 = −25). Always actual first.',
        ask: 'What would r be if the prediction were exactly 40? (0.)',
        next: 'The formula for every house.',
      },
    },
  }));

  /* 5 ─ formula */
  Deck.slide(T.formula({
    title: 'The residual of house i',
    tex: '\\cl{r_i} = \\ct{y_i} - \\cy{\\hat y_i} = \\ct{y_i} - (\\cw{w}\\,\\cx{x_i} + \\cb{b})',
    legend: [
      { tex: '\\ct{y_i}', meaning: 'actual (target) price of house \\(i\\) — known, because it sold' },
      { tex: '\\cy{\\hat y_i}', meaning: 'the neuron’s prediction for house \\(i\\)' },
      { tex: '\\cl{r_i}', meaning: `residual: one signed number per house, in ₹ lakh (house 3: \\(${f(Y[k])} - ${f(G0.yhat[k])} = ${f(G0.r[k])}\\))` },
      { tex: 'i', meaning: `which house: \\(i = 1, \\dots, ${ROWS.length}\\)` },
    ],
    reveal: true,
    spec: {
      id: 'c14-05', objective: 'Write the residual formula and name every symbol.',
      concepts: ['residual'],
      notes: {
        objective: 'Read rᵢ = yᵢ − ŷᵢ aloud.',
        explain: 'One symbol per click. The second form shows that the residual depends on the parameters w and b — change them, and every residual changes.',
        math: 'Convention: residual r = y − ŷ. Later, inside derivatives, we use the error e = ŷ − y = −r (Chapter 22): same size, opposite sign. Both are always stated.',
        mistakes: 'Writing r = ŷ − y and then reading the sign backwards.',
        ask: 'Which symbols in the second form change from house to house? (xᵢ, yᵢ.) Which are the same for all? (w, b.)',
        next: 'All five residuals on the graph.',
      },
    },
  }));

  /* 6 ─ graph: residuals as vertical gaps (Layout B) */
  Deck.slide({
    id: 'c14-06', type: 'graph-exploration', title: 'Residuals are vertical gaps',
    subtitle: 'From each actual price straight down to the prediction line.',
    objective: 'Read residuals on a graph as signed vertical distances between the target and the line.',
    concepts: ['residual', 'error magnitude'],
    html: `${P03.thStyle('c14-06')}
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%"><tr><th>x</th><th>y</th><th>ŷ</th><th>r</th></tr>
          ${ROWS.map((r, i) => `<tr><td>${f(r.size)}</td><td>${f(r.price)}</td><td class="c-pred">${f(G0.yhat[i])}</td><td class="c-loss b">${sg(G0.r[i])}</td></tr>`).join('')}</table>
        <div class="statement" data-step="1" style="margin-top:30px;font-size:32px">The gaps grow with size: the slope is too small.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420]);
      P03.legend(svg, 110, 16);
      P03.fit(G, X, Y, { labels: true }).update(G0.w, G0.b);
    },
    notes: {
      objective: 'Connect the table to the picture.',
      explain: 'Each red dashed line runs from an actual price (navy dot) to the prediction (green diamond) on the line. Its length is the residual. Step 1: the pattern — residuals grow steadily, so the line is not steep enough.',
      why: 'Patterns in residuals are diagnostic: a trend means the slope (weight) is wrong; a constant gap means the bias is wrong.',
      math: 'Residuals are VERTICAL distances (in price units), not the shortest distance to the line.',
      ask: 'If every residual were exactly 10, which parameter would you change? (The bias: add 10.)',
      expect: 'r = 15, 20, 25, 30, 35.',
      next: 'A line that crosses the data.',
    },
  });

  /* 7 ─ positive and negative residuals (Layout B) */
  Deck.slide({
    id: 'c14-07', type: 'graph-exploration', title: 'Residuals can be positive or negative',
    subtitle: `Another guess: w = ${f(CR.w)}, b = ${f(CR.b)}. The line crosses the data.`,
    objective: 'Interpret the sign of a residual: positive means under-predicted, negative means over-predicted.',
    concepts: ['positive and negative errors'],
    html: `${P03.thStyle('c14-07')}
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <table class="data" style="width:100%"><tr><th>y</th><th>ŷ</th><th>r</th><th></th></tr>
          ${ROWS.map((r, i) => `<tr><td>${f(r.price)}</td><td class="c-pred">${f(CR.yhat[i])}</td><td class="c-loss b">${sg(CR.r[i])}</td><td class="small muted" style="text-align:left">${CR.r[i] > 0 ? 'too low' : CR.r[i] < 0 ? 'too high' : 'exact'}</td></tr>`).join('')}</table>
        <p class="lead" data-step="1" style="margin-top:24px"><b class="c-loss">r &gt; 0</b>: actual above the line.</p>
        <p class="lead" data-step="2"><b class="c-loss">r &lt; 0</b>: actual below the line.</p>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420], { y: [0, 80], yticks: [0, 10, 20, 30, 40, 50, 60, 70, 80] });
      P03.legend(svg, 110, 16);
      P03.fit(G, X, Y, { labels: true, labelAtTarget: true }).update(CR.w, CR.b);
    },
    notes: {
      objective: 'Sign = direction of the miss.',
      explain: `ŷ = 3x − 5 is too flat on the left and too steep on the right. Small houses are under-predicted (r = +10, +5); house #3 is exact (r = 0); large houses are over-predicted (r = −5, −10).`,
      why: 'The sign tells which way to move the prediction. Gradient descent (Part 4) uses exactly this information.',
      math: 'r > 0 ⇔ y > ŷ (prediction too low). r < 0 ⇔ y < ŷ (prediction too high). r = 0: exact.',
      ask: 'Add up these five residuals. What do you get? (0 — keep that surprising result for Chapter 15.)',
      expect: '+10, +5, 0, −5, −10.',
      mistakes: 'Saying "negative residual = good, it is small". Negative is a direction, not a size.',
      next: 'Size without direction.',
    },
  });

  /* 8 ─ magnitude |r| (Layout A) */
  Deck.slide(T.concept({
    title: 'Error magnitude: the size of the miss',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'House #1: r', val: sg(CR.r[0]), c: 'l' },
        { lbl: 'House #5: r', val: sg(CR.r[4]), c: 'l' },
      ], ops: ['vs'],
    })}
      <div class="row" style="justify-content:center;gap:120px;margin-top:40px" data-step="1">
        <div class="math-lg">\\(\\lvert \\cl{${sg(CR.r[0])}} \\rvert = ${f(CR.abs[0])}\\)</div>
        <div class="math-lg">\\(\\lvert \\cl{${f(CR.r[4])}} \\rvert = ${f(CR.abs[4])}\\)</div>
      </div>
      <p class="lead muted" data-step="1" style="text-align:center;margin-top:24px">\\(\\lvert \\cl{r} \\rvert\\), the <b>absolute value</b>: the number with its sign dropped.</p></div>`,
    takeaway: 'Same size, opposite directions: |r| keeps the size, the sign keeps the direction.', takeawayStep: 2,
    spec: {
      id: 'c14-08', objective: 'Use the absolute value |r| to measure the size of a miss regardless of its direction.',
      concepts: ['error magnitude'],
      notes: {
        objective: 'Separate magnitude from direction.',
        explain: 'House #1 is 10 lakh too low, house #5 is 10 lakh too high. As mistakes, they are equally bad (step 1: both magnitudes are 10).',
        math: '|r| (absolute value) drops the sign: |+10| = |−10| = 10. Geometrically: the length of the red dashed line.',
        why: 'Chapter 15 will add up magnitudes (or squares) — never raw signed residuals, which cancel.',
        ask: 'Which is the bigger mistake: r = −12 or r = +8? (−12: magnitude 12 > 8.)',
        next: 'Where we are in the learning loop.',
      },
    },
  }));

  /* 9 ─ why initial predictions are wrong: the loop (architecture) */
  Deck.slide({
    id: 'c14-09', type: 'architecture-diagram', title: 'Measuring is the first step of learning',
    objective: 'Place residuals in the learning loop: guess, predict, measure, then adjust.',
    concepts: ['why initial predictions are wrong'],
    html: `<svg viewBox="0 0 1440 420" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:20px">A guess is always wrong at first. Measuring how wrong is where learning starts.</div>`,
    mount(body) {
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'g', x: 160, y: 130, w: 260, h: 110, label: 'Guess', sub: `w = ${f(G0.w)}, b = ${f(G0.b)}`, color: 'weight' },
          { id: 'p', x: 520, y: 130, w: 260, h: 110, label: 'Predict', sub: 'ŷ = wx + b', color: 'pred' },
          { id: 'm', x: 880, y: 130, w: 260, h: 110, label: 'Measure', sub: 'r = y − ŷ (this chapter)', color: 'loss', fill: '#FCEDED' },
          { id: 'l', x: 1240, y: 130, w: 260, h: 110, label: 'Score', sub: 'one loss (Ch 15)', color: 'loss', step: 1 },
          { id: 'a', x: 700, y: 340, w: 300, h: 100, label: 'Adjust w and b', sub: 'Part 4', color: 'grad', step: 1 },
        ],
        edges: [
          { from: 'g', to: 'p' }, { from: 'p', to: 'm' }, { from: 'm', to: 'l', step: 1 },
          { from: 'l', to: 'a', step: 1, d: 'M1240,185 C1240,340 1000,340 853,340' },
          { from: 'a', to: 'g', step: 1, d: 'M550,340 C160,340 160,300 160,188' },
        ],
      });
    },
    notes: {
      objective: 'Big picture: residuals are the raw material of learning.',
      explain: 'The neuron starts from a guess (Chapter 13). It predicts, and we measure every residual. Step 1 shows what comes next: combine the residuals into one score (Chapter 15) and adjust the parameters (Part 4), then repeat.',
      why: 'Initial predictions are wrong because the starting parameters know nothing about the data. Only measured errors carry information about the data back to the parameters.',
      ask: 'Which box needs the actual prices y? (Measure.)',
      next: 'Your turn: move the line and watch the residuals.',
    },
  });

  /* 10 ─ prediction error explorer (Layout D; graph left, single control card right) */
  Deck.slide({
    id: 'c14-10', type: 'interactive-calculator', tag: 'Try it', title: 'Prediction error explorer',
    subtitle: 'Move w and b; the line, the residuals and the table update together.',
    objective: 'Explore how changing w and b changes every residual and its sign.',
    concepts: ['residual', 'positive and negative errors', 'error magnitude'],
    html: `${P03.thStyle('c14-10')}
    <style>[data-id="c14-10"] .calc{gap:2px}[data-id="c14-10"] input[type=range]{margin:8px 0}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.2"><svg viewBox="0 0 860 600" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:10px">
          <table class="data compact tab" style="width:100%"></table>
          <div class="row" style="gap:30px;margin-top:8px;align-items:baseline"><div class="small"><b class="c-loss cu"></b> too low</div><div class="small"><b class="c-loss co"></b> too high</div><div class="small"><b class="c-pred ce"></b> exact</div><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 450]);
      P03.legend(svg, 110, 16);
      const fit = P03.fit(G, X, Y, { labels: true });
      const tab = body.querySelector('.tab');
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.1, value: E.calc.w, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -20, max: 40, step: 1, value: E.calc.b, color: 'bias' },
      ], ctx, ({ w, b }) => {
        const e = fit.update(w, b);
        tab.innerHTML = '<tr><th>x</th><th>y</th><th>ŷ</th><th>r = y − ŷ</th><th>|r|</th></tr>' +
          ROWS.map((r, i) => `<tr><td>${f(r.size)}</td><td>${f(r.price)}</td><td class="c-pred">${f(e.yhat[i])}</td><td class="c-loss b">${sg(e.r[i])}</td><td>${f(e.abs[i])}</td></tr>`).join('');
        const eps = 1e-9;
        body.querySelector('.cu').textContent = e.r.filter((v) => v > eps).length;
        body.querySelector('.co').textContent = e.r.filter((v) => v < -eps).length;
        body.querySelector('.ce').textContent = e.r.filter((v) => Math.abs(v) <= eps).length;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Free exploration of residuals.',
      explain: 'The red labels show each signed residual. The counts summarise directions.',
      experiments: ['Start (w = 1, b = 0): r = 15 … 35, all too low.', 'w = 3, b = −5: +10, +5, 0, −5, −10 — the line crosses the data.', 'w = 2, b = 0: every residual is +10 — a pure bias problem.', 'w = 2, b = 10: all residuals 0 (these five houses are synthetic and noise-free).', 'w = 4: predictions leave the chart; the arrows give their true values.'],
      math: 'Computed by NN.part03.evaluate → NN.loss.residuals: r = y − ŷ.',
      ask: 'Can you make three houses too low and two too high? What does the line look like? (It crosses the data between houses 3 and 4.)',
      next: 'Real data never gives zero residuals.',
    },
  });

  /* 11 ─ noisy data: residuals remain (case-study stage 2) */
  const N = E.noisy;
  Deck.slide({
    id: 'c14-11', type: 'graph-exploration', title: 'Real sales: even the true rule leaves residuals',
    subtitle: `Case study stage 2: ${N.X.length} synthetic sales from price = 2 × size + 10 plus random noise.`,
    objective: 'Recognise that noisy data leaves non-zero residuals even for the rule that generated it.',
    concepts: ['residual', 'positive and negative errors'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Line: the rule that made the data, <b>2x + 10</b>.</p>
        <p class="lead" data-step="1">Residuals scatter above and below it: noise (bargaining, condition, luck).</p>
        <div class="statement" data-step="2" style="margin-top:24px;font-size:32px">Noise is a miss no rule can remove.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420], { y: [0, 80], yticks: [0, 20, 40, 60, 80] });
      P03.legend(svg, 110, 16);
      P03.fit(G, N.X, N.Y, { r: 7 }).update(N.truth.w, N.truth.b);
    },
    notes: {
      objective: 'Prepare for Chapters 15–17: the best achievable loss is not zero on real data.',
      explain: `Stage 2 of the case study: 20 sales generated from the same rule plus noise (σ = 4 lakh) — negotiation, condition, luck. Even the true rule leaves residuals between about −${f(Math.max(...N.eval.r.map((r) => -r)))} and +${f(Math.max(...N.eval.r))}.`,
      why: 'Ravi’s five sales are perfectly linear only because they are synthetic teaching data. Real prices are noisy; a good model has small residuals, not zero residuals.',
      math: 'Noise: y = 2x + 10 + ε, ε drawn from a normal distribution with σ = 4 (seed 2024). Residual of the true rule = ε.',
      ask: 'Would a curve through every point be a better model? (No — it would be fitting the noise: overfitting, Part 10.)',
      next: 'A tempting misreading of signs.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is a negative residual a smaller mistake?',
    myth: 'r = −10 is less than r = +5, so house #5 is predicted better than house #2.',
    fact: 'The sign is the <b>direction</b>; the size is |r|. Here |−10| = 10 is twice |+5| = 5: house #5 is the worse prediction.',
    why: 'Comparing raw residuals mixes up “too high” with “good”. Chapter 15 removes the sign before adding misses up.',
    spec: {
      id: 'c14-12', objective: 'Distinguish the sign of a residual from its magnitude.',
      notes: {
        explain: 'Belief, fact (step 1), consequence (step 2). Numbers from the crossing line w = 3, b = −5.',
        ask: 'Order these misses from best to worst: +3, −1, −7, +5. (−1, +3, +5, −7.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const U = E.check.under, O = E.check.over;
  Deck.slide(T.check({
    question: `House #${U.i + 1}: size ${f(X[U.i])}, sold for ${f(Y[U.i])}. With w = ${f(U.w)}, b = ${f(U.b)}: find ŷ and r. Too low or too high?<br><br>House #${O.i + 1}: size ${f(X[O.i])}, sold for ${f(Y[O.i])}. With w = ${f(O.w)}, b = ${f(O.b)}?`,
    answer: `<div class="math-sm" style="line-height:1.8">House #${U.i + 1}<br>\\(\\cy{\\hat y} = ${f(U.w)} \\times ${f(X[U.i])} + ${f(U.b)} = \\cy{${f(U.e.yhat[U.i])}}\\)<br>\\(\\cl{r} = ${f(Y[U.i])} - ${f(U.e.yhat[U.i])} = \\cl{${tx(sg(U.e.r[U.i]))}}\\) → too low<br>House #${O.i + 1}<br>\\(\\cy{\\hat y} = ${f(O.w)} \\times ${f(X[O.i])} + ${f(O.b)} = \\cy{${f(O.e.yhat[O.i])}}\\)<br>\\(\\cl{r} = ${f(Y[O.i])} - ${f(O.e.yhat[O.i])} = \\cl{${tx(sg(O.e.r[O.i]))}}\\) → too high</div>`,
    spec: {
      id: 'c14-13', objective: 'Compute residuals and interpret their signs for two new parameter settings.',
      notes: {
        action: '45 seconds, then reveal.',
        expect: '+10 (too low) and −10 (too high): same magnitude, opposite directions.',
        mistakes: 'Computing ŷ − y and reporting the opposite direction.',
        next: 'Words and symbols.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['what the house really sold for', 'target (actual value)', '\\(\\ct{y}\\)', 'c-target', 'Chapter 02'],
      ['what the neuron said', 'prediction', '\\(\\cy{\\hat y}\\)', 'c-pred', 'Chapter 06'],
      ['the miss, with its direction', 'residual', '\\(\\cl{r} = \\ct{y} - \\cy{\\hat y}\\)', 'c-loss', 'this chapter'],
      ['too low / too high', 'positive / negative residual', '\\(\\cl{r} > 0\\ /\\ \\cl{r} < 0\\)', 'c-loss', 'this chapter'],
      ['how far off, ignoring direction', 'error magnitude', '\\(\\lvert \\cl{r} \\rvert\\)', 'c-loss', 'this chapter'],
      ['same size, flipped (used later for slopes)', 'error', '\\(e = \\cy{\\hat y} - \\ct{y}\\)', '', 'Chapter 22'],
    ],
    spec: {
      id: 'c14-14', objective: 'Map story words to the terms and symbols for prediction errors.',
      notes: { explain: 'One row per click. The last row is a preview of the convention used inside derivatives.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 14 in four takeaways',
    lines: [
      { h: 'Target versus prediction', d: 'y happened; ŷ is the neuron’s guess', c: 'pred' },
      { h: 'r = y − ŷ', d: `house 3 at the start: ${f(Y[k])} − ${f(G0.yhat[k])} = ${f(G0.r[k])}`, c: 'loss' },
      { h: 'Sign = direction', d: '+ too low · − too high', c: 'input' },
      { h: '|r| = size', d: 'with noisy data, even the best rule leaves |r| > 0', c: 'weight' },
    ],
    next: { num: 15, title: 'Loss functions', text: 'Five residuals, one score: why +10 and −10 must not cancel, and how squaring helps.' },
    spec: {
      id: 'c14-15', objective: 'Consolidate the chapter and preview Chapter 15.',
      notes: {
        explain: 'Reveal the four takeaways. Remind: residual (one per house) is not yet a loss (one for the dataset).',
        ask: '"Add the residuals of the crossing line: +10, +5, 0, −5, −10. Is that line perfect?" (Sum 0 — but clearly not perfect.)',
        next: 'Chapter 15: loss functions.',
      },
    },
  }));
})();
