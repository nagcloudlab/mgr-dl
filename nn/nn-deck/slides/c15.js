/* ===========================================================
   Chapter 15 — Loss functions                (Part 3 · CORE)
   Story: five residuals are five numbers; Ravi needs ONE score to compare guesses. Adding signed
   residuals fails (they cancel), so remove the sign: absolute values (SAE, MAE) or squares (SSE, MSE, RMSE).
   Numbers: NN.ex.p03.ch15. Maths: NN.part03.evaluate → NN.loss. Graph helpers: window.P03 (c14.js).
   =========================================================== */
(function () {
  const E = NN.ex.p03.ch15, S = NN.scalar, P3 = NN.part03, H = NN.data.houses5, P03 = window.P03;
  const ROWS = H.rows, X = H.X, Y = H.Y, M = E.main, CA = E.cancel, RF = E.reference, OA = E.outlier.A, OB = E.outlier.B;
  const f = P03.f, sg = P03.sg, n = ROWS.length;
  const sum = (a) => a.map((v) => S.fmt(v, 2)).join(' + ');

  Deck.chapter({ id: 'c15', part: 3, num: 15, title: 'Loss functions', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 15, part: 3, partTitle: 'Measuring mistakes', chapterTitle: 'Loss functions', questionStep: 1,
    question: 'Five houses, five residuals. Ravi wants to compare two guesses with ONE number. How should five misses become one score?',
    spec: {
      id: 'c15-01', objective: 'Motivate a single number that scores a whole set of predictions.',
      notes: {
        prereq: 'Chapter 14: residual r = y − ŷ, its sign and its magnitude |r|.',
        explain: 'A residual scores one house. Comparing two parameter settings house by house is hopeless once there are thousands of houses. We need one score per setting: the loss.',
        ask: '"Line A misses by 15, 20, 25, 30, 35. Line B by +10, +5, 0, −5, −10. Which is better, and how did you decide?"',
        expect: 'Most say B, by eye. Today we turn that judgement into arithmetic.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why not just add residuals', d: 'signed misses cancel', c: 'loss' },
      { h: 'Absolute losses', d: 'SAE and MAE: add the sizes', c: 'weight' },
      { h: 'Squared losses', d: 'SSE, MSE, RMSE: add the squares', c: 'loss' },
      { h: 'Choose with care', d: 'squares punish big misses (outliers) more', c: 'input' },
    ],
    footnote: 'Same five sales as Chapter 14. ℓ (small) scores one house; L (capital) scores the dataset.',
    spec: { id: 'c15-02', objective: 'State the chapter outcomes.', notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The cancellation trap.' } },
  }));

  /* 3 ─ problem: signed residuals cancel (Layout B) */
  Deck.slide({
    id: 'c15-03', type: 'problem-statement', title: 'Adding signed residuals can hide every mistake',
    subtitle: `The crossing line from Chapter 14: w = ${f(CA.w)}, b = ${f(CA.b)}.`,
    objective: 'See that the plain sum of residuals is not a valid measure of error.',
    concepts: ['why signed errors cancel'],
    html: `${P03.thStyle('c15-03')}
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\sum \\cl{r_i} = ${f(CA.r[0])} ${CA.r.slice(1).map((v) => S.fmtTerm(v)).join(' ')}\\)</div>
        <div class="math-lg" data-step="1" style="margin-top:20px">\\(\\sum \\cl{r_i} = ${f(CA.sumR)}\\)</div>
        <div class="statement" data-step="2" style="margin-top:36px">A sum of 0 claims “perfect” — yet four houses are wrong.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420], { y: [0, 80], yticks: [0, 20, 40, 60, 80] });
      P03.legend(svg, 110, 16);
      P03.fit(G, X, Y, { labels: true, labelAtTarget: true }).update(CA.w, CA.b);
    },
    notes: {
      objective: 'Reject the naïve score Σr.',
      explain: 'Too-low misses (+10, +5) and too-high misses (−5, −10) cancel exactly. Step 1: the sum is 0. Step 2: a score of 0 should mean every prediction is right — here it does not.',
      why: 'Any useful loss must be 0 only when every residual is 0, and must grow as misses grow. Both requirements fail for Σr.',
      math: `Σrᵢ = ${CA.r.map((v) => f(v)).join(', ')} added = ${f(CA.sumR)}.`,
      ask: 'How could we stop the signs from cancelling? (Drop the sign: |r|, or square it: r².)',
      next: 'Option 1: absolute values.',
    },
  });

  /* 4 ─ SAE and MAE by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Add the sizes: SAE, then MAE',
    intro: `<style>[data-id="c15-04"] .derive .katex{font-size:44px}</style>Ravi’s starting guess (w = ${f(M.w)}, b = ${f(M.b)}): residuals ${M.r.map(f).join(', ')}.`,
    rows: [
      { lhs: '\\text{SAE}', rhs: '\\sum_i \\lvert \\cl{r_i} \\rvert', why: 'sum of absolute errors' },
      { rhs: sum(M.abs), why: 'drop every sign' },
      { rhs: `\\cl{${f(M.sae)}}`, why: 'Chapter 01’s “total miss”, in ₹ lakh' },
      { lhs: '\\text{MAE}', rhs: `\\dfrac{${f(M.sae)}}{${n}} = \\cl{${f(M.mae)}}`, why: 'mean: divide by the number of houses' },
    ],
    result: `On average, each prediction misses by ₹${f(M.mae)} lakh.`,
    spec: {
      id: 'c15-04', objective: 'Compute the sum of absolute errors and the mean absolute error by hand.',
      concepts: ['absolute error', 'sum of absolute errors (SAE)', 'mean absolute error (MAE)'],
      notes: {
        objective: 'Two absolute losses, one reveal per operation.',
        explain: `Absolute value removes the sign, so nothing cancels. SAE = ${f(M.sae)} (the value Ravi met in Chapter 01). MAE divides by n = ${n}: the typical miss.`,
        why: 'The mean makes scores comparable across datasets of different sizes: 5 houses or 20.',
        math: 'SAE = Σ|rᵢ| (reduction: sum). MAE = (1/n)Σ|rᵢ| (reduction: mean). Both are in ₹ lakh.',
        mistakes: 'Taking |Σr| instead of Σ|r|: for the crossing line that is |0| = 0 again.',
        ask: `MAE of the crossing line? (|10|+|5|+0+|−5|+|−10| = ${f(CA.sae)}; /5 = ${f(CA.mae)}.)`,
        next: 'Option 2: squares.',
      },
    },
  }));

  /* 5 ─ squared errors drawn as squares (Layout B) */
  Deck.slide({
    id: 'c15-05', type: 'graph-exploration', title: 'Squared error: a residual becomes a square',
    subtitle: `Crossing line again: each red square has side |r| and area r².`,
    objective: 'Interpret a squared residual geometrically as the area of a square on the residual.',
    concepts: ['squared error', 'why squaring'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.4"><svg viewBox="0 0 860 560" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md">\\(\\cl{r_i^2} = ${CA.sq.map(f).join(',\\ ')}\\)</div>
        <div class="math-lg" data-step="1" style="margin-top:20px">\\(\\sum \\cl{r_i^2} = ${f(CA.sse)}\\)</div>
        <div class="statement" data-step="2" style="margin-top:36px">Squares are never negative: nothing cancels.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = P03.graph(svg, [96, 60, 740, 420], { y: [0, 80], yticks: [0, 20, 40, 60, 80] });
      const sqL = G.layer();
      P03.legend(svg, 110, 16, [{ kind: 'swatch', label: 'r² (area)', color: Plot.C.loss[0] }]);
      const e = P03.fit(G, X, Y).update(CA.w, CA.b);
      X.forEach((x, i) => {
        const a = G.sy(Y[i]), b = G.sy(e.yhat[i]), side = Math.abs(a - b);
        if (side < 1) return;
        Plot.el('rect', { x: G.sx(x), y: Math.min(a, b), width: side, height: side, fill: Plot.C.loss[1], stroke: Plot.C.loss[0], 'stroke-width': 2, opacity: 0.9 }, sqL);
        Plot.el('text', { x: G.sx(x) + side + 8, y: Math.min(a, b) + side / 2 + 8, 'font-size': 24, 'font-weight': 700, fill: Plot.C.loss[2], text: f(e.sq[i]) }, G.over);
      });
    },
    notes: {
      objective: 'See r² as an area.',
      explain: `The squares sit on each residual. Their areas are ${CA.sq.map(f).join(', ')}. Step 1: total ${f(CA.sse)} — clearly not 0. Step 2: a square is never negative.`,
      why: 'Squaring removes the sign like |r| does, but it also makes big misses count much more: the ±10 houses contribute 100 each, the ±5 houses only 25.',
      math: `(−10)² = 100 = 10². Sum of squared errors (SSE) here = ${f(CA.sse)}; MSE = ${f(CA.sse)}/${n} = ${f(CA.mse)}.`,
      mistakes: 'Squares drawn in pixels: the side matches the residual’s on-screen length, so the picture is to scale vertically only.',
      ask: 'Doubling a residual multiplies its square by…? (4.)',
      next: 'SSE, MSE and RMSE for Ravi’s starting guess.',
    },
  });

  /* 6 ─ SSE, MSE, RMSE by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Add the squares: SSE, MSE and RMSE',
    intro: `<style>[data-id="c15-06"] .derive .katex{font-size:42px}</style>Starting guess again: residuals ${M.r.map(f).join(', ')}.`,
    rows: [
      { lhs: '\\text{SSE}', rhs: sum(M.sq), why: 'square each residual, then add' },
      { rhs: `\\cl{${f(M.sse)}}`, why: 'sum of squared errors (₹ lakh²)' },
      { lhs: '\\text{MSE}', rhs: `\\dfrac{${f(M.sse)}}{${n}} = \\cl{${f(M.mse)}}`, why: 'mean squared error (₹ lakh²)' },
      { lhs: '\\text{RMSE}', rhs: `\\sqrt{${f(M.mse)}} \\approx \\cl{${f(M.rmse)}}`, why: 'root brings back ₹ lakh' },
    ],
    result: `RMSE ≈ ${f(M.rmse)} sits close to MAE = ${f(M.mae)}, but above it: squares weigh the big misses more.`,
    spec: {
      id: 'c15-06', objective: 'Compute SSE, MSE and RMSE by hand and state their units.',
      concepts: ['sum of squared errors (SSE)', 'mean squared error (MSE)', 'root mean squared error (RMSE)'],
      notes: {
        objective: 'Three squared losses from one column of squares.',
        explain: `15² = 225, 20² = 400, 25² = 625, 30² = 900, 35² = 1225; total ${f(M.sse)}. Mean over ${n} houses: ${f(M.mse)}. Square root: ≈ ${f(M.rmse)}.`,
        why: 'MSE is the loss Ravi’s neuron will be trained on (Part 4): smooth, never negative, and easy to differentiate. RMSE is for reporting in the original units.',
        math: 'SSE = Σrᵢ² (sum). MSE = (1/n)Σrᵢ² (mean; NN.loss.mse). RMSE = √MSE. RMSE ≥ MAE always; equal only when all |rᵢ| are equal.',
        mistakes: '√SSE is not RMSE: divide by n before the root.',
        ask: 'Which of the three would you show Ravi’s customers? (RMSE: it is in ₹ lakh.)',
        next: 'The MSE formula with every symbol.',
      },
    },
  }));

  /* 7 ─ formula: per-sample loss vs dataset loss */
  Deck.slide(T.formula({
    title: 'Mean squared error',
    tex: '\\cl{L}(\\cw{w},\\cb{b}) = \\frac{1}{n}\\sum_{i=1}^{n} \\cl{\\ell_i}, \\qquad \\cl{\\ell_i} = \\cl{r_i}^2 = (\\ct{y_i} - \\cy{\\hat y_i})^2',
    legend: [
      { tex: '\\cl{\\ell_i}', meaning: `per-sample loss: house \\(i\\) alone (house 3 at the start: \\(25^2 = ${f(M.sq[2])}\\))` },
      { tex: '\\cl{L}', meaning: `dataset loss: the mean of all \\(\\ell_i\\) (here \\(${f(M.mse)}\\))` },
      { tex: '\\frac{1}{n}\\sum', meaning: `reduction: mean over the \\(n = ${n}\\) houses` },
      { tex: '\\cw{w},\\cb{b}', meaning: 'the loss depends on the parameters: change \\(\\cw{w}\\) or \\(\\cb{b}\\), and the score changes' },
    ],
    reveal: true,
    spec: {
      id: 'c15-07', objective: 'Distinguish the per-sample loss ℓᵢ from the dataset loss L and state the reduction.',
      concepts: ['loss function', 'per-sample loss vs dataset loss'],
      notes: {
        objective: 'Read the formula, name the reduction.',
        explain: 'Small ℓ scores one house; capital L averages them. Writing L(w, b) stresses that the data are fixed and only the parameters vary — the key idea behind Chapters 16–17.',
        math: 'Reduction = mean (MATHEMATICS-STANDARDS). Some libraries use sum; Chapter 22 will use ½·MSE in places — the minimiser is the same.',
        mistakes: 'Calling ℓ₃ = 625 “the loss”: it is one house’s share, not the dataset loss 675.',
        ask: 'If all ℓᵢ equal 100, what is L? (100.)',
        next: 'Five losses side by side.',
      },
    },
  }));

  /* 8 ─ comparison table */
  Deck.slide(T.compare({
    title: 'Five losses, one starting guess',
    cols: [`<style>[data-id="c15-08"] table.data th{text-align:left;text-transform:none;letter-spacing:0;font-size:26px}[data-id="c15-08"] table.data td .katex{font-size:34px}</style>Loss`, 'Formula', 'Reduction', `At w = ${f(M.w)}, b = ${f(M.b)}`, 'Units'],
    rows: [
      ['SAE', '\\(\\sum \\lvert r \\rvert\\)', 'sum', `<b class="c-loss">${f(M.sae)}</b>`, '₹ lakh'],
      ['MAE', '\\(\\dfrac{1}{n}\\sum \\lvert r \\rvert\\)', 'mean', `<b class="c-loss">${f(M.mae)}</b>`, '₹ lakh'],
      ['SSE', '\\(\\sum r^2\\)', 'sum', `<b class="c-loss">${f(M.sse)}</b>`, '₹ lakh²'],
      ['MSE', '\\(\\dfrac{1}{n}\\sum r^2\\)', 'mean', `<b class="c-loss">${f(M.mse)}</b>`, '₹ lakh²'],
      ['RMSE', '\\(\\sqrt{\\text{MSE}}\\)', 'root of mean', `<b class="c-loss">≈ ${f(M.rmse)}</b>`, '₹ lakh'],
    ],
    reveal: true,
    statement: 'Different scales, same purpose: 0 means perfect, bigger means worse.',
    spec: {
      id: 'c15-08', objective: 'Compare the five losses by formula, reduction, value and units.',
      concepts: ['loss function', 'reduction (sum vs mean)'],
      notes: {
        explain: 'One row per click. Sums grow with the number of houses; means do not. Squared losses are in squared units; RMSE restores the original units.',
        why: 'Loss values are only comparable within one loss: an MSE of 675 is not “worse” than an MAE of 25.',
        ask: 'Which loss would double if Ravi listed every sale twice? (SAE and SSE: sums. Means stay the same.)',
        next: 'How |r| and r² treat big misses.',
      },
    },
  }));

  /* 9 ─ |r| vs r² graphs (separate graphs) */
  Deck.slide({
    id: 'c15-09', type: 'graph-exploration', title: 'Squaring punishes big misses',
    subtitle: 'Each graph: how one house’s loss grows with its residual.',
    objective: 'Compare how absolute and squared error grow with the size of the residual.',
    concepts: ['why squaring', 'outlier sensitivity'],
    html: `<div class="row" style="gap:40px">
      <div class="col"><div class="lead b" style="text-align:center">Absolute error |r|</div><svg class="ga" viewBox="0 0 760 500" style="width:100%"></svg></div>
      <div class="col"><div class="lead b" style="text-align:center">Squared error r²</div><svg class="gs" viewBox="0 0 760 500" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="1" style="margin-top:10px">A miss of 12 costs 6 times a miss of 2 in |r|, but 36 times in r².</div>`,
    mount(body) {
      const mk = (svg, fn, yr, yt, marks) => {
        const G = Plot.graph(svg, { x: [-14, 14], y: yr, box: [110, 30, 610, 380], xticks: [-12, -6, 0, 6, 12], yticks: yt, xlabel: 'residual r', fs: 22 });
        G.curve(fn, { stroke: Plot.C.loss[0] });
        marks.forEach((r) => {
          Plot.el('line', { x1: G.sx(r), x2: G.sx(r), y1: G.sy(0), y2: G.sy(fn(r)), stroke: Plot.C.loss[0], 'stroke-dasharray': '6 5', 'stroke-width': 2 }, G.plot);
          Plot.el('circle', { cx: G.sx(r), cy: G.sy(fn(r)), r: 8, fill: Plot.C.loss[0] }, G.plot);
          Plot.el('text', { x: G.sx(r) + (r < 6 ? -14 : 14), 'text-anchor': r < 6 ? 'end' : 'start', y: G.sy(fn(r)) + (r < 6 ? -14 : fn(r) > yr[1] * 0.85 ? 24 : -8), 'font-size': 24, 'font-weight': 700, fill: Plot.C.loss[2], text: f(fn(r)) }, G.over);
        });
      };
      mk(body.querySelector('.ga'), Math.abs, [0, 14], [0, 4, 8, 12], [2, 12]);
      mk(body.querySelector('.gs'), (r) => r * r, [0, 160], [0, 40, 80, 120, 160], [2, 12]);
    },
    notes: {
      objective: 'Visual reason for outlier sensitivity.',
      explain: '|r| is a V: cost grows in proportion to the miss. r² is a U: cost grows with the square. Marked: r = 2 and r = 12. Absolute: 2 and 12 (×6). Squared: 4 and 144 (×36).',
      why: 'MSE therefore pays most attention to the largest misses. That is good when big errors are truly costly, bad when one sale is a data-entry mistake.',
      math: 'd|r|/dr = ±1 (constant pull); d(r²)/dr = 2r (pull grows with the miss) — Part 4 uses this.',
      ask: 'For which residuals is r² smaller than |r|? (|r| < 1.)',
      next: 'Two rules with the same MAE.',
    },
  });

  /* 10 ─ outlier comparison (Layout B table) */
  Deck.slide({
    id: 'c15-10', type: 'numerical-example', title: 'Same MAE, different MSE',
    subtitle: 'Two made-up prediction rules for Ravi’s five houses.',
    objective: 'Show that MSE separates error patterns that MAE treats as equal.',
    concepts: ['outlier sensitivity', 'mean absolute error (MAE)', 'mean squared error (MSE)'],
    html: `${P03.thStyle('c15-10')}
    <table class="data" style="width:100%;font-size:28px"><tr><th style="text-align:left">Rule</th>${ROWS.map((_, i) => `<th>r<sub>${i + 1}</sub></th>`).join('')}<th>MAE</th><th>MSE</th><th>RMSE</th></tr>
      <tr><td style="text-align:left" class="b">A: always 4 too low</td>${OA.r.map((v) => `<td>${sg(v)}</td>`).join('')}<td class="b">${f(OA.mae)}</td><td class="c-loss b" data-step="1">${f(OA.mse)}</td><td data-step="1">${f(OA.rmse)}</td></tr>
      <tr><td style="text-align:left" class="b">B: one big miss</td>${OB.r.map((v) => `<td>${sg(v)}</td>`).join('')}<td class="b">${f(OB.mae)}</td><td class="c-loss b" data-step="1">${f(OB.mse)}</td><td data-step="1">≈ ${f(OB.rmse)}</td></tr></table>
    <div class="row" style="gap:60px;margin-top:40px">
      <p class="lead col" data-step="2">MAE: both miss ₹${f(OA.mae)} lakh on average. A tie.</p>
      <p class="lead col" data-step="3">MSE: B’s one miss of 12 doubles the loss.</p>
    </div>
    <div class="statement" data-step="4" style="margin-top:20px">Choose MSE when big misses are costly; MAE when a few odd sales (outliers) are just noise.</div>`,
    notes: {
      objective: 'Outlier sensitivity in numbers.',
      explain: `Rule A misses every house by 4. Rule B misses four houses by 2 and one by 12. Absolute sizes add to ${f(OA.sae)} for both, so MAE = ${f(OA.mae)} for both. Squares: A gives 5 × 16 = 80, B gives 4 × 4 + 144 = 160; MSE ${f(OA.mse)} vs ${f(OB.mse)}.`,
      why: 'Neither loss is “right”. A ₹12 lakh mistake on one buyer may matter more than ₹2 lakh on four (prefer MSE). If house 5’s price was a typo, MSE lets it dominate training (prefer MAE or clean the data).',
      math: `RMSE A = 4; RMSE B = √${f(OB.mse)} ≈ ${f(OB.rmse)}.`,
      ask: 'Which rule would training with MSE prefer? (A.)',
      next: 'Try it: drag house 5’s price.',
    },
  });

  /* 11 ─ loss calculator (graph left, single card right) */
  const C0 = E.calc;
  Deck.slide({
    id: 'c15-11', type: 'interactive-calculator', tag: 'Try it', title: 'Loss calculator',
    subtitle: 'Change the line, or make house 5 an outlier. Watch MAE and MSE react.',
    objective: 'Explore how MAE and MSE respond to parameter changes and to a single outlier.',
    concepts: ['mean squared error (MSE)', 'mean absolute error (MAE)', 'outlier sensitivity'],
    html: `<style>[data-id="c15-11"] input[type=range]{margin:6px 0}[data-id="c15-11"] .big{font-size:64px;font-weight:800;line-height:1.05}</style>
    <div class="row" style="gap:40px">
      <div style="flex:1.25"><svg viewBox="0 0 860 620" style="width:100%"></svg></div>
      <div class="col">
        <div class="calc io-in"></div>
        <div class="io-out" style="margin-top:12px">
          <div class="row" style="gap:40px;align-items:flex-end">
            <div><div class="label">MSE</div><div class="big c-loss mse"></div></div>
            <div><div class="label">MAE</div><div class="big mae" style="color:var(--navy)"></div></div>
          </div>
          <div class="small" style="margin-top:8px">SAE <b class="sae"></b> · SSE <b class="sse"></b> · RMSE <b class="rmse"></b></div>
          <div class="row" style="margin-top:10px"><button class="btn reset no-print" style="margin-left:auto">Reset</button></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      let fit = null, lastP5 = null;
      const put = (c, v) => { body.querySelector('.' + c).textContent = v; };
      UI.controls(body.querySelector('.calc'), [
        { key: 'w', name: 'Weight <span class="mono c-weight">w</span>', min: 0, max: 4, step: 0.1, value: C0.w, color: 'weight' },
        { key: 'b', name: 'Bias <span class="mono c-bias">b</span>', min: -20, max: 40, step: 1, value: C0.b, color: 'bias' },
        { key: 'p5', name: 'House 5 price <span class="c-target">y<sub>5</sub></span>', min: C0.p5range[0], max: C0.p5range[1], step: 1, value: C0.p5, color: 'target' },
      ], ctx, ({ w, b, p5 }) => {
        const Ys = Y.slice(); Ys[4] = p5;
        if (p5 !== lastP5) {
          svg.innerHTML = '';
          const G = P03.graph(svg, [96, 60, 740, 470], { y: [0, 120], yticks: [0, 20, 40, 60, 80, 100, 120] });
          P03.legend(svg, 110, 16);
          fit = P03.fit(G, X, Ys, { labels: true }); lastP5 = p5;
        }
        const e = fit.update(w, b);
        put('mse', f(e.mse)); put('mae', f(e.mae)); put('sae', f(e.sae)); put('sse', f(e.sse)); put('rmse', f(e.rmse));
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel both losses move.',
      explain: 'Top: w and b move the line. Bottom: house 5’s actual price — drag it to create an outlier. Values from NN.part03.evaluate → NN.loss.',
      experiments: [`Start: MSE ${f(M.mse)}, MAE ${f(M.mae)}.`, `w = 1, b = 5: MSE ${f(RF.mse)} (the reference value).`, 'w = 2, b = 10: both 0.', 'Now set y₅ = 90 with w = 2, b = 10: one residual of 30 — MAE becomes 6 but MSE 180.', 'With y₅ = 90, try w = 2.5 or b = 15: MSE prefers bending toward the outlier.'],
      math: 'MAE grows linearly with the outlier’s residual; MSE grows with its square, divided by n.',
      ask: 'Which loss changed more, in proportion, when you made the outlier?',
      next: 'A unit trap.',
    },
  });

  /* 12 ─ misconception: units */
  Deck.slide(T.misconception({
    title: 'Is MSE the size of a typical miss?',
    myth: `MSE = ${f(M.mse)}, so Ravi’s predictions are off by about ₹${f(M.mse)} lakh.`,
    fact: `MSE is in <b>₹ lakh²</b>. The typical miss is MAE = ₹${f(M.mae)} lakh or RMSE ≈ ₹${f(M.rmse)} lakh.`,
    why: 'Use MSE to train and compare models; report MAE or RMSE to people.',
    spec: {
      id: 'c15-12', objective: 'Interpret squared-error losses in squared units.',
      notes: {
        explain: 'Belief, fact (step 1), practical rule (step 2).',
        ask: 'A model has MSE 49. What is its RMSE? (7.)',
        next: 'Check.',
      },
    },
  }));

  /* 13 ─ knowledge check: the reference value */
  Deck.slide(T.check({
    question: `Ravi tries w = ${f(RF.w)}, b = ${f(RF.b)}. The residuals are ${RF.r.map(f).join(', ')}.<br><br>Find SSE, MSE and RMSE.`,
    answer: `<div class="math-sm" style="line-height:1.9">\\(${RF.r.map((v) => `${f(v)}^2`).join(' + ')}\\)<br>\\(= ${RF.sq.map(f).join(' + ')}\\)<br>\\(\\text{SSE} = ${f(RF.sse)}\\)<br>\\(\\text{MSE} = ${f(RF.sse)} \\div ${n} = \\cl{${f(RF.mse)}}\\)<br>\\(\\text{RMSE} = \\sqrt{${f(RF.mse)}} \\approx ${f(RF.rmse)}\\)</div>`,
    spec: {
      id: 'c15-13', objective: 'Compute SSE, MSE and RMSE for a new parameter setting.',
      notes: {
        action: 'One minute, then reveal.',
        expect: `MSE = ${f(RF.mse)} — better than ${f(M.mse)} at the start, still far from 0.`,
        mistakes: 'Dividing by 4 instead of 5; forgetting to square before averaging.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['one score for a whole guess', 'loss (cost)', '\\(\\cl{L}(\\cw{w}, \\cb{b})\\)', 'c-loss', 'this chapter'],
      ['one house’s share', 'per-sample loss', '\\(\\cl{\\ell_i}\\)', 'c-loss', 'this chapter'],
      ['total / average size of misses', 'SAE / MAE', '\\(\\sum \\lvert r \\rvert,\\ \\frac{1}{n}\\sum \\lvert r \\rvert\\)', 'c-loss', 'Chapter 01 / this'],
      ['total / average squared miss', 'SSE / MSE', '\\(\\sum r^2,\\ \\frac{1}{n}\\sum r^2\\)', 'c-loss', 'this chapter'],
      ['typical miss in ₹ lakh', 'RMSE', '\\(\\sqrt{\\text{MSE}}\\)', 'c-loss', 'this chapter'],
      ['sum or mean?', 'reduction', '\\(\\sum\\ \\text{or}\\ \\frac{1}{n}\\sum\\)', '', 'this chapter'],
    ],
    spec: { id: 'c15-14', objective: 'Map story words to loss terms and symbols.', notes: { explain: 'One row per click.', next: 'Summary.' } },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 15 in four takeaways',
    lines: [
      { h: 'Signed sums cancel', d: `crossing line: Σr = ${f(CA.sumR)}`, c: 'loss' },
      { h: 'Absolute losses', d: `SAE ${f(M.sae)}, MAE ${f(M.mae)} (₹ lakh)`, c: 'weight' },
      { h: 'Squared losses', d: `SSE ${f(M.sse)}, MSE ${f(M.mse)}, RMSE ≈ ${f(M.rmse)}`, c: 'loss' },
      { h: 'Squares punish outliers', d: `same MAE ${f(OA.mae)}, MSE ${f(OA.mse)} vs ${f(OB.mse)}`, c: 'input' },
    ],
    next: { num: 16, title: 'Finding better parameters', text: `MSE scores a guess. Now Ravi uses it to search: from ${f(M.mse)} down to 0.` },
    spec: {
      id: 'c15-15', objective: 'Consolidate the chapter and preview Chapter 16.',
      notes: {
        explain: 'Reveal the four takeaways. From now on, “the loss” means MSE unless stated.',
        ask: '"Lower MSE means a better guess. How would you search for the lowest?"',
        next: 'Chapter 16: finding better parameters.',
      },
    },
  }));
})();
