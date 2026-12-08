/* NN.part03 — extra mathematics needed only by Part 3 (Measuring mistakes).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part03.test.cjs.
   Model throughout: one input, identity output, ŷ = w·x + b. Losses come from NN.loss (never re-implemented). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part03 = NN.part03 || {};
  const V = () => NN.validate;
  const data = (where, X, Y) => { V().vector(where, 'x', X); V().vector(where, 'y', Y); V().sameLength(where, X, Y, 'x', 'y'); };
  const LOSSES = ['sae', 'sse', 'mae', 'mse', 'rmse'];

  /** predictions ŷᵢ = w·xᵢ + b */
  M.predict = function (w, b, X) {
    V().number('part03.predict', 'w', w); V().number('part03.predict', 'b', b); V().vector('part03.predict', 'x', X);
    return X.map((x) => w * x + b);
  };

  /** everything a slide needs for one (w, b): predictions, residuals r = y − ŷ, |r|, r² and all five losses */
  M.evaluate = function (w, b, X, Y) {
    data('part03.evaluate', X, Y);
    const yhat = M.predict(w, b, X), r = NN.loss.residuals(Y, yhat), L = NN.loss;
    return {
      w, b, yhat, r, abs: r.map(Math.abs), sq: r.map((v) => v * v), sumR: r.reduce((s, v) => s + v, 0),
      sae: L.sae(Y, yhat), sse: L.sse(Y, yhat), mae: L.mae(Y, yhat), mse: L.mse(Y, yhat), rmse: L.rmse(Y, yhat),
    };
  };

  /** one named loss of the line (w, b) on the data */
  M.loss = function (w, b, X, Y, name = 'mse') {
    if (!LOSSES.includes(name)) V().fail('part03.loss', `unknown loss "${name}" (use ${LOSSES.join(', ')})`);
    return M.evaluate(w, b, X, Y)[name];
  };

  /** grid search: loss at every (w, b) of ws × bs. rows follow ws, columns follow bs. */
  M.grid = function (ws, bs, X, Y, name = 'mse') {
    V().vector('part03.grid', 'ws', ws); V().vector('part03.grid', 'bs', bs);
    const values = ws.map((w) => bs.map((b) => M.loss(w, b, X, Y, name)));
    let best = { w: ws[0], b: bs[0], loss: Infinity, i: 0, j: 0 };
    values.forEach((row, i) => row.forEach((v, j) => { if (v < best.loss - 1e-12) best = { w: ws[i], b: bs[j], loss: v, i, j }; }));
    return { ws, bs, values, best, evaluations: ws.length * bs.length };
  };

  /** k evenly spaced values from lo to hi (inclusive) */
  M.linspace = function (lo, hi, k) {
    V().number('part03.linspace', 'lo', lo); V().number('part03.linspace', 'hi', hi);
    if (!Number.isInteger(k) || k < 2) V().fail('part03.linspace', `k must be an integer ≥ 2 (got ${k})`);
    return Array.from({ length: k }, (_, i) => lo + (hi - lo) * i / (k - 1));
  };

  /** grid-search cost: k values per parameter, p parameters → k^p loss evaluations */
  M.searchCost = function (k, p) {
    [['values per parameter', k], ['number of parameters', p]].forEach(([nm, v]) => { if (!Number.isInteger(v) || v < 1) V().fail('part03.searchCost', `${nm} must be a positive integer (got ${v})`); });
    return k ** p;
  };

  /** least-squares line: the exact minimum of the MSE. w* = cov(x, y) / var(x), b* = ȳ − w* x̄ */
  M.leastSquares = function (X, Y) {
    data('part03.leastSquares', X, Y);
    const n = X.length, mx = X.reduce((s, v) => s + v, 0) / n, my = Y.reduce((s, v) => s + v, 0) / n;
    let sxy = 0, sxx = 0;
    X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) ** 2; });
    if (sxx === 0) V().fail('part03.leastSquares', 'all x values are equal: the slope is not determined');
    const w = sxy / sxx, b = my - w * mx;
    return { w, b, loss: M.loss(w, b, X, Y, 'mse') };
  };

  /** The MSE of a line is a quadratic bowl in (w, b):
        L(w, b) = L* + A·dw² + 2B·dw·db + C·db²,  dw = w − w*, db = b − b*,
        A = mean(x²), B = mean(x), C = 1.
      Returns the bowl so contours can be drawn exactly. */
  M.bowl = function (X, Y) {
    const ls = M.leastSquares(X, Y), n = X.length;
    return { w: ls.w, b: ls.b, min: ls.loss, A: X.reduce((s, v) => s + v * v, 0) / n, B: X.reduce((s, v) => s + v, 0) / n, C: 1 };
  };

  /** exact contour L(w, b) = level of the bowl: an ellipse, returned as m + 1 points (closed) */
  M.contour = function (bowl, level, m = 180) {
    V().number('part03.contour', 'level', level);
    const k = level - bowl.min;
    if (k <= 0) return [];
    // parametrise the quadratic form A dw² + 2B dw db + C db² = k by its eigen-decomposition
    const { A, B, C } = bowl, tr = A + C, det = A * C - B * B;
    if (det <= 0) V().fail('part03.contour', 'the bowl is not strictly convex (all x equal?)');
    const disc = Math.sqrt(Math.max(0, tr * tr / 4 - det)), l1 = tr / 2 + disc, l2 = tr / 2 - disc;
    let v1 = Math.abs(B) > 1e-12 ? [l1 - C, B] : (A >= C ? [1, 0] : [0, 1]);
    const nv = Math.hypot(v1[0], v1[1]); v1 = [v1[0] / nv, v1[1] / nv];
    const v2 = [-v1[1], v1[0]], a1 = Math.sqrt(k / l1), a2 = Math.sqrt(k / l2);
    return Array.from({ length: m + 1 }, (_, i) => {
      const t = 2 * Math.PI * i / m, c = a1 * Math.cos(t), s = a2 * Math.sin(t);
      return [bowl.w + c * v1[0] + s * v2[0], bowl.b + c * v1[1] + s * v2[1]];
    });
  };

  /** "Try the four neighbours" descent (no calculus): from (w, b) evaluate (w ± dw, b) and (w, b ± db),
      move to the lowest if it is lower, otherwise halve both steps. Each record is one operation. */
  M.neighbourSearch = function (X, Y, start, steps, maxOps = 40, stopBelow = 0) {
    data('part03.neighbourSearch', X, Y);
    let { w, b } = start, { dw, db } = steps, L = M.loss(w, b, X, Y);
    const ops = [{ kind: 'start', w, b, loss: L, dw, db, evaluations: 1 }];
    let ev = 1;
    for (let t = 0; t < maxOps && L > stopBelow; t++) {
      const nb = [[w + dw, b], [w - dw, b], [w, b + db], [w, b - db]].map(([a, c]) => ({ w: a, b: c, loss: M.loss(a, c, X, Y) }));
      ev += 4;
      const best = nb.reduce((p, q) => (q.loss < p.loss - 1e-12 ? q : p));
      if (best.loss < L - 1e-12) { w = best.w; b = best.b; L = best.loss; ops.push({ kind: 'move', w, b, loss: L, dw, db, evaluations: ev }); }
      else { dw /= 2; db /= 2; ops.push({ kind: 'halve', w, b, loss: L, dw, db, evaluations: ev }); }
    }
    return ops;
  };

  /** "One knob at a time": best w on a list with b fixed, then best b on a list with that w fixed */
  M.oneKnob = function (X, Y, ws, bFixed, bs) {
    const gw = M.grid(ws, [bFixed], X, Y), w = gw.best.w;
    const gb = M.grid([w], bs, X, Y);
    return { w, afterW: gw.best.loss, b: gb.best.b, afterB: gb.best.loss };
  };

  /** ILLUSTRATIVE landscape (not a house-price loss): a global minimum, a local minimum, and flat outer regions.
      g(w) = 6 − 4·exp(−(w − 2)²/0.8) − 2.5·exp(−(w − 7)²/1.2) */
  M.bumpy = (w) => { V().number('part03.bumpy', 'w', w); return 6 - 4 * Math.exp(-((w - 2) ** 2) / 0.8) - 2.5 * Math.exp(-((w - 7) ** 2) / 1.2); };
  /** ILLUSTRATIVE saddle s(u, v) = u² − v²: a minimum along u, a maximum along v */
  M.saddle = (u, v) => { V().number('part03.saddle', 'u', u); V().number('part03.saddle', 'v', v); return u * u - v * v; };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
