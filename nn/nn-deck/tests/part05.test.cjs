/* Part 5 worked examples (NN.ex.p05) and maths (NN.part05). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p05, P = NN.part05, A = NN.activation;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
const r = (v, d) => NN.scalar.round(v, d);

/* ───────── NN.part05 ───────── */
test('part05.leastSquares: exact recovery of a known affine rule; validation', () => {
  const f = P.leastSquares([1, 2, 3, 4], [12, 14, 16, 18]);
  near(f.w[0], 2); near(f.b, 10); near(f.mse, 0);
  const g = P.leastSquares([[1, 0], [2, 1], [3, 0], [4, 1], [0, 0]], [3, 8, 7, 12, 1]);   // y = 2x₁ + 3x₂ + 1
  near(g.w[0], 2); near(g.w[1], 3); near(g.b, 1);
  assert.throws(() => P.leastSquares([1, 1, 1], [1, 2, 3]), /collinear/);
  assert.throws(() => P.leastSquares([1, 2], [1]), /length/);
  assert.throws(() => P.leastSquares([1], [1]), /at least/);
});
test('part05.composeAffine / runAffine: 3(2x + 1) + 4 = 6x + 7', () => {
  const c = P.composeAffine([{ w: 2, b: 1 }, { w: 3, b: 4 }]);
  assert.equal(c.w, 6); assert.equal(c.b, 7);
  for (const x of [-3, 0, 5, 10]) near(P.runAffine([{ w: 2, b: 1 }, { w: 3, b: 4 }], x)[2], 6 * x + 7);
  assert.throws(() => P.composeAffine([]), /at least one/);
  assert.throws(() => P.composeAffine([{ w: NaN, b: 0 }]), /finite/);
});
test('part05.collapseNet equals the identity network on random inputs; rejects nonlinear layers', () => {
  const net = E.ch26.net, one = P.collapseNet(net);
  for (const x of [[1, 2], [-3, 0.5], [0, 0]]) {
    const y = NN.network.forward(net, [x]).output[0][0];
    near(y, x[0] * one.W[0][0] + x[1] * one.W[1][0] + one.b[0], 1e-12);
  }
  assert.throws(() => P.collapseNet(E.ch35.reluNet), /only identity/);
});
test('part05.perceptron, epoch and PReLU', () => {
  assert.deepEqual(P.perceptron([2, -1], 10, [15, 35]), { products: [30, -35], z: 5, yhat: 1 });
  assert.equal(P.perceptron([1, 1], 0, [0, 0]).yhat, 1);                      // step(0) = 1
  assert.throws(() => P.perceptron([1, 1], 0, [1]), /length/);
  assert.throws(() => P.perceptronEpoch([1], 0, [{ x: [1], y: 1 }], 0), /> 0/);
  assert.throws(() => P.perceptronCorrect([1], 0, [{ x: [1], y: 2 }]), /binary target/);
  assert.deepEqual(P.prelu(-4, 0.25), { f: -1, dz: 0.25, dalpha: -4 });
  assert.deepEqual(P.prelu(3, 0.25), { f: 3, dz: 1, dalpha: 0 });
  // ∂f/∂α by finite differences
  const h = 1e-6; near((P.prelu(-4, 0.25 + h).f - P.prelu(-4, 0.25 - h).f) / (2 * h), -4, 1e-6);
});
test('part05.sigmoidSteps / tanhSteps / slopeChain', () => {
  const s = P.sigmoidSteps(2); near(s.naive, s.value, 1e-15); near(s.slope, A.sigmoid.df(2));
  const t = P.tanhSteps(1); near(t.num / t.den, t.value, 1e-15); near(t.slope, A.tanh.df(1));
  assert.deepEqual(P.slopeChain(0.25, 3), [0.25, 0.0625, 0.015625]);
  assert.throws(() => P.slopeChain(0.25, 0), /positive integer/);
});

/* ───────── Chapter 26 ───────── */
test('ch26: best line on stage 4, residual runs, hinge network and stage-5 fits', () => {
  const c = E.ch26;
  assert.equal(r(c.line.w[0], 2), -2.59); assert.equal(r(c.line.b, 2), 67.56);
  assert.equal(r(c.lineMse, 1), 75.4); assert.equal(r(c.truthMse, 1), 4.8);
  assert.deepEqual(c.signRuns.map((x) => [x.s, x.n]), [[1, 6], [-1, 15], [1, 9]]);
  assert.equal(r(c.hingeMse, 1), 9.4);
  assert.deepEqual(c.hingeAt.map((h) => h.y), [90, 74, 42, 30, 18, 18]);
  assert.equal(r(c.parallel.w[0], 2), 2.19); assert.equal(r(c.parallel.w[1], 2), 21.91); assert.equal(r(c.parallel.b, 2), -2.56);
  assert.equal(r(c.parallel.mse, 1), 16.7); assert.equal(r(c.interact.mse, 1), 6.1);
  assert.deepEqual(c.gapAt.map((g) => g.truth), [12, 30]);
  assert.equal(r(NN.loss.mse(c.stage4.rows.map((x) => x.price), c.stage4.rows.map(() => 35)), 0), 455);
});
test('ch26: stacking collapses (scalar, 3 layers, vector) and linear vs affine', () => {
  const c = E.ch26;
  assert.deepEqual(c.stackVals, [5, 11, 37]);
  assert.deepEqual([c.stackOne.w, c.stackOne.b], [6, 7]);
  assert.deepEqual([c.stack3One.w, c.stack3One.b], [-6, 3]);
  near(c.netOne.W[0][0], 0.23, 1e-12); near(c.netOne.W[1][0], 0.45, 1e-12); near(c.netOne.b[0], 0.27, 1e-12);
  near(c.netOut, 1.4, 1e-12);
  assert.deepEqual([c.checkOne.w, c.checkOne.b], [-6, 9]);
  const f = (x) => 2 * x + 10; assert.equal(f(5) + f(10), 50); assert.equal(f(15), 40);
  assert.equal(c.ring.length, 26); assert.ok(c.ring.every((p) => (Math.hypot(p.east, p.north) < 4) === !!p.liked));
});

/* ───────── Chapter 27 ───────── */
test('ch27: identity neuron and its derivative', () => {
  const h = E.ch27.house; assert.equal(A.identity.f(h.w * h.x + h.b), 20);
  E.ch27.table.forEach((z) => { assert.equal(A.identity.f(z), z); assert.equal(A.identity.df(z), 1); });
  const k = E.ch27.check; assert.equal(k.w * k.x + k.b, 2);
  assert.ok(E.ch27.squashed < 1 && E.ch27.squashed > 0.999999);
});

/* ───────── Chapter 28 ───────── */
test('ch28: synthetic sold-in-30-days data, hand perceptron, learning epoch, staircase', () => {
  const c = E.ch28;
  assert.equal(c.rows.length, 14); assert.equal(c.rows.filter((x) => x.sold).length, 6);
  assert.deepEqual(c.rows[3], { size: 25.9, price: 52.6, sold: 1 });
  assert.equal(c.handCorrect, 14);
  assert.deepEqual(c.housesOut.map((o) => [o.z, o.yhat]), [[5, 1], [-8, 0]]);
  near(c.confidenceOut[0].z, 0.1, 1e-9); assert.equal(c.confidenceOut[1].z, 40);
  assert.deepEqual(c.stepTable.map(A.step.f), [0, 0, 1, 1, 1]);
  assert.equal(c.learnBefore, 9); assert.equal(c.learnAfter, 14);
  const up = c.epoch.steps.filter((s) => s.err);
  assert.equal(up.length, 2); assert.equal(up[0].i, 3); near(up[0].z, -0.8, 1e-9);
  up[0].wNew.forEach((v, j) => near(v, [2.0518, -0.8948][j], 1e-12)); near(up[0].bNew, 0.002, 1e-12);
  near(up[1].z, -0.69592, 1e-9); up[1].wNew.forEach((v, j) => near(v, [2.069, -0.8538][j], 1e-12));
  assert.deepEqual([c.checkOut.z, c.checkOut.yhat], [-2, 0]);
  const errs = new Set(c.staircase.map((s) => s.errors)); assert.ok(errs.size < 12);   // a few flat levels
  assert.equal(c.staircase.find((s) => s.b === 10).errors, 0);
  assert.equal(A.step.df(0), 0); assert.deepEqual(A.step.nondiff, [0]);
});

/* ───────── Chapter 29 ───────── */
test('ch29: sigmoid values, slopes, chain, stability, houses', () => {
  const c = E.ch29;
  assert.deepEqual(c.manual.map((m) => r(m.value, 3)), [0.5, 0.881, 0.119]);
  assert.equal(r(c.manual[1].expNeg, 3), 0.135); assert.equal(r(c.manual[1].denom, 3), 1.135);
  assert.deepEqual(c.table.map((t) => r(t.s, 3)), [0.018, 0.119, 0.5, 0.881, 0.982]);
  assert.deepEqual(c.slopes.map((s) => r(s.ds, 4)), [0.25, 0.105, 0.0066]);
  assert.equal(r(c.chain[4], 6), 0.000977);
  assert.equal(c.large.naiveExp, Infinity); assert.equal(c.large.stable, 0);
  assert.ok(A.sigmoid.f(-800) >= 0 && Number.isFinite(A.sigmoid.f(800)));
  assert.deepEqual(c.houses.map((h) => [h.z, r(h.p, 3)]), [[5, 0.993], [-1, 0.269]]);
  near(c.check.s, 1 - A.sigmoid.f(2), 1e-15); assert.equal(r(c.check.ds, 3), 0.105);
  // derivative identity σ' = σ(1 − σ) against finite differences
  for (const z of [-3, 0, 1.5]) near(A.sigmoid.df(z), NN.derivative.numeric(A.sigmoid.f, z), 1e-8);
});

/* ───────── Chapter 30 ───────── */
test('ch30: tanh values, slopes, relation to sigmoid, zero-centred means', () => {
  const c = E.ch30, m = c.manual[0];
  assert.equal(r(m.expPos, 3), 2.718); assert.equal(r(m.expNeg, 3), 0.368);
  assert.equal(r(m.num, 3), 2.35); assert.equal(r(m.den, 3), 3.086); assert.equal(r(m.value, 3), 0.762);
  assert.deepEqual(c.table.map((t) => r(t.t, 3)), [-0.995, -0.762, 0, 0.762, 0.995]);
  near(c.viaSigmoid.value, Math.tanh(1), 1e-12);
  assert.deepEqual(c.slopes.map((s) => r(s.dt, 3)), [1, 0.42, 0.01]);
  assert.deepEqual(c.slopes.map((s) => r(s.ds, 3)), [0.25, 0.197, 0.045]);
  assert.equal(r(c.meanSigmoid, 2), 0.51); assert.equal(r(c.meanTanh, 2), 0.05);
  assert.equal(r(c.check.t, 3), -0.762); assert.equal(r(c.check.dt, 2), 0.42);
  for (const z of [-2, 0.3, 2]) near(A.tanh.df(z), NN.derivative.numeric(A.tanh.f, z), 1e-8);
});

/* ───────── Chapter 31 ───────── */
test('ch31: ReLU values, derivative convention, chains, dead neuron, hinge fit', () => {
  const c = E.ch31;
  assert.deepEqual(c.table.map(A.relu.f), [0, 0, 0, 2, 7]);
  assert.deepEqual(c.table.map(A.relu.df), [0, 0, 0, 1, 1]);   // 0 at z = 0 is a convention
  assert.deepEqual(A.relu.nondiff, [0]);
  assert.deepEqual(c.commission.sale.map((s) => A.relu.f(s - c.commission.target)), [0, 5, 20]);
  assert.equal(c.chainRelu[4], 1); assert.equal(r(c.chainSigmoid[4], 6), 0.000977);
  assert.ok(c.deadZ.every((z) => z < 0)); assert.equal(r(Math.max(...c.deadZ), 2), -7.95);
  assert.equal(r(c.hingeDefaultMse, 1), 28.5);
  assert.deepEqual(c.check.map(A.relu.f), [0, 0, 3]);
});

/* ───────── Chapter 32 ───────── */
test('ch32: variants at worked points', () => {
  const c = E.ch32;
  near(c.leaky.f, -0.05, 1e-15); assert.equal(c.leaky.df, 0.01);
  assert.deepEqual([c.prelu.f, c.prelu.dz, c.prelu.dalpha], [-1, 0.25, -4]);
  assert.deepEqual(c.elu.map((e) => r(e.f, 3)), [-0.632, -0.993]);
  assert.deepEqual(c.gelu.map((e) => r(e.f, 3)), [0.841, -0.159]);
  assert.deepEqual(c.silu.map((e) => r(e.f, 3)), [0.731, -0.269]);
  assert.equal(r(c.softplus0, 3), 0.693);
  assert.equal(r(c.geluMin.z, 2), -0.75); assert.equal(r(c.geluMin.f, 2), -0.17);
  assert.equal(r(c.siluMin.z, 2), -1.28); assert.equal(r(c.siluMin.f, 2), -0.28);
  near(c.check.leaky, -0.2, 1e-15); assert.equal(c.check.silu0, 0);
  // ELU (α = 1) has matching one-sided slopes at 0
  near(A.elu.df(-1e-12), 1, 1e-9);
  for (const k of ['elu', 'gelu', 'silu', 'softplus']) for (const z of [-2, -0.5, 0.7, 2]) near(A[k].df(z), NN.derivative.numeric(A[k].f, z), 1e-6);
});

/* ───────── Chapter 33 ───────── */
test('ch33: softmax by hand, stable form, shift and scale, not element-wise', () => {
  const c = E.ch33;
  assert.deepEqual(c.naiveExps.map((v) => r(v, 3)), [7.389, 2.718, 1]);
  assert.equal(r(c.naiveTotal, 3), 11.107);
  assert.deepEqual(c.steps.probs.map((p) => r(p, 3)), [0.665, 0.245, 0.09]);
  c.naiveProbs.forEach((p, i) => near(p, c.steps.probs[i], 1e-15));
  near(c.steps.probs.reduce((s, p) => s + p, 0), 1, 1e-15);
  assert.deepEqual(c.steps.shifted, [0, -1, -2]);
  assert.equal(c.naive.reduce((s, v) => s + v, 0), 0);
  c.shiftedSteps.probs.forEach((p, i) => near(p, c.steps.probs[i], 1e-12));
  c.hugeSteps.probs.forEach((p, i) => near(p, c.steps.probs[i], 1e-12));
  assert.equal(c.hugeNaiveExp, Infinity);
  assert.deepEqual(c.shiftedNaiveExps.map((v) => Math.round(v)), [162755, 59874, 22026]);
  assert.deepEqual(c.doubledProbs.map((p) => r(p, 3)), [0.867, 0.117, 0.016]);
  assert.deepEqual(c.changedProbs.map((p) => r(p, 3)), [0.259, 0.705, 0.035]);
  assert.deepEqual(c.sigmoidEach.map((p) => r(p, 3)), [0.881, 0.731, 0.5]); assert.equal(r(c.sigmoidEachSum, 2), 2.11);
  assert.deepEqual(c.checkSteps.probs.map((p) => r(p, 3)), [0.468, 0.468, 0.063]);
  near(c.twoClass.softmax, c.twoClass.sigmoid, 1e-15);
  assert.equal(r(c.jac.d11, 3), 0.223); assert.equal(r(c.jac.d12, 3), -0.163); assert.equal(r(c.jac.d13, 3), -0.06);
  [c.jac.d11, c.jac.d12, c.jac.d13].forEach((v, j) => near(v, c.jac.row[j], 1e-15));
  near(c.jac.d11 + c.jac.d12 + c.jac.d13, 0, 1e-15);
  near(c.p1Of(2), c.steps.probs[0], 1e-15);
  near(c.jac.d11, NN.derivative.numeric(c.p1Of, 2), 1e-7);
});

/* ───────── Chapter 34 ───────── */
test('ch34: slope table', () => {
  const t = E.ch34.slopeTable;
  assert.deepEqual(t[0].v.map((v) => r(v, 3)), [0.007, 0.105, 0.105, 0.007]);
  assert.deepEqual(t[1].v.map((v) => r(v, 3)), [0, 0.071, 0.071, 0]);
  assert.deepEqual(t[2].v, [0, 0, 1, 1]);
});

/* ───────── Chapter 35 ───────── */
test('ch35: AND, OR by one perceptron; XOR by hand-chosen 2-2-1 networks; linear version fails', () => {
  const c = E.ch35;
  assert.deepEqual(c.andOut, c.and); assert.deepEqual(c.orOut, c.or);
  assert.deepEqual(c.stepFwd.A[1], [[0, 0], [1, 0], [1, 0], [1, 1]]);
  assert.deepEqual(c.stepFwd.output.map((o) => o[0]), c.xor);
  assert.deepEqual(c.stepFwd.Z[1].map((o) => o[0]), [-0.5, 0.5, 0.5, -1.5]);
  assert.deepEqual(c.reluFwd.A[1], [[0, 0], [1, 0], [1, 0], [2, 1]]);
  assert.deepEqual(c.reluFwd.output.map((o) => o[0]), c.xor);
  assert.deepEqual(c.linearFwd.output.map((o) => o[0]), [2, 1, 1, 0]);
  assert.deepEqual(c.linearOne, { W: [[-1], [-1]], b: [2] });
  // no single perceptron on a grid of weights solves XOR
  let best = 0;
  for (let w1 = -3; w1 <= 3; w1 += 0.5) for (let w2 = -3; w2 <= 3; w2 += 0.5) for (let b = -3; b <= 3; b += 0.25) best = Math.max(best, P.perceptronCorrect([w1, w2], b, c.xorData));
  assert.equal(best, 3);
});
