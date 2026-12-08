/* NN.part04 — extra mathematics needed only by Part 4 (How a neuron learns).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part04.test.cjs.

   Contents
     lsFit(X, Y)                 least-squares line (the exact minimum of the MSE of ŷ = wx + b)
     mseQuadratic(X, Y)          the MSE as an exact quadratic bowl around its minimum
     contour(X, Y, level, n)     points of the MSE level set L(w, b) = level (an exact ellipse)
     batchSizes(n, B)            sizes of the batches in one epoch (the last one may be smaller)
     stepsPerEpoch(n, B)         ⌈n / B⌉ parameter updates per epoch
     totalUpdates(n, B, E)       E · ⌈n / B⌉
     epochOrder(n, seed, epoch)  the sample order used in one epoch (seeded shuffle; seed null = in order)
     runGD(o)                    batch / mini-batch / stochastic gradient descent on ŷ = wx + b with MSE,
                                 returning every update (gradients from NN.gradient.linear, steps from NN.optimizer.sgd)
     rateBehaviour(lr)           for L(w) = (w − c)²: the factor 1 − 2η and what it does
     zoomView(f, x0, width, n)   a window of the given width centred on x0: how far the curve bends away from the
                                 straight line through the window's two ends (as a share of the window height)   */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part04 = NN.part04 || {};
  const V = () => NN.validate;
  const posInt = (where, name, v) => { if (!Number.isInteger(v) || v < 1) V().fail(where, `${name} must be a positive integer (got ${v})`); return v; };
  const data = (where, X, Y) => { V().vector(where, 'X', X); V().vector(where, 'Y', Y); V().sameLength(where, X, Y, 'X', 'Y'); };
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

  /** least-squares line for one feature: w = cov(x, y) / var(x), b = ȳ − w x̄ (population moments) */
  M.lsFit = function (X, Y) {
    data('part04.lsFit', X, Y);
    const mx = mean(X), my = mean(Y);
    const vx = mean(X.map((x) => (x - mx) ** 2));
    if (!(vx > 0)) V().fail('part04.lsFit', 'all x values are equal, so the line is not unique');
    const w = mean(X.map((x, i) => (x - mx) * (Y[i] - my))) / vx, b = my - w * mx;
    return { w, b, loss: NN.loss.mse(Y, X.map((x) => w * x + b)) };
  };

  /** L(w, b) = L* + A(w − w*)² + 2B(w − w*)(b − b*) + C(b − b*)²  with A = mean x², B = mean x, C = 1 */
  M.mseQuadratic = function (X, Y) {
    const f = M.lsFit(X, Y);
    return { A: mean(X.map((x) => x * x)), B: mean(X), C: 1, w: f.w, b: f.b, minLoss: f.loss };
  };

  /** n + 1 points (closed) of the level set L(w, b) = level. Exact: completing the square gives
      L − L* = C(v + (B/C)u)² + (A − B²/C)u²  with u = w − w*, v = b − b*. Empty when level < L*. */
  M.contour = function (X, Y, level, n = 180) {
    V().number('part04.contour', 'level', level); posInt('part04.contour', 'n', n);
    const q = M.mseQuadratic(X, Y), d = level - q.minLoss;
    if (d < 0) return [];
    const k = q.A - q.B * q.B / q.C;
    if (!(k > 0)) V().fail('part04.contour', 'the MSE bowl is degenerate (all x equal)');
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = 2 * Math.PI * i / n, u = Math.sqrt(d / k) * Math.cos(t), v = Math.sqrt(d / q.C) * Math.sin(t) - (q.B / q.C) * u;
      return { w: q.w + u, b: q.b + v };
    });
  };

  /** sizes of the batches in one epoch, in order: ⌊n/B⌋ full batches, then the remainder if any */
  M.batchSizes = function (n, B) {
    posInt('part04.batchSizes', 'dataset size n', n); posInt('part04.batchSizes', 'batch size B', B);
    if (B > n) V().fail('part04.batchSizes', `batch size ${B} is larger than the dataset (${n})`);
    const full = Math.floor(n / B), rest = n - full * B;
    return Array(full).fill(B).concat(rest ? [rest] : []);
  };
  M.stepsPerEpoch = (n, B) => M.batchSizes(n, B).length;
  M.totalUpdates = (n, B, E) => { posInt('part04.totalUpdates', 'epochs E', E); return E * M.stepsPerEpoch(n, B); };

  /** order in which the n samples are visited in epoch e (0-based). seed null → 0, 1, …, n − 1 every epoch. */
  M.epochOrder = function (n, seed, epoch = 0) {
    posInt('part04.epochOrder', 'n', n);
    if (!Number.isInteger(epoch) || epoch < 0) V().fail('part04.epochOrder', `epoch must be a non-negative integer (got ${epoch})`);
    const idx = Array.from({ length: n }, (_, i) => i);
    if (seed == null) return idx;
    V().number('part04.epochOrder', 'seed', seed);
    return NN.caseStudy.rng(seed * 1009 + epoch).shuffle(idx);
  };

  /** Gradient descent on ŷ = wx + b with MSE. Each update uses ONE batch:
        g = NN.gradient.linear(w, b, X_batch, Y_batch)  (mean over the batch)
        (w, b) ← (w, b) − η (g.dw, g.db)               (NN.optimizer.sgd)
      Returns rows[0] = start, then one row per update: { update, epoch, batch: [indices], w, b, dw, db, loss }
      where dw, db are the gradients used for that update and loss is the MSE on the WHOLE dataset after it. */
  M.runGD = function (o) {
    const where = 'part04.runGD';
    data(where, o.X, o.Y);
    V().number(where, 'w', o.w); V().number(where, 'b', o.b); V().positive(where, 'learning rate', o.lr);
    const n = o.X.length, B = o.batchSize == null ? n : o.batchSize, E = o.epochs == null ? 1 : o.epochs;
    const sizes = M.batchSizes(n, B); posInt(where, 'epochs', E);
    const opt = NN.optimizer.sgd({ lr: o.lr });
    const full = (w, b) => NN.gradient.linear(w, b, o.X, o.Y).loss;
    let w = o.w, b = o.b, u = 0;
    const rows = [{ update: 0, epoch: 0, batch: [], w, b, dw: null, db: null, loss: full(w, b) }];
    for (let e = 1; e <= E; e++) {
      const order = M.epochOrder(n, o.seed == null ? null : o.seed, e - 1);
      let at = 0;
      sizes.forEach((s) => {
        const idx = order.slice(at, at + s); at += s;
        const g = NN.gradient.linear(w, b, idx.map((i) => o.X[i]), idx.map((i) => o.Y[i]));
        [w, b] = opt.step([w, b], [g.dw, g.db]);
        rows.push({ update: ++u, epoch: e, batch: idx, w, b, dw: g.dw, db: g.db, loss: full(w, b) });
      });
    }
    return rows;
  };

  /** For L(w) = (w − c)², one step gives w_new − c = (1 − 2η)(w − c). The factor decides everything. */
  M.rateBehaviour = function (lr) {
    V().number('part04.rateBehaviour', 'learning rate', lr);
    if (lr < 0) V().fail('part04.rateBehaviour', `learning rate must be ≥ 0 (got ${lr})`);
    const r = 1 - 2 * lr, eps = 1e-12;
    const kind = Math.abs(r - 1) < eps ? 'stuck' : Math.abs(r) < eps ? 'one-step' : r > 0 ? 'converges'
      : r > -1 + eps ? 'zigzag-converges' : Math.abs(r + 1) < eps ? 'oscillates' : 'diverges';
    return { factor: r, kind };
  };

  /** Zoom window [x0 − width/2, x0 + width/2] on a smooth curve f. The straight line through the two ends is compared
      with the curve at n + 1 sample points: gap = the largest vertical distance, bend = gap / (height of the window),
      where the height is the range of f over the window. A smaller bend means the curve looks straighter. */
  M.zoomView = function (f, x0, width, n = 400) {
    const where = 'part04.zoomView';
    if (typeof f !== 'function') V().fail(where, 'f must be a function');
    V().number(where, 'x0', x0); V().positive(where, 'width', width); posInt(where, 'n', n);
    const a = x0 - width / 2, b = x0 + width / 2, fa = f(a), fb = f(b), m = (fb - fa) / (b - a);
    let gap = 0, lo = Infinity, hi = -Infinity;
    for (let k = 0; k <= n; k++) {
      const x = a + (b - a) * k / n, y = f(x);
      gap = Math.max(gap, Math.abs(y - (fa + m * (x - a)))); lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
    return { x0, width, a, b, fa, fb, f0: f(x0), lo, hi, height: hi - lo, chordSlope: m, gap, bend: gap / (hi - lo) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
