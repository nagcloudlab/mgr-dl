/* NN.ex.p10b — worked examples for Generalization and model quality (Chapters 71–75).
   The ONE source of numbers for those slides and tests (tests/part10b.test.cjs).
   Datasets: the case-study stage 7 (10 noisy training + 10 validation houses from a gentle curve),
   Ravi's five sales (NN.data.houses5) and small hand-made worked examples (stated on each slide). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p10b = NN.ex.p10b || {};
  const P = NN.part10b, CS = NN.caseStudy;
  const st7 = CS.byId['cs7-overfit'];
  const train7 = st7.split.train, val7 = st7.split.validation;
  const memo = (f) => { let v; return () => (v === undefined ? (v = f()) : v); };

  /* shared: stage-7 data and the chart window used by Chapters 71 and 73 */
  E.stage7 = {
    train: train7, val: val7,
    xTrain: train7.map((r) => r.size), yTrain: train7.map((r) => r.price),
    xVal: val7.map((r) => r.size), yVal: val7.map((r) => r.price),
    plot: { x: [0, 32], y: [0, 80], xticks: [0, 4, 8, 12, 16, 20, 24, 28, 32], yticks: [0, 20, 40, 60, 80] },
  };

  /* ---------------- Chapter 71 — Regularization ---------------- */
  const flex = { deg: 9, centre: 16, half: 12 };          // 10 parameters: bias + 9 weights; sizes 4…28 → u in −1…1
  const fitAt = (k) => P.ridgeFit(E.stage7.xTrain, E.stage7.yTrain, k == null ? 0 : 10 ** k, flex);
  const evalFit = (f) => ({
    train: NN.loss.mse(E.stage7.yTrain, E.stage7.xTrain.map(f.predict)),
    val: NN.loss.mse(E.stage7.yVal, E.stage7.xVal.map(f.predict)), sumSq: f.sumSq,
  });
  E.ch71 = {
    flex,
    fitAt, evalFit,
    // λ = 10^k slider: k from −4 to 1 (k = −4 is almost no penalty)
    slider: { min: -4, max: 1, step: 0.25, value: -4 },
    noPenalty: evalFit(fitAt(null)),                       // λ = 0: interpolates the 10 training houses
    // validation-curve scan (k = −4 … 1 in steps of 0.25)
    scan: memo(() => Array.from({ length: 21 }, (_, i) => { const k = -4 + i * 0.25; return Object.assign({ k }, evalFit(fitAt(k))); })),
    // worked penalty: three weights, data loss 12, λ = 0.1
    penalty: { w: [3, -1, 2], dataLoss: 12, lam: 0.1 },
    // worked update: one weight
    step: { w: 5, g: 2, eta: 0.1, lam: 0.1 },
    // shrinking under the penalty alone
    shrink: { w0: 1, eta: 0.5, lam: 0.1, steps: 20 },
    // knowledge check
    check: { w: [4, -2], dataLoss: 10, lam: 0.5 },
  };
  E.ch71.penalty.L2 = P.penalty(E.ch71.penalty.w, 'L2', E.ch71.penalty.lam);
  E.ch71.penalty.L1 = P.penalty(E.ch71.penalty.w, 'L1', E.ch71.penalty.lam);
  { const s = E.ch71.step;
    s.plain = P.regStep([s.w], [s.g], s.eta, 0, null)[0];
    s.l2grad = P.penaltyGrad([s.w], 'L2', s.lam)[0]; s.L2 = P.regStep([s.w], [s.g], s.eta, s.lam, 'L2')[0];
    s.l1grad = P.penaltyGrad([s.w], 'L1', s.lam)[0]; s.L1 = P.regStep([s.w], [s.g], s.eta, s.lam, 'L1')[0];
    s.decay = 1 - 2 * s.eta * s.lam; }
  { const s = E.ch71.shrink; s.L2 = P.shrinkPath(s.w0, s.eta, s.lam, s.steps, 'L2'); s.L1 = P.shrinkPath(s.w0, s.eta, s.lam, s.steps, 'L1'); }
  { const c = E.ch71.check; c.L2 = P.penalty(c.w, 'L2', c.lam); c.total = c.dataLoss + c.L2; }

  /* ---------------- Chapter 72 — Dropout ---------------- */
  E.ch72 = {
    a: [2, 1, 3, 0.5, 1.5, 2],                              // six hidden activations for one house
    p: 0.5, seed: 6,
    seeds: [6, 7, 28, 34, 47],                                // five training steps, five different masks
    average: { draws: 2000, seed0: 1000 },
  };
  { const d = E.ch72; d.sum = d.a.reduce((s, v) => s + v, 0);
    d.mask = P.dropoutMask(d.a.length, d.p, d.seed); d.scaled = P.dropoutApply(d.a, d.mask, d.p); d.scaledSum = d.scaled.reduce((s, v) => s + v, 0);
    d.masks = d.seeds.map((s) => P.dropoutMask(d.a.length, d.p, s));
    d.stepSums = d.masks.map((m) => P.dropoutApply(d.a, m, d.p).reduce((s, v) => s + v, 0));
    d.meanOf = (p, draws) => { let t = 0; for (let k = 0; k < draws; k++) t += P.dropoutApply(d.a, P.dropoutMask(d.a.length, p, d.average.seed0 + k), p).reduce((s, v) => s + v, 0); return t / draws; };
    d.check = { a: [4, 6], mask: [1, 0], p: 0.2 }; d.check.out = P.dropoutApply(d.check.a, d.check.mask, d.check.p); }

  /* ---------------- Chapter 73 — Early stopping ---------------- */
  E.ch73 = {
    cfg: { train: train7.map((r) => ({ x: r.size, y: r.price })), val: val7.map((r) => ({ x: r.size, y: r.price })),
      H: 16, lr: 0.003, epochs: 500, seed: 7, initScale: 3, xc: 16, xs: 12, yc: 45, ys: 10 },
    patience: { min: 1, max: 100, value: 20 },
    plot: { x: [0, 500], y: [0, 60], xticks: [0, 100, 200, 300, 400, 500], yticks: [0, 10, 20, 30, 40, 50, 60] },
  };
  E.ch73.run = memo(() => P.trainRun(E.ch73.cfg));
  E.ch73.best = memo(() => P.earlyStop(E.ch73.run().val, E.ch73.patience.value));
  // knowledge check: a short validation history (hand-made)
  E.ch73.check = { val: [30, 25, 22, 21, 23, 22.5, 24, 26], patience: 3 };
  E.ch73.check.result = P.earlyStop(E.ch73.check.val, E.ch73.check.patience);

  /* ---------------- Chapter 74 — Evaluating predictions ---------------- */
  E.ch74 = {
    // five test houses (hand-made worked example; mean price 50 keeps R² mental)
    reg: { y: [30, 42, 50, 58, 70], yhat: [32, 38, 51, 61, 68] },
    // "Will it sell within 30 days?": 12 test houses, model scores and true outcomes (synthetic)
    cls: {
      scores: [0.95, 0.9, 0.8, 0.75, 0.7, 0.6, 0.55, 0.45, 0.4, 0.3, 0.2, 0.1],
      labels: [1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0],
      threshold: 0.5,
    },
  };
  E.ch74.reg.m = P.regressionMetrics(E.ch74.reg.y, E.ch74.reg.yhat);
  { const c = E.ch74.cls; c.cm = P.confusion(c.labels, c.scores, c.threshold); c.m = P.classMetrics(c.cm);
    c.roc = P.roc(c.labels, c.scores); c.auc = P.auc(c.roc); c.pairs = P.aucPairs(c.labels, c.scores); }
  // a rare-event set: 95 of 100 houses do not sell; "always no" is 95 % accurate and useless
  E.ch74.rare = { n: 100, pos: 5 };
  E.ch74.rare.cm = { tp: 0, fp: 0, fn: E.ch74.rare.pos, tn: E.ch74.rare.n - E.ch74.rare.pos };
  E.ch74.rare.m = P.classMetrics(E.ch74.rare.cm);
  // knowledge check: a confusion matrix from another model (100 houses)
  E.ch74.check = { cm: { tp: 8, fp: 2, fn: 4, tn: 86 } };
  E.ch74.check.m = P.classMetrics(E.ch74.check.cm);
  // regression experiment: move the prediction for house 5 (true price 70)
  E.ch74.slider = { index: 4, min: 40, max: 100, step: 1 };
  E.ch74.regWith = (v) => { const yh = E.ch74.reg.yhat.slice(); yh[E.ch74.slider.index] = v; return P.regressionMetrics(E.ch74.reg.y, yh); };

  /* ---------------- Chapter 75 — Diagnosing learning problems ---------------- */
  const H5 = NN.data.houses5;
  E.ch75 = {
    epochs: 60,
    rates: { tooHigh: 0.0037, tooLow: 0.0001, good: 0.0035 },   // good = the largest rate that is still stable on raw sizes
    slider: { min: 0.0001, max: 0.004, step: 0.0001, value: 0.0035 },
  };
  E.ch75.lin = (lr, epochs) => P.gdLinear(H5.X, H5.Y, { lr, epochs: epochs == null ? E.ch75.epochs : epochs, cap: 1e5 });
  // standardized size: x' = (x − 15)/√50 (population std of 5,10,15,20,25)
  { const s = NN.statistics.standardize(H5.X); E.ch75.scaled = { X: s.values, mean: s.mean, std: s.std, lr: 0.3 }; }
  E.ch75.linScaled = (lr, epochs) => P.gdLinear(E.ch75.scaled.X, H5.Y, { lr, epochs: epochs == null ? E.ch75.epochs : epochs, cap: 1e5 });
  // dead ReLU: every hidden pre-activation negative for every house → zero gradient to the hidden layer
  E.ch75.dead = {
    X: H5.X.map((x) => [x / 10]), Y: H5.Y.map((y) => [y / 10]), lr: 0.05,
    net: { layers: [{ W: [[-1, -2]], b: [-1, -0.5], act: 'relu' }, { W: [[1], [1]], b: [0], act: 'identity' }] },
  };
  // wrong output activation: a sigmoid output can never exceed 1, but prices (in ₹10 lakh) run from 2 to 6
  E.ch75.sigmoidOut = {
    X: E.ch75.dead.X, Y: E.ch75.dead.Y, lr: 0.5,
    net: { layers: [{ W: [[0.5]], b: [0], act: 'sigmoid' }] },
  };
  // underfitting: a straight line (one linear neuron) on the curved stage-4 data (distance → price);
  // every third house is held out for validation; distance standardized with the training mean and spread
  { const rows = CS.byId['cs4-nonlinear'].rows, tr = rows.filter((_, i) => i % 3 !== 0), va = rows.filter((_, i) => i % 3 === 0);
    const st = NN.statistics.standardize(tr.map((r) => r.distance));
    const z = (d) => (d - st.mean) / st.std;
    E.ch75.underfit = { train: tr, val: va, mean: st.mean, std: st.std, lr: 0.1,
      run: memo(() => { const xs = tr.map((r) => z(r.distance)), ys = tr.map((r) => r.price), xv = va.map((r) => z(r.distance)), yv = va.map((r) => r.price);
        let w = 0, b = 0; const T = [], Vl = [];
        for (let e = 0; e <= E.ch75.epochs; e++) {
          T.push(NN.loss.mse(ys, xs.map((x) => w * x + b))); Vl.push(NN.loss.mse(yv, xv.map((x) => w * x + b)));
          const d = NN.loss.dmse(ys, xs.map((x) => w * x + b)); w -= 0.1 * d.reduce((s2, v, i) => s2 + v * xs[i], 0); b -= 0.1 * d.reduce((s2, v) => s2 + v, 0);
        }
        return { train: T, val: Vl, w, b }; }) }; }
  // vanishing gradients: the sigmoid's largest slope is σ′(0) = 0.25; a chain of L sigmoid layers multiplies L of them
  E.ch75.vanish = { d: NN.activation.sigmoid.df(0), layers: [1, 2, 3, 5, 10, 20] };
  E.ch75.vanish.products = E.ch75.vanish.layers.map((L) => E.ch75.vanish.d ** L);
  E.ch75.curves = memo(() => ({
    tooHigh: E.ch75.lin(E.ch75.rates.tooHigh).loss,
    tooLow: E.ch75.lin(E.ch75.rates.tooLow).loss,
    good: E.ch75.lin(E.ch75.rates.good).loss,
    scaled: E.ch75.linScaled(E.ch75.scaled.lr).loss,
    dead: P.gdNetwork(E.ch75.dead.net, E.ch75.dead.X, E.ch75.dead.Y, E.ch75.dead.lr, E.ch75.epochs).loss,
    sigmoid: P.gdNetwork(E.ch75.sigmoidOut.net, E.ch75.sigmoidOut.X, E.ch75.sigmoidOut.Y, E.ch75.sigmoidOut.lr, E.ch75.epochs).loss,
  }));

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
