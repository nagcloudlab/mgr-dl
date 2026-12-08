/* NN.loss — losses and their derivatives.
   Conventions (MATHEMATICS-STANDARDS.md):
     residual  r = y − ŷ   (actual minus predicted)
     error     e = ŷ − y   (used inside derivatives: dℓ/dŷ = 2e for squared loss)
   Single-sample loss is ℓ; dataset loss is L.
   REDUCTIONS — every loss states which one it uses:
     'sum'           Σ over the given values               (SAE, SSE)
     'mean'          (1/n) Σ over the given values         (MAE, MSE over n samples, one output each)
     network losses  see NN.network: mean over samples of the per-sample loss
   All inputs are validated: wrong lengths, empty arrays, non-finite values, invalid
   probabilities and invalid class targets throw a descriptive Error.                  */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const V = () => NN.validate;
  const pair = (where, y, yhat) => { V().vector(where, 'y', y); V().vector(where, 'ŷ', yhat); V().sameLength(where, y, yhat); };
  const L = {
    residuals(y, yhat) { pair('loss.residuals', y, yhat); return y.map((v, i) => v - yhat[i]); },
    /** sum of absolute errors (reduction: sum) — Chapter 01's "total miss" */
    sae(y, yhat) { return L.residuals(y, yhat).reduce((s, r) => s + Math.abs(r), 0); },
    /** sum of squared errors (reduction: sum) */
    sse(y, yhat) { return L.residuals(y, yhat).reduce((s, r) => s + r * r, 0); },
    /** mean absolute error (reduction: mean over the n values) */
    mae(y, yhat) { return L.sae(y, yhat) / y.length; },
    /** mean squared error (reduction: mean over the n values) */
    mse(y, yhat) { return L.sse(y, yhat) / y.length; },
    rmse(y, yhat) { return Math.sqrt(L.mse(y, yhat)); },
    /** ∂MSE/∂ŷᵢ = 2(ŷᵢ − yᵢ)/n — same 'mean' reduction as mse() */
    dmse(y, yhat) { pair('loss.dmse', y, yhat); const n = y.length; return yhat.map((p, i) => 2 * (p - y[i]) / n); },
    /** single-sample squared loss ℓ = (ŷ − y)² and dℓ/dŷ = 2(ŷ − y) */
    squared: {
      f: (y, yhat) => { V().number('loss.squared', 'y', y); V().number('loss.squared', 'ŷ', yhat); return (yhat - y) ** 2; },
      df: (y, yhat) => { V().number('loss.squared', 'y', y); V().number('loss.squared', 'ŷ', yhat); return 2 * (yhat - y); },
    },
    /** binary cross-entropy on a probability p ∈ [0,1]; p is clipped to [eps, 1−eps] only to avoid log 0 */
    bce(y, p, eps = 1e-12) {
      V().binaryTarget('loss.bce', y); V().probability('loss.bce', p);
      const q = Math.min(1 - eps, Math.max(eps, p));
      return -(y * Math.log(q) + (1 - y) * Math.log(1 - q));
    },
    /** stable BCE from a logit z: max(z,0) − z·y + log(1 + e^(−|z|)) */
    bceWithLogits(y, z) { V().binaryTarget('loss.bceWithLogits', y); V().number('loss.bceWithLogits', 'logit z', z); return Math.max(z, 0) - z * y + Math.log1p(Math.exp(-Math.abs(z))); },
    /** ∂BCE/∂z = σ(z) − y */
    dBceWithLogits(y, z) { V().binaryTarget('loss.dBceWithLogits', y); V().number('loss.dBceWithLogits', 'logit z', z); return NN.activation.sigmoidFn(z) - y; },
    /** categorical cross-entropy on a probability vector; target = class index or target distribution */
    cce(target, probs, eps = 1e-12) {
      V().distribution('loss.cce', 'probabilities', probs);
      const t = V().classTarget('loss.cce', target, probs.length);
      return -t.reduce((s, tk, k) => s + (tk ? tk * Math.log(Math.max(eps, probs[k])) : 0), 0);
    },
    /** stable CCE from logits via log-softmax: −Σ tₖ log softmax(z)ₖ */
    cceWithLogits(target, z) {
      V().vector('loss.cceWithLogits', 'logits z', z);
      const t = V().classTarget('loss.cceWithLogits', target, z.length);
      const ls = NN.activation.logSoftmax(z);
      return -t.reduce((s, tk, k) => s + (tk ? tk * ls[k] : 0), 0);
    },
    /** ∂CCE/∂z = softmax(z) − t */
    dCceWithLogits(target, z) {
      V().vector('loss.dCceWithLogits', 'logits z', z);
      const t = V().classTarget('loss.dCceWithLogits', target, z.length);
      return NN.activation.softmax(z).map((p, k) => p - t[k]);
    },
  };
  NN.loss = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
