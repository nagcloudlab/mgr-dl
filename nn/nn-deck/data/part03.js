/* NN.ex.p03 — worked examples for Part 3 (Measuring mistakes, Chapters 14–17).
   The ONE source of numbers for its slides and tests. Data: Ravi's five sales (NN.data.houses5) and the
   noisy case-study stage 2 (NN.caseStudy 'cs2-noise'). Model: one input, identity output, ŷ = w·x + b.
   Reference values (tests/math.test.cjs): SAE(1, 0) = 125, (2, 0) = 50, (2, 10) = 0, (2, −10) = 100; MSE(1, 5) = 450. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p03 = NN.ex.p03 || {};
  const H = NN.data.houses5, P = NN.part03, CS = NN.caseStudy;
  const X = H.X, Y = H.Y, ev = (w, b) => P.evaluate(w, b, X, Y);
  const s2 = CS.byId['cs2-noise'], X2 = s2.rows.map((r) => r.size), Y2 = s2.rows.map((r) => r.price);

  /* Chapter 14 — Prediction errors */
  E.ch14 = {
    guess: Object.assign({ w: H.initial.w, b: H.initial.b }, ev(H.initial.w, H.initial.b)),   // ŷ = x: r = 15 … 35
    cross: ev(3, -5),                                       // r = 10, 5, 0, −5, −10 (both signs)
    focus: 2,                                               // house #3: y = 40
    noisy: { X: X2, Y: Y2, truth: s2.truth, eval: P.evaluate(s2.truth.w, s2.truth.b, X2, Y2) },
    check: { under: { w: 2, b: 0, i: 1 }, over: { w: 3, b: 0, i: 3 } },
    calc: { w: H.initial.w, b: H.initial.b },
  };
  E.ch14.check.under.e = ev(2, 0); E.ch14.check.over.e = ev(3, 0);

  /* Chapter 15 — Loss functions */
  const ruleA = Y.map((y) => y - 4), ruleB = Y.map((y, i) => y - (i === 4 ? 12 : 2));
  E.ch15 = {
    main: ev(1, 0),                                         // SAE 125, MAE 25, SSE 3375, MSE 675, RMSE ≈ 25.98
    cancel: ev(3, -5),                                      // Σr = 0, SAE 30
    reference: ev(1, 5),                                    // MSE 450 (reference value)
    outlier: {                                              // same MAE, different MSE
      A: { yhat: ruleA, r: NN.loss.residuals(Y, ruleA), mae: NN.loss.mae(Y, ruleA), mse: NN.loss.mse(Y, ruleA), rmse: NN.loss.rmse(Y, ruleA) },
      B: { yhat: ruleB, r: NN.loss.residuals(Y, ruleB), mae: NN.loss.mae(Y, ruleB), mse: NN.loss.mse(Y, ruleB), rmse: NN.loss.rmse(Y, ruleB) },
    },
    calc: { w: 1, b: 0, p5: H.rows[4].price, p5range: [0, 120] },
    dataset20: { n: s2.rows.length },
  };

  /* Chapter 16 — Finding better parameters */
  const tries = [[1, 0], [2, 0], [3, 0], [2.5, 0], [2, 5], [2, 10]].map(([w, b]) => ({ w, b, mse: P.loss(w, b, X, Y) }));
  E.ch16 = {
    start: ev(1, 0),                                        // MSE 675
    step1: ev(2, 0),                                        // MSE 100
    tries,
    table: [[1, 0], [1, 5], [2, -10], [2, 0], [3, 0], [2, 5], [2.5, 0], [2, 10]].map(([w, b]) => ({ w, b, mse: P.loss(w, b, X, Y) })),
    grid: P.grid([1, 1.5, 2, 2.5, 3], [-10, -5, 0, 5, 10, 15], X, Y),
    oneKnob: P.oneKnob(X, Y, [1, 1.5, 2, 2.5, 3, 3.5], 0, [-10, -5, 0, 5, 10, 15]),
    oneKnobPair: { w: 2.5, b: 5 },                           // the tie: (2.5, 5) is no better than (2.5, 0)
    cost: [1, 2, 3, 4, 101].map((p) => ({ p, k: 10, n: P.searchCost(10, p) })),
    calc: { w: 1, b: 0 },
    gridCalc: { k: 5, range: { w: [0, 4], b: [-20, 40] } },
    check: [[2, 0], [3, 0], [2, 5]].map(([w, b]) => ({ w, b, e: ev(w, b) })),
  };
  E.ch16.oneKnobPair.mse = P.loss(2.5, 5, X, Y);

  /* Chapter 17 — Loss landscape */
  const ls2 = P.leastSquares(X2, Y2);
  E.ch17 = {
    bowl: P.bowl(X, Y),                                     // minimum (2, 10), L* = 0; A = 275, B = 15, C = 1
    wCurve: { b: 10, range: [0, 4], marks: [1, 2, 3].map((w) => ({ w, L: P.loss(w, 10, X, Y) })) },     // 275(w − 2)²
    bCurve: { w: 2, range: [-20, 40], marks: [-10, 0, 10].map((b) => ({ b, L: P.loss(2, b, X, Y) })) }, // (10 − b)²
    view: { w: [0, 4], b: [-20, 40] },
    levels: [25, 100, 400, 1600],
    noisy: { X: X2, Y: Y2, ls: ls2, bowl: P.bowl(X2, Y2), truthLoss: P.loss(s2.truth.w, s2.truth.b, X2, Y2), n: X2.length },
    walk: P.neighbourSearch(X, Y, { w: 1, b: 0 }, { dw: 0.5, db: 5 }, 40, 1),
    calc: { w: 1, b: 0 },
    bumpy: { range: [0, 10], global: 2, local: 7, flat: [9, 10] },
    check: { w: 2, b: 4 },
  };
  // best w when b is held at 0: minimise Σ(y − wx)² → w = Σxy / Σx²
  const sxy = X.reduce((s, x, i) => s + x * Y[i], 0), sxx = X.reduce((s, x) => s + x * x, 0);
  E.ch17.wCurve0 = { b: 0, best: sxy / sxx, bestLoss: P.loss(sxy / sxx, 0, X, Y) };
  E.ch17.check.L = P.loss(E.ch17.check.w, E.ch17.check.b, X, Y);   // (10 − 4)² = 36

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
