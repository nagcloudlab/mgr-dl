/* Part 10b (Chapters 71–75) worked examples and maths. Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p10b, P = NN.part10b;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

test('ch71: worked penalties — weights (3, −1, 2), λ = 0.1, data loss 12', () => {
  const p = E.ch71.penalty;
  near(p.L2, 1.4); near(p.L1, 0.6);
  near(p.dataLoss + p.L2, 13.4); near(p.dataLoss + p.L1, 12.6);
});
test('ch71: one regularized update — w 5, g 2, η 0.1, λ 0.1', () => {
  const s = E.ch71.step;
  near(s.plain, 4.8); near(s.l2grad, 1); near(s.L2, 4.7); near(s.l1grad, 0.1); near(s.L1, 4.79); near(s.decay, 0.98);
  near(s.decay * s.w - s.eta * s.g, s.L2);                     // weight-decay form gives the same number
});
test('ch71: L1 subgradient uses 0 at w = 0 (convention, |w| is not differentiable there)', () => {
  assert.deepEqual(P.penaltyGrad([0, 2, -3], 'L1', 0.5), [0, 0.5, -0.5]);
  assert.throws(() => P.penalty([1], 'L3', 0.1), /L1' or 'L2/);
  assert.throws(() => P.penalty([1], 'L2', -1), /≥ 0/);
});
test('ch71: shrinking — L2 multiplies by 0.9, L1 subtracts 0.05 and stops at exactly 0', () => {
  const s = E.ch71.shrink;
  near(s.L2[1], 0.9); near(s.L2[2], 0.81); near(s.L2[20], 0.9 ** 20);
  near(s.L1[1], 0.95); near(s.L1[2], 0.9); assert.equal(s.L1[20], 0); assert.ok(s.L1[19] > 0);
  assert.ok(s.L2[20] > 0.12 && s.L2[20] < 0.13);
});
test('ch71: ridgeFit is the exact minimum (gradient of the regularized loss ≈ 0)', () => {
  const S = E.stage7;
  [0, 1e-3, 0.1, 1].forEach((lam) => {
    const f = P.ridgeFit(S.xTrain, S.yTrain, lam, E.ch71.flex);
    const { grad } = P.ridgeLossGrad(S.xTrain, S.yTrain, f.theta, lam, E.ch71.flex);
    grad.forEach((g) => near(g, 0, 1e-6));
  });
});
test('ch71: λ = 0 interpolates the ten training houses; validation is terrible', () => {
  const z = E.ch71.noPenalty;
  near(z.train, 0, 1e-12); assert.ok(z.val > 1800 && z.val < 1850);
});
test('ch71: λ scan — training MSE rises with λ; validation has its minimum at λ = 10^−0.75', () => {
  const sc = E.ch71.scan();
  for (let i = 1; i < sc.length; i++) { assert.ok(sc[i].train >= sc[i - 1].train - 1e-9); assert.ok(sc[i].sumSq <= sc[i - 1].sumSq + 1e-9); }
  const best = sc.reduce((a, b) => (b.val < a.val ? b : a));
  assert.equal(best.k, -0.75);
  near(best.val, 24.55, 0.01); near(best.train, 16.55, 0.01);
  near(sc[0].val, 899.9, 0.05); near(sc[sc.length - 1].val, 61.9, 0.05);
});
test('ch71: knowledge check — w (4, −2), λ 0.5, data loss 10 → 20', () => {
  near(E.ch71.check.L2, 10); near(E.ch71.check.total, 20);
});

test('ch72: seeded mask, inverted scaling ×2 when p = 0.5', () => {
  const d = E.ch72;
  near(d.sum, 10);
  assert.deepEqual(d.mask, [1, 0, 1, 0, 1, 0]);
  assert.deepEqual(d.scaled, [4, 0, 6, 0, 3, 0]); near(d.scaledSum, 13);
  assert.deepEqual(d.stepSums, [13, 10, 9, 10, 12]);
  near(d.meanOf(0.5, 2000), d.sum, 0.25);                     // expectation equals the inference sum
  assert.deepEqual(d.check.out, [5, 0]);
  assert.throws(() => P.dropoutApply([1], [2], 0.5), /0 or 1/);
  assert.throws(() => P.dropoutMask(3, 1, 1), /0 ≤ p < 1/);
});

test('ch73: seeded training run — validation minimum at epoch 74; patience 20 stops at 94', () => {
  const r = E.ch73.run();
  assert.equal(r.train.length, 501);
  near(r.train[0], 26.8, 0.05); near(r.val[0], 39.8, 0.05);
  near(r.train[500], 1.5, 0.05); near(r.val[500], 45.4, 0.05);
  const b = E.ch73.best();
  assert.equal(b.best, 74); assert.equal(b.stop, 94); near(b.bestLoss, 22.72, 0.005);
  for (let e = 1; e <= 500; e++) assert.ok(r.train[e] <= r.train[e - 1] + 1e-9, `training loss rose at ${e}`);
  assert.ok(r.val.every((v, i) => v >= r.train[i]));
  assert.deepEqual(P.earlyStop(r.val, 3), { best: 57, stop: 60, bestLoss: r.val[57], stopped: true });
  near(r.val[94], 22.83, 0.005); near(r.val[57], 22.83, 0.005);
  { const s = P.earlyStop(r.val, 1).best; let n = s + 1; while (r.val[n] >= r.val[s]) n++; assert.equal(s, 57); assert.equal(n, 66); }
  assert.deepEqual([1, 10, 100].map((p) => P.earlyStop(r.val, p).stop), [58, 84, 174]);
  assert.deepEqual(r.predictMany(74, [16]), [r.predict(74, 16)]);
  near(r.train[200], 9.6, 0.05); near(r.val[200], 25.3, 0.05);
  near(r.predict(74, 16), NN.network.forward(r.nets[74], [[0]]).output[0][0] * 10 + 45);
});
test('ch73: knowledge check — patience 3 on (30, 25, 22, 21, 23, 22.5, 24, 26)', () => {
  assert.deepEqual(E.ch73.check.result, { best: 3, stop: 6, bestLoss: 21, stopped: true });
});

test('ch74: regression metrics on five test houses', () => {
  const m = E.ch74.reg.m;
  assert.deepEqual(m.residuals, [-2, 4, -1, -3, 2]);
  near(m.mae, 2.4); near(m.mse, 6.8); near(m.rmse, Math.sqrt(6.8)); near(m.sse, 34); near(m.sst, 928); near(m.mean, 50);
  near(m.r2, 1 - 34 / 928); near(m.r2, NN.statistics.r2(E.ch74.reg.y, E.ch74.reg.yhat));
});
test('ch74: confusion matrix at threshold 0.5 and its metrics', () => {
  const c = E.ch74.cls;
  assert.deepEqual(c.cm, { tp: 5, fp: 2, tn: 4, fn: 1 });
  near(c.m.accuracy, 9 / 12); near(c.m.precision, 5 / 7); near(c.m.recall, 5 / 6); near(c.m.f1, 10 / 13);
  near(c.m.f1, 2 * c.m.precision * c.m.recall / (c.m.precision + c.m.recall));
  near(c.m.fpr, 2 / 6);
});
test('ch74: ROC and AUC (trapezoids = share of correctly ranked pairs = 29/36)', () => {
  const c = E.ch74.cls;
  near(c.auc, 29 / 36); assert.equal(c.pairs.correct, 29); assert.equal(c.pairs.pairs, 36);
  assert.deepEqual(c.roc[0], { thr: Infinity, fpr: 0, tpr: 0 });
  assert.deepEqual(c.roc[c.roc.length - 1], { thr: -Infinity, fpr: 1, tpr: 1 });
  assert.deepEqual(P.classMetrics(P.confusion(c.labels, c.scores, 1.01)).precision, null);
});
test('ch74: knowledge check and the outlier experiment', () => {
  const m = E.ch74.check.m; near(m.precision, 0.8); near(m.recall, 8 / 12); near(m.accuracy, 0.94); near(m.f1, 16 / 22);
  const o = E.ch74.regWith(90);                  // house 5 predicted 90 instead of 68: residual −20
  near(o.mae, (2 + 4 + 1 + 3 + 20) / 5); near(o.rmse, Math.sqrt((4 + 16 + 1 + 9 + 400) / 5)); near(o.r2, 1 - 430 / 928);
  near(E.ch74.regWith(70).mae, 2); near(E.ch74.regWith(68).rmse, E.ch74.reg.m.rmse);
});
test('ch74: rare events — always "no" is 95 % accurate with recall 0', () => {
  const m = E.ch74.rare.m; near(m.accuracy, 0.95); assert.equal(m.recall, 0); assert.equal(m.precision, null);
});

test('ch75: learning-rate curves on Ravi\'s five sales', () => {
  const c = E.ch75.curves();
  near(c.good[0], 1800);
  assert.ok(c.tooHigh[c.tooHigh.length - 1] > 1e4);                        // diverges
  assert.ok(c.tooLow[60] > 19 && c.tooLow[60] < 20.5);                       // still falling slowly
  assert.ok(c.good[60] > 15 && c.good[60] < 16);                             // stalls: bias learns slowly on raw sizes
  assert.ok(c.scaled[6] < 0.05);                                             // standardized size: near 0 in 6 epochs
  near(c.dead[60], 2, 0.02);                                                 // dead ReLU: stuck at "predict the mean"
  near(c.sigmoid[60], 11, 0.1);                                              // sigmoid output cannot reach prices above 1
  assert.ok(E.ch75.lin(0.0037).diverged && !E.ch75.lin(0.0035).diverged);
});
test('ch75: underfitting line on curved data, vanishing products, log-rate thresholds', () => {
  const u = E.ch75.underfit.run();
  near(u.train[60], 52.5, 0.05); near(u.val[60], 129.3, 0.05); near(u.train[0], 1289.6, 0.05);
  assert.deepEqual(E.ch75.vanish.products.slice(0, 3), [0.25, 0.0625, 0.015625]);
  near(E.ch75.vanish.products[4], 9.5367431640625e-7, 1e-18);
  assert.ok(!E.ch75.lin(10 ** -2.45).diverged && E.ch75.lin(10 ** -2.43).diverged);
  assert.ok(E.ch75.linScaled(0.1).loss[60] < 1e-6 && E.ch75.linScaled(1).loss[60] === 1800);
  near(E.ch75.curves().scaled[1], 288); near(E.ch75.curves().scaled[2], 46.08);
});
test('ch75: dead ReLU passes no gradient to the hidden layer', () => {
  const d = E.ch75.dead; const c = NN.network.forward(d.net, d.X); const g = NN.network.backward(d.net, c, d.Y);
  g[0].dW.forEach((r) => r.forEach((v) => assert.equal(v, 0))); g[0].db.forEach((v) => assert.equal(v, 0));
  near(NN.statistics.variance(d.Y.map((r) => r[0])), 2);
});
