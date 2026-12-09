/* Part 3 worked examples (NN.ex.p03, NN.part03). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p03, P = NN.part03, H = NN.data.houses5;
const near = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) <= t, `${a} ≉ ${b}`);

test('Chapter 01 knobs: SAE 125 / 50 / 0 / 100 and MSE(1, 5) = 450', () => {
  assert.equal(P.loss(1, 0, H.X, H.Y, 'sae'), 125);
  assert.equal(P.loss(2, 0, H.X, H.Y, 'sae'), 50);
  assert.equal(P.loss(2, 10, H.X, H.Y, 'sae'), 0);
  assert.equal(P.loss(2, -10, H.X, H.Y, 'sae'), 100);
  assert.equal(P.loss(1, 5, H.X, H.Y, 'mse'), 450);
  assert.equal(E.ch15.reference.mse, 450);
  assert.deepEqual(E.ch15.reference.sq, [100, 225, 400, 625, 900]); assert.equal(E.ch15.reference.sse, 2250);
  near(E.ch15.reference.rmse, Math.sqrt(450)); near(E.ch15.reference.rmse, 21.21, 0.005);
});
test('ch14: residuals r = y − ŷ, signs and magnitudes', () => {
  assert.deepEqual(E.ch14.guess.yhat, [5, 10, 15, 20, 25]);
  assert.deepEqual(E.ch14.guess.r, [15, 20, 25, 30, 35]);
  assert.deepEqual(E.ch14.cross.yhat, [10, 25, 40, 55, 70]);
  assert.deepEqual(E.ch14.cross.r, [10, 5, 0, -5, -10]);
  assert.deepEqual(E.ch14.cross.abs, [10, 5, 0, 5, 10]);
  assert.equal(E.ch14.check.under.e.yhat[1], 20); assert.equal(E.ch14.check.under.e.r[1], 10);
  assert.equal(E.ch14.check.over.e.yhat[3], 60); assert.equal(E.ch14.check.over.e.r[3], -10);
  // noisy stage 2: even the true rule leaves non-zero residuals
  assert.equal(E.ch14.noisy.X.length, 20);
  assert.ok(E.ch14.noisy.eval.r.every((r) => Number.isFinite(r)) && E.ch14.noisy.eval.r.some((r) => Math.abs(r) > 1));
});
test('ch15: five losses with their reductions', () => {
  const m = E.ch15.main;
  assert.equal(m.sae, 125); assert.equal(m.mae, 25);
  assert.deepEqual(m.sq, [225, 400, 625, 900, 1225]); assert.equal(m.sse, 3375); assert.equal(m.mse, 675);
  near(m.rmse, Math.sqrt(675)); near(m.rmse, 25.98, 0.005);
  assert.deepEqual(E.ch15.cancel.sq, [100, 25, 0, 25, 100]); assert.equal(E.ch15.cancel.sse, 250);
  assert.equal(E.ch15.outlier.A.r.reduce((s, r) => s + r * r, 0), 80); assert.equal(E.ch15.outlier.B.r.reduce((s, r) => s + r * r, 0), 160);
  assert.equal(E.ch15.cancel.sumR, 0); assert.equal(E.ch15.cancel.sae, 30); assert.equal(E.ch15.cancel.mae, 6); assert.equal(E.ch15.cancel.mse, 50);
  const { A, B } = E.ch15.outlier;
  assert.deepEqual(A.r, [4, 4, 4, 4, 4]); assert.deepEqual(B.r, [2, 2, 2, 2, 12]);
  assert.equal(A.mae, 4); assert.equal(B.mae, 4); assert.equal(A.mse, 16); assert.equal(B.mse, 32);
  near(B.rmse, Math.sqrt(32)); near(B.rmse, 5.66, 0.005);
  // single-sample loss of house #3 and the dataset loss
  assert.equal(NN.loss.squared.f(40, 15), 625);
  assert.throws(() => P.loss(1, 0, H.X, H.Y, 'huber'), /unknown loss/);
});
test('ch16: manual search, the table of tries and grid search', () => {
  assert.equal(E.ch16.start.mse, 675); assert.equal(E.ch16.step1.mse, 100);
  assert.deepEqual(E.ch16.table.map((t) => t.mse), [675, 450, 400, 100, 75, 25, 18.75, 0]);
  assert.deepEqual(E.ch16.tries.map((t) => t.mse), [675, 100, 75, 18.75, 25, 0]);
  assert.deepEqual(E.ch16.grid.best, { w: 2, b: 10, loss: 0, i: 2, j: 4 });
  assert.equal(E.ch16.grid.evaluations, 30);
  assert.deepEqual(E.ch16.grid.values[0], [1275, 950, 675, 450, 275, 150]);
  assert.deepEqual(E.ch16.grid.values[2], [400, 225, 100, 25, 0, 25]);
  assert.deepEqual(E.ch16.oneKnob, { w: 2.5, afterW: 18.75, b: 0, afterB: 18.75 });
  assert.equal(E.ch16.oneKnobPair.mse, 18.75);
  assert.deepEqual(E.ch16.cost.map((c) => c.n), [10, 100, 1000, 10000, 1e101]);
  assert.deepEqual(E.ch16.check.map((c) => c.e.mse), [100, 75, 25]);
  assert.deepEqual(P.linspace(0, 4, 5), [0, 1, 2, 3, 4]);
  assert.throws(() => P.searchCost(0, 2), /positive integer/);
});
test('ch17: the loss landscape is an exact quadratic bowl', () => {
  const B = E.ch17.bowl;
  near(B.w, 2); near(B.b, 10); near(B.min, 0); assert.equal(B.A, 275); assert.equal(B.B, 15); assert.equal(B.C, 1);
  assert.deepEqual(E.ch17.wCurve.marks.map((m) => m.L), [275, 0, 275]);
  assert.deepEqual(E.ch17.bCurve.marks.map((m) => m.L), [400, 100, 0]);
  near(E.ch17.wCurve0.best, 3500 / 1375); near(E.ch17.wCurve0.bestLoss, P.loss(3500 / 1375, 0, H.X, H.Y));
  near(E.ch17.wCurve0.best, 2.55, 0.005); near(E.ch17.wCurve0.bestLoss, 18.18, 0.005);
  for (const lv of E.ch17.levels) for (const [w, b] of P.contour(B, lv, 24)) near(P.loss(w, b, H.X, H.Y), lv, 1e-7);
  assert.deepEqual(P.contour(B, 0), []);
  // the bowl formula agrees with the direct MSE everywhere
  for (const [w, b] of [[0, -20], [4, 40], [1.3, 7]]) near(P.loss(w, b, H.X, H.Y), B.min + B.A * (w - B.w) ** 2 + 2 * B.B * (w - B.w) * (b - B.b) + B.C * (b - B.b) ** 2, 1e-8);
  // noisy stage 2: the minimum loss is no longer 0
  const N = E.ch17.noisy;
  near(N.ls.w, 2.17, 0.005); near(N.ls.b, 5.86, 0.005); near(N.ls.loss, 13.85, 0.005); near(N.truthLoss, 17.24, 0.005);
  assert.ok(N.ls.loss > 0 && N.ls.loss < N.truthLoss);
  const g = NN.gradient.linear(N.ls.w, N.ls.b, N.X, N.Y); near(g.dw, 0, 1e-9); near(g.db, 0, 1e-9);
  for (const [w, b] of P.contour(N.bowl, 50, 12)) near(P.loss(w, b, N.X, N.Y), 50, 1e-7);
  assert.equal(E.ch17.check.L, 36);
  // slice explorer: lowest point of the slice at fixed b is w = (mean xy − b·mean x) / mean x²
  const mxy = H.X.reduce((s, x, i) => s + x * H.Y[i], 0) / H.X.length; assert.equal(mxy, 700);
  const wb = (b) => (mxy - b * B.B) / B.A;
  near(wb(0), E.ch17.wCurve0.best); near(wb(10), 2); near(wb(30), 0.91, 0.005);
  for (const b of [0, 30]) near(NN.gradient.linear(wb(b), b, H.X, H.Y).dw, 0, 1e-9);
  // the clean-data minimum, and the loss at Ravi's start drawn on the contour map
  assert.equal(P.loss(1, 0, H.X, H.Y), 675); assert.equal(P.loss(2, 0, H.X, H.Y), 100);
});
test('ch17: "try the neighbours" walk and the illustrative landscapes', () => {
  const W = E.ch17.walk;
  assert.equal(W.length, 24); assert.equal(W[0].loss, 675);
  assert.deepEqual(W.slice(1, 4).map((o) => [o.w, o.b, o.loss]), [[1.5, 0, 318.75], [2, 0, 100], [2.5, 0, 18.75]]);
  assert.equal(W[4].kind, 'halve'); assert.equal(W[5].loss, 12.5);
  const last = W[W.length - 1]; assert.equal(last.w, 2.125); assert.equal(last.b, 7.8125); near(last.loss, 0.87890625); assert.equal(last.evaluations, 93);
  for (let i = 1; i < W.length; i++) assert.ok(W[i].loss <= W[i - 1].loss);
  // bumpy: global minimum near 2, local minimum near 7, flat beyond 9
  near(P.bumpy(2), 6 - 4 - 2.5 * Math.exp(-25 / 1.2));
  assert.ok(P.bumpy(2) < P.bumpy(7) && P.bumpy(7) < P.bumpy(4.5));
  assert.ok(Math.abs(P.bumpy(10) - P.bumpy(9.5)) < 0.02 && P.bumpy(9.5) > 5.98);
  assert.equal(P.saddle(1, 0), 1); assert.equal(P.saddle(0, 1), -1); assert.equal(P.saddle(0, 0), 0);
});
