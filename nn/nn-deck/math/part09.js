/* NN.part09 — extra mathematics needed only by Part 9 (Output layers and loss selection).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part09.test.cjs.
   Every loss here is computed from LOGITS with the core library (NN.loss.bceWithLogits, NN.loss.cceWithLogits,
   NN.activation.logSoftmax); probabilities are only derived for display.                                     */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate, Act = () => NN.activation, Lo = () => NN.loss;
  const M = NN.part09 = NN.part09 || {};

  /** Least squares: θ minimising ‖Aθ − y‖² by Householder QR (no normal equations, so it stays
      accurate for badly conditioned designs such as high-degree polynomials). A is n × p with n ≥ p. */
  M.lstsq = function (A, y) {
    const W = 'part09.lstsq';
    V().matrix(W, 'A', A); V().vector(W, 'y', y, A.length);
    const n = A.length, p = A[0].length;
    if (n < p) V().fail(W, `needs at least as many rows (${n}) as unknowns (${p})`);
    const R = A.map((r) => r.slice()), b = y.slice();
    for (let k = 0; k < p; k++) {
      let norm = 0; for (let i = k; i < n; i++) norm += R[i][k] ** 2;
      norm = Math.sqrt(norm);
      if (norm < 1e-300) V().fail(W, `column ${k} is linearly dependent on the others`);
      const alpha = R[k][k] > 0 ? -norm : norm;
      const v = new Array(n).fill(0); v[k] = R[k][k] - alpha; for (let i = k + 1; i < n; i++) v[i] = R[i][k];
      const vv = v.reduce((s, t) => s + t * t, 0);
      if (vv > 0) {
        for (let j = k; j < p; j++) { let d = 0; for (let i = k; i < n; i++) d += v[i] * R[i][j]; const f = 2 * d / vv; for (let i = k; i < n; i++) R[i][j] -= f * v[i]; }
        let d = 0; for (let i = k; i < n; i++) d += v[i] * b[i]; const f = 2 * d / vv; for (let i = k; i < n; i++) b[i] -= f * v[i];
      }
    }
    const th = new Array(p).fill(0);
    for (let k = p - 1; k >= 0; k--) {
      let s = b[k]; for (let j = k + 1; j < p; j++) s -= R[k][j] * th[j];
      if (Math.abs(R[k][k]) < 1e-12 * Math.abs(R[0][0])) V().fail(W, 'the design matrix is (numerically) singular');
      th[k] = s / R[k][k];
    }
    return th;
  };

  /** affine regression ŷ = w·x + b fitted by least squares on the named feature columns */
  M.fitAffine = function (rows, keys, target = 'price') {
    const W = 'part09.fitAffine';
    if (!Array.isArray(rows) || !rows.length) V().fail(W, 'rows must be a non-empty array');
    if (!Array.isArray(keys) || !keys.length) V().fail(W, 'keys must name at least one feature');
    const A = rows.map((r) => keys.map((k) => V().number(W, k, r[k])).concat(1));
    const th = M.lstsq(A, rows.map((r) => V().number(W, target, r[target])));
    return { keys, w: th.slice(0, -1), b: th[th.length - 1] };
  };
  M.predictAffine = function (model, row) {
    return model.keys.reduce((s, k, i) => s + model.w[i] * V().number('part09.predictAffine', k, row[k]), model.b);
  };

  /** readable accuracy of a regression: residuals r = y − ŷ, MAE, MSE, RMSE (reduction: mean over the n samples) */
  M.regressionReport = function (y, yhat) {
    const r = Lo().residuals(y, yhat);
    return { residuals: r, mae: Lo().mae(y, yhat), mse: Lo().mse(y, yhat), rmse: Lo().rmse(y, yhat), meanResidual: r.reduce((s, v) => s + v, 0) / r.length };
  };

  /** one output neuron, identity activation: ŷ = Σ vₖhₖ + c, ℓ = (ŷ − y)², dℓ/dŷ = 2(ŷ − y) = dℓ/dz */
  M.identityOutput = function (h, v, c, y) {
    const W = 'part09.identityOutput';
    V().vector(W, 'h', h); V().vector(W, 'v', v, h.length); V().number(W, 'c', c); V().number(W, 'y', y);
    const products = h.map((hk, k) => hk * v[k]), z = products.reduce((s, t) => s + t, c);
    return { products, z, yhat: z, loss: Lo().squared.f(y, z), dyhat: Lo().squared.df(y, z) };
  };

  /** alternative output activations for the same logit z (why regression uses the identity) */
  M.outputUnder = function (act, z) { V().number('part09.outputUnder', 'z', z); if (!Act()[act] || !Act()[act].f) V().fail('part09.outputUnder', `unknown activation '${act}'`); return { a: Act()[act].f(z), slope: Act()[act].df(z) }; };

  /** binary classification for one sample: logit, probability, decision, stable BCE and its gradient σ(z) − y */
  M.binaryCase = function (w, b, x, y, threshold = 0.5) {
    const W = 'part09.binaryCase';
    V().number(W, 'w', w); V().number(W, 'b', b); V().number(W, 'x', x); V().binaryTarget(W, y);
    V().number(W, 'threshold', threshold); if (!(threshold > 0 && threshold < 1)) V().fail(W, 'threshold must lie strictly between 0 and 1');
    const z = w * x + b, p = Act().sigmoidFn(z);
    const loss = Lo().bceWithLogits(y, z), dz = Lo().dBceWithLogits(y, z);
    return { z, p, decision: p >= threshold ? 1 : 0, loss, dz, dw: dz * x, db: dz };
  };

  /** naive BCE from a probability rounded by floating point — shows why we compute from logits */
  M.naiveBce = function (y, z) {
    V().binaryTarget('part09.naiveBce', y); V().number('part09.naiveBce', 'z', z);
    const p = 1 / (1 + Math.exp(-z));
    return -(y * Math.log(p) + (1 - y) * Math.log(1 - p));
  };

  /** gradient of squared error on a sigmoid output w.r.t. the logit: 2(σ(z) − y)·σ(z)(1 − σ(z)) */
  M.sigmoidMseGrad = function (y, z) {
    V().binaryTarget('part09.sigmoidMseGrad', y); V().number('part09.sigmoidMseGrad', 'z', z);
    const p = Act().sigmoidFn(z); return 2 * (p - y) * p * (1 - p);
  };
  M.sigmoidMse = function (y, z) { V().binaryTarget('part09.sigmoidMse', y); V().number('part09.sigmoidMse', 'z', z); return (Act().sigmoidFn(z) - y) ** 2; };

  /** fit a logistic model (one identity output unit + BCE from logits) by full-batch gradient descent with NN.network */
  M.fitLogistic = function (X, y, { lr = 0.5, steps = 2000, w0 } = {}) {
    const W = 'part09.fitLogistic';
    V().matrix(W, 'X', X); V().vector(W, 'y', y, X.length);
    V().positive(W, 'learning rate', lr);
    if (!Number.isInteger(steps) || steps < 1) V().fail(W, `steps must be a positive integer (got ${steps})`);
    const d = X[0].length;
    let net = { loss: 'bce', layers: [{ W: (w0 || new Array(d).fill(0)).map((v) => [v]), b: [0], act: 'identity' }] };
    const Y = y.map((v) => [v]);
    const history = [];
    for (let t = 0; t < steps; t++) { const s = NN.network.trainStep(net, X, Y, lr); if (t % 100 === 0) history.push(s.loss); net = s.next; }
    const out = NN.network.forward(net, X);
    return { w: net.layers[0].W.map((r) => r[0]), b: net.layers[0].b[0], net, loss: NN.network.loss(out.output, Y, net), history };
  };

  /** multiclass case: softmax steps, CCE from logits (= logsumexp − z_true), gradient p − t, predicted class */
  M.multiclassCase = function (z, target) {
    const W = 'part09.multiclassCase';
    V().vector(W, 'logits z', z);
    const t = V().classTarget(W, target, z.length);
    const st = Act().softmaxSteps(z), ls = Act().logSoftmax(z);
    const lse = st.max + Math.log(st.total);
    const loss = Lo().cceWithLogits(target, z);
    const grad = Lo().dCceWithLogits(target, z);
    const pred = st.probs.indexOf(Math.max(...st.probs));
    return { t, steps: st, probs: st.probs, logSoftmax: ls, logSumExp: lse, loss, grad, pred };
  };

  /** multilabel: K independent sigmoids, ℓ = Σₖ BCE(tₖ, zₖ) (sum over labels, as NN.network 'bce') */
  M.multilabelCase = function (z, t) {
    const W = 'part09.multilabelCase';
    V().vector(W, 'logits z', z); V().vector(W, 'targets t', t, z.length);
    t.forEach((v) => V().binaryTarget(W, v));
    const probs = z.map((v) => Act().sigmoidFn(v)), losses = z.map((v, k) => Lo().bceWithLogits(t[k], v));
    return { probs, losses, loss: losses.reduce((s, v) => s + v, 0), grad: z.map((v, k) => Lo().dBceWithLogits(t[k], v)), sum: probs.reduce((s, v) => s + v, 0) };
  };

  /* ---------- information theory (Chapter 66) ---------- */
  const logb = (base) => { if (base !== 2 && base !== Math.E) V().fail('part09.information', 'base must be 2 (bits) or e (nats)'); return base === 2 ? Math.log2 : Math.log; };
  /** information content (surprise) of an outcome with probability p: −log p */
  M.information = function (p, base = 2) { V().probability('part09.information', p); if (p === 0) V().fail('part09.information', 'an outcome with probability 0 has infinite surprise'); return p === 1 ? 0 : -logb(base)(p); };
  /** entropy H(t) = −Σ tₖ log tₖ (terms with tₖ = 0 contribute 0) */
  M.entropy = function (t, base = 2) { V().distribution('part09.entropy', 't', t); const lg = logb(base); return -t.reduce((s, tk) => s + (tk > 0 ? tk * lg(tk) : 0), 0); };
  /** cross-entropy H(t, p) = −Σ tₖ log pₖ */
  M.crossEntropy = function (t, p, base = 2) {
    V().distribution('part09.crossEntropy', 't', t); V().distribution('part09.crossEntropy', 'p', p, t.length);
    const lg = logb(base);
    return -t.reduce((s, tk, k) => { if (tk === 0) return s; if (p[k] === 0) return -Infinity; return s + tk * lg(p[k]); }, 0);
  };
  /** KL divergence = H(t, p) − H(t) ≥ 0 */
  M.kl = function (t, p, base = 2) { return M.crossEntropy(t, p, base) - M.entropy(t, base); };
  /** likelihood of the observed outcomes = Π pᵢ; negative log-likelihood = −Σ ln pᵢ; mean NLL = cross-entropy loss */
  M.likelihood = function (probs) {
    V().vector('part09.likelihood', 'probabilities', probs);
    probs.forEach((p) => { V().probability('part09.likelihood', p); if (p === 0) V().fail('part09.likelihood', 'a probability of 0 gives likelihood 0 and infinite loss'); });
    const logs = probs.map(Math.log), nll = -logs.reduce((s, v) => s + v, 0);
    return { product: probs.reduce((s, v) => s * v, 1), logs, nll, meanNll: nll / probs.length };
  };
  /** naive log-softmax (exp first, then normalise, then log) — overflows for large logits; for the stability slide */
  M.naiveLogSoftmax = function (z) { V().vector('part09.naiveLogSoftmax', 'z', z); const e = z.map(Math.exp), s = e.reduce((a, v) => a + v, 0); return e.map((v) => Math.log(v / s)); };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
