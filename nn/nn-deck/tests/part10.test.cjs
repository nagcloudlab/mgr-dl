/* Part 10, Chapters 68–70: worked examples (NN.ex.p10) and maths (NN.part10). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p10, P = NN.part10;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} (tol ${tol})`);

/* ---------- maths ---------- */
test('polyFit: recovers an exact polynomial, interpolates with degree n − 1, validates', () => {
  const xs = [2, 5, 9, 14, 20, 27], f = (x) => 3 - 0.5 * x + 0.02 * x * x;
  const m = P.polyFit(xs, xs.map(f), 2);
  [0, 7, 30].forEach((x) => near(m.predict(x), f(x), 1e-9));
  assert.equal(m.params, 3);
  const ys = [1, 4, 2, 8, 5, 7], m5 = P.polyFit(xs, ys, 5);
  xs.forEach((x, i) => near(m5.predict(x), ys[i], 1e-7));
  assert.throws(() => P.polyFit(xs, ys, 6), /needs at least 7 points/);
  assert.throws(() => P.polyFit(xs, ys, 1.5), /non-negative integer/);
  // degree 0 = the mean; degree 1 = the least-squares line (same as fitAffine)
  near(P.polyFit(xs, ys, 0).predict(11), ys.reduce((s, v) => s + v, 0) / 6, 1e-12);
  const lin = P.polyFit(xs, ys, 1), aff = NN.part09.fitAffine(xs.map((x, i) => ({ x, y: ys[i] })), ['x'], 'y');
  near(lin.predict(10), aff.w[0] * 10 + aff.b, 1e-10);
});
test('biasVariance: mse = bias² + variance exactly; noise adds σ²', () => {
  const preds = [[1, 4], [3, 6], [2, 2]], truth = (x) => (x === 0 ? 1 : 5);
  const r = P.biasVariance(preds, [0, 1], truth, 2);
  near(r.points[0].mean, 2); near(r.points[0].bias, 1); near(r.points[0].variance, 2 / 3);
  near(r.points[0].mse, (0 + 4 + 1) / 3); near(r.points[0].mse, r.points[0].bias2 + r.points[0].variance, 1e-12);
  near(r.points[1].mse, r.points[1].bias2 + r.points[1].variance, 1e-12);
  near(r.expected, r.mse + 2, 1e-12);
  assert.throws(() => P.biasVariance(preds, [0, 1], truth, -1), /≥ 0/);
});
test('nearest and columnStats', () => {
  const rows = [{ size: 10, price: 30 }, { size: 20, price: 50 }];
  assert.equal(P.nearest(rows, 14), 30); assert.equal(P.nearest(rows, 16), 50);
  const s = P.columnStats(rows, 'size'); near(s.mean, 15); near(s.min, 10); near(s.max, 20);
});

/* ---------- Chapter 68 ---------- */
test('ch68: 36/12/12 split, disjoint, from stage 6', () => {
  const A = E.ch68; assert.deepEqual(A.counts, [36, 12, 12]);
  const ids = [...A.train, ...A.validation, ...A.test].map((r) => r.id);
  assert.equal(new Set(ids).size, 60);
});
test('ch68: four candidates; validation picks C; test opened once', () => {
  const M = Object.fromEntries(E.ch68.models.map((m) => [m.id, m]));
  near(M.A.train, 32.80, 0.005); near(M.A.validation, 40.80, 0.005);
  near(M.B.train, 21.76, 0.005); near(M.B.validation, 24.24, 0.005);
  near(M.C.train, 7.00, 0.005); near(M.C.validation, 10.55, 0.005); near(M.C.test, 13.57, 0.005);
  near(M.M.train, 0, 1e-12); near(M.M.validation, 138.99, 0.005);
  assert.equal(E.ch68.chosen.id, 'C');
  near(E.ch68.probe.row.price, 36.1); near(E.ch68.probe.preds[2], 41.48, 0.005); near(E.ch68.probe.preds[3], 61.0, 1e-9);
  near(E.ch68.leak.train.mean, 16.975, 1e-9); near(E.ch68.leak.all.mean, 17.238, 0.0005);
});

/* ---------- Chapter 69 ---------- */
test('ch69: capacity sweep — training error falls, validation is U-shaped, degree 9 interpolates', () => {
  const S = E.ch69.sweep;
  for (let d = 1; d < S.length; d++) assert.ok(S[d].train <= S[d - 1].train + 1e-9, `train MSE rises at degree ${d}`);
  near(S[0].train, 96.9345, 1e-9); near(S[0].validation, 66.49, 0.005);
  near(S[1].train, 26.525, 0.0005); near(S[1].validation, 9.19, 0.005);
  near(S[2].train, 15.10, 0.005); near(S[2].validation, 21.05, 0.005);
  near(S[9].train, 0, 1e-6); near(S[9].validation, 1831.4, 0.05);
  assert.equal(E.ch69.best.degree, 1);
  near(E.ch69.truth.train, 19.73, 0.005); near(E.ch69.truth.validation, 10.33, 0.005);
  const p = E.ch69.probe; near(p.row.size, 27.8); near(p.d1, 59.33, 0.005); near(p.d9, -73.97, 0.005);
});

/* ---------- Chapter 70 ---------- */
test('ch70: seeded resamples are reproducible and the decomposition holds', () => {
  const C = E.ch70; assert.equal(C.S, 200); assert.equal(C.table[0].models.length, 20);
  near(C.first[0], NN.caseStudy.byId['cs7-overfit'].truthFn(C.xs[0]) + 4 * NN.caseStudy.rng(7100).normal(), 1e-12);
  C.table.forEach((r) => { near(r.mse, r.bias2 + r.variance, 1e-9); near(r.expected, r.mse + 16, 1e-9); });
  const T = C.table;
  near(T[0].bias2, 53.72, 0.005); near(T[0].variance, 1.65, 0.005);
  near(T[1].bias2, 2.08, 0.005); near(T[1].variance, 3.14, 0.005);
  near(T[2].bias2, 0.03, 0.005); near(T[2].variance, 4.18, 0.005); near(T[2].expected, 20.21, 0.005);
  near(T[9].variance, 176.9, 0.05);
  assert.equal(C.best.degree, 2);
  for (let d = 1; d < T.length; d++) assert.ok(T[d].variance > T[d - 1].variance, `variance does not grow at degree ${d}`);
  near(C.truthAt, 46.24, 1e-9);
  const F = C.fourBv; near(F.mean, 42.70, 0.005); near(F.bias, -3.54, 0.005); near(F.variance, 0.66, 0.005); near(F.mse, 13.21, 0.005);
});
