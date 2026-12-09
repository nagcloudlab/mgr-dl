/* Part 9 worked examples (NN.ex.p09) and Part 9 maths (NN.part09). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p09, P = NN.part09;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} (tol ${tol})`);
const fd = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);

/* ---------- maths ---------- */
test('lstsq: exact line, overdetermined fit, and validation', () => {
  const th = P.lstsq([[1, 1], [2, 1], [3, 1]], [5, 7, 9]); near(th[0], 2, 1e-12); near(th[1], 3, 1e-12);
  const m = P.fitAffine(NN.data.houses5.rows, ['size']); near(m.w[0], 2, 1e-12); near(m.b, 10, 1e-12);
  // normal equations hold: Aᵀ(Aθ − y) = 0
  const A = [[1, 0], [1, 1], [1, 2], [1, 3]], y = [1, 2, 2, 5], t = P.lstsq(A, y);
  const r = A.map((row, i) => row[0] * t[0] + row[1] * t[1] - y[i]);
  near(r.reduce((s, v) => s + v, 0), 0, 1e-12); near(r.reduce((s, v, i) => s + v * A[i][1], 0), 0, 1e-12);
  assert.throws(() => P.lstsq([[1, 2]], [1]), /at least as many rows/);
  assert.throws(() => P.lstsq([[1, 1], [2, 2], [3, 3]], [1, 2, 3]), /dependent|singular/);
  assert.throws(() => P.lstsq([[1, 1], [2, 1]], [1]), /length/);
});
test('binaryCase gradient σ(z) − y matches a finite difference of bceWithLogits', () => {
  for (const [z, y] of [[2, 1], [-2, 1], [0.3, 0], [-7, 0.25]]) near(NN.loss.dBceWithLogits(y, z), fd((v) => NN.loss.bceWithLogits(y, v), z), 1e-7);
  assert.throws(() => P.binaryCase(1, 0, 1, 2), /binary target/);
  assert.throws(() => P.binaryCase(1, 0, 1, 1, 1), /threshold/);
});
test('multiclassCase: CCE = logsumexp − z_true, gradient p − t matches finite differences', () => {
  const r = P.multiclassCase([1, 2, 0], 1);
  near(r.loss, r.logSumExp - 2, 1e-12);
  [0, 1, 2].forEach((k) => near(r.grad[k], fd((v) => { const z = [1, 2, 0]; z[k] = v; return NN.loss.cceWithLogits(1, z); }, [1, 2, 0][k]), 1e-7));
  near(r.grad.reduce((s, v) => s + v, 0), 0, 1e-12);
  assert.throws(() => P.multiclassCase([1, 2], 3), /out of range/);
  assert.throws(() => P.multiclassCase([1, 2], 0.5), /integer/);
});
test('sigmoid + MSE gradient matches a finite difference', () => {
  for (const [z, y] of [[-6, 1], [1, 0], [0.2, 1]]) near(P.sigmoidMseGrad(y, z), fd((v) => P.sigmoidMse(y, v), z), 1e-8);
});
test('information theory: entropy, cross-entropy, KL', () => {
  near(P.information(0.5), 1, 1e-12); near(P.information(0.125), 3, 1e-12);
  near(P.entropy([0.5, 0.5]), 1, 1e-12); near(P.entropy([0, 1, 0]), 0, 1e-12);
  near(P.crossEntropy([0, 1, 0], [0.2, 0.5, 0.3], Math.E), -Math.log(0.5), 1e-12);
  assert.ok(P.kl([0.2, 0.8], [0.5, 0.5]) > 0); near(P.kl([0.3, 0.7], [0.3, 0.7]), 0, 1e-12);
  assert.throws(() => P.entropy([0.5, 0.6]), /sums to/);
  assert.throws(() => P.information(0), /infinite/);
  assert.throws(() => P.information(0.5, 10), /base/);
});

/* ---------- Chapter 63 ---------- */
test('ch63: output neuron of the 2-2-1 network: 0.84 + 0.36 + 0.2 = 1.4, ℓ = 2.56, gradient −3.2', () => {
  const O = E.ch63.out;
  near(O.h[0], 1.2); near(O.h[1], 0.6); near(O.products[0], 0.84); near(O.products[1], 0.36);
  near(O.yhat, 1.4); near(O.loss, 2.56); near(O.dyhat, -3.2);
  near(E.ch63.alt[2].a, 1 / (1 + Math.exp(-1.4))); assert.ok(Math.abs(E.ch63.alt[2].a - 0.80) < 0.005);
  near(E.ch63.alt[2].slope, 0.1587, 5e-5); near(E.ch63.reluNeg.a, 0); near(E.ch63.reluNeg.slope, 0);
});
test('ch63: MAE/MSE with and without the outlier', () => {
  const L = E.ch63.losses;
  near(L.mae, 1.5); near(L.mse, 2.5); near(L.maeOut, 4.2); near(L.mseOut, 47);
});
test('ch63: two-output reductions 7 (sample mean) and 3.5 (element mean)', () => {
  const M = E.ch63.multi;
  assert.deepEqual(M.perSample, [5, 9]); near(M.sampleMean, 7); near(M.elementMean, 3.5);
});
test('ch63: accuracy of the affine stage-3 model and residual explorer', () => {
  const R = E.ch63.acc.report;
  near(R.mae, 1.97, 0.005); near(R.rmse, 2.54, 0.005); near(R.meanResidual, 0, 1e-9);
  assert.deepEqual(E.ch63.acc.rows.slice(0, 5).map((r) => r.price), [51.5, 45.1, 39.9, 19.3, 19.3]);
  assert.deepEqual(E.ch63.acc.yhat.slice(0, 5).map((v) => NN.scalar.round(v, 1)), [56.8, 46.3, 43, 17.5, 23.5]);
  near(E.ch63.curve.model.w[0], -2.59, 0.005); assert.ok(E.ch63.curve.report.residuals[0] > 20);
  const X = E.ch63.explorer; const rep = P.regressionReport(X.rows.map((r) => r.price), X.rows.map((r) => 1.5 * r.size + 10));
  near(rep.mae, 7.89, 0.005); near(rep.rmse, 9.67, 0.005); near(rep.meanResidual, 7.19, 0.005); near(1.5 * X.probe + 10, 40);
});
test('ch63: knowledge check 9, 1, −2', () => {
  const r = E.ch63.check.res; near(r.yhat, 9); near(r.loss, 1); near(r.dyhat, -2);
});

/* ---------- Chapter 64 ---------- */
test('ch64: houses A and B with z = −0.5·gap + 1', () => {
  const A = E.ch64.A, B = E.ch64.B;
  near(A.z, 2); near(A.p, 0.8808, 5e-5); near(A.loss, 0.1269, 5e-5); near(A.dz, -0.1192, 5e-5); assert.equal(A.decision, 1);
  near(B.z, -2); near(B.p, 0.1192, 5e-5); near(B.loss, 2.1269, 5e-5); near(B.dz, -0.8808, 5e-5); assert.equal(B.decision, 0);
  near(B.dw, B.dz * 6);
  assert.deepEqual(E.ch64.raw.map((r) => r.z), [3, 0.5, -3.5]);
});
test('ch64: penalties, stability and the check', () => {
  const p = E.ch64.penalties; near(p[2].bce, 2.3026, 5e-5); near(p[3].bce, 4.6052, 5e-5); near(p[3].sq, 0.9801);
  assert.equal(E.ch64.big.naive, Infinity); near(E.ch64.big.stable, 40, 1e-12);
  near(E.ch64.check.p, 0.5); near(E.ch64.check.loss, Math.LN2); near(E.ch64.check.dz, -0.5);
});
test('ch64: synthetic dataset and fitted logistic model are reproducible', () => {
  assert.equal(E.ch64.rows.length, 40);
  assert.equal(E.ch64.rows.filter((r) => r.sold).length, 20);
  near(E.ch64.fit.w[0], -0.427, 0.0005); near(E.ch64.fit.w[1], -0.115, 0.0005); near(E.ch64.fit.b, 1.740, 0.0005);
  assert.equal(E.ch64.accuracy, 33);
  // the fitted weights have the expected signs (higher gap, farther away → less likely to sell)
  assert.ok(E.ch64.fit.w[0] < 0 && E.ch64.fit.w[1] < 0);
});

/* ---------- Chapter 65 ---------- */
test('ch65: softmax([1, 2, 0]) and CCE for the villa', () => {
  const M = E.ch65.main;
  near(M.probs[0], 0.2447, 5e-5); near(M.probs[1], 0.6652, 5e-5); near(M.probs[2], 0.0900, 5e-5);
  near(M.steps.total, 1.5032, 5e-5); near(M.logSumExp, 2.4076, 5e-5);
  near(M.loss, 0.4076, 5e-5); assert.equal(M.pred, 1);
  near(M.grad[0], 0.2447, 5e-5); near(M.grad[1], -0.3348, 5e-5); near(M.grad[2], 0.0900, 5e-5);
  near(E.ch65.wrong.loss, 2.4076, 5e-5);
  near(E.ch65.sparseEqualsOneHot[0], E.ch65.sparseEqualsOneHot[1], 1e-15);
  near(E.ch65.check.res.loss, Math.log(3), 1e-12); near(E.ch65.check.res.grad[2], 1 / 3 - 1, 1e-12);
});

/* ---------- Chapter 66 ---------- */
test('ch66: likelihood, information, entropy, cross-entropy', () => {
  const L = E.ch66.lik; near(L.product, 0.3024, 1e-12); near(L.nll, 1.1960, 5e-5); near(L.meanNll, 0.2990, 5e-5); near(L.nll, -Math.log(0.3024), 1e-12);
  assert.equal(E.ch66.tiny.product, 0); near(E.ch66.tiny.logSum, -1115.72, 0.005);
  assert.deepEqual(E.ch66.info.map((i) => i.bits), [1, 2, 3, 0]);
  near(E.ch66.H, 1.5); near(E.ch66.CE, 1.75); near(E.ch66.KL, 0.25); near(E.ch66.oneHot.H, 0);
  near(E.ch66.check.bits, 2); near(E.ch66.check.nats, 1.3863, 5e-5); near(E.ch66.correctButCostly.loss, 0.5108, 5e-5);
});
test('ch66: MSE vs BCE gradient at z = −6 and log-softmax stability', () => {
  const G = E.ch66.mseVsBce; near(G.p, 0.00247, 5e-6); near(G.mseGrad, -0.00492, 5e-6); near(G.bceGrad, -0.99753, 5e-6); near(G.bce, 6.0025, 5e-5);
  assert.ok(E.ch66.stab.naive.every(Number.isNaN));
  near(E.ch66.stab.stable[0], -0.4076, 5e-5); near(E.ch66.stab.stable[2], -2.4076, 5e-5);
  E.ch66.stab.huge.forEach((v) => near(v, -Math.LN2, 1e-15));
});

/* ---------- Chapter 67 ---------- */
test('ch67: multilabel vs softmax on the same logits', () => {
  const M = E.ch67.multi;
  near(M.probs[0], 0.8808, 5e-5); near(M.probs[1], 0.2689, 5e-5); near(M.probs[2], 0.6225, 5e-5);
  near(M.loss, 0.9143, 5e-5); near(M.sum, 1.7722, 5e-5);
  // NN.network 'bce' sums over outputs per sample: same number
  near(NN.network.loss([E.ch67.z], [E.ch67.t], { loss: 'bce', layers: [{ W: [[0, 0, 0]], b: [0, 0, 0], act: 'identity' }] }), M.loss, 1e-12);
  const S = E.ch67.soft; near(S.probs.reduce((s, v) => s + v, 0), 1, 1e-12); near(S.probs[0], 0.7856, 5e-5);
  near(E.ch67.softBestForTwo, Math.LN2, 1e-6);
});
