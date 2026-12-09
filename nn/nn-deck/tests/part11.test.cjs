/* Part 11 (Chapters 76–80) worked examples and maths. Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p11, P = NN.part11;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

test('ch76: 5 × 5 image, vertical-edge kernel — every output cell', () => {
  assert.deepEqual(E.ch76.out, [[0, 24, 25], [0, 25, 25], [0, 24, 25]]);
  const c = E.ch76.cell;
  assert.deepEqual(c.win, [[9, 8, 1], [8, 9, 0], [9, 9, 1]]);
  assert.deepEqual(c.products, [[9, 0, -1], [8, 0, 0], [9, 0, -1]]);
  assert.equal(c.sum, 24);
  assert.ok(c.products.flat().every((v) => !Object.is(v, -0)));
  // by hand: each output = Σ rows (left column − right column)
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    let s = 0; for (let i = 0; i < 3; i++) s += E.ch76.img[r + i][q] - E.ch76.img[r + i][q + 2];
    assert.equal(E.ch76.out[r][q], s);
  }
});
test('ch76: stride, padding and the output-size formula', () => {
  assert.deepEqual(E.ch76.stride2, [[0, 25], [0, 25]]);
  assert.equal(E.ch76.padded.length, 5); assert.equal(E.ch76.padded[0].length, 5);
  assert.deepEqual(E.ch76.padded[2], [-26, 0, 25, 25, 1]);
  assert.deepEqual(E.ch76.sizes.map((s) => s.out.size), [3, 2, 5, 112]);
  assert.equal(E.ch76.sizes[3].out.exact, false);
  assert.equal(E.ch76.check.out, 3);
  assert.throws(() => P.outSize(2, 5, 0, 1), /larger than the padded input/);
  assert.throws(() => P.outSize(5, 3, 0, 0), /integer ≥ 1/);
  assert.deepEqual(P.pad([[1]], 1), [[0, 0, 0], [0, 1, 0], [0, 0, 0]]);
});
test('ch76: pooling and parameter counts', () => {
  assert.deepEqual(E.ch76.pool, [[25, 25], [3, 26]]);
  assert.deepEqual(E.ch76.poolMean, [[12.75, 12.5], [1, 12.75]]);
  assert.deepEqual(E.ch76.params, { dense: 234, conv: 10, photoDense: 9633856, photoConv: 1792 });
});
test('ch77: unrolled RNN over three months', () => {
  const s = E.ch77.steps;
  near(s[0].z, 0.25); near(s[0].h, Math.tanh(0.25));
  near(s[1].z, 0.3 + 0.8 * Math.tanh(0.25)); near(s[1].h, 0.45891, 1e-5);
  near(s[2].h, 0.64526, 1e-5);
  const b = E.ch77.bptt;
  b.factors.forEach((f, i) => near(f, 0.8 * (1 - s[i].h ** 2)));
  near(b.grad[0], b.factors[0] * b.factors[1] * b.factors[2]); near(b.grad[0], 0.2217, 1e-4);
  assert.equal(E.ch77.check.h, 0);
});
test('ch77: gradient through time vanishes for w_h = 0.8, explodes for w_h = 1.5 with h = 0', () => {
  near(E.ch77.decay(0.8, 0.5, 30)[0], 1); assert.ok(E.ch77.decay(0.8, 0.5, 30)[29] < 1e-8);
  near(E.ch77.decay(1.5, 0, 30)[29], 1.5 ** 29, 1e-3);
});
test('ch78: one LSTM step by hand', () => {
  const s = E.ch78.step;
  assert.deepEqual(s.z, { f: 2, i: 0, g: 1, o: 0 });
  near(s.f, 1 / (1 + Math.exp(-2))); near(s.i, 0.5); near(s.g, Math.tanh(1)); near(s.o, 0.5);
  near(s.c, s.f * 2 + 0.5 * Math.tanh(1)); near(s.c, 2.1424, 1e-4); near(s.h, 0.4864, 1e-4);
  near(E.ch78.check.c, 0.6);
});
test('ch78: GRU step and the gradient paths', () => {
  const g = E.ch78.gstep;
  near(g.z, 0.5); near(g.r, 1 / (1 + Math.exp(-1))); near(g.h, 0.5 * 0.5 + 0.5 * g.cand); near(g.h, 0.5995, 1e-4);
  near(E.ch78.path.lstm[3], 0.95 ** 20); near(E.ch78.path.rnnv[3], 0.5 ** 20);
});
test('ch79: scaled dot-product attention by hand', () => {
  const a = E.ch79.att;
  assert.deepEqual(a.Q, [[1, 0], [1, 1], [2, 1]]); assert.deepEqual(a.K, [[1, 1], [0, 1], [1, 2]]); assert.deepEqual(a.V, [[2, 0], [0, 1], [2, 1]]);
  assert.deepEqual(a.scores, [[1, 0, 1], [2, 1, 3], [3, 1, 4]]);
  a.weights.forEach((r) => near(r.reduce((x, y) => x + y, 0), 1));
  const e = [3, 1, 4].map((v) => Math.exp(v / Math.sqrt(2))), t = e[0] + e[1] + e[2];
  a.weights[2].forEach((w, j) => near(w, e[j] / t));
  near(a.out[2][0], 1.851, 5e-4); near(a.out[2][1], 0.694, 5e-4);
  assert.deepEqual(E.ch79.withQuery([2, 1]).weights[0], a.weights[2]);
  near(E.ch79.check.w[0], Math.exp(2) / (Math.exp(2) + 2));
  assert.throws(() => P.attend([[1, 2]], [[1]], [[1]]), /components/);
});
test('ch79: plain exponentials and the unscaled comparison', () => {
  near(E.ch79.exps[0], Math.exp(3 / Math.sqrt(2))); near(E.ch79.expTotal, 27.289, 1e-3);
  E.ch79.exps.forEach((e, j) => near(e / E.ch79.expTotal, E.ch79.att.weights[2][j]));
  near(E.ch79.unscaled[2], 0.7054, 1e-4);
});
test('ch79: positional encoding', () => {
  const pe = E.ch79.peTable;
  assert.deepEqual(pe[0], [0, 1, 0, 1]); near(pe[1][0], Math.sin(1)); near(pe[2][1], Math.cos(2)); near(pe[1][2], Math.sin(0.01));
});
test('ch80: one full training step of the 2-2-1 network', () => {
  const s = E.ch80.step;
  near(s.cache.output[0][0], 1.4); near(s.loss, 2.56); near(s.newLoss, 0.0230068, 1e-6);
  near(s.next.layers[1].W[0][0], 0.892); near(s.next.layers[1].b[0], 0.36); near(s.next.layers[0].W[0][0], 0.612);
});
test('ch80: playground — tanh fits the curve, a straight line underfits, small ReLU nets can die', () => {
  const b = E.ch80.base();
  near(b.train[300], 5.30, 0.01); near(b.val[300], 9.79, 0.01);
  const lin = E.ch80.run(3, 3, -1.5, 300); near(lin.train[300], 86.5, 0.05);
  near(E.ch80.run(3, 2, -1.5, 300).train[300], lin.train[300], 0.05);
  assert.equal(E.ch80.pg.train.length + E.ch80.pg.val.length, 30);
  assert.equal(b.predict([5]).length, 1);
});
test('ch80: inference on a new house and the integrated check', () => {
  const f = E.ch80.infer(); near(f.pred, 48.52, 0.01); near(f.truth, 15 + 80 * Math.exp(-5 / 6));
  near(E.ch80.check.grad, -3.84); near(E.ch80.check.wNew, 0.892);
  near(E.ch80.check.grad, E.ch80.step.grads[1].dW[0][0]);
});
