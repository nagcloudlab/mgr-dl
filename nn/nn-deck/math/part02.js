/* NN.part02 — extra mathematics needed only by Part 2 (The single artificial neuron).
   Pure functions, no DOM. Every function validates its inputs (NN.validate) and is tested in tests/part02.test.cjs.
   Before Part 5 every neuron in the course uses the IDENTITY activation for the house-price output. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part02 = NN.part02 || {};
  const V = () => NN.validate;
  const actOf = (where, act) => {
    const a = NN.activation[act || 'identity'];
    if (!a || typeof a.f !== 'function') V().fail(where, `unknown activation '${act}'`);
    return a;
  };

  /** One-input neuron, every intermediate value:
        weighted input  wx = w · x
        weighted sum    z  = wx + b
        activation      a  = f(z)       (identity by default, so ŷ = z)
        prediction      ŷ  = a                                                   */
  M.neuron = function (x, w, b, act) {
    const where = 'part02.neuron';
    V().number(where, 'x', x); V().number(where, 'w', w); V().number(where, 'b', b);
    const A = actOf(where, act);
    const wx = w * x, z = wx + b, a = A.f(z);
    return { x, w, b, wx, z, a, yhat: a, act: act || 'identity' };
  };

  /** Multiple-input neuron: contributions wᵢxᵢ, their sum Σ wᵢxᵢ, z = Σ wᵢxᵢ + b, ŷ = f(z). */
  M.neuronMulti = function (x, w, b, act) {
    const where = 'part02.neuronMulti';
    V().vector(where, 'x', x); V().vector(where, 'w', w, x.length); V().number(where, 'b', b);
    const A = actOf(where, act);
    const contributions = x.map((xi, i) => w[i] * xi);
    const sum = contributions.reduce((s, v) => s + v, 0), z = sum + b, a = A.f(z);
    return { x, w, b, contributions, sum, z, a, yhat: a, act: act || 'identity' };
  };

  /** Best weight for ŷ = w·x with the bias held at 0 (least squares through the origin): w = Σxy / Σx². */
  M.fitThroughOrigin = function (X, Y) {
    const where = 'part02.fitThroughOrigin';
    V().vector(where, 'x', X); V().vector(where, 'y', Y, X.length);
    const sxx = X.reduce((s, x) => s + x * x, 0);
    if (sxx === 0) V().fail(where, 'all inputs are 0, so the weight is not determined');
    return X.reduce((s, x, i) => s + x * Y[i], 0) / sxx;
  };

  /** Scalar multiplication k·x and what it does to x on the number line. */
  M.scale = function (k, x) {
    V().number('part02.scale', 'k', k); V().number('part02.scale', 'x', x);
    const kind = k === 0 ? 'collapse' : k < 0 ? (Math.abs(k) === 1 ? 'flip' : Math.abs(k) > 1 ? 'flip-stretch' : 'flip-shrink') : k === 1 ? 'same' : k > 1 ? 'stretch' : 'shrink';
    return { value: k * x, kind };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
