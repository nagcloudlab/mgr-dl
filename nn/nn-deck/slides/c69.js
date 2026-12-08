/* ===========================================================
   Chapter 69 — Underfitting and overfitting        (Part 10 · CORE)
   Story: Ravi has only 10 recent sales in a new suburb (stage 7, NN.caseStudy 'cs7-overfit'), plus 10
   more held back for validation. How flexible should the price curve be?
   Models: least-squares polynomials of degree 0…9 in u = (size − 16)/12 (NN.part10.polyFit, Householder QR).
   Numbers: NN.ex.p10.ch69.
   =========================================================== */
(function () {
  const E = NN.ex.p10.ch69, S = NN.scalar, C = Plot.C, P = NN.part10;
  const f1 = (v) => S.fmt(v, 1, false), f2 = (v) => S.fmt(v, 2, false);
  const SW = E.sweep, PL = E.plot, PB = E.probe;
  const d0 = SW[0], d1 = SW[1], d2 = SW[2], d9 = SW[9];

  Deck.chapter({ id: 'c69', part: 10, num: 69, title: 'Underfitting and overfitting', complete: true });

  /* shared drawing: training dots, validation squares, a fitted curve */
  const scatter = (svg, box, opt = {}) => {
    const G = Plot.graph(svg, Object.assign({ x: PL.x, y: PL.y, box, xticks: opt.xticks || PL.xticks, yticks: PL.yticks }, opt.labels === false ? {} : { xlabel: 'size (100 sq. ft.)', ylabel: 'price (₹ lakh)' }, opt.fs ? { fs: opt.fs } : {}));
    E.train.forEach((r) => Plot.target(G, r.size, r.price, null, opt.r || 9));
    if (opt.val) {
      const gv = Plot.el('g', opt.valStep ? { 'data-step': opt.valStep } : {}, G.plot);
      E.validation.forEach((r) => Plot.el('rect', { x: G.sx(r.size) - 8, y: G.sy(r.price) - 8, width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, gv));
    }
    return G;
  };
  const legendTV = (svg, x, y, extra) => {
    const g = Plot.el('g', {}, svg);
    Plot.el('circle', { cx: x + 8, cy: y, r: 8, fill: C.target[0] }, g); Plot.el('text', { x: x + 24, y: y + 7, 'font-size': 20, fill: '#2B2F36', text: 'training' }, g);
    Plot.el('rect', { x: x + 140, y: y - 8, width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, g); Plot.el('text', { x: x + 164, y: y + 7, 'font-size': 20, fill: '#2B2F36', text: 'validation' }, g);
    if (extra) { Plot.el('line', { x1: x + 290, x2: x + 318, y1: y, y2: y, stroke: C.pred[0], 'stroke-width': 4 }, g); Plot.el('text', { x: x + 326, y: y + 7, 'font-size': 20, fill: '#2B2F36', text: extra }, g); }
    return g;
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 69, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Underfitting and overfitting', questionStep: 1,
    question: 'Ten sales in a new suburb. How bendy should the price curve be?',
    spec: {
      id: 'c69-01', objective: 'Pose the chapter question: how does model flexibility affect training and validation error?',
      notes: {
        explain: 'Chapter 68 gave us the tool (a validation set). Now we use it to choose how flexible a model should be.',
        prereq: 'Chapter 68 (training/validation), MSE, least squares.',
        ask: '"With 10 points, could a curve pass through all of them? Would you trust it?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Model capacity', d: 'how many shapes a model can take', c: 'weight' },
      { h: 'Underfitting', d: 'too simple: both errors high', c: 'input' },
      { h: 'Overfitting', d: 'too flexible: training low, validation high', c: 'loss' },
      { h: 'Choose by validation', d: 'the bottom of the U', c: 'pred' },
    ],
    footnote: 'Outcome: you can recognise under- and overfitting from fitted curves and validation loss.',
    spec: {
      id: 'c69-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', next: 'The suburb data.' },
    },
  }));

  /* 3 ─ problem: the data */
  Deck.slide({
    id: 'c69-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ten sales, a curve to draw',
    subtitle: 'Synthetic stage 7: price = 20 + 2.2·size − 0.035·size², plus random noise of typically ±4 lakh.',
    objective: 'Frame curve fitting with few, noisy points and a held-back validation set.',
    concepts: ['Model capacity'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.3"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead"><b>10</b> training sales.</p>
        <p class="lead" data-step="1" style="margin-top:18px"><b>10</b> more held back for validation.</p>
        <p class="lead" data-step="2" style="margin-top:18px">A straight line? A gentle bend? A curve through every dot?</p>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      scatter(svg, [100, 50, 720, 380], { val: true, valStep: 1 });
      legendTV(svg, 110, 22);
    },
    notes: {
      objective: 'Set up the experiment.',
      explain: 'Navy dots: the 10 sales the model may learn from. Step 1: orange squares, 10 sales held back (Chapter 68). Step 2: the question.',
      why: 'The true rule here is a gentle curve, but the model does not know that. In real life nobody tells us the rule.',
      math: 'Synthetic data from NN.caseStudy stage 7 (seed 7079). Sizes in 100 sq. ft., prices in ₹ lakh.',
      ask: 'Which shape would you draw by eye?',
      next: 'A dial for flexibility.',
    },
  });

  /* 4 ─ capacity (Layout A) */
  Deck.slide(T.concept({
    title: 'Capacity: the flexibility dial',
    hero: `<div style="text-align:center">
      <div class="math-md">\\(\\cy{\\hat y} = \\cw{\\theta_0} + \\cw{\\theta_1}\\,\\cx{u} + \\cw{\\theta_2}\\,\\cx{u}^2 + \\dots + \\cw{\\theta_d}\\,\\cx{u}^d\\)</div>
      <p class="small muted" style="margin-top:10px">\\(\\cx{u}\\): the size, rescaled to about −1 … 1 · \\(\\cw{\\theta_0}, \\dots, \\cw{\\theta_d}\\): the numbers to fit (parameters)</p>
      <p class="lead" data-step="1" style="margin-top:26px">Degree <b>d</b> → <b>d + 1</b> parameters, fitted by least squares on the training sales.</p>
      <div class="row" data-step="2" style="justify-content:center;gap:70px;margin-top:26px">
        <div><div class="small muted">degree 0</div><div class="lead b">a flat line</div></div>
        <div><div class="small muted">degree 1</div><div class="lead b">a straight line</div></div>
        <div><div class="small muted">degree 2</div><div class="lead b">one bend</div></div>
        <div><div class="small muted">degree 9</div><div class="lead b">10 parameters</div></div></div></div>`,
    takeaway: 'More parameters, more shapes the model can take: more capacity.', takeawayStep: 3,
    spec: {
      id: 'c69-04', objective: 'Describe model capacity as the range of functions a model can represent, controlled here by polynomial degree.',
      concepts: ['Model capacity'],
      notes: {
        objective: 'One dial we can turn: degree.',
        explain: 'A polynomial of degree d in the size. Step 1: d + 1 parameters θ. Step 2: what the dial does. Step 3: capacity.',
        math: 'u = (size − 16)/12 rescales sizes 4…28 to about −1…1, so that u⁹ stays a reasonable number and least squares (Householder QR, NN.part09.lstsq) stays accurate. The rescaling does not change which curves can be represented. The model is linear in θ, so the best θ is found exactly (no gradient descent needed).',
        why: 'For neural networks, capacity grows with the number of hidden units and layers (Part 3). Polynomials show the same effect with one dial and exact fits.',
        ask: 'How many parameters does a degree-9 polynomial have? (10 — as many as there are training sales.)',
        next: 'Three settings of the dial.',
      },
    },
  }));

  /* 5 ─ three fits (graph) */
  Deck.slide({
    id: 'c69-05', type: 'graph-exploration', title: 'Too simple, about right, too flexible',
    subtitle: 'Each panel: price (₹ lakh) against size (100 sq. ft.) for the 10 training sales, and one fitted curve.',
    objective: 'Recognise underfitting, an appropriate fit and overfitting from fitted curves.',
    concepts: ['Underfitting', 'Appropriate fit', 'Overfitting'],
    html: `<svg viewBox="0 0 1420 540" style="width:94%;display:block;margin:0 auto"></svg>
      <div class="statement" data-step="3" style="margin-top:0">Degree 9 hits every training sale and is useless between them.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const panels = [[d0, 'Degree 0 · underfit', C.op], [d2, 'Degree 2 · about right', C.pred], [d9, 'Degree 9 · overfit', C.loss]];
      panels.forEach(([r, name, col], i) => {
        const g = Plot.el('g', i ? { 'data-step': i } : {}, svg);
        const sub = Plot.el('svg', { x: i * 473, y: 0, width: 473, height: 540, viewBox: '0 0 473 540', overflow: 'visible' }, g);
        const G = scatter(sub, [70, 60, 370, 340], { labels: false, xticks: [0, 16, 32], r: 7, fs: 22 });
        G.curve(r.model.predict, { stroke: col[0] });
        Plot.el('text', { x: 255, y: 36, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: col[2], text: name }, sub);
        Plot.el('text', { x: 255, y: 470, 'text-anchor': 'middle', 'font-size': 22, fill: '#2B2F36', text: `training MSE ${f1(r.train)}` }, sub);
        Plot.el('text', { x: 255, y: 504, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.loss[2], text: `validation MSE ${f1(r.validation)}` }, sub);
      });
    },
    notes: {
      objective: 'The three regimes, side by side, same data.',
      explain: `Degree 0: a flat line at the mean price — misses the trend; training ${f1(d0.train)}, validation ${f1(d0.validation)}. Step 1: degree 2 follows the trend; ${f1(d2.train)} / ${f1(d2.validation)}. Step 2: degree 9 threads every dot (training ${f2(d9.train)}) and swings wildly between and beyond them — validation ${f1(d9.validation)}.`,
      why: 'Underfitting: the model cannot represent the pattern. Overfitting: the model represents the pattern AND the noise of these particular 10 sales.',
      math: 'Fits computed by NN.part10.polyFit (exact least squares). Curves are clipped to the plot window; the degree-9 curve leaves it.',
      ask: 'Which panel would you trust to price a 20-unit house?',
      next: 'Look closer at the too-simple model.',
    },
  });

  /* 6 ─ underfitting (Layout B) */
  Deck.slide({
    id: 'c69-06', type: 'concept', title: 'Underfitting: both errors are high',
    objective: 'Diagnose underfitting from high training and validation errors.',
    concepts: ['Underfitting'],
    html: `<div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.2"><svg viewBox="0 0 800 500" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">Degree 0</div>
        <p class="lead">Training MSE <b class="c-loss">${f1(d0.train)}</b></p>
        <p class="lead">Validation MSE <b class="c-loss">${f1(d0.validation)}</b></p>
        <p class="lead" data-step="1" style="margin-top:24px">It ignores size: every house is priced ₹${f1(d0.model.predict(16))} lakh.</p>
      </div></div>
      <div class="statement" data-step="2" style="margin-top:10px">Underfit: the model is too simple to capture the pattern, even on data it has seen.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = scatter(svg, [100, 40, 670, 360], { val: true });
      G.curve(d0.model.predict, { stroke: C.op[0] });
      legendTV(svg, 110, 18);
      E.train.forEach((r) => Plot.residual(G, r.size, r.price, d0.model.predict(r.size)));
    },
    notes: {
      objective: 'Underfitting signature.',
      explain: `Red dashed lines: residuals on the training sales — large and systematic (negative for small houses, positive for large ones). Step 1: degree 0 predicts the mean training price ${f1(d0.model.predict(16))} for every house. Step 2: the diagnosis.`,
      why: 'The signature is HIGH training error. If the model cannot fit the data it has seen, more data will not help; more capacity (or better features) will.',
      math: 'Degree 0 least squares gives θ₀ = mean of the training prices. Systematic residual pattern = a sign of missing structure.',
      mistakes: 'Collecting more data to fix underfitting. It needs a more flexible model or better inputs.',
      next: 'The opposite problem.',
    },
  });

  /* 7 ─ overfitting: one validation house by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Overfitting: perfect on training, wild elsewhere',
    intro: `Validation sale: size ${f1(PB.row.size)}, sold for ₹${f1(PB.row.price)} lakh — just beyond the largest training sale (27.0).`,
    rows: [
      { lhs: '\\text{degree 9}', rel: ':', rhs: `\\cy{\\hat y} \\approx \\cy{${f1(PB.d9)}}, \\quad (\\cy{${f1(PB.d9)}} - ${f1(PB.row.price)})^2 \\approx \\cl{${S.fmt((PB.d9 - PB.row.price) ** 2, 0)}}`, why: 'a negative price!' },
      { lhs: '\\text{degree 1}', rel: ':', rhs: `\\cy{\\hat y} \\approx \\cy{${f1(PB.d1)}}, \\quad (\\cy{${f1(PB.d1)}} - ${f1(PB.row.price)})^2 \\approx \\cl{${f2((PB.d1 - PB.row.price) ** 2)}}`, why: 'close' },
      { lhs: '\\text{degree 9, all 10}', rel: ':', rhs: `\\text{training } \\cl{${f2(d9.train)}}, \\quad \\text{validation } \\cl{${f1(d9.validation)}}`, why: 'mean over 10 sales each' },
    ],
    result: 'Overfit: training error tiny, validation error huge.',
    spec: {
      id: 'c69-07', objective: 'Diagnose overfitting by computing a validation error and comparing it with training error.',
      concepts: ['Overfitting', 'Memorization versus generalization'],
      notes: {
        objective: 'Make overfitting concrete with one number.',
        explain: `The degree-9 curve predicts ${f1(PB.d9)} lakh for a ${f1(PB.row.size)}-unit house — impossible. Its squared error ${S.fmt((PB.d9 - PB.row.price) ** 2, 0)} alone contributes ${S.fmt((PB.d9 - PB.row.price) ** 2 / 10, 0)} to the validation MSE of ${f1(d9.validation)}. The straight line predicts ${f1(PB.d1)}.`,
        why: 'A polynomial forced through 10 noisy points must bend sharply, and high powers explode just outside the data (extrapolation). Inside the range it also swings between points.',
        math: `Degree 9 has 10 parameters for 10 sales: the least-squares solution interpolates (training MSE ${S.fmt(d9.train, 6)} ≈ 0 up to rounding).`,
        mistakes: 'Blaming the validation house for being "an outlier". It is an ordinary sale; the model is the problem.',
        next: 'Sweep the whole dial.',
      },
    },
  }));

  /* 8 ─ the sweep: table + U-curve */
  const YMAX = 120;
  Deck.slide({
    id: 'c69-08', type: 'graph-exploration', title: 'Training error falls; validation error makes a U',
    objective: 'Read training and validation error against capacity and locate the best capacity.',
    concepts: ['Model capacity', 'Underfitting', 'Overfitting', 'Appropriate fit'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 880 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b>Training</b> MSE falls with every degree.</p>
        <p class="lead" data-step="2" style="margin-top:18px"><b class="c-loss">Validation</b> MSE falls, then climbs.</p>
        <p class="lead" data-step="3" style="margin-top:18px">Lowest validation: degree <b>${E.best.degree}</b> (${f2(E.best.validation)}).</p>
        <p class="small muted" data-step="3" style="margin-top:8px">Degree 2 is close (${f2(d2.validation)}): with only 10 validation sales, the winner is partly luck.</p>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-0.5, 9.5], y: [0, YMAX], box: [100, 50, 740, 370], xticks: E.degrees, yticks: [0, 30, 60, 90, 120], xlabel: 'degree d (capacity →)', ylabel: 'MSE (₹ lakh)²' });
      svg.querySelectorAll('.graph line').forEach((l) => { if (l.getAttribute('stroke') === '#6B7280') l.remove(); });   // no x = 0 axis line for a degree axis
      const series = (key, col, step, mark) => {
        const g = Plot.el('g', { 'data-step': step }, G.plot), go = Plot.el('g', { 'data-step': step }, G.over);
        const pts = SW.map((r) => [G.sx(r.degree), G.sy(Math.min(r[key], YMAX * 1.5))]);
        Plot.el('path', { d: 'M' + pts.map((p) => p.join(',')).join('L'), fill: 'none', stroke: col[0], 'stroke-width': 4 }, g);
        SW.forEach((r) => {
          if (r[key] > YMAX) { Plot.el('text', { x: G.sx(r.degree), y: G.T - 10, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: col[2], text: S.fmt(r[key], 0) }, go); return; }
          mark(g, G.sx(r.degree), G.sy(r[key]));
        });
      };
      series('train', C.target, 1, (g, x, y) => Plot.el('circle', { cx: x, cy: y, r: 8, fill: C.target[0] }, g));
      series('validation', C.loss, 2, (g, x, y) => Plot.el('rect', { x: x - 8, y: y - 8, width: 16, height: 16, fill: '#fff', stroke: C.loss[0], 'stroke-width': 3 }, g));
      Plot.el('line', { 'data-step': 3, x1: G.sx(E.best.degree), x2: G.sx(E.best.degree), y1: G.sy(0), y2: G.sy(YMAX), stroke: C.pred[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, G.plot);
      Plot.el('text', { 'data-step': 3, x: G.sx(E.best.degree) + 12, y: G.sy(100), 'font-size': 20, 'font-weight': 700, fill: C.pred[2], text: 'lowest validation' }, G.over);
      Plot.el('text', { 'data-step': 1, x: 110, y: 26, 'font-size': 20, fill: '#2B2F36', text: '● training   □ validation   (values above 120 printed at the top)' }, svg);
    },
    notes: {
      objective: 'The capacity curve — the most important picture of Part 10.',
      explain: `Step 1: training MSE for degrees 0–9: ${SW.map((r) => f1(r.train)).join(', ')} — it never rises (each degree contains the previous one). Step 2: validation MSE: ${SW.map((r) => f1(r.validation)).join(', ')}. Step 3: the minimum at degree ${E.best.degree}.`,
      why: 'Left of the minimum: underfitting (both high). Right: overfitting (gap between training and validation grows).',
      math: `Noise floor: even the TRUE rule has training MSE ${f1(E.truth.train)} and validation MSE ${f1(E.truth.validation)} here, because of the σ = 4 noise (σ² = 16). A training MSE far below that is fitting noise. Note: the true rule is quadratic, yet on this one validation set the straight line scores best (${f2(d1.validation)} vs ${f2(d2.validation)}). With only 10 noisy validation sales, the choice is itself noisy — Chapter 70 averages over many training sets and finds degree 2.`,
      ask: 'Where is the gap between the two curves largest? (Degree 9.)',
      next: 'Turn the dial yourself.',
    },
  });

  /* 9 ─ interactive: overfitting explorer (Layout D) */
  Deck.slide({
    id: 'c69-09', type: 'interactive-calculator', tag: 'Try it', title: 'Overfitting explorer',
    objective: 'Change polynomial degree and observe the fitted curve, training error and validation error.',
    concepts: ['Model capacity', 'Underfitting', 'Overfitting', 'Memorization versus generalization'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.25"><svg viewBox="0 0 800 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 26px">
        <div class="calc"></div>
        <div class="pn lead" style="margin-top:2px"></div>
        <div style="margin-top:10px"><div class="label">Prediction for size 20</div><div class="pp" style="font-size:48px;font-weight:700;color:var(--pred);line-height:1.15"></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:20px;margin-top:10px">
          <div><div class="label">Training MSE</div><div class="mt" style="font-size:40px;font-weight:700;color:var(--loss)"></div></div>
          <div><div class="label">Validation MSE</div><div class="mv" style="font-size:40px;font-weight:700;color:var(--loss)"></div></div></div>
        <div class="fb small" style="margin-top:8px;min-height:2.4em"></div>
        <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = scatter(svg, [100, 50, 660, 400], { val: true });
      legendTV(svg, 110, 22, 'fitted curve');
      const curve = G.curve(() => NaN, { stroke: C.pred[0] });
      const probe = Plot.pred(G, 20, 40, G.plot, 12);
      UI.controls(body.querySelector('.calc'), [
        { key: 'd', name: 'Degree d', hint: 'capacity', min: 0, max: 9, step: 1, value: 1, color: 'weight', decimals: 0 },
      ], ctx, ({ d }) => {
        const r = SW[Math.round(d)], y20 = r.model.predict(20);
        curve.setAttribute('d', G.fnPath(r.model.predict, 400));
        Plot.movePred(probe, G, 20, y20, 12);
        body.querySelector('.pn').textContent = `${r.params} parameter${r.params > 1 ? 's' : ''} · 10 training sales`;
        body.querySelector('.pp').textContent = f1(y20);
        body.querySelector('.mt').textContent = f2(r.train);
        body.querySelector('.mv').textContent = f2(r.validation);
        body.querySelector('.fb').textContent = r.degree === 0 ? 'Underfit: both errors high.'
          : r.validation === E.best.validation ? 'Lowest validation error of all degrees.'
            : r.train < E.truth.train / 2 && r.validation > 2 * E.best.validation ? 'Overfit: training error below the noise level, validation error far higher.'
              : 'Compare the gap between training and validation.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'The Overfitting explorer from the curriculum.',
      explain: 'Slide the degree from 0 to 9. The green curve is the exact least-squares polynomial on the 10 training sales (NN.part10.polyFit); the diamond is its prediction for a 20-unit house. The card shows the parameter count, training MSE and validation MSE (both NN.loss.mse, mean over 10 sales).',
      experiments: [
        `d = 0: flat line; ${f1(d0.train)} / ${f1(d0.validation)}.`,
        `d = 1: ${f2(d1.train)} / ${f2(d1.validation)} — the best validation score here.`,
        `d = 2: ${f2(d2.train)} / ${f2(d2.validation)} — the true shape, slightly worse on this validation set.`,
        `d = 7: training ${f2(SW[7].train)} but validation ${f1(SW[7].validation)} — the curve starts to wiggle.`,
        `d = 9: passes through all 10 dots; training ${f2(d9.train)}, validation ${f1(d9.validation)}; the curve dives below zero near size 28.`,
        'Watch the prediction for size 20 as d grows: it stays near 51–53 up to d = 6, then starts to jump.',
      ],
      ask: 'At which degree does the curve first look implausible to you? Does validation agree?',
      next: 'Memorising versus learning.',
    },
  });

  /* 10 ─ memorization vs generalization */
  Deck.slide(T.compare({
    title: 'Memorising versus learning',
    cols: ['', 'Learns the pattern', 'Memorises the sales'],
    rows: [
      ['Parameters vs data', `few (2–3) for 10 sales`, '10 for 10 sales'],
      ['Training MSE', `≈ ${S.fmt(E.truth.train, 0)}, what the true rule itself scores`, '0: every dot hit exactly'],
      ['Between and beyond the dots', 'smooth, plausible', 'wild swings'],
      ['New sales', 'similar error to training', 'much larger error'],
    ],
    reveal: true,
    statement: 'Fitting the noise is not learning. Generalization is the test.',
    spec: {
      id: 'c69-10', objective: 'Contrast memorization with generalization in terms of parameters, training error and behaviour on new data.',
      concepts: ['Memorization versus generalization'],
      notes: {
        objective: 'Connect Chapter 68’s memoriser to the polynomial picture.',
        explain: 'One row per click. Row 2 is the key: the true rule itself has training MSE ≈ 20 on these sales, because prices contain noise. A model below that has started to fit the noise.',
        math: 'With p parameters and n data points, a model that is linear in its parameters can interpolate any n points once p ≥ n (if the design has full rank). Neural networks with many more parameters than examples can also interpolate — yet often generalise when trained with care (Chapter 71: regularization; Chapter 73: early stopping).',
        ask: 'Is training error 0 always a sign of overfitting? (If the data had no noise and the model were correct, 0 would be right. With noisy prices, it signals memorising.)',
        next: 'A tempting belief.',
      },
    },
  }));

  /* 11 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Lower training error means a better model?',
    myth: 'Degree 9 has training MSE 0, so it is the best model.',
    fact: `Judge by <b>validation</b> error: degree 9 scores ${f1(d9.validation)}, degree 1 scores ${f2(d1.validation)}.`,
    why: 'Training error can only fall as capacity grows, so it always prefers the most flexible model. It rewards memorising.',
    spec: {
      id: 'c69-11', objective: 'Reject training error as a model-selection criterion.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'Nested models: degree d+1 contains degree d (set θ_{d+1} = 0), so the least-squares training MSE is non-increasing in d. Pinned in tests/part10.',
        ask: 'Which error would you plot to choose the number of hidden units in a network? (Validation.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ knowledge check */
  const K = [d0, d2, SW[8]];
  Deck.slide(T.check({
    question: `Three models on Ravi’s suburb data:
      <table class="data" style="margin-top:14px;font-size:30px"><tr><th>Model</th><th>Training MSE</th><th>Validation MSE</th></tr>
      ${K.map((r, i) => `<tr><td>${'PQR'[i]}</td><td>${f1(r.train)}</td><td>${f1(r.validation)}</td></tr>`).join('')}</table>
      <p style="margin-top:14px">Which underfits, which overfits, which would you choose?</p>`,
    answer: `<div class="lead" style="line-height:1.5">P underfits: both high.<br>R overfits: ${f1(K[2].train)} vs ${f1(K[2].validation)}.<br>Choose <b>Q</b> (degree 2).</div>`,
    spec: {
      id: 'c69-12', objective: 'Classify models as underfitting, appropriate or overfitting from training and validation errors.',
      notes: {
        explain: `P = degree 0, Q = degree 2, R = degree 8 from the sweep.`,
        expect: 'P underfit; Q appropriate; R overfit. Choose Q (lowest validation among the three).',
        mistakes: 'Choosing R for its training error.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 13 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['how bendy the curve can be', 'model capacity', 'degree d; d + 1 parameters', '', 'this chapter'],
      ['too stiff for the pattern', 'underfitting', 'high MSE_train and MSE_val', 'c-loss', 'this chapter'],
      ['bends to fit the noise', 'overfitting', 'MSE_train ≪ MSE_val', 'c-loss', 'this chapter'],
      ['about right', 'appropriate fit', 'lowest MSE_val', 'c-pred', 'this chapter'],
      ['remembering the sales', 'memorization', 'MSE_train = 0', '', 'Chapter 68'],
    ],
    spec: {
      id: 'c69-13', objective: 'Map story words to the terms of under- and overfitting.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 69 in four takeaways',
    lines: [
      { h: 'Capacity', d: 'more parameters, more shapes', c: 'weight' },
      { h: 'Underfitting', d: 'both errors high: add capacity', c: 'input' },
      { h: 'Overfitting', d: 'training ≪ validation: fits the noise', c: 'loss' },
      { h: 'Choose by validation', d: 'the bottom of the U', c: 'pred' },
    ],
    next: { num: 70, title: 'Bias and variance', text: 'Why does the straight line win on one validation set when the truth is curved? Split the error into bias and variance.' },
    spec: {
      id: 'c69-14', objective: 'Consolidate the chapter and preview Chapter 70.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"If Ravi got 10 DIFFERENT sales, would the degree-9 curve look the same?" — Chapter 70.',
        next: 'Chapter 70: bias and variance.',
      },
    },
  }));
})();
