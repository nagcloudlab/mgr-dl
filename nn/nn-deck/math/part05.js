/* NN.part05 — extra mathematics needed only by Part 5 (Activation functions and nonlinearity).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part05.test.cjs.

   leastSquares   best affine fit ŷ = w·x + b by ordinary least squares (normal equations, small p)
   composeAffine  collapse a chain of scalar affine maps  x ↦ w·x + b  into ONE affine map
   collapseNet    collapse a dense network whose activations are ALL identity into one layer (W, b)
   perceptron     z = w·x + b, ŷ = step(z)  (step(0) = 1, as NN.activation.step)
   perceptronEpoch one pass of the perceptron learning rule  w ← w + η (y − ŷ) x,  b ← b + η (y − ŷ)
   prelu          parametric ReLU f(z; α) and its partial derivatives ∂f/∂z, ∂f/∂α
   sigmoidSteps / tanhSteps / softmax helpers: the intermediate values a learner writes by hand  */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate, A = () => NN.activation;
  const W = 'part05';

  /** solve the square system G·β = r by Gaussian elimination with partial pivoting */
  function solve(G, r, where) {
    const n = G.length, M = G.map((row, i) => row.concat([r[i]]));
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) < 1e-12) V().fail(where, 'features are collinear (no unique least-squares fit)');
      [M[c], M[p]] = [M[p], M[c]];
      for (let i = 0; i < n; i++) {
        if (i === c) continue;
        const k = M[i][c] / M[c][c];
        for (let j = c; j <= n; j++) M[i][j] -= k * M[c][j];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  }

  const M = {
    /** Ordinary least squares with an intercept.
        X: n × p feature matrix (or a plain array for one feature), y: length n.
        Returns { w: [p weights], b, yhat, mse } minimising (1/n) Σ (yᵢ − ŷᵢ)². */
    leastSquares(X, y) {
      const where = `${W}.leastSquares`;
      const Xm = Array.isArray(X) && !Array.isArray(X[0]) ? X.map((v) => [v]) : X;
      V().matrix(where, 'X', Xm); V().vector(where, 'y', y, Xm.length);
      const p = Xm[0].length, rows = Xm.map((r) => r.concat([1]));
      if (Xm.length < p + 1) V().fail(where, `need at least ${p + 1} samples for ${p} feature(s)`);
      const G = Array.from({ length: p + 1 }, (_, i) => Array.from({ length: p + 1 }, (_, j) => rows.reduce((s, r) => s + r[i] * r[j], 0)));
      const r = Array.from({ length: p + 1 }, (_, i) => rows.reduce((s, row, k) => s + row[i] * y[k], 0));
      const beta = solve(G, r, where);
      const w = beta.slice(0, p), b = beta[p];
      const yhat = Xm.map((row) => row.reduce((s, v, j) => s + v * w[j], b));
      return { w, b, yhat, mse: NN.loss.mse(y, yhat) };
    },

    /** Compose scalar affine maps applied in order: layers [{w, b}, …] (first layer first).
        Returns { w, b, steps } where steps[k] is the collapsed map after k + 1 layers. */
    composeAffine(layers) {
      const where = `${W}.composeAffine`;
      if (!Array.isArray(layers) || !layers.length) V().fail(where, 'need at least one layer');
      let w = 1, b = 0; const steps = [];
      layers.forEach((L, k) => {
        V().number(where, `layer ${k + 1} w`, L.w); V().number(where, `layer ${k + 1} b`, L.b);
        // L(prev(x)) = L.w·(w·x + b) + L.b = (L.w·w)·x + (L.w·b + L.b)
        w = L.w * w; b = L.w * b + L.b; steps.push({ w, b });
      });
      return { w, b, steps };
    },
    /** run a chain of scalar affine maps on x, returning every intermediate value */
    runAffine(layers, x) {
      const where = `${W}.runAffine`;
      V().number(where, 'x', x);
      M.composeAffine(layers);
      const vals = [x]; layers.forEach((L) => vals.push(L.w * vals[vals.length - 1] + L.b));
      return vals;
    },

    /** Collapse a network whose activations are all 'identity' (course orientation Z = A·W + b):
        (x·W₁ + b₁)·W₂ + b₂ = x·(W₁W₂) + (b₁W₂ + b₂). Returns { W, b }. */
    collapseNet(net) {
      const where = `${W}.collapseNet`;
      NN.network.validate(net, where);
      net.layers.forEach((L, l) => { if (L.act !== 'identity') V().fail(where, `layer ${l + 1} uses '${L.act}'; only identity layers collapse`); });
      let Wc = net.layers[0].W.map((r) => r.slice()), bc = net.layers[0].b.slice();
      for (let l = 1; l < net.layers.length; l++) {
        const L = net.layers[l];
        Wc = NN.matrix.matmul(Wc, L.W);
        bc = NN.matrix.matmul([bc], L.W)[0].map((v, j) => v + L.b[j]);
      }
      return { W: Wc, b: bc };
    },

    /** perceptron decision: z = w·x + b, ŷ = step(z) */
    perceptron(w, b, x) {
      const where = `${W}.perceptron`;
      V().vector(where, 'w', w); V().number(where, 'b', b); V().vector(where, 'x', x, w.length);
      const products = x.map((v, i) => v * w[i]);
      const z = products.reduce((s, v) => s + v, b);
      return { products, z, yhat: A().step.f(z) };
    },
    /** number of samples [{x:[…], y:0|1}] that the perceptron classifies correctly */
    perceptronCorrect(w, b, data) {
      const where = `${W}.perceptronCorrect`;
      if (!Array.isArray(data) || !data.length) V().fail(where, 'data must be a non-empty array');
      return data.reduce((s, d) => s + (M.perceptron(w, b, d.x).yhat === V().binaryTarget(where, d.y) ? 1 : 0), 0);
    },
    /** one epoch of the perceptron rule, in the given sample order; returns every step */
    perceptronEpoch(w, b, data, eta) {
      const where = `${W}.perceptronEpoch`;
      V().positive(where, 'learning rate η', eta);
      if (!Array.isArray(data) || !data.length) V().fail(where, 'data must be a non-empty array');
      let cw = w.slice(), cb = b; const steps = [];
      data.forEach((d, i) => {
        const y = V().binaryTarget(where, d.y);
        const { z, yhat } = M.perceptron(cw, cb, d.x);
        const err = y - yhat;
        const nw = cw.map((v, j) => v + eta * err * d.x[j]), nb = cb + eta * err;
        steps.push({ i, x: d.x, y, z, yhat, err, w: cw, b: cb, wNew: nw, bNew: nb });
        cw = nw; cb = nb;
      });
      return { w: cw, b: cb, steps };
    },

    /** parametric ReLU: f(z) = z for z > 0, α·z otherwise. α is LEARNED (a parameter).
        ∂f/∂z = 1 (z > 0) or α (z < 0); at z = 0 undefined — α returned by convention.
        ∂f/∂α = 0 (z > 0) or z (z ≤ 0). */
    prelu(z, alpha) {
      const where = `${W}.prelu`;
      V().number(where, 'z', z); V().number(where, 'α', alpha);
      return { f: z > 0 ? z : alpha * z, dz: z > 0 ? 1 : alpha, dalpha: z > 0 ? 0 : z };
    },

    /** sigmoid by hand: e^(−z), 1 + e^(−z), 1 / (1 + e^(−z)) — plus the stable value */
    sigmoidSteps(z) {
      V().number(`${W}.sigmoidSteps`, 'z', z);
      const e = Math.exp(-z), d = 1 + e, s = A().sigmoid.f(z);
      return { expNeg: e, denom: d, naive: 1 / d, value: s, slope: s * (1 - s) };
    },
    /** tanh by hand: e^z, e^(−z), numerator, denominator, value, slope 1 − tanh² */
    tanhSteps(z) {
      V().number(`${W}.tanhSteps`, 'z', z);
      const ep = Math.exp(z), en = Math.exp(-z), t = A().tanh.f(z);
      return { expPos: ep, expNeg: en, num: ep - en, den: ep + en, value: t, slope: 1 - t * t };
    },
    /** element-wise sigmoid of a vector (to show it is NOT softmax: the values need not sum to 1) */
    sigmoidEach(z) { V().vector(`${W}.sigmoidEach`, 'z', z); return z.map((v) => A().sigmoid.f(v)); },

    /** product of n equal local slopes, e.g. 0.25ⁿ through n sigmoid layers at their steepest */
    slopeChain(slope, n) {
      const where = `${W}.slopeChain`;
      V().number(where, 'slope', slope);
      if (!Number.isInteger(n) || n < 1) V().fail(where, `n must be a positive integer (got ${n})`);
      return Array.from({ length: n }, (_, k) => slope ** (k + 1));
    },

    /** points where f(z) is minimal on a grid (to locate the dip of GELU / SiLU) */
    argminGrid(f, lo, hi, n = 20000) {
      const where = `${W}.argminGrid`;
      V().number(where, 'lo', lo); V().number(where, 'hi', hi); if (!(hi > lo)) V().fail(where, 'need hi > lo');
      let best = { z: lo, f: f(lo) };
      for (let k = 1; k <= n; k++) { const z = lo + (hi - lo) * k / n, v = f(z); if (v < best.f) best = { z, f: v }; }
      return best;
    },
  };
  NN.part05 = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
