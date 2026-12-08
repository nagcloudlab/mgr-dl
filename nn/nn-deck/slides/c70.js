/* ===========================================================
   Chapter 70 — Bias and variance        (Part 10 · DEEP_DIVE)
   Story: Ravi asks: "If I had got ten DIFFERENT sales in that suburb, would my curve be the same?"
   Because stage 7 is synthetic, we can rerun the market: 200 training sets with the same 10 sizes and fresh
   noise (σ = 4), seeds 7100…7299 (NN.caseStudy.rng). Fit every degree to every set, then measure
   bias² (systematic error of the AVERAGE fit) and variance (spread of the fits) — NN.part10.biasVariance.
   Numbers: NN.ex.p10.ch70.
   =========================================================== */
(function () {
  const E = NN.ex.p10.ch70, S = NN.scalar, C = Plot.C;
  const f1 = (v) => S.fmt(v, 1, false), f2 = (v) => S.fmt(v, 2, false);
  const TB = E.table, PL = E.plot, x0 = E.x0, F4 = E.four, FB = E.fourBv, sig2 = E.noiseVar;

  Deck.chapter({ id: 'c70', part: 10, num: 70, title: 'Bias and variance', complete: true });

  /* draw 20 fitted curves (thin), their average over all 200 (bold) and the true rule (dashed) */
  const clampF = (f) => (x) => Math.max(PL.y[0] - 40, Math.min(PL.y[1] + 40, f(x)));   // the clip path trims; this keeps path boxes small
  const spread = (G, row, col, opt = {}) => {
    const g = Plot.el('g', {}, G.plot);
    const fits = row.models.map((m) => G.curve(clampF(m.predict), { stroke: col[0], 'stroke-width': 1.6, opacity: 0.45 }, g));
    const truth = G.curve(E.truth, { stroke: C.target[0], 'stroke-width': 3, 'stroke-dasharray': '9 7' }, g);
    const mean = Plot.el('path', { d: '', fill: 'none', stroke: col[0], 'stroke-width': 5 }, g);
    const setMean = (r) => mean.setAttribute('d', 'M' + r.points.map((p) => `${G.sx(p.x).toFixed(1)},${G.sy(p.mean).toFixed(1)}`).join('L'));
    setMean(row);
    if (opt.x0) Plot.el('line', { x1: G.sx(x0), x2: G.sx(x0), y1: G.sy(PL.y[0]), y2: G.sy(PL.y[1]), stroke: C.grad[0], 'stroke-width': 2, 'stroke-dasharray': '4 5' }, g);
    return {
      update(r) { r.models.forEach((m, i) => fits[i].setAttribute('d', G.fnPath(clampF(m.predict), 300))); setMean(r); },
      truth,
    };
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 70, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Bias and variance', questionStep: 1,
    question: 'With ten different sales, would Ravi’s curve come out the same?',
    spec: {
      id: 'c70-01', objective: 'Pose the chapter question: how does a fitted model depend on the particular training set?',
      notes: {
        explain: 'DEEP_DIVE. Chapter 69 left a puzzle: the true rule is quadratic, yet on one validation set the straight line won. This chapter explains it by looking at many possible training sets.',
        prereq: 'Chapter 69 (capacity, polynomial fits); mean and variance of a list of numbers.',
        ask: '"If you refit the degree-9 curve to 10 new sales from the same suburb, what would change?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Many training sets', d: 'one model per possible sample', c: 'input' },
      { h: 'Bias', d: 'how far the average fit is from the truth', c: 'bias' },
      { h: 'Variance', d: 'how much the fits disagree', c: 'loss' },
      { h: 'The decomposition', d: 'error = bias² + variance + noise', c: 'pred' },
    ],
    footnote: 'Outcome: you can attribute a model’s error to bias or variance.',
    spec: {
      id: 'c70-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', next: 'Rerun the market.' },
    },
  }));

  /* 3 ─ problem: two training sets, two degree-9 curves */
  Deck.slide({
    id: 'c70-03', type: 'problem-statement', scene: 'Scene 1', title: 'Same suburb, different sales, different curves',
    subtitle: 'Two possible sets of 10 sales: same sizes, different luck. Each fitted with degree 9.',
    objective: 'See that a flexible model fitted to two equally valid training sets gives very different curves.',
    concepts: ['Sensitivity to training data (variance)'],
    html: `<svg viewBox="0 0 1420 520" style="width:100%"></svg>
      <div class="statement" data-step="2" style="margin-top:6px">A model this sensitive to the sample cannot be trusted.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      [0, 1].forEach((k) => {
        const g = Plot.el('g', k ? { 'data-step': 1 } : {}, svg);
        const sub = Plot.el('svg', { x: k * 710, y: 0, width: 710, height: 520, viewBox: '0 0 710 520' }, g);
        const G = Plot.graph(sub, { x: PL.x, y: PL.y, box: [90, 50, 560, 380], xticks: [0, 8, 16, 24, 32], yticks: PL.yticks, xlabel: 'size (100 sq. ft.)', ylabel: k ? '' : 'price (₹ lakh)' });
        const m = TB[9].models[k];
        E.xs.forEach((x) => Plot.target(G, x, m.predict(x), null, 8));
        G.curve(clampF(m.predict), { stroke: C.loss[0] });
        Plot.el('text', { x: 370, y: 28, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#2B2F36', text: `Training set ${k + 1}` }, sub);
      });
    },
    notes: {
      objective: 'Create the need to think about many training sets.',
      explain: 'Left: one possible set of 10 sales (dots) and its degree-9 fit. Step 1: a second set with the same sizes but fresh noise. The two curves disagree wildly between and beyond the dots. Step 2: the conclusion.',
      math: `Both sets are generated from the stage-7 rule f(x) = 20 + 2.2x − 0.035x² plus Gaussian noise σ = 4, with seeded generators (seeds ${E.seed0} and ${E.seed0 + 1}). Degree 9 with 10 points interpolates, so each curve passes exactly through its own dots.`,
      why: 'In real life we only ever see one training set. Synthetic data lets us look at the ones we did not get.',
      next: 'The thought experiment, at scale.',
    },
  });

  /* 4 ─ the thought experiment (Layout A) */
  Deck.slide(T.concept({
    title: 'Rerun the market 200 times',
    hero: `<div style="text-align:center">
      <div class="row" style="justify-content:center;gap:40px;align-items:center;font-size:40px">
        <div><div class="label">same 10 sizes</div><b>fresh noise</b></div><div style="color:var(--muted)">→</div>
        <div data-step="1"><div class="label">${E.S} training sets</div><b>fit each one</b></div><div data-step="1" style="color:var(--muted)">→</div>
        <div data-step="2"><div class="label">at every size x</div><b>${E.S} predictions</b></div></div>
      <p class="lead" data-step="3" style="margin-top:40px">Their <b>average</b> and their <b>spread</b> describe the model, not one lucky sample.</p></div>`,
    takeaway: 'Bias and variance are properties of a way of fitting, measured over many possible training sets.', takeawayStep: 4,
    spec: {
      id: 'c70-04', objective: 'Describe bias and variance as properties measured over many possible training sets.',
      concepts: ['Prediction error decomposition'],
      notes: {
        objective: 'Set up the experiment precisely.',
        explain: `For s = 1…${E.S}: draw 10 new prices yᵢ = f(xᵢ) + noise at the same 10 sizes (seed ${E.seed0} + s − 1), fit a polynomial of degree d by least squares, and record its predictions on sizes 5, 6, …, 27.`,
        math: 'Notation: f(x) = true rule; f̂ₛ(x) = model fitted to training set s; f̄(x) = (1/S) Σₛ f̂ₛ(x), the average fit. All expectations below are approximated by averages over the S = 200 sets.',
        why: 'The “randomness” in a fitted model comes from the training sample. Bias and variance quantify two different consequences of it.',
        next: 'Look at the 200 fits.',
      },
    },
  }));

  /* 5 ─ spread of fits for three degrees (graph) */
  Deck.slide({
    id: 'c70-05', type: 'graph-exploration', title: 'Stiff and wrong, or flexible and jumpy',
    subtitle: 'Price (₹ lakh) against size. Thin: 20 of the 200 fits. Bold: the average of all 200. Dashed: the true rule.',
    objective: 'Read bias as the gap between the average fit and the truth, and variance as the spread of fits.',
    concepts: ['Systematic error (bias)', 'Sensitivity to training data (variance)'],
    html: `<svg viewBox="0 0 1420 500" style="width:92%;display:block;margin:0 auto"></svg>
      <div class="statement" data-step="3" style="margin-top:0"><b style="color:var(--bias)">Bias²</b>: gap between bold and dashed. <b class="c-loss">Variance</b>: spread of the thin lines.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      [[0, C.op, 'Degree 0 · high bias'], [2, C.pred, 'Degree 2 · balanced'], [9, C.loss, 'Degree 9 · high variance']].forEach(([d, col, name], i) => {
        const g = Plot.el('g', i ? { 'data-step': i } : {}, svg);
        const sub = Plot.el('svg', { x: i * 473, y: 0, width: 473, height: 500, viewBox: '0 0 473 500' }, g);
        const G = Plot.graph(sub, { x: PL.x, y: PL.y, box: [70, 60, 370, 310], xticks: [0, 16, 32], yticks: PL.yticks, fs: 22 });
        spread(G, TB[d], col);
        const r = TB[d];
        Plot.el('text', { x: 255, y: 36, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: col[2], text: name }, sub);
        Plot.el('text', { x: 255, y: 452, 'text-anchor': 'middle', 'font-size': 22, fill: C.bias[2], 'font-weight': 700, text: `bias² ${f2(r.bias2)}` }, sub);
        Plot.el('text', { x: 255, y: 484, 'text-anchor': 'middle', 'font-size': 22, fill: C.loss[2], 'font-weight': 700, text: `variance ${f2(r.variance)}` }, sub);
      });
    },
    notes: {
      objective: 'The two failure modes as pictures.',
      explain: `Degree 0: every fit is nearly the same flat line (low variance ${f2(TB[0].variance)}), but the average misses the curve badly (bias² ${f2(TB[0].bias2)}). Step 1: degree 2: the average sits on the truth (bias² ${f2(TB[2].bias2)}), fits vary a little (${f2(TB[2].variance)}). Step 2: degree 9: the average is close to the truth, but individual fits fly everywhere (variance ${f1(TB[9].variance)}). Step 3: how to read the two numbers under each panel (both averaged over sizes 5–27, in (₹ lakh)²).`,
      math: `Numbers are averages over the 23 sizes x = 5…27 (inside the training range). bias²(x) = (f̄(x) − f(x))², variance(x) = (1/S) Σₛ (f̂ₛ(x) − f̄(x))². Degree 9 shows a small non-zero bias² (${f2(TB[9].bias2)}) only because 200 sets estimate the average imperfectly when the spread is this large (its own sampling error is about variance/S ≈ ${f2(TB[9].variance / E.S)}).`,
      ask: 'Which picture would make you more nervous about a single fit? Why?',
      next: 'Compute both at one size, by hand.',
    },
  });

  /* 6 ─ manual calculation at x0 = 16 (Layout C) */
  Deck.slide(T.derive({
    title: `Bias and variance at size ${x0}, by hand`,
    intro: `Degree 0 fitted to 4 training sets predicts \\(\\hat f_s\\) = ${F4.map(f2).join(', ')} at size ${x0}. The true rule gives \\(f\\) = ${f2(E.truthAt)}.`,
    rows: [
      { lhs: '\\bar f', rhs: `\\dfrac{1}{4}(${F4.map(f2).join(' + ')}) = ${f2(FB.mean)}`, why: 'average of the 4 fits, \\(\\bar f\\)' },
      { lhs: '\\text{bias}', rhs: `\\bar f - f = ${f2(FB.mean)} - ${f2(E.truthAt)} = \\cb{${f2(FB.bias)}}`, why: 'systematic error' },
      { lhs: '\\text{variance}', rhs: `\\dfrac{1}{4}\\textstyle\\sum (\\hat f_s - \\bar f)^2 = \\cl{${f2(FB.variance)}}`, why: 'spread around the average' },
      { lhs: '\\dfrac{1}{4}\\textstyle\\sum (\\hat f_s - f)^2', rhs: `${f2(FB.mse)} = \\cb{${f2(FB.bias2)}} + \\cl{${f2(FB.variance)}}`, why: 'squared misses: bias² + variance' },
    ],
    result: 'Average squared error of the fits = bias² + variance.',
    spec: {
      id: 'c70-06', objective: 'Compute bias, variance and their sum at one input from a few fitted models.',
      concepts: ['Prediction error decomposition', 'Systematic error (bias)', 'Sensitivity to training data (variance)'],
      notes: {
        objective: 'A complete manual decomposition with four numbers.',
        explain: `Mean ${f2(FB.mean)}; bias ${f2(FB.bias)} (the flat line is too low at size 16 — always); squared deviations from the mean average to ${f2(FB.variance)}; squared errors from the truth average to ${f2(FB.mse)} = ${f2(FB.bias2)} + ${f2(FB.variance)}.`,
        math: 'Identity: for any numbers a₁…a_S with mean ā and any constant f, (1/S)Σ(aₛ − f)² = (ā − f)² + (1/S)Σ(aₛ − ā)². Proof: expand (aₛ − ā + ā − f)²; the cross term sums to 0. Variance here divides by S (a population average over the training sets), which is what makes the identity exact. With all 200 sets at x = 16: mean ' + f2(TB[0].at.mean) + ', bias² ' + f2(TB[0].at.bias2) + ', variance ' + f2(TB[0].at.variance) + '.',
        expect: `bias ≈ ${f2(FB.bias)}, variance ≈ ${f2(FB.variance)}, total ≈ ${f2(FB.mse)}.`,
        mistakes: 'Using the noisy observed price instead of the true f(16) — that adds the noise term (next slide).',
        next: 'The full decomposition, with noise.',
      },
    },
  }));

  /* 7 ─ the decomposition (formula) */
  Deck.slide(T.formula({
    title: 'The bias–variance decomposition',
    tex: '\\mathbb{E}\\big[(\\cy{\\hat f(x)} - \\ct{y})^2\\big] = \\underbrace{\\big(\\bar f(x) - f(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat f(x) - \\bar f(x))^2\\big]}_{\\text{variance}} + \\underbrace{\\sigma^2}_{\\text{noise}}',
    legend: [
      { tex: '\\mathbb{E}[\\,\\cdot\\,]', meaning: 'average over training sets and over the noise in a new price y at the same x' },
      { tex: '\\hat f(x),\\ \\bar f(x),\\ f(x)', meaning: 'one fitted model, the average of all fits, the true rule — each at size x' },
      { tex: '\\sigma^2', meaning: `noise variance: ${sig2} here. No model can remove it` },
      { tex: '\\text{squared error}', meaning: 'the identity is exact for squared error; other losses split differently' },
    ],
    reveal: true,
    spec: {
      id: 'c70-07', objective: 'State the bias–variance decomposition of expected squared error, including its conditions.',
      concepts: ['Prediction error decomposition', 'Bias–variance trade-off'],
      notes: {
        objective: 'State the decomposition carefully.',
        explain: 'Reveal one legend row per click. The expected error on a NEW price at size x splits into three non-negative parts.',
        math: 'Assumptions: y = f(x) + ε with E[ε] = 0, Var(ε) = σ², and ε independent of the training set. Then E[(f̂(x) − y)²] = (f̄(x) − f(x))² + E[(f̂(x) − f̄(x))²] + σ². The expectation is over training sets AND the new noise; x is held fixed. Averaging over x gives the totals on the next slide. The cross terms vanish because the new noise has mean 0 and is independent of f̂.',
        why: 'σ² is the “irreducible error”: here 16, so even the true rule has expected squared error 16 on new houses. Chapter 69’s noise floor (≈ 20 and ≈ 10 on two sets of 10) is the same quantity estimated noisily.',
        mistakes: 'Applying the decomposition to MAE or cross-entropy unchanged — the clean three-way split is special to squared error.',
        next: 'All degrees, in numbers.',
      },
    },
  }));

  /* 8 ─ trade-off graph */
  const YM = 60;
  Deck.slide({
    id: 'c70-08', type: 'graph-exploration', title: 'The trade-off: bias falls, variance grows',
    objective: 'Read bias², variance and expected error against capacity and locate the minimum.',
    concepts: ['Bias–variance trade-off'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 880 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b style="color:var(--bias)">Bias²</b> falls fast, then stays near 0.</p>
        <p class="lead" data-step="2" style="margin-top:16px"><b class="c-loss">Variance</b> grows with every degree.</p>
        <p class="lead" data-step="3" style="margin-top:16px">Expected error (sum + ${sig2}) is lowest at degree <b>${E.best.degree}</b>: ${f2(E.best.expected)}.</p>
      </div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-0.5, 9.5], y: [0, YM], box: [100, 90, 740, 330], xticks: E.degrees, yticks: [0, 20, 40, 60], xlabel: 'degree d (capacity →)', ylabel: 'squared error (₹ lakh)²' });
      svg.querySelectorAll('.graph line').forEach((l) => { if (l.getAttribute('stroke') === '#6B7280') l.remove(); });
      const line = (key, col, step, dash, add = 0, dx = 0) => {
        const g = Plot.el('g', { 'data-step': step }, G.plot), go = Plot.el('g', { 'data-step': step }, G.over);
        Plot.el('path', { d: 'M' + TB.map((r) => `${G.sx(r.degree)},${G.sy(Math.min(r[key] + add, YM * 2))}`).join('L'), fill: 'none', stroke: col[0], 'stroke-width': 4, 'stroke-dasharray': dash || null }, g);
        TB.forEach((r) => { const v = r[key] + add; if (v > YM) Plot.el('text', { x: G.sx(r.degree) + dx, y: G.T - 10, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: col[2], text: S.fmt(v, 0) }, go); else Plot.el('circle', { cx: G.sx(r.degree), cy: G.sy(v), r: 6, fill: col[0] }, g); });
      };
      line('bias2', C.bias, 1); line('variance', C.loss, 2, null, 0, -22); line('mse', C.pred, 3, '10 6', sig2, 22);
      Plot.el('line', { 'data-step': 3, x1: G.sx(-0.5), x2: G.sx(9.5), y1: G.sy(sig2), y2: G.sy(sig2), stroke: '#9CA3AF', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, G.plot);
      Plot.el('text', { 'data-step': 3, x: G.sx(9.4), y: G.sy(sig2) + 26, 'text-anchor': 'end', 'font-size': 20, fill: '#6B7280', text: `noise σ² = ${sig2}` }, G.over);
      const lg = Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.bias[0], label: 'bias²' }, { kind: 'line', color: C.loss[0], label: 'variance' }, { kind: 'line', color: C.pred[0], dash: '10 6', label: 'expected error' }], 20);
      void lg;
    },
    notes: {
      objective: 'The trade-off curve, measured — not sketched.',
      explain: `Bias² by degree: ${TB.map((r) => f2(r.bias2)).join(', ')}. Variance: ${TB.map((r) => f2(r.variance)).join(', ')}. Expected squared error on a new sale = bias² + variance + ${sig2}: ${TB.map((r) => f1(r.expected)).join(', ')}. Minimum at degree ${E.best.degree}.`,
      why: 'Low capacity → high bias (underfitting). High capacity → high variance (overfitting). The best capacity balances them — and depends on how much data and noise there is.',
      math: 'Averages over sizes 5…27 and over 200 training sets (tests/part10 pins these and checks mse = bias² + variance for every degree). Values above 60 are printed at the top edge.',
      ask: `Chapter 69’s single validation set picked degree 1, but the average says degree ${E.best.degree}. Why the difference? (One validation set of 10 noisy sales is itself a noisy measurement; the difference between degrees 1 and 2 here is about ${f1(TB[1].expected - TB[2].expected)} units out of ~20.)`,
      next: 'Explore any degree.',
    },
  });

  /* 9 ─ interactive: bias–variance explorer (Layout D) */
  Deck.slide({
    id: 'c70-09', type: 'interactive-calculator', tag: 'Try it', title: 'Bias–variance explorer',
    objective: 'Change capacity and observe the spread of fits, the average fit, bias² and variance.',
    concepts: ['Systematic error (bias)', 'Sensitivity to training data (variance)', 'Bias–variance trade-off'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.25"><svg viewBox="0 0 800 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 26px">
        <div class="calc"></div>
        <div style="margin-top:6px"><div class="label">Average prediction at size ${x0} (truth ${f2(E.truthAt)})</div><div class="pp" style="font-size:46px;font-weight:700;color:var(--pred);line-height:1.15"></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:20px;margin-top:8px">
          <div><div class="label">Bias² · sizes 5–27</div><div class="bb" style="font-size:36px;font-weight:700;color:var(--bias)"></div></div>
          <div><div class="label">Variance · sizes 5–27</div><div class="vv" style="font-size:36px;font-weight:700;color:var(--loss)"></div></div></div>
        <div style="margin-top:8px"><div class="label">Expected squared error (+ noise ${sig2})</div><div class="ee" style="font-size:44px;font-weight:700;color:var(--loss)"></div></div>
        <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: PL.x, y: PL.y, box: [100, 50, 660, 400], xticks: PL.xticks, yticks: PL.yticks, xlabel: 'size (100 sq. ft.)', ylabel: 'price (₹ lakh)' });
      const sp = spread(G, TB[0], C.pred, { x0: true });
      const pm = Plot.pred(G, x0, TB[0].at.mean, G.plot, 12);
      const lg = Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.pred[0], label: 'average of 200 fits' }, { kind: 'line', color: C.pred[0], label: '20 single fits' }, { kind: 'line', color: C.target[0], dash: '9 7', label: 'true rule' }], 20);
      const thin = lg.querySelectorAll('.legend-item line')[1]; thin.setAttribute('stroke-width', 1.6); thin.setAttribute('opacity', 0.45);
      Plot.el('text', { x: G.sx(x0) + 8, y: G.sy(PL.y[1]) + 22, 'font-size': 20, 'font-weight': 700, fill: C.grad[2], text: `size ${x0}` }, G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'd', name: 'Degree d', hint: 'capacity', min: 0, max: 9, step: 1, value: 0, color: 'weight', decimals: 0 },
      ], ctx, ({ d }) => {
        const r = TB[Math.round(d)];
        sp.update(r); Plot.movePred(pm, G, x0, r.at.mean, 12);
        body.querySelector('.pp').textContent = f2(r.at.mean);
        body.querySelector('.bb').textContent = f2(r.bias2);
        body.querySelector('.vv').textContent = f2(r.variance);
        body.querySelector('.ee').textContent = f2(r.expected);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Make bias and variance visible for every degree.',
      explain: `Thin green: 20 of the ${E.S} fits. Bold green: the average of all ${E.S}. Dashed navy: the true rule. Diamond on the orange dotted line: the average prediction at size ${x0}. Card: bias² and variance averaged over sizes 5–27, and their sum plus σ² = ${sig2}. All from NN.part10.polyFit and NN.part10.biasVariance.`,
      experiments: [
        `d = 0: thin lines bunched together, far from the truth: bias² ${f2(TB[0].bias2)}, variance ${f2(TB[0].variance)}.`,
        `d = 1: bias² drops to ${f2(TB[1].bias2)}; the line cannot bend, so it is still a little wrong at both ends.`,
        `d = 2: the average sits on the truth; expected error ${f2(TB[2].expected)} — the minimum.`,
        `d = 6: the bundle starts to fray at the edges (variance ${f2(TB[6].variance)}).`,
        `d = 9: the thin lines scatter everywhere while their average still tracks the truth: variance ${f1(TB[9].variance)}.`,
      ],
      ask: 'At which degree does the bundle look “tight and right”?',
      next: 'Connect to Chapter 69’s words.',
    },
  });

  /* 10 ─ connect to under/overfitting (comparison) */
  Deck.slide(T.compare({
    title: 'Underfitting is bias; overfitting is variance',
    cols: ['', 'High bias', 'High variance'],
    rows: [
      ['Chapter 69 word', 'underfitting', 'overfitting'],
      ['Training vs validation', 'both high', 'training low, validation high'],
      ['Fits across training sets', 'similar, and wrong', 'different from each other'],
      ['Helps', 'more capacity, better features', 'more data, less capacity, regularization (Chapter 71)'],
    ],
    reveal: true,
    statement: 'More data shrinks variance; it does not fix bias.',
    spec: {
      id: 'c70-10', objective: 'Relate bias and variance to underfitting and overfitting and to their remedies.',
      concepts: ['Bias–variance trade-off'],
      notes: {
        objective: 'Turn diagnosis into action.',
        explain: 'One row per click. The last row is the practical payoff: knowing WHICH kind of error dominates tells you what to try.',
        math: 'For least squares with p parameters and n training points (and a correct model), the average variance over the training inputs is σ²·p/n: doubling the data halves it. Bias does not depend on n for a fixed model family.',
        why: 'Chapter 71 (regularization) is a dial that trades a little bias for a lot less variance — without changing the degree.',
        ask: 'Ravi can buy 100 more sales or a better model. His model underfits. Which should he choose? (A more flexible model / better features.)',
        next: 'The other “bias” in this course.',
      },
    },
  }));

  /* 11 ─ statistical bias vs bias parameter (comparison) */
  Deck.slide(T.compare({
    title: 'Two meanings of “bias”',
    cols: ['', 'Bias parameter b', 'Statistical bias'],
    rows: [
      ['What it is', 'a learned number in a neuron', 'a property of a fitting method'],
      ['Formula', 'z = w·x + b', 'f̄(x) − f(x)'],
      ['Good or bad?', 'neither: a shift the model needs', 'an error to keep small'],
      ['Example', 'b = 13.23 in model C (Chapter 68)', `degree 0: bias ${f2(TB[0].at.bias)} at size ${x0} (200 sets)`],
    ],
    reveal: true,
    statement: 'Same word, unrelated ideas. Say “bias parameter” or “statistical bias”.',
    spec: {
      id: 'c70-11', objective: 'Distinguish statistical bias from the neuron’s bias parameter.',
      concepts: ['Statistical bias vs neuron bias parameter'],
      notes: {
        objective: 'Prevent a lasting terminology confusion.',
        explain: 'One row per click. A model WITH a bias parameter can have high statistical bias (degree 0 has only a bias parameter, θ₀, and the largest statistical bias). A network without bias parameters can still have low statistical bias.',
        why: 'Both words are standard, so learners will meet both. The course colour for the bias parameter (amber) is used for statistical bias on these slides only because both are “bias” — the meaning comes from context.',
        mistakes: '"Set b = 0 to remove bias." That removes the intercept and usually INCREASES statistical bias.',
        next: 'A common belief.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'High variance means noisy data?',
    myth: 'Variance is the noise in the prices.',
    fact: `Variance is how much <b>the fitted model</b> changes between training sets. Noise is σ² = ${sig2}, a separate term.`,
    why: `Same data, same noise: degree 0 has variance ${f2(TB[0].variance)}, degree 9 has ${f1(TB[9].variance)}. The difference comes from the model, not the data.`,
    spec: {
      id: 'c70-12', objective: 'Distinguish model variance from noise in the data.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'Noise σ² is fixed by the data source; variance E[(f̂ − f̄)²] depends on the model class, the amount of data and the noise. More noise increases variance, but a stiff model keeps it small anyway.',
        ask: 'Can a model have zero variance? (Yes: one that ignores the data, e.g. always predicts 45. Its bias is then whatever it is.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const A = TB[0], B = TB[5];
  Deck.slide(T.check({
    question: `Two ways of fitting Ravi’s suburb (σ² = ${sig2}):
      <table class="data" style="margin-top:14px;font-size:30px"><tr><th>Model</th><th>Bias²</th><th>Variance</th></tr>
      <tr><td>P</td><td>${f2(A.bias2)}</td><td>${f2(A.variance)}</td></tr><tr><td>Q</td><td>${f2(B.bias2)}</td><td>${f2(B.variance)}</td></tr></table>
      <p style="margin-top:14px">Expected squared error of each? Which problem does each have?</p>`,
    answer: `<div class="lead" style="line-height:1.5">P: ${f2(A.bias2)} + ${f2(A.variance)} + ${sig2} = <b class="c-loss">${f2(A.expected)}</b> — high bias<br>Q: ${f2(B.bias2)} + ${f2(B.variance)} + ${sig2} = <b class="c-loss">${f2(B.expected)}</b> — some variance<br>Choose Q.</div>`,
    spec: {
      id: 'c70-13', objective: 'Compute expected error from bias², variance and noise, and diagnose the dominant term.',
      notes: {
        explain: 'P is degree 0, Q is degree 5.',
        expect: `${f2(A.expected)} and ${f2(B.expected)}.`,
        mistakes: 'Forgetting the noise term, or adding bias instead of bias².',
        next: 'Words and symbols.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the average curve over many samples', 'average fit', 'f̄(x)', 'c-pred', 'this chapter'],
      ['wrong on average', 'statistical bias', 'f̄(x) − f(x)', 'c-bias', 'this chapter'],
      ['changes with the sample', 'variance', 'E[(f̂ − f̄)²]', 'c-loss', 'this chapter'],
      ['luck in the prices', 'noise (irreducible error)', 'σ²', '', 'Chapter 69'],
      ['the balance', 'bias–variance trade-off', 'bias² + variance + σ²', '', 'this chapter'],
    ],
    spec: {
      id: 'c70-14', objective: 'Map story words to bias–variance terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 70 in four takeaways',
    lines: [
      { h: 'Many training sets', d: 'a fit is one draw from many', c: 'input' },
      { h: 'Bias', d: 'average fit vs truth: underfitting', c: 'bias' },
      { h: 'Variance', d: 'spread of fits: overfitting', c: 'loss' },
      { h: 'Error = bias² + var + σ²', d: 'balance capacity, add data', c: 'pred' },
    ],
    next: { num: 71, title: 'Regularization', text: 'Keep a flexible model but penalise large weights: trade a little bias for much less variance.' },
    spec: {
      id: 'c70-15', objective: 'Consolidate the chapter and preview Chapter 71.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"Could we keep degree 9 but stop it from swinging?" — Chapter 71.',
        next: 'Chapter 71: regularization.',
      },
    },
  }));
})();
