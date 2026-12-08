/* NN.part02b — extra mathematics for The single artificial neuron (Chapters 11–13).
   Pure functions, validated inputs, tested in tests/part02b.test.cjs.
   The vector operations themselves live in NN.vector (add, scale, mul, dotSteps, dot). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  const M = NN.part02b = NN.part02b || {};
  const V = () => NN.validate;

  /** One neuron with the IDENTITY activation (house-price output before Part 5):
      products wᵢxᵢ, dot product w · x = Σ wᵢxᵢ, z = w · x + b and ŷ = z. */
  M.neuron = function (w, x, b) {
    const where = 'part02b.neuron';
    V().vector(where, 'weights w', w); V().vector(where, 'inputs x', x); V().number(where, 'bias b', b);
    if (w.length !== x.length) V().fail(where, `w has ${w.length} elements but x has ${x.length}: one weight per input is required`);
    const { products, sum } = NN.vector.dotSteps(w, x);
    return { products, dot: sum, z: sum + b, yhat: sum + b };
  };

  /** Trainable parameters of a layer of k neurons, each with n inputs: k·(n weights + 1 bias). */
  M.paramCount = function (nInputs, nNeurons = 1) {
    const where = 'part02b.paramCount';
    [['number of inputs', nInputs], ['number of neurons', nNeurons]].forEach(([nm, v]) => {
      if (!Number.isInteger(v) || v < 1) V().fail(where, `${nm} must be a positive integer (got ${v})`);
    });
    return { weights: nInputs * nNeurons, biases: nNeurons, total: nNeurons * (nInputs + 1) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
