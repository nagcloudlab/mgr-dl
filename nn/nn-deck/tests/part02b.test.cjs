/* Chapters 11–13 worked examples (NN.ex.p02b, NN.part02b). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p02b, M = NN.part02b, V = NN.vector;
const near = (a, b, t = 1e-12) => assert.ok(Math.abs(a - b) <= t, `${a} ≉ ${b}`);

test('continuity: chapters 11–13 start from the Chapter 10 neuron x = [12, 3], w = [2, 4], b = 6 → 42', () => {
  const TI = NN.data.examples.twoInput;
  for (const ch of [E.ch11, E.ch12, E.ch13]) { assert.deepEqual(ch.x, TI.x); assert.deepEqual(ch.w, TI.w); assert.equal(ch.b, TI.b); }
  assert.deepEqual(M.neuron(TI.w, TI.x, TI.b), { products: [24, 12], dot: 36, z: 42, yhat: 42 });
});
test('ch11: vector operations shown on the slides', () => {
  assert.deepEqual(E.ch11.added, [14, 4]);
  assert.deepEqual(E.ch11.scaledW, [200, 400]);
  assert.deepEqual(E.ch11.hadamard, [24, 12]);
  assert.deepEqual(E.ch11.swapped, [3, 12]);
  assert.deepEqual(E.ch11.house3.x, [17.8, 2, 8]);
  assert.deepEqual(E.ch11.check.hadamard, [20, 8]);
  assert.deepEqual(E.ch11.check.added, [15, 3]);
  // calculator defaults: u + v = [14, 4], 2u = [24, 6], u ⊙ v = [24, 3]
  const c = E.ch11.calc;
  assert.deepEqual(V.add(c.u, c.v), [14, 4]); assert.deepEqual(V.scale(c.u, c.k), [24, 6]); assert.deepEqual(V.mul(c.u, c.v), [24, 3]);
  assert.throws(() => V.add([1, 2], [1, 2, 3]), /length mismatch/);
});
test('ch12: dot product step by step', () => {
  assert.deepEqual(E.ch12.neuron, { products: [24, 12], dot: 36, z: 42, yhat: 42 });
  assert.deepEqual(E.ch12.three.neuron, { products: [24, 12, -10], dot: 26, z: 32, yhat: 32 });
  assert.deepEqual(E.ch12.check.neuron, { products: [12, -5, 2], dot: 9, z: 10, yhat: 10 });
  assert.equal(V.dot(E.ch12.w, E.ch12.x), V.dot(E.ch12.x, E.ch12.w));                // commutative
  assert.throws(() => V.dot(E.ch12.mismatch.w, E.ch12.mismatch.x), /length mismatch 2 vs 3/);
  assert.throws(() => M.neuron(E.ch12.mismatch.w, E.ch12.mismatch.x, 0), /one weight per input/);
  // w ⊙ x is a vector; w · x is its sum
  assert.equal(V.sum(V.mul(E.ch12.w, E.ch12.x)), 36);
});
test('ch13: shared parameters, initial values and parameter counts', () => {
  assert.deepEqual(E.ch13.houses.map((h) => h.yhat), [42, 34, 62]);
  assert.deepEqual(E.ch13.init.w, [0.13, -0.28]); assert.equal(E.ch13.init.b, 0);
  near(E.ch13.init.yhat, 0.72);
  assert.deepEqual(E.ch13.counts.map((c) => c.total), [2, 3, 4, 11, 101]);
  assert.equal(E.ch13.check.total, 4);
  assert.deepEqual(M.paramCount(2), { weights: 2, biases: 1, total: 3 });
  assert.deepEqual(M.paramCount(3, 4), { weights: 12, biases: 4, total: 16 });
  assert.throws(() => M.paramCount(0), /positive integer/);
  assert.throws(() => M.paramCount(2.5), /positive integer/);
  assert.equal(new Set(E.ch13.items.map((i) => i.role)).size, 3);
});
