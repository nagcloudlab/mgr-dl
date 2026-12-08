/* ===========================================================
   Chapter 59 — Feature scaling                       (Part 8 · CORE)
   Story: case-study stage 3. Ravi's houses have size (5–26), bedrooms (1–4) and
   age (0–39). Gradient descent on the raw numbers crawls; on standardised numbers it
   converges in a few dozen steps. Scaling is fitted on the TRAINING houses only.
   Numbers: NN.ex.p08.ch59 (NN.caseStudy stage 3, 30 houses; stage 6 split for train/validation).
   Maths: NN.statistics, NN.part08.fitScaler / linregGD / linregHessian / linregSolve / eigSym / ellipse / quadGD.
   =========================================================== */
(function () {
  const E = NN.ex.p08.ch59, S = NN.scalar, P8 = NN.part08, St = NN.statistics;
  const f1 = (v) => S.fmt(v, 1), f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3);
  const K = E.keys, NAMES = { size: 'Size', bedrooms: 'Bedrooms', age: 'Age' }, UNITS = { size: '100 sq. ft.', bedrooms: 'count', age: 'years' };
  const X = P8.matrixOf(E.rows, K), Y = E.rows.map((r) => r.price);
  const SC = P8.fitScaler(E.rows, K), XS = SC.transform(E.rows);
  const col = (k) => E.rows.map((r) => r[k]);
  const Hraw = P8.linregHessian(X), Hsc = P8.linregHessian(XS);
  const eRaw = P8.eigSym(Hraw), eSc = P8.eigSym(Hsc);
  const kRaw = eRaw[eRaw.length - 1] / eRaw[0], kSc = eSc[eSc.length - 1] / eSc[0];
  const solRaw = P8.linregSolve(X, Y), solSc = P8.linregSolve(XS, Y);
  const best = NN.loss.mse(Y, P8.linregPredict(X, solRaw.w, solRaw.b));
  const curv = K.map((k, j) => Hraw[j][j]);                                // (2/n) Σ xⱼ²
  const ages = E.hand.map((h) => h.age), hm = St.mean(ages), hv = St.variance(ages), hs = St.std(ages);
  const devs = ages.map((a) => a - hm), HS = P8.fitScaler(E.hand, ['age']);
  const thNone = (id) => `<style>[data-id="${id}"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>`;
  const unit = (u) => `<span class="unit">${u}</span>`;
  const sup = (e) => String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const sci = (v) => {
    if (!Number.isFinite(v)) return 'diverged';
    if (v === 0 || (Math.abs(v) >= 1e-2 && Math.abs(v) < 1e5)) return f2(v);
    const e = Math.floor(Math.log10(Math.abs(v))); return `${S.fmt(v / 10 ** e, 1)} × 10${sup(e)}`;
  };

  /* the contour slice: weights of `pair` vary, everything else at its best value */
  const PI = E.pair.map((k) => K.indexOf(k));
  const slice = (H, sol) => ({ H: [[H[PI[0]][PI[0]], H[PI[0]][PI[1]]], [H[PI[1]][PI[0]], H[PI[1]][PI[1]]]], c: [sol.w[PI[0]], sol.w[PI[1]]] });
  const SL = E.slice;
  const contour = (svg, box, sl, rng, title, color) => {
    const G = Plot.graph(svg, { x: rng.x, y: rng.y, box, xticks: rng.xticks, yticks: rng.yticks, xlabel: 'bedroom weight', ylabel: 'age weight' });
    SL.levels.forEach((lv) => Plot.el('path', { d: P8.ellipse(sl.H, sl.c, lv).map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join('') + 'Z', fill: 'none', stroke: Plot.C.loss[0], 'stroke-opacity': 0.35, 'stroke-width': 2 }, G.plot));
    const lr = SL.lrFactor / P8.eigSym(sl.H)[1];
    const pts = P8.quadGD(sl.H, sl.c, SL.start, lr, SL.steps);
    Plot.el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: color, 'stroke-width': 3 }, G.plot);
    pts.forEach((p) => Plot.el('circle', { cx: G.sx(p[0]), cy: G.sy(p[1]), r: 4.5, fill: color }, G.plot));
    Plot.el('path', { d: `M${G.sx(sl.c[0]) - 9},${G.sy(sl.c[1])} L${G.sx(sl.c[0]) + 9},${G.sy(sl.c[1])} M${G.sx(sl.c[0])},${G.sy(sl.c[1]) - 9} L${G.sx(sl.c[0])},${G.sy(sl.c[1]) + 9}`, stroke: Plot.C.target[0], 'stroke-width': 3 }, G.plot);
    Plot.el('text', { x: box[0] + box[2] / 2, y: box[1] - 16, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: '#14213D', text: title }, svg);
    Plot.el('text', { x: G.sx(sl.c[0]) + 12, y: G.sy(sl.c[1]) + 30, 'font-size': 22, 'font-weight': 700, fill: Plot.C.target[0], text: 'minimum' }, svg);
    Plot.el('text', { x: G.sx(SL.start[0]) + 12, y: G.sy(SL.start[1]) - 12, 'font-size': 22, 'font-weight': 700, fill: color, text: 'start' }, svg);
    return { G, pts, lr };
  };

  Deck.chapter({ id: 'c59', part: 8, num: 59, title: 'Feature scaling', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 59, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Feature scaling', questionStep: 1,
    question: 'Ravi’s houses are described by size, bedrooms and age — numbers of very different sizes. Why should that slow learning down?',
    spec: {
      id: 'c59-01', objective: 'Pose the chapter question: how do the ranges of input features affect gradient descent?',
      notes: {
        prereq: 'Ch 02 (min–max scaling of one column), Ch 56 (the narrow valley), Ch 58 (initialization assumed inputs with spread about 1).',
        explain: 'Case-study stage 3: 30 synthetic houses generated from price = 1.6 × size + 4 × bedrooms − 0.3 × age + 12 + noise. Today we train a linear model on them and watch the speed of gradient descent.',
        ask: '"If one input is in thousands and another in single digits, which weight will gradient descent push hardest?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'See the problem', d: 'unequal ranges make a narrow valley', c: 'loss' },
      { h: 'Mean, variance, std by hand', d: 'and standardise a feature', c: 'input' },
      { h: 'Faster gradient descent', d: 'a round bowl allows one good learning rate', c: 'pred' },
      { h: 'Fit on training data only', d: 'and reuse μ and σ everywhere', c: 'weight' },
    ],
    footnote: 'All data: case-study stage 3 (synthetic, seeded).',
    spec: {
      id: 'c59-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, returned to in the summary.', next: 'The three features.' },
    },
  }));

  /* 3 ─ problem: three ranges (Layout B) */
  Deck.slide({
    id: 'c59-03', type: 'data-table', scene: 'Scene 1', title: 'Three features, three very different scales',
    subtitle: `Case-study stage 3: ${E.rows.length} synthetic sales. Spread (std): typical distance from the mean.`,
    objective: 'Compare the ranges and spreads of the three house features.',
    concepts: ['Features with different ranges'],
    html: `
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">Feature</th><th>Smallest</th><th>Largest</th><th>Mean</th><th>Spread (std)</th></tr>
      ${K.map((k, i) => `<tr ${i ? `data-step="${i}"` : ''}><td style="text-align:left" class="c-input b">${NAMES[k]} <span class="small muted" style="font-weight:400">(${UNITS[k]})</span></td><td>${f1(Math.min(...col(k)))}</td><td>${f1(Math.max(...col(k)))}</td><td>${f1(St.mean(col(k)))}</td><td class="b">${f1(St.std(col(k)))}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="3" style="margin-top:44px">Age varies ${f1(St.std(col('age')) / St.std(col('bedrooms')))} times more than bedrooms. Gradient descent will notice.</div>`,
    notes: {
      objective: 'See the raw numbers before any theory.',
      explain: 'One feature per click. Every number is computed from the 30 houses with NN.statistics (population std, divide by n).',
      math: `Spreads: size ${f2(St.std(col('size')))}, bedrooms ${f2(St.std(col('bedrooms')))}, age ${f2(St.std(col('age')))}. The model is ŷ = w₁·size + w₂·bedrooms + w₃·age + b, trained with MSE.`,
      ask: 'Which weight do you expect to be the hardest for gradient descent to get right?',
      expect: 'Learners often guess "age" (big numbers). Actually the small-range feature (bedrooms) crawls, because the large-range ones force a small learning rate.',
      next: 'Why ranges matter, in one formula.',
    },
  });

  /* 4 ─ why ranges matter (Layout C) */
  Deck.slide(T.derive({
    title: 'Each weight’s curvature grows with its feature’s size',
    rows: [
      { lhs: '\\dfrac{\\partial L}{\\partial \\cw{w_j}}', rhs: '\\dfrac{2}{n}\\sum_i (\\cy{\\hat y_i} - \\ct{y_i})\\,\\cx{x_{ij}}', why: 'the gradient carries a factor xⱼ' },
      { lhs: '\\dfrac{\\partial^2 L}{\\partial \\cw{w_j}^2}', rhs: '\\dfrac{2}{n}\\sum_i \\cx{x_{ij}}^2', why: 'curvature: how steep the bowl is in wⱼ' },
      { lhs: '', rhs: `\\text{bedrooms } ${f1(curv[1])}, \\quad \\text{size } ${S.fmt(curv[0], 0)}, \\quad \\text{age } ${S.fmt(curv[2], 0)}`, why: 'from the 30 houses' },
      { lhs: '\\eta', rel: '<', rhs: `\\dfrac{2}{\\text{largest curvature}} \\approx ${S.fmt(2 / eRaw[eRaw.length - 1], 4)}`, why: 'the steepest direction caps η (Ch 56)' },
    ],
    result: 'A safe η for age is tiny for bedrooms: the bedroom weight crawls.',
    spec: {
      id: 'c59-04', objective: 'Relate the range of a feature to the curvature of the loss in its weight and to the maximum learning rate.',
      concepts: ['Effect on gradient descent', 'Scaling and loss landscapes'],
      notes: {
        objective: 'Connect Chapter 56’s narrow valley to unscaled features.',
        explain: 'Differentiate the MSE once: each weight’s gradient is multiplied by its own feature. Differentiate again: the curvature is the average of xⱼ². Large features make steep directions; small features make gentle ones.',
        math: `Curvatures (2/n)Σx²: size ${f1(curv[0])}, bedrooms ${f1(curv[1])}, age ${f1(curv[2])}, bias 2. The features are correlated, so the exact limit uses the largest eigenvalue of the full 4 × 4 curvature matrix (Hessian) (2/n)X̃ᵀX̃: ${f1(eRaw[eRaw.length - 1])}, giving η < ${S.fmt(2 / eRaw[eRaw.length - 1], 5)}. Smallest eigenvalue ${f3(eRaw[0])}: the ratio (the "elongation", condition number) is about ${S.fmt(kRaw, 0)}.`,
        mistakes: 'Thinking large features learn slowly. Their weights are fine; they make the step size too small for everyone else.',
        expect: 'η must stay below about 0.0014.',
        ask: 'How long would the bedroom weight take with a step factor of 1 − 0.0014 × 13 ≈ 0.98 per step? (Hundreds of steps.)',
        next: 'See the valley.',
      },
    },
  }));

  /* 5 ─ contour comparison (Layout B, two graphs) */
  const slRaw = slice(Hraw, solRaw), slSc = slice(Hsc, solSc);
  Deck.slide({
    id: 'c59-05', type: 'graph-exploration', title: 'Same data, two loss landscapes',
    subtitle: `Red ellipses: equal loss as the bedroom and age weights vary. Path: ${SL.steps} gradient-descent steps from (0, 0).`,
    objective: 'Compare the loss contours and gradient-descent paths for raw and standardised features.',
    concepts: ['Scaling and loss landscapes', 'Effect on gradient descent'],
    html: `
    <div class="row" style="gap:30px">
      <div class="col"><svg class="a" viewBox="0 0 700 520" style="width:100%"></svg></div>
      <div class="col" data-step="1"><svg class="b" viewBox="0 0 700 520" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:12px">Raw: a thin valley, the path crawls. Standardised: a round bowl, a few steps.</div>`,
    mount(body) {
      const a = contour(body.querySelector('svg.a'), [110, 60, 560, 380], slRaw, SL.raw, 'Raw features', Plot.C.op[0]);
      const b = contour(body.querySelector('svg.b'), [110, 60, 560, 380], slSc, SL.scaled, 'Standardised features', Plot.C.pred[0]);
      const e = a.pts[a.pts.length - 1];
      Plot.el('text', { x: a.G.sx(e[0]) + 4, y: a.G.sy(e[1]) - 46, 'font-size': 22, 'font-weight': 700, fill: Plot.C.op[0], text: `after ${SL.steps} steps: still far` }, body.querySelector('svg.a'));
      void b;
    },
    notes: {
      objective: 'The picture that explains feature scaling.',
      explain: 'Left: the loss over two weights with raw features — the red contours are extremely thin ellipses. Gradient descent from (0, 0) drops straight onto the valley floor and then crawls along it. Right (step 1): the same data after standardisation — the contours are nearly circles and gradient descent heads straight for the minimum (+).',
      math: `Slice curvatures (eigenvalues): raw ${P8.eigSym(slRaw.H).map(f2).join(' and ')} (ratio ${S.fmt(P8.eigSym(slRaw.H)[1] / P8.eigSym(slRaw.H)[0], 0)}); standardised ${P8.eigSym(slSc.H).map(f2).join(' and ')} (ratio ${f2(P8.eigSym(slSc.H)[1] / P8.eigSym(slSc.H)[0])}). The weights mean different things in the two plots (per bedroom vs per standard deviation of bedrooms), so the minima sit at different coordinates: ${f2(slRaw.c[0])}, ${f2(slRaw.c[1])} vs ${f2(slSc.c[0])}, ${f2(slSc.c[1])}. Contour levels: loss ${SL.levels.join(', ')} above the minimum.`,
      expect: 'After 25 steps the raw path has covered only a small part of the distance to the minimum; the standardised path is there.',
      ask: 'Where have we seen the left picture before? (Chapter 56’s ravine.)',
      next: 'How to standardise.',
    },
  });

  /* 6 ─ standardisation formula */
  Deck.slide(T.formula({
    title: 'Standardisation: subtract the mean, divide by the spread',
    tex: '\\cx{z} = \\dfrac{\\cx{x} - \\mu}{\\sigma}',
    legend: [
      { tex: '\\mu', meaning: 'mean of the feature: μ = (1/n) Σ xᵢ' },
      { tex: '\\sigma^2', meaning: 'variance: mean squared distance from μ, (1/n) Σ (xᵢ − μ)²' },
      { tex: '\\sigma', meaning: 'standard deviation: √variance, in the feature’s units' },
      { tex: '\\cx{z}', meaning: 'standardised value: how many σ above or below the mean (no units)' },
    ],
    reveal: true,
    spec: {
      id: 'c59-06', objective: 'Define mean, variance, standard deviation and the standardised value z.',
      concepts: ['Mean, variance, standard deviation', 'Standardization'],
      notes: {
        objective: 'Every symbol of standardisation.',
        explain: 'Subtracting μ centres the feature on 0; dividing by σ gives it spread 1. After standardising, every feature has mean 0 and standard deviation 1, whatever its original unit.',
        math: 'We use the population variance (divide by n), as in NN.statistics. Some books divide by n − 1 (sample variance); for scaling features either works if used consistently. z is also called the z-score.',
        mistakes: 'Dividing by the variance instead of the standard deviation.',
        ask: 'What is z for a house exactly at the mean? (0.) One σ above? (1.)',
        next: 'Compute one by hand.',
      },
    },
  }));

  /* 7 ─ by hand: mean, variance, std (Layout C) */
  Deck.slide(T.derive({
    title: 'Mean, variance and spread by hand',
    intro: `The ages of four houses from stage 3: ${ages.join(', ')} years.`,
    rows: [
      { lhs: '\\mu', rhs: `\\dfrac{${ages.join(' + ')}}{4} = \\dfrac{${ages.reduce((a, b) => a + b, 0)}}{4} = ${S.fmt(hm)}`, why: 'mean' },
      { lhs: 'x - \\mu', rhs: devs.map((d) => S.fmt(d).replace('−', '-')).join(',\\; '), why: 'distances from the mean (they sum to 0)' },
      { lhs: '\\sigma^2', rhs: `\\dfrac{${devs.map((d) => `${S.fmt(d * d)}`).join(' + ')}}{4} = \\dfrac{${S.fmt(devs.reduce((s, d) => s + d * d, 0))}}{4} = ${S.fmt(hv)}`, why: 'square, then average' },
      { lhs: '\\sigma', rhs: `\\sqrt{${S.fmt(hv)}} = ${S.fmt(hs)}`, why: 'back to years' },
    ],
    result: `These four ages sit, on average, about ${S.fmt(hs)} years from their mean of ${S.fmt(hm)}.`,
    spec: {
      id: 'c59-07', objective: 'Compute the mean, variance and standard deviation of a small feature column by hand.',
      concepts: ['Mean, variance, standard deviation'],
      notes: {
        objective: 'One full hand calculation.',
        explain: `Houses ${E.hand.map((h) => h.n).join(', ')} of the 30 (chosen so the numbers stay whole). Mean 56/4 = 14. Deviations 11, −5, −7, 1. Squares 121, 25, 49, 1, total 196, average 49. Square root 7.`,
        math: 'Variance is in years² (hard to picture); the standard deviation is back in years. The deviations always sum to 0 — a useful check.',
        mistakes: 'Averaging the deviations instead of their squares (always 0); forgetting the square root.',
        expect: 'μ = 14, σ² = 49, σ = 7.',
        whiteboard: 'A number line 0–30 with the four ages, μ = 14 marked, and arrows for the deviations.',
        next: 'Turn the ages into z-scores.',
      },
    },
  }));

  /* 8 ─ z-scores table (Layout B) */
  Deck.slide({
    id: 'c59-08', type: 'numerical-example', title: 'Standardised ages',
    subtitle: `z = (age − ${S.fmt(hm)}) / ${S.fmt(hs)}`,
    objective: 'Standardise each value and check the result has mean 0 and spread 1.',
    concepts: ['Standardization'],
    html: `${thNone('c59-08')}
    <div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.3">
        <table class="data" style="width:100%">
          <tr><th style="text-align:left">House</th><th>Age${unit('years')}</th><th>age − μ</th><th>z</th></tr>
          ${E.hand.map((h, i) => `<tr data-step="${i + 1}"><td style="text-align:left">${h.n}</td><td>${h.age}</td><td>${S.fmt(devs[i])}</td><td class="c-input b">${S.fmt(HS.z('age', h.age), 3)}</td></tr>`).join('')}
        </table>
      </div>
      <div class="col">
        <p class="lead" data-step="5">Mean of z: <b>${S.fmt(St.mean(E.hand.map((h) => HS.z('age', h.age))), 3)}</b></p>
        <p class="lead" data-step="5">Spread of z: <b>${S.fmt(St.std(E.hand.map((h) => HS.z('age', h.age))), 3)}</b></p>
        <div class="statement" data-step="6" style="margin-top:24px">No units left: “1.57” means 1.57 spreads older than average.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Apply the formula four times.',
      explain: 'One house per click. 11/7 ≈ 1.571, −5/7 ≈ −0.714, −7/7 = −1, 1/7 ≈ 0.143.',
      math: 'Mean of z is exactly 0 and its std exactly 1 (up to rounding) for the data used to compute μ and σ.',
      mistakes: 'Rounding μ or σ before dividing; mixing up the sign (older than average → positive z).',
      expect: 'z = 1.571, −0.714, −1, 0.143.',
      ask: 'A house aged 28 years? (z = 2: two spreads older than these four.)',
      next: 'Standardisation versus the min–max scaling of Chapter 02.',
    },
  });

  /* 9 ─ comparison: min–max vs standardisation */
  const cmp = T.compare({
    title: 'Two ways to put features on one scale',
    cols: ['', 'Min–max (Ch 02)', 'Standardisation'],
    rows: [
      ['Formula', '(x − min) / (max − min)', '(x − μ) / σ'],
      ['Result', 'range 0 to 1', 'mean 0, spread 1'],
      ['One extreme house', 'squeezes all the others', 'shifts μ and σ only a little'],
      ['Typical use', 'bounded inputs, e.g. pixels', 'most numeric features'],
    ],
    reveal: true,
    statement: 'Both remove units. Standardisation matches what initialization assumes.',
    spec: {
      id: 'c59-09', objective: 'Compare min–max normalisation with standardisation.',
      concepts: ['Min-max normalization', 'Standardization'],
      notes: {
        objective: 'Choose a scaling method.',
        explain: 'One row per click. Min–max needs only two numbers per feature; standardisation needs μ and σ.',
        math: 'Chapter 58’s Xavier and He rules assume inputs with spread about 1 — exactly what standardisation delivers.',
        mistakes: 'Believing min–max guarantees new data stays in 0…1. A house older than any seen before gets a value above 1.',
        ask: 'One house in the data is 300 years old (a typo). Which method suffers more? (Min–max: every other house is squeezed near 0.)',
        next: 'Now measure the speed-up.',
      },
    },
  });
  Deck.slide(Object.assign(cmp, { html: `<style>[data-id="c59-09"] table.data th{text-align:left}</style>` + cmp.html }));

  /* 10 ─ experiment: feature scaling comparison (Layout D) */
  const XE = E.explore;
  const LOGY = [0, 1, 2, 3, 4];
  Deck.slide({
    id: 'c59-10', type: 'interactive-calculator', tag: 'Try it', title: 'Feature scaling comparison',
    subtitle: `Full-batch gradient descent on all four parameters, starting from 0. Best possible loss ${f2(best)}.`,
    objective: 'Compare how fast gradient descent reduces the loss with raw and with standardised features.',
    concepts: ['Effect on gradient descent', 'Standardization'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.4"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:10px"><div class="label">Loss after <span class="ep"></span> epochs</div>
          <div class="row" style="gap:24px">
            <div class="readout"><div class="small muted">raw</div><div class="v lr c-loss"></div></div>
            <div class="readout"><div class="small muted">standardised</div><div class="v ls c-loss"></div></div>
          </div></div>
        <div class="btns no-print" style="margin-top:12px;justify-content:space-between"><span class="small muted msg"></span><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, XE.epochs], y: [0, 4], box: [120, 70, 740, 380], xticks: [0, 10, 20, 30, 40, 50, 60], yticks: [], xlabel: 'epoch', ylabel: 'training loss (MSE, log scale)' });
      LOGY.forEach((e) => {
        Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(e), y2: G.sy(e), stroke: '#EEF0F3', 'stroke-width': 1.5 }, svg);
        Plot.el('text', { x: G.L - 12, y: G.sy(e) + 7, 'text-anchor': 'end', 'font-size': 22, fill: '#4B5563', text: e === 0 ? '1' : `10${e > 1 ? sup(e) : ''}` }, svg);
      });
      Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(Math.log10(best)), y2: G.sy(Math.log10(best)), stroke: Plot.C.target[0], 'stroke-width': 2, 'stroke-dasharray': '8 6' }, G.plot);
      Plot.el('text', { x: G.L + G.W - 8, y: G.sy(Math.log10(best)) + 30, 'text-anchor': 'end', 'font-size': 22, fill: Plot.C.target[0], text: `best possible ${f2(best)}` }, svg);
      Plot.legend(svg, 120, 24, [{ kind: 'line', color: Plot.C.op[0], dash: '9 6', label: 'raw features' }, { kind: 'line', color: Plot.C.pred[0], label: 'standardised features' }], 22);
      const gl = G.layer();
      const path = (h, color, dash) => Plot.el('path', { d: h.map((r, i) => `${i ? 'L' : 'M'}${G.sx(r.epoch).toFixed(1)},${G.sy(Math.log10(Math.max(r.loss, 1e-9))).toFixed(1)}`).join(''), fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-dasharray': dash || null }, gl);
      UI.controls(body.querySelector('.calc'), [
        { key: 'lrRaw', name: 'η, raw features', min: XE.raw.min, max: XE.raw.max, step: XE.raw.step, value: XE.raw.value, color: 'op', decimals: 4 },
        { key: 'lrSc', name: 'η, standardised', min: XE.scaled.min, max: XE.scaled.max, step: XE.scaled.step, value: XE.scaled.value, color: 'pred', decimals: 2 },
      ], ctx, ({ lrRaw, lrSc }) => {
        const hr = P8.linregGD(X, Y, { lr: lrRaw, epochs: XE.epochs }), hs2 = P8.linregGD(XS, Y, { lr: lrSc, epochs: XE.epochs });
        gl.innerHTML = '';
        path(hr, Plot.C.op[0], '9 6'); path(hs2, Plot.C.pred[0]);
        const lastR = hr.length > XE.epochs ? hr[XE.epochs].loss : Infinity, lastS = hs2.length > XE.epochs ? hs2[XE.epochs].loss : Infinity;
        body.querySelector('.ep').textContent = XE.epochs;
        body.querySelector('.lr').textContent = sci(lastR);
        body.querySelector('.ls').textContent = sci(lastS);
        body.querySelector('.msg').textContent = !Number.isFinite(lastR) || !Number.isFinite(lastS) ? 'A run diverged: its learning rate is above the stable limit.' : '';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Measure the speed-up yourself.',
      explain: 'Both runs fit the same linear model to the same 30 houses with full-batch gradient descent from all-zero parameters. The y-axis is logarithmic. The dashed navy line is the best loss any linear model can reach.',
      experiments: [
        `Defaults: raw η = ${E.explore.raw.value} → loss ${sci(P8.linregGD(X, Y, { lr: E.explore.raw.value, epochs: XE.epochs })[XE.epochs].loss)} after ${XE.epochs} epochs; standardised η = ${E.explore.scaled.value} → ${sci(P8.linregGD(XS, Y, { lr: E.explore.scaled.value, epochs: XE.epochs })[XE.epochs].loss)}.`,
        `Raise the raw η to 0.0014 or more: the raw run diverges (limit ≈ ${S.fmt(2 / eRaw[eRaw.length - 1], 5)}).`,
        `Standardised runs are stable up to η ≈ ${f2(2 / eSc[eSc.length - 1])}; try 0.5 and 0.9 (oscillating but converging).`,
        `Even after ${E.epochs} epochs the raw run reaches only ${f2(P8.linregGD(X, Y, { lr: E.lrRaw, epochs: E.epochs })[E.epochs].loss)} (best ${f2(best)}).`,
      ],
      math: `Elongation (largest / smallest curvature of the full problem): raw ≈ ${S.fmt(kRaw, 0)}, standardised ≈ ${f1(kSc)}.`,
      mistakes: 'Comparing the two runs at the same η: their parameters live on different scales, so each needs its own η.',
      ask: 'Why does the raw curve drop fast at first and then flatten? (The steep directions are solved quickly; the gentle direction crawls — the thin valley.)',
      next: 'One more rule: where do μ and σ come from?',
    },
  });

  /* 11 ─ fit on training data only (Layout C) */
  const TR = E.split.train, VA = E.split.validation, s6 = P8.fitScaler(TR, E.splitKeys), vh = VA[0];
  Deck.slide(T.derive({
    title: 'Fit the scaling on the training houses only',
    intro: `Stage 6 splits the sales: ${TR.length} training houses, ${VA.length} validation houses (kept aside to check the model, never trained on; Ch 68). Age statistics:`,
    rows: [
      { lhs: '\\mu_{\\text{train}}', rhs: `${f2(s6.stats.age.mean)} \\qquad \\sigma_{\\text{train}} = ${f2(s6.stats.age.std)}`, why: `computed from the ${TR.length} training houses` },
      { lhs: '\\cx{z}', rhs: `\\dfrac{${vh.age} - ${f2(s6.stats.age.mean)}}{${f2(s6.stats.age.std)}}`, why: `a validation house aged ${vh.age} years` },
      { lhs: '', rel: '\\approx', rhs: `${f2(s6.z('age', vh.age))}`, why: 'same μ and σ, never recomputed' },
    ],
    result: 'Validation, test and every future house reuse the training μ and σ.',
    spec: {
      id: 'c59-11', objective: 'Apply training-set scaling statistics to a validation example.',
      concepts: ['Standardization'],
      notes: {
        objective: 'Avoid a subtle leak of information.',
        explain: 'Scaling is part of the model. If we computed μ and σ from all houses, the validation and test houses would have influenced training: a small information leak, and an over-optimistic evaluation (Part 10). At prediction time a single new house has no "mean" of its own anyway.',
        math: `Training μ = ${f3(s6.stats.age.mean)}, σ = ${f3(s6.stats.age.std)}. With all 60 houses the values would be μ = ${f3(P8.fitScaler(TR.concat(VA, E.split.test), E.splitKeys).stats.age.mean)}, σ = ${f3(P8.fitScaler(TR.concat(VA, E.split.test), E.splitKeys).stats.age.std)}: close, but not the same. Validation z ≈ ${f3(s6.z('age', vh.age))}.`,
        mistakes: 'Re-fitting the scaler on the validation or test set; forgetting to scale new houses at prediction time; scaling the target and forgetting to undo it.',
        expect: `z ≈ ${f2(s6.z('age', vh.age))}.`,
        ask: 'A new customer’s house is 45 years old, older than any training house. What happens? (z is about 2.0: fine, z is not limited to a range.)',
        next: 'A common belief about scaling.',
      },
    },
  }));

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does scaling change what the model learns?',
    myth: 'Standardising the features gives a different, better model.',
    fact: `For a linear model the best fit is the <b>same</b>: best loss ${f2(best)} either way. Scaling changes how <b>fast</b> gradient descent gets there.`,
    why: 'The weights just change units: per bedroom becomes per standard deviation of bedrooms. In deep networks, scaling also keeps activations in a healthy range (Ch 58).',
    spec: {
      id: 'c59-12', objective: 'Recognise that feature scaling changes optimisation speed, not the best achievable linear fit.',
      notes: {
        explain: 'Belief, fact, explanation.',
        math: `Exact least squares: raw w = (${solRaw.w.map(f3).join(', ')}), b = ${f3(solRaw.b)}; standardised w = (${solSc.w.map(f3).join(', ')}), b = ${f3(solSc.b)}. Both give MSE ${f3(best)}. Check: the bedroom weight 3.106 per bedroom × σ ${f3(St.std(col('bedrooms')))} = ${f3(solRaw.w[1] * St.std(col('bedrooms')))} per standard deviation.`,
        ask: 'After standardising, can you still say "one extra bedroom adds ₹3.1 lakh"? (Yes, after converting back: divide the standardised weight by σ.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const KQ = { mu: hm, sd: hs, x: 21 };
  Deck.slide(T.check({
    question: `The training ages have mean μ = ${S.fmt(KQ.mu)} and spread σ = ${S.fmt(KQ.sd)}. A validation house is ${KQ.x} years old. What is its standardised age, and which μ and σ do you use?`,
    answer: `z = (${KQ.x} − ${S.fmt(KQ.mu)}) / ${S.fmt(KQ.sd)} = <b class="c-input">${S.fmt(P8.fitScaler(E.hand, ['age']).z('age', KQ.x))}</b><br>Use the <b>training</b> μ and σ, never the validation set’s own.`,
    spec: {
      id: 'c59-13', objective: 'Standardise a new value with training statistics.',
      notes: {
        explain: 'Quick transfer: one division, one rule.',
        expect: 'z = 1: one spread older than the average training house.',
        mistakes: 'Computing a new mean from the validation houses.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'Feature scaling vocabulary',
    rows: [
      ['the average value', 'mean', 'μ', '', 'this chapter'],
      ['typical distance from the average', 'standard deviation (spread)', 'σ', '', 'this chapter'],
      ['σ squared', 'variance', 'σ²', '', 'this chapter'],
      ['how many spreads from the mean', 'standardised value (z-score)', '\\(z = (x-\\mu)/\\sigma\\)', 'c-input', 'this chapter'],
      ['squeeze into 0…1', 'min–max normalisation', '\\(\\dfrac{x-\\min}{\\max-\\min}\\)', 'c-input', 'Chapter 02'],
    ],
    spec: {
      id: 'c59-14', objective: 'Map the chapter’s ideas to standard names and symbols.',
      notes: { explain: 'One row per click. "Normalisation" is used loosely for both methods; say which one you mean.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 59 in four takeaways',
    lines: [
      { h: 'Unequal ranges, narrow valley', d: 'big features cap η; small ones crawl', c: 'loss' },
      { h: 'z = (x − μ) / σ', d: 'mean 0, spread 1, no units', c: 'input' },
      { h: 'Round bowl, fast descent', d: 'one good η suits every weight', c: 'pred' },
      { h: 'Fit on training data only', d: 'reuse μ and σ for every other house', c: 'weight' },
    ],
    next: { num: 60, title: 'Normalization inside networks', text: 'We scaled the inputs. Can we scale the hidden activations too, layer by layer? Batch norm and layer norm.' },
    spec: {
      id: 'c59-15', objective: 'Consolidate the chapter and preview Chapter 60.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"The inputs are standardised. Will the hidden layer’s outputs still have mean 0 and spread 1 after training changes the weights?"',
        next: 'Chapter 60: normalising inside the network — batch normalisation and layer normalisation.',
      },
    },
  }));
})();
