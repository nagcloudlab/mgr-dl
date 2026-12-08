/* NN.ex.p02b — worked examples for The single artificial neuron (Chapters 11–13).
   The ONE source of numbers for those slides and tests. Every chapter starts from the Chapter 10 neuron
   NN.data.examples.twoInput: x = [12, 3] (size, bedrooms), w = [2, 4], b = 6 → ŷ = 42 (identity activation). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p02b = NN.ex.p02b || {};
  const TI = NN.data.examples.twoInput, V = NN.vector, CS = NN.caseStudy;
  const x = TI.x.slice(), w = TI.w.slice(), b = TI.b;

  /* Chapter 11 — Vectors */
  const h102 = CS.byId['cs3-features'].rows[1];               // stage-3 house 102 (also Chapter 02)
  E.ch11 = {
    x, w, b, names: TI.features.map((f) => f.name), units: TI.features.map((f) => f.unit),
    swapped: [x[1], x[0]],                                     // [3, 12]: a different house
    house3: { x: [h102.size, h102.bedrooms, h102.age], names: ['Size', 'Bedrooms', 'Age'] },
    renovation: { d: [2, 1], text: 'an extension: +200 sq. ft. and one more bedroom' },
    unitScale: { k: 100, text: '₹ lakh → ₹ thousand' },     // 1 lakh = 100 thousand
    calc: { u: [12, 3], v: [2, 1], k: 2 },
    check: { x: [10, 2], w: [2, 4], d: [5, 1] },
  };
  E.ch11.added = V.add(x, E.ch11.renovation.d);               // [14, 4]
  E.ch11.scaledW = V.scale(w, E.ch11.unitScale.k);            // [200, 400]
  E.ch11.hadamard = V.mul(w, x);                              // [24, 12]
  E.ch11.check.hadamard = V.mul(E.ch11.check.w, E.ch11.check.x);
  E.ch11.check.added = V.add(E.ch11.check.x, E.ch11.check.d);

  /* Chapter 12 — Dot product */
  E.ch12 = {
    x, w, b, names: TI.features.map((f) => f.name),
    neuron: NN.part02b.neuron(w, x, b),                       // products [24, 12], dot 36, ŷ 42
    three: { names: ['Size', 'Bedrooms', 'Age'], units: ['100 sq. ft.', 'count', 'years'], x: [12, 3, 10], w: [2, 4, -1], b: 6 },
    mismatch: { w: [2, 4], x: [12, 3, 10] },
    check: { w: [3, -1, 2], x: [4, 5, 1], b: 1 },
    calc: { x: [12, 3], w: [2, 4], b: 6 },
  };
  E.ch12.three.neuron = NN.part02b.neuron(E.ch12.three.w, E.ch12.three.x, E.ch12.three.b);   // 24 + 12 − 10 = 26 → 32
  E.ch12.check.neuron = NN.part02b.neuron(E.ch12.check.w, E.ch12.check.x, E.ch12.check.b);   // 12 − 5 + 2 = 9 → 10

  /* Chapter 13 — Parameters and hyperparameters */
  const houses = [{ id: 'A', x: [12, 3] }, { id: 'B', x: [10, 2] }, { id: 'C', x: [20, 4] }];
  houses.forEach((h) => { h.yhat = NN.part02b.neuron(w, h.x, b).yhat; });   // 42, 34, 62
  // starting values: two numbers drawn uniformly from −1…1 with seed 13, kept to 2 decimals; bias starts at 0
  const R = CS.rng(13), init = { w: [R.uniform(-1, 1), R.uniform(-1, 1)].map((v) => Math.round(v * 100) / 100), b: 0, seed: 13 };
  init.yhat = NN.part02b.neuron(init.w, x, init.b).yhat;
  E.ch13 = {
    x, w, b, houses, init,
    counts: [1, 2, 3, 10, 100].map((n) => ({ n, total: NN.part02b.paramCount(n).total })),
    hyper: { lr: 0.01, epochs: 100, inputs: 2, neurons: 1, activation: 'identity' },
    // classification exercise (Try it): every item has exactly one role
    items: [
      { label: 'House size <i>x</i>₁ = 12', role: 'input' },
      { label: 'Weight on size <i>w</i>₁', role: 'parameter' },
      { label: 'Bias <i>b</i>', role: 'parameter' },
      { label: 'Learning rate η = 0.01', role: 'hyperparameter' },
      { label: 'Number of epochs = 100', role: 'hyperparameter' },
      { label: 'Bedrooms <i>x</i>₂ = 3', role: 'input' },
      { label: 'Number of inputs to use', role: 'hyperparameter' },
    ],
    check: { n: 3 },
  };
  E.ch13.check.total = NN.part02b.paramCount(E.ch13.check.n).total;   // 4

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
