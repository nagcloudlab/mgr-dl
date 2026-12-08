/* NN.ex.p10 — worked examples for Part 10, Chapters 68–70 (Generalization and model quality, first half).
   The ONE source of numbers for those slides and tests/part10.test.cjs. All data are synthetic case-study stages
   (NN.caseStudy) or seeded resamples of them (NN.caseStudy.rng) — no other chapter's examples are used.
   Reduction of every MSE here: mean over the rows of the set it is computed on.                              */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p10 = NN.ex.p10 || {};
  if (!NN.caseStudy || !NN.part09 || !NN.part10 || !NN.loss) { if (typeof module !== 'undefined' && module.exports) module.exports = E; return; }
  const CS = NN.caseStudy, P9 = NN.part09, P = NN.part10, Lo = NN.loss;

  /* ---------------- Chapter 68 — Training, validation and testing (stage 6) ---------------- */
  {
    const st = CS.byId['cs6-split'], tr = st.split.train, va = st.split.validation, te = st.split.test;
    const mse = (f, rows) => Lo.mse(rows.map((r) => r.price), rows.map(f));
    const affine = (id, name, keys) => {
      const m = P9.fitAffine(tr, keys), f = (r) => P9.predictAffine(m, r);
      return { id, name, keys, model: m, predict: f, train: mse(f, tr), validation: mse(f, va), test: mse(f, te) };
    };
    // memoriser: looks up a house it has seen (by id); for an unseen house, copies the price of the closest size
    const seen = new Map(tr.map((r) => [r.id, r.price]));
    const memo = (r) => (seen.has(r.id) ? seen.get(r.id) : P.nearest(tr, r.size));
    const models = [
      affine('A', 'Size only', ['size']),
      affine('B', 'Size + bedrooms', ['size', 'bedrooms']),
      affine('C', 'Size + bedrooms + age', ['size', 'bedrooms', 'age']),
      { id: 'M', name: 'Memoriser', keys: [], predict: memo, train: mse(memo, tr), validation: mse(memo, va), test: mse(memo, te) },
    ];
    const chosen = models.reduce((b, m) => (m.validation < b.validation ? m : b));
    const probe = va[0];
    E.ch68 = {
      stage: st, train: tr, validation: va, test: te, counts: [tr.length, va.length, te.length], note: st.splitNote,
      models, chosen,
      probe: { row: probe, preds: models.map((m) => m.predict(probe)) },
      // leakage: scaling statistics must come from the training rows only
      leak: { train: P.columnStats(tr, 'size'), all: P.columnStats(st.rows, 'size') },
      // how a model is chosen by test error instead: the reported number is the smallest of several noisy numbers
      testPicked: models.reduce((b, m) => (m.test < b.test ? m : b)),
    };
  }

  /* ---------------- Chapter 69 — Underfitting and overfitting (stage 7) ---------------- */
  {
    const st = CS.byId['cs7-overfit'], tr = st.split.train, va = st.split.validation;
    const degrees = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const sweep = P.capacitySweep(tr, va, degrees);
    const best = sweep.reduce((b, r) => (r.validation < b.validation ? r : b));
    const truthMse = (rows) => Lo.mse(rows.map((r) => r.price), rows.map((r) => st.truthFn(r.size)));
    const pick = (d) => sweep[d];
    E.ch69 = {
      stage: st, train: tr, validation: va, degrees, sweep, best,
      shown: [0, 1, 2, 9].map(pick),                        // the three regimes + the interpolating extreme
      truth: { train: truthMse(tr), validation: truthMse(va) },
      plot: { x: [0, 32], y: [0, 80], xticks: [0, 4, 8, 12, 16, 20, 24, 28, 32], yticks: [0, 20, 40, 60, 80] },
      // one validation house by hand for degrees 1 and 9
      probe: { row: va[9], d1: pick(1).model.predict(va[9].size), d2: pick(2).model.predict(va[9].size), d9: pick(9).model.predict(va[9].size) },
    };
  }

  /* ---------------- Chapter 70 — Bias and variance (seeded resamples of stage 7) ---------------- */
  {
    const st = CS.byId['cs7-overfit'], xs = st.split.train.map((r) => r.size), f = st.truthFn;
    const sigma = st.noise, S = 200, seed0 = 7100, x0 = 16;
    const grid = Array.from({ length: 23 }, (_, i) => 5 + i);            // sizes 5 … 27, inside the training range
    const sets = Array.from({ length: S }, (_, s) => { const R = CS.rng(seed0 + s); return xs.map((x) => f(x) + sigma * R.normal()); });
    const degrees = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const table = degrees.map((d) => {
      const models = sets.map((ys) => P.polyFit(xs, ys, d));
      const bv = P.biasVariance(models.map((m) => grid.map(m.predict)), grid, f, sigma * sigma);
      const at = P.biasVariance(models.map((m) => [m.predict(x0)]), [x0], f, sigma * sigma);
      return { degree: d, params: d + 1, bias2: bv.bias2, variance: bv.variance, mse: bv.mse, expected: bv.expected, points: bv.points, at: at.points[0], models: models.slice(0, 20) };
    });
    const best = table.reduce((b, r) => (r.expected < b.expected ? r : b));
    // manual calculation: 4 training sets, degree 0 (predict the mean price) at x0 = 16
    const four = table[0].models.slice(0, 4).map((m) => m.predict(x0));
    const fourBv = P.biasVariance(four.map((v) => [v]), [x0], f).points[0];
    E.ch70 = {
      xs, sigma, noiseVar: sigma * sigma, S, seed0, x0, grid, degrees, table, best, truthAt: f(x0), truth: f,
      first: sets[0], four, fourBv,
      plot: { x: [0, 32], y: [0, 80], xticks: [0, 4, 8, 12, 16, 20, 24, 28, 32], yticks: [0, 20, 40, 60, 80] },
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
