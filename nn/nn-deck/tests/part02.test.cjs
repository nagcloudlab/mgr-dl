/* Part 2 maths (NN.part02) and worked examples (NN.ex.p02), Chapters 05–10. Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const P2 = NN.part02, E = NN.ex.p02, S = NN.scalar;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

/* ---------- maths ---------- */
test('part02.neuron: z = wx + b, identity activation, validation', () => {
  const n = P2.neuron(10, 2, 10);
  assert.equal(n.wx, 20); assert.equal(n.z, 30); assert.equal(n.a, 30); assert.equal(n.yhat, 30); assert.equal(n.act, 'identity');
  assert.equal(P2.neuron(0, 5, -4).yhat, -4);
  assert.throws(() => P2.neuron(NaN, 1, 0), /finite|number/);
  assert.throws(() => P2.neuron(1, 1, 0, 'nope'));
});
test('part02.neuronMulti: contributions, shared bias, length check', () => {
  const n = P2.neuronMulti([12, 3], [2, 4], 6);
  assert.deepEqual(n.contributions, [24, 12]); assert.equal(n.sum, 36); assert.equal(n.z, 42); assert.equal(n.yhat, 42);
  assert.throws(() => P2.neuronMulti([1, 2], [1], 0), /length/);
});
test('part02.fitThroughOrigin: Σxy / Σx², error when all inputs are 0', () => {
  near(P2.fitThroughOrigin([5, 10, 15, 20, 25], [20, 30, 40, 50, 60]), 3500 / 1375);
  near(P2.fitThroughOrigin([1, 2], [2, 4]), 2);
  assert.throws(() => P2.fitThroughOrigin([0, 0], [1, 2]), /not determined/);
});
test('part02.scale: value and kind for every case', () => {
  const k = (kk) => P2.scale(kk, 12).kind;
  assert.equal(P2.scale(2, 12).value, 24);
  assert.equal(k(2), 'stretch'); assert.equal(k(0.5), 'shrink'); assert.equal(k(1), 'same'); assert.equal(k(0), 'collapse');
  assert.equal(k(-1), 'flip'); assert.equal(k(-2), 'flip-stretch'); assert.equal(k(-0.5), 'flip-shrink');
  assert.throws(() => P2.scale(Infinity, 1));
});

/* ---------- Chapter 05 — Scalars ---------- */
test('ch05: slide numbers', () => {
  const c = E.ch05;
  assert.equal(c.eval.wx, 24); assert.equal(c.eval.yhat, 34); assert.equal(c.wrongOrder, 44);
  assert.deepEqual(c.scaling.ks.map((r) => [r.k, r.value, r.kind]), [[2, 24, 'stretch'], [0.5, 6, 'shrink'], [-1, -12, 'flip'], [0, 0, 'collapse']]);
  assert.equal(c.signs.neg, -20); assert.equal(c.signs.sub.yhat, 14);
  assert.deepEqual(c.inputsVsParams.map((n) => n.yhat), [20, 30, 40]);
  assert.equal(c.check.yhat, 20);
});

/* ---------- Chapter 06 — The artificial neuron ---------- */
test('ch06: one neuron 10 → 20 → 30; three models SAE 125 / 50 / 0; check 13', () => {
  const c = E.ch06;
  assert.equal(c.one.wx, 20); assert.equal(c.one.yhat, 30); assert.equal(c.target, 30);
  assert.deepEqual(c.houses.map((h) => [h.x, h.wx, h.yhat, h.y]), [[5, 10, 20, 20], [10, 20, 30, 30], [15, 30, 40, 40], [20, 40, 50, 50], [25, 50, 60, 60]]);
  assert.deepEqual(c.models.map((m) => m.sae), [125, 50, 0]);
  assert.equal(c.check.yhat, 13);
});

/* ---------- Chapter 07 — Weights ---------- */
test('ch07: scaling table, signs, age weight, sensitivity, best weight with b = 0', () => {
  const c = E.ch07;
  assert.deepEqual(c.ws.map((n) => n.wx), [5, 10, 20, 30]);
  assert.deepEqual(c.signs.map((n) => n.wx), [20, 0, -20]);
  near(c.age.w, -0.3); near(c.age.wx, -6); near(c.age.wx2, -9);
  assert.equal(c.sensitivity.y2 - c.sensitivity.y1, 2);
  assert.equal(c.initial.w, 1); assert.equal(c.initial.sae, 125);
  near(c.best0.w, 3500 / 1375); assert.equal(S.fmt(c.best0.w, 2), '2.55');
  near(c.best0.sae, 200 / 11); assert.equal(S.fmt(c.best0.sae, 1), '18.2');
  assert.equal(S.fmt(c.best0.yhat[0], 1), '12.7'); assert.equal(S.fmt(c.best0.yhat[4], 1), '63.6');
  near(c.units.perSqft * 1200, c.units.perHundred * 12);
  near(c.check.wx, -6); near(c.check.dwx, -3);
  // speaker-note fact: the SAE-minimising weight through the origin (weighted median of y/x) is 2.5, miss 17.5
  const H = NN.data.houses5; assert.equal(NN.loss.sae(H.Y, H.X.map((x) => 2.5 * x)), 17.5);
});

/* ---------- Chapter 08 — Bias ---------- */
test('ch08: shifts, negative bias, bias as weight on 1, check', () => {
  const c = E.ch08;
  assert.deepEqual(c.biases.map((r) => r.at10), [20, 30, 40]);
  assert.equal(c.negative.wx, 20); assert.equal(c.negative.yhat, 10);
  assert.deepEqual(c.shiftTable.map((r) => [r.b0, r.b10]), [[10, 20], [20, 30], [30, 40], [40, 50], [50, 60]]);
  assert.deepEqual(c.asWeight.contributions, [20, 10]); assert.equal(c.asWeight.yhat, 30);
  assert.equal(c.check.at0, -4); assert.equal(c.check.at3, 2);
  assert.equal(c.sae.b0, 50); assert.equal(c.sae.b10, 0);
});

/* ---------- Chapter 09 — The complete single-input neuron ---------- */
test('ch09: customer 34, check 16', () => {
  const c = E.ch09;
  assert.equal(c.customer.wx, 24); assert.equal(c.customer.yhat, 34);
  assert.equal(c.check.wx, 21); assert.equal(c.check.yhat, 16);
  assert.deepEqual([c.calc.x, c.calc.w, c.calc.b], [12, 2, 10]);
});

/* ---------- Chapter 10 — Multiple-input neurons ---------- */
test('ch10: two-input 42, same size 34 vs 42, one-input 30, three features 46.08, check 29', () => {
  const c = E.ch10;
  assert.deepEqual(c.two.contributions, [24, 12]); assert.equal(c.two.sum, 36); assert.equal(c.two.yhat, 42);
  assert.deepEqual(c.sameSize.map((r) => r.yhat), [34, 42]);
  assert.equal(c.oneInput.yhat, 30);
  assert.deepEqual(c.three.contributions.map((v) => S.fmt(v, 2)), ['28.48', '8', S.fmt(-2.4, 2)]); near(c.three.contributions[2], -2.4);
  near(c.three.z, 46.08, 1e-9); assert.equal(c.three.house.price, 45.1);
  assert.deepEqual(c.table.map((t) => S.fmt(t.z, 2)), ['55.22', '46.08', '42.28', '16.8']);
  assert.deepEqual(c.check.contributions, [15, 10]); assert.equal(c.check.yhat, 29);
});
