/* Part 1 worked examples (NN.ex.p01). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p01;

test('ch02: dataset rows come from the seeded case study; roles are complete', () => {
  assert.equal(E.ch02.houses.length, 5);
  assert.deepEqual(E.ch02.houses[1], { id: 102, size: 17.8, bedrooms: 2, age: 8, price: 45.1 });
  assert.equal(E.ch02.columns.filter((c) => c.role === 'target').length, 1);
  assert.equal(E.ch02.columns.filter((c) => c.role === 'feature').length, 3);
});
test('ch02: min–max scaling of age 18 with min 8, max 32 = 10/24', () => {
  const s = E.ch02.scaling;
  assert.equal(s.min, 8); assert.equal(s.max, 32);
  assert.equal(s.pickScaled, 10 / 24);
  assert.ok(Math.abs(s.pickScaled - 0.42) < 0.005);
  assert.equal(Math.min(...s.scaled), 0); assert.equal(Math.max(...s.scaled), 1);
});

/* ---------- Chapter 03 — Understanding relationships ---------- */
const P1 = NN.part01;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
test('part01.correlation: exact line r = 1, reversed r = −1, no spread → null, validation', () => {
  near(P1.correlation([5, 10, 15, 20, 25], [20, 30, 40, 50, 60]), 1);
  near(P1.correlation([1, 2, 3], [3, 2, 1]), -1);
  assert.equal(P1.correlation([2, 2, 2], [1, 2, 3]), null);
  assert.throws(() => P1.correlation([1, 2], [1]), /length/);
  assert.throws(() => P1.correlation([1], [1]), /at least 2/);
  assert.throws(() => P1.correlation([1, NaN], [1, 2]), /finite/);
});
test('part01.fitLine: recovers an exact line; matches the normal equations on noisy data', () => {
  const f = P1.fitLine([5, 10, 15, 20, 25], [20, 30, 40, 50, 60]); near(f.m, 2); near(f.c, 10);
  assert.equal(P1.fitLine([3, 3], [1, 2]), null);
  const n = E.ch03.noisy, X = n.rows.map((r) => r.size), Y = n.rows.map((r) => r.price);
  // residuals of the least-squares line sum to zero and are uncorrelated with x
  const res = X.map((x, i) => Y[i] - (n.fit.m * x + n.fit.c));
  near(res.reduce((a, b) => a + b, 0), 0, 1e-9); near(res.reduce((a, r, i) => a + r * X[i], 0), 0, 1e-8);
});
test('ch03: slide numbers (stage 1, 2, 4 and the listing-number population)', () => {
  const C3 = E.ch03;
  near(C3.exact.r, 1); assert.deepEqual(C3.exact.pick, { size: 15, price: 40 });
  assert.equal(C3.noisy.rows.length, 20); assert.equal(C3.noisy.sigma, 4);
  assert.equal(NN.scalar.fmt(C3.noisy.fit.m, 2), '2.17'); assert.equal(NN.scalar.fmt(C3.noisy.fit.c, 2), '5.86');
  assert.equal(NN.scalar.fmt(C3.noisy.r, 2), '0.98');
  assert.deepEqual(C3.noisy.sides, { above: 10, below: 10, on: 0 });
  assert.equal(NN.scalar.fmt(C3.predict.yhat, 0), '32'); assert.equal(NN.scalar.fmt(C3.predict.yhat, 2), '31.91'); assert.equal(C3.predict.ruleYhat, 34);
  assert.equal(NN.scalar.fmt(C3.curve.r, 2), '−0.91');
  assert.equal(NN.scalar.fmt(C3.none.r, 2), '0.01');
  assert.ok(C3.curve.probe[0].curve > C3.curve.probe[0].line && C3.curve.probe[1].curve < C3.curve.probe[1].line && C3.curve.probe[2].curve > C3.curve.probe[2].line, 'too low, too high, too low');
  assert.equal(NN.scalar.fmt(C3.curve.truthFn(2), 1), '72.3');
  assert.deepEqual(P1.describe(0.98), { direction: 'positive', strength: 'very strong' });
  assert.deepEqual(P1.describe(-0.5), { direction: 'negative', strength: 'moderate' });
  assert.equal(P1.describe(0.05).direction, 'none');
  assert.deepEqual(P1.sides([1, 2, 3], [2, 4, 7], 2, 0), { above: 1, below: 0, on: 2 });
});

/* ---------- Chapter 04 — Understanding functions ---------- */
test('ch04: f(x)=x+2, g(x)=2x, h(x)=2x+10 tables, constant differences; q(x)=x²/10 differences change', () => {
  const C4 = E.ch04;
  assert.deepEqual(C4.fns.map((f) => f.values), [[2, 7, 12, 17, 22, 27], [0, 10, 20, 30, 40, 50], [10, 20, 30, 40, 50, 60]]);
  assert.deepEqual(C4.fns.map((f) => [...new Set(f.diffs)]), [[5], [10], [10]]);
  assert.deepEqual(C4.nonlinear.values, [0, 2.5, 10, 22.5, 40, 62.5]);
  assert.deepEqual(C4.nonlinear.diffs, [2.5, 7.5, 12.5, 17.5, 22.5]);
  assert.equal(C4.machine.fx, 5); assert.deepEqual(C4.mapping.outputs, [3, 4, 5]);
  assert.deepEqual([C4.evalH.ax, C4.evalH.fx], [24, 34]); assert.equal(C4.evalG.fx, 8);
  assert.deepEqual([C4.check.fx, C4.check.fx2], [11, -4]);
  assert.deepEqual(P1.linear(2, 10, 12), { ax: 24, fx: 34 });
  assert.throws(() => P1.linear(2, 'a', 1), /finite/);
});
