/* NN.part10 — extra mathematics needed only by Part 10 (Generalization and model quality, Chapters 68–70).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part10.test.cjs.
   Least squares comes from NN.part09.lstsq (Householder QR).                                               */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate;
  const M = NN.part10 = NN.part10 || {};

  /** polynomial in a rescaled input u = (x − center)/scale, so high degrees stay well conditioned */
  M.polyRow = (x, degree, center, scale) => { const u = (x - center) / scale; return Array.from({ length: degree + 1 }, (_, k) => u ** k); };

  /** least-squares polynomial of the given degree (degree + 1 parameters).
      Returns { degree, params, coef, predict(x) }. Needs at least degree + 1 points. */
  M.polyFit = function (xs, ys, degree, { center = 16, scale = 12 } = {}) {
    const W = 'part10.polyFit';
    V().vector(W, 'x', xs); V().vector(W, 'y', ys, xs.length);
    if (!Number.isInteger(degree) || degree < 0) V().fail(W, `degree must be a non-negative integer (got ${degree})`);
    if (xs.length < degree + 1) V().fail(W, `degree ${degree} needs at least ${degree + 1} points (got ${xs.length})`);
    V().positive(W, 'scale', scale); V().number(W, 'center', center);
    const coef = NN.part09.lstsq(xs.map((x) => M.polyRow(x, degree, center, scale)), ys);
    const predict = (x) => M.polyRow(x, degree, center, scale).reduce((s, v, k) => s + v * coef[k], 0);
    return { degree, params: degree + 1, coef, center, scale, predict };
  };

  /** MSE of a fitted model on rows {size, price} (reduction: mean over the n rows) */
  M.mseOn = function (model, rows, xKey = 'size', yKey = 'price') {
    if (!Array.isArray(rows) || !rows.length) V().fail('part10.mseOn', 'rows must be a non-empty array');
    return NN.loss.mse(rows.map((r) => r[yKey]), rows.map((r) => model.predict(r[xKey])));
  };

  /** train and validation MSE for every degree in `degrees` */
  M.capacitySweep = function (train, validation, degrees, opts) {
    return degrees.map((d) => { const m = M.polyFit(train.map((r) => r.size), train.map((r) => r.price), d, opts); return { degree: d, params: d + 1, model: m, train: M.mseOn(m, train), validation: M.mseOn(m, validation) }; });
  };

  /** "memoriser": predicts the price of the most similar past sale by one feature (1-nearest neighbour) */
  M.nearest = function (train, x, key = 'size', yKey = 'price') {
    if (!Array.isArray(train) || !train.length) V().fail('part10.nearest', 'train must be a non-empty array');
    V().number('part10.nearest', 'x', x);
    let best = train[0];
    train.forEach((r) => { if (Math.abs(r[key] - x) < Math.abs(best[key] - x)) best = r; });
    return best[yKey];
  };

  /** column statistics used for scaling: computed on the rows given (train only, to avoid leakage) */
  M.columnStats = function (rows, key) {
    if (!Array.isArray(rows) || !rows.length) V().fail('part10.columnStats', 'rows must be a non-empty array');
    const v = rows.map((r) => V().number('part10.columnStats', key, r[key]));
    return { mean: NN.statistics.mean(v), std: NN.statistics.std(v), min: Math.min(...v), max: Math.max(...v) };
  };

  /** Bias–variance at the inputs `grid`, from models fitted on many training sets.
      preds[s][g] = prediction of model s at grid point g; truth(x) = the noise-free rule.
      For each point:  mean  f̄ = (1/S) Σ_s f̂_s ;  bias = f̄ − f ;  variance = (1/S) Σ_s (f̂_s − f̄)² ;
      mse = (1/S) Σ_s (f̂_s − f)² = bias² + variance  (an exact identity for these averages).
      Expected error on a NEW noisy price adds the noise variance σ².                           */
  M.biasVariance = function (preds, grid, truth, noiseVar = 0) {
    const W = 'part10.biasVariance';
    V().vector(W, 'grid', grid);
    V().matrix(W, 'preds', preds, null, grid.length);
    if (typeof truth !== 'function') V().fail(W, 'truth must be a function');
    V().number(W, 'noise variance', noiseVar); if (noiseVar < 0) V().fail(W, 'noise variance must be ≥ 0');
    const S = preds.length;
    const points = grid.map((x, g) => {
      const f = truth(x), col = preds.map((p) => p[g]);
      const mean = col.reduce((s, v) => s + v, 0) / S;
      const variance = col.reduce((s, v) => s + (v - mean) ** 2, 0) / S;
      const mse = col.reduce((s, v) => s + (v - f) ** 2, 0) / S;
      return { x, f, mean, bias: mean - f, bias2: (mean - f) ** 2, variance, mse, expected: mse + noiseVar };
    });
    const avg = (k) => points.reduce((s, p) => s + p[k], 0) / points.length;
    return { points, bias2: avg('bias2'), variance: avg('variance'), mse: avg('mse'), expected: avg('mse') + noiseVar, noise: noiseVar };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
