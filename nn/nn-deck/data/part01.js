/* NN.ex.p01 — worked examples for Part 1 (The learning problem). The ONE source of numbers for its slides and tests.
   Multi-feature rows come from the seeded case study (NN.caseStudy stage 3), never re-typed. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p01 = NN.ex.p01 || {};
  const CS = NN.caseStudy;

  /* Chapter 02 — Understanding data */
  const five = CS.byId['cs3-features'].rows.slice(0, 5).map((r, i) => Object.assign({ id: 101 + i }, r));
  E.ch02 = {
    // Ravi's notebook, in words → the same five sales as numbers (stage-3 synthetic data)
    houses: five,
    columns: [
      { key: 'id', name: 'House ID', unit: '', role: 'identifier' },
      { key: 'size', name: 'Size', unit: '100 sq. ft.', role: 'feature', sym: 'x_1' },
      { key: 'bedrooms', name: 'Bedrooms', unit: 'count', role: 'feature', sym: 'x_2' },
      { key: 'age', name: 'Age', unit: 'years', role: 'feature', sym: 'x_3' },
      { key: 'price', name: 'Price', unit: '₹ lakh', role: 'target', sym: 'y' },
    ],
    notebook: 'A roomy three-bedroom place, about 2,400 sq. ft., built 25 years ago — sold for ₹51.5 lakh.',
    // words → numbers
    encodings: [
      { words: '“about 2,400 sq. ft.”', number: 24.2, unit: '100 sq. ft.', how: 'measure, then pick a unit' },
      { words: '“three bedrooms”', number: 3, unit: 'count', how: 'count' },
      { words: '“built 25 years ago”', number: 25, unit: 'years', how: 'count the years since it was built' },
      { words: '“has a garden”', number: 1, unit: '1 = yes, 0 = no', how: 'yes/no becomes 1/0' },
    ],
    // min–max scaling of one column: x′ = (x − min) / (max − min)
    scaling: { key: 'age', pick: 18 },
    // classification: the same houses, a yes/no target (synthetic)
    sold30: [
      { id: 101, size: 24.2, price: 51.5, sold: 0 }, { id: 102, size: 17.8, price: 45.1, sold: 1 },
      { id: 103, size: 17.3, price: 39.9, sold: 1 }, { id: 104, size: 6.5, price: 19.3, sold: 1 },
      { id: 105, size: 9.1, price: 19.3, sold: 0 },
    ],
    // knowledge check: a dataset from outside the story
    check: { cols: ['Student', 'Hours studied', 'Hours slept', 'Exam score'], row: ['S-07', 6, 7.5, 78] },
  };
  const ages = five.map((r) => r.age), sc = NN.statistics.minmax(ages);
  E.ch02.scaling = Object.assign(E.ch02.scaling, { values: ages, min: sc.min, max: sc.max, scaled: sc.values, pickScaled: (E.ch02.scaling.pick - sc.min) / (sc.max - sc.min) });

  /* Chapter 03 — Understanding relationships (case-study stages 1, 2 and 4; stage-6 population for "no relationship") */
  const P1 = NN.part01;
  const st1 = CS.byId['cs1-linear'], st2 = CS.byId['cs2-noise'], st4 = CS.byId['cs4-nonlinear'], st6 = CS.byId['cs6-split'];
  const col = (rows, k) => rows.map((r) => r[k]);
  const fit2 = P1.fitLine(col(st2.rows, 'size'), col(st2.rows, 'price'));
  const fit4 = P1.fitLine(col(st4.rows, 'distance'), col(st4.rows, 'price'));
  E.ch03 = {
    exact: { rows: st1.rows, rule: st1.truth, r: P1.correlation(col(st1.rows, 'size'), col(st1.rows, 'price')), pick: st1.rows[2] },
    noisy: {
      rows: st2.rows, rule: st2.truth, sigma: st2.noise, fit: fit2,
      r: P1.correlation(col(st2.rows, 'size'), col(st2.rows, 'price')),
      sides: P1.sides(col(st2.rows, 'size'), col(st2.rows, 'price'), fit2.m, fit2.c),
      plot: { x: [0, 30], y: [0, 80], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 20, 40, 60, 80] },
    },
    // prediction from the trend: a 1,200 sq. ft. house (size 12)
    predict: { x: 12, yhat: fit2.m * 12 + fit2.c, ruleYhat: st1.truth.w * 12 + st1.truth.b },
    curve: {
      rows: st4.rows, fit: fit4, truthFn: st4.truthFn, ruleText: st4.rule,
      r: P1.correlation(col(st4.rows, 'distance'), col(st4.rows, 'price')),
      plot: { x: [0, 25], y: [0, 100], xticks: [0, 5, 10, 15, 20, 25], yticks: [0, 20, 40, 60, 80, 100] },
      // where the best straight line misses systematically
      probe: [0.3, 12.2, 24.1].map((d) => ({ d, line: fit4.m * d + fit4.c, curve: st4.truthFn(d) })),
    },
    none: {
      rows: st6.rows.map((r) => ({ id: r.id, price: r.price })),
      r: P1.correlation(col(st6.rows, 'id'), col(st6.rows, 'price')),
      plot: { x: [0, 60], y: [0, 80], xticks: [0, 20, 40, 60], yticks: [0, 20, 40, 60, 80] },
    },
    // editable scatter plot: starts from Ravi's five exact sales
    editable: { start: st1.rows.map((r) => ({ x: r.size, y: r.price })), range: { x: [0, 30], y: [0, 80] } },
    // linear relationship explorer defaults (Chapter 01 starting knobs) on the noisy sales
    explorer: { m: 1, c: 10, x: 12, mRange: [-1, 4], cRange: [-20, 40] },
    // correlation versus causation: a third variable drives both
    cause: { a: 'Cafés within 1 km', b: 'Price', hidden: 'Distance to the city centre' },
    // knowledge check: four mini scatter descriptions
    check: { stage: 'cs4-nonlinear' },
    thresholds: [[0.9, 'very strong'], [0.7, 'strong'], [0.4, 'moderate'], [0.1, 'weak']],
  };

  /* Chapter 04 — Understanding functions */
  const xs = [0, 5, 10, 15, 20, 25];
  const fns = [
    { key: 'f', tex: 'f(x) = x + 2', a: 1, c: 2, words: 'add 2' },
    { key: 'g', tex: 'g(x) = 2x', a: 2, c: 0, words: 'double' },
    { key: 'h', tex: 'h(x) = 2x + 10', a: 2, c: 10, words: 'double, then add 10' },
  ];
  fns.forEach((f) => { f.values = xs.map((x) => P1.linear(f.a, f.c, x).fx); f.diffs = P1.differences(f.values); });
  const sq = (x) => (x * x) / 10;                          // a simple nonlinear function q(x) = x²/10
  E.ch04 = {
    xs, fns,
    machine: { x: 3, fx: P1.linear(1, 2, 3).fx },        // f(3) = 5
    mapping: { inputs: [1, 2, 3], outputs: [1, 2, 3].map((x) => x + 2) },
    evalH: { x: 12, ax: P1.linear(2, 10, 12).ax, fx: P1.linear(2, 10, 12).fx },   // h(12) = 24 + 10 = 34
    evalG: { x: 4, fx: P1.linear(2, 0, 4).fx },          // g(4) = 8
    nonlinear: { tex: 'q(x) = \\dfrac{x^2}{10}', fn: sq, values: xs.map(sq), diffs: P1.differences(xs.map(sq)) },
    explorer: { a: 2, c: 10, x: 12, aRange: [-3, 4], cRange: [-20, 40], xRange: [0, 30] },
    check: { a: 3, c: -4, x: 5, fx: P1.linear(3, -4, 5).fx, x2: 0, fx2: P1.linear(3, -4, 0).fx },
    houses: NN.data.houses5,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
