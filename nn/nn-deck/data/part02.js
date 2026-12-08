/* NN.ex.p02 — worked examples for Part 2 (The single artificial neuron). The ONE source of numbers for its slides and tests.
   Every neuron here uses the IDENTITY activation for the house-price output (§11): ŷ = z. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p02 = NN.ex.p02 || {};
  const P2 = NN.part02, H = NN.data.houses5, EX = NN.data.examples, CS = NN.caseStudy;
  const RULE = H.trueRule;                                     // w = 2, b = 10
  const NB = EX.neuronBuild;                                   // x = 10, w = 2, b = 10 (house #2)

  /* Chapter 05 — Scalars */
  E.ch05 = {
    rule: RULE, customer: H.customer.size,
    eval: P2.neuron(H.customer.size, RULE.w, RULE.b),        // 2 × 12 + 10: 24, 34
    wrongOrder: RULE.w * (H.customer.size + RULE.b),         // 2 × (12 + 10) = 44 (the classic mistake)
    examples: [12, 2, 10, 34, -0.3],
    scaling: { x: 12, ks: [2, 0.5, -1, 0].map((k) => Object.assign({ k }, P2.scale(k, 12))), kRange: [-3, 3], xRange: [-10, 15] },
    signs: { neg: P2.neuron(10, -2, 0).wx, sub: P2.neuron(12, 2, -10) },   // (−2) × 10 = −20 ; 24 − 10 = 14
    inputsVsParams: H.rows.slice(0, 3).map((r) => P2.neuron(r.size, RULE.w, RULE.b)),
    check: P2.neuron(8, 3, -4),                              // 3 × 8 − 4 = 20
  };

  /* Chapter 06 — The artificial neuron (one input) */
  E.ch06 = {
    one: P2.neuron(NB.x, NB.w, NB.b),                        // 10 → 20 → 30 (identity)
    target: H.rows.find((r) => r.size === NB.x).price,       // actual price of that house: 30
    houses: H.rows.map((r) => Object.assign({ y: r.price }, P2.neuron(r.size, RULE.w, RULE.b))),
    models: [{ w: 1, b: 0, tex: '\\hat{y} = x' }, { w: 2, b: 0, tex: '\\hat{y} = 2x' }, { w: 2, b: 10, tex: '\\hat{y} = 2x + 10' }]
      .map((m) => Object.assign(m, { sae: NN.loss.sae(H.Y, H.X.map((x) => P2.neuron(x, m.w, m.b).yhat)) })),
    check: P2.neuron(EX.neuronCheck.x, EX.neuronCheck.w, EX.neuronCheck.b), // 5 × 2 + 3 = 13
  };

  /* Chapter 07 — Weights */
  const st3 = CS.byId['cs3-features'];
  const wBest0 = P2.fitThroughOrigin(H.X, H.Y);              // 3500 / 1375 ≈ 2.545
  E.ch07 = {
    x: NB.x,
    ws: [0.5, 1, 2, 3].map((w) => P2.neuron(NB.x, w, 0)),
    signs: [2, 0, -2].map((w) => P2.neuron(NB.x, w, 0)),
    age: { w: st3.truth.w[2], x: 20, wx: P2.neuron(20, st3.truth.w[2], 0).wx, x2: 30, wx2: P2.neuron(30, st3.truth.w[2], 0).wx },
    sensitivity: { w: 2, x: 10, x2: 11, y1: P2.neuron(10, 2, 0).wx, y2: P2.neuron(11, 2, 0).wx },
    slopes: [1, 2, 3],
    initial: { w: H.initial.w, sae: NN.loss.sae(H.Y, H.X.map((x) => x * H.initial.w)) },
    best0: { w: wBest0, sae: NN.loss.sae(H.Y, H.X.map((x) => x * wBest0)), yhat: H.X.map((x) => x * wBest0) },
    units: { perHundred: 2, perSqft: 2 / 100 },              // same rule, size in 100 sq. ft. vs sq. ft.
    explorer: { w: 1, x: 12, wRange: [-3, 4] },
    check: { w: st3.truth.w[2], x: 20, wx: P2.neuron(20, st3.truth.w[2], 0).wx, dx: 10, dwx: P2.neuron(10, st3.truth.w[2], 0).wx },
  };

  /* Chapter 08 — Bias */
  E.ch08 = {
    best0: E.ch07.best0,
    biases: [0, 10, 20].map((b) => ({ b, at10: P2.neuron(10, 2, b).yhat })),
    negative: P2.neuron(10, 2, -10),                         // 2 × 10 + (−10) = 20 − 10 = 10
    shiftTable: H.X.map((x) => ({ x, b0: P2.neuron(x, 2, 0).yhat, b10: P2.neuron(x, 2, 10).yhat })),
    explorer: { w: 2, b: 0, x: 12, wRange: [-1, 4], bRange: [-20, 40] },
    asWeight: P2.neuronMulti([NB.x, 1], [NB.w, NB.b], 0),    // b = b × 1: the same 30
    check: { w: 2, b: -4, at0: P2.neuron(0, 2, -4).yhat, at3: P2.neuron(3, 2, -4).yhat },
    sae: { b0: NN.loss.sae(H.Y, H.X.map((x) => 2 * x)), b10: NN.loss.sae(H.Y, H.X.map((x) => 2 * x + 10)) },
  };

  /* Chapter 09 — The complete single-input neuron */
  E.ch09 = {
    one: E.ch06.one,
    customer: P2.neuron(H.customer.size, RULE.w, RULE.b),   // 34
    houses: E.ch06.houses,
    calc: { x: H.customer.size, w: RULE.w, b: RULE.b, xRange: [0, 30], wRange: [-3, 4], bRange: [-20, 40] },
    check: P2.neuron(7, 3, -5),                              // 21 − 5 = 16
  };

  /* Chapter 10 — Multiple-input neurons */
  const TI = EX.twoInput;
  const r102 = st3.rows[1];
  E.ch10 = {
    two: Object.assign({ features: TI.features }, P2.neuronMulti(TI.x, TI.w, TI.b)), // 24 + 12 + 6 = 42
    sameSize: [1, 3].map((beds) => Object.assign({ beds }, P2.neuronMulti([TI.x[0], beds], TI.w, TI.b))), // 34, 42
    oneInput: P2.neuron(TI.x[0], TI.w[0], TI.b),             // one-input neuron ignores bedrooms: 30 for both
    three: { house: r102, ...P2.neuronMulti([r102.size, r102.bedrooms, r102.age], st3.truth.w, st3.truth.b) },
    table: st3.rows.slice(0, 4).map((h) => Object.assign({ h }, P2.neuronMulti([h.size, h.bedrooms, h.age], st3.truth.w, st3.truth.b))),
    truth3: st3.truth,
    calc: { x1: TI.x[0], x2: TI.x[1], w1: TI.w[0], w2: TI.w[1], b: TI.b },
    check: P2.neuronMulti([10, 2], [1.5, 5], 4),             // 15 + 10 + 4 = 29
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
