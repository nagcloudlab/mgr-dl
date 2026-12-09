/* Part 6 worked examples (NN.ex.p06) and maths (NN.part06). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p06, P = NN.part06, M = NN.matrix, N = NN.network;
const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);
const closeAll = (a, b, tol = 1e-9) => { assert.equal(a.length, b.length); a.forEach((v, i) => (Array.isArray(v) ? closeAll(v, b[i], tol) : close(v, b[i], tol))); };

test('ch36: three neurons read the same house [12, 3]', () => {
  assert.deepEqual(E.ch36.x, [12, 3]);
  const s = E.ch36.neurons.map((n) => P.neuronSteps(E.ch36.x, n.w, n.b, 'relu'));
  closeAll(s.map((t) => t.products), [[24, 12], [12, -15], [6, 6]]);
  closeAll(s.map((t) => t.sum), [36, -3, 12]);
  closeAll(s.map((t) => t.z), [42, -1, 8]);
  closeAll(s.map((t) => t.a), [42, 0, 8]);
  // neuron 1 is the Part-2 two-input neuron
  assert.deepEqual(E.ch36.neurons[0].w, NN.data.examples.twoInput.w);
  // check: house [10, 2]
  closeAll(E.ch36.neurons.map((n) => P.neuronSteps(E.ch36.check.x, n.w, n.b, 'relu').z), [34, 2, 5]);
});

test('ch37: W stacks the neuron weight vectors as columns (inputs × neurons)', () => {
  assert.deepEqual(M.shape(E.ch37.W), [2, 3]);
  E.ch36.neurons.forEach((n, j) => { assert.deepEqual(E.ch37.W.map((r) => r[j]), n.w); assert.equal(E.ch37.b[j], n.b); });
  assert.equal(E.ch37.W[1][1], -5);                               // w₂₂
  assert.deepEqual(M.transpose(E.ch37.W), [[2, 4], [1, -5], [0.5, 2]]);
  closeAll(M.add(E.ch37.W, E.ch37.dW), [[2.5, 1, 0], [3, -4, 2]]);
  assert.deepEqual(E.ch37.X, [[24.2, 3, 25], [17.8, 2, 8], [17.3, 2, 18], [6.5, 1, 32]]);
  assert.deepEqual(M.shape(E.ch37.X), [4, 3]);
});

test('ch38: matrix multiplication of the shared example', () => {
  assert.deepEqual(M.matmul(E.ch38.X, E.ch38.W), [[14, 8], [28, 16], [42, 24]]);
  const c = M.cellSteps(E.ch38.X, E.ch38.W, 0, 0);
  assert.deepEqual(c.products, [10, 4]); assert.equal(c.sum, 14);
  assert.deepEqual(M.cellSteps(E.ch38.X, E.ch38.W, 2, 1).products, [15, 9]);
  assert.deepEqual(E.ch38.scalar.v.map((v) => v * E.ch38.scalar.k), [10, 2]);
  assert.equal(NN.vector.dot([5, 1], [2, 4]), 14);
  assert.deepEqual(M.matmul([[5, 1]], E.ch38.W), [[14, 8]]);
  assert.deepEqual(M.matmul(E.ch38.A, E.ch38.B), [[7, 2], [3, 1]]);
  assert.deepEqual(M.matmul(E.ch38.B, E.ch38.A), [[1, 2], [3, 7]]);
  assert.throws(() => M.matmul(E.ch38.W, E.ch38.X), /inner sizes/);   // (2×2)(3×2)
  assert.deepEqual(E.ch38.shapes.map(([a, b, c, d]) => (b === c ? `${a}×${d}` : 'no')), ['3×2', '4×5', 'no', '1×1']);
});

test('ch39: dense layer neuron by neuron equals Z = XW + b, A = ReLU(Z)', () => {
  const L = E.ch39.layer, net = { layers: [L] };
  const f = N.forward(net, E.ch39.X);
  closeAll(f.Z[0], [[42, -1, 8], [34, 2, 5]]);
  closeAll(f.output, [[42, 0, 8], [34, 2, 5]]);
  closeAll(M.matmul(E.ch39.X, L.W), [[36, -3, 12], [28, 0, 9]]);
  P.layerSteps(E.ch39.x, L.W, L.b, 'relu').forEach((s, j) => close(s.a, f.output[0][j]));
});

test('ch40/41: architecture and parameter counts', () => {
  const t = (s) => N.paramCount(s).total;
  assert.equal(t(E.ch40.ravi), 21); assert.equal(t(E.ch40.deep), 41); assert.equal(t(E.ch40.xor), 9);
  assert.deepEqual(N.paramCount([3, 4]).layers[0], { inputs: 3, neurons: 4, weights: 12, biases: 4, total: 16 });
  assert.deepEqual(E.ch41.nets.map(t), [9, 21, 41, 41]);
  assert.deepEqual(N.paramCount([2, 2, 1]).layers.map((l) => l.total), [6, 3]);
  assert.deepEqual(E.ch41.widths.map((h) => t([3, h, h, 1])), [17, 41, 113, 353, 1217]);
  E.ch41.widths.forEach((h) => assert.equal(t([3, h, h, 1]), h * h + 6 * h + 1));
  assert.equal(t(E.ch41.digits), 101770);
  assert.equal(t(E.ch41.check), 47);
  assert.deepEqual(N.paramCount(E.ch41.check).layers.map((l) => l.total), [25, 18, 4]);
});

test('ch42: hidden layers as new features', () => {
  const X = E.ch42.xor, f = N.forward(X.net, X.X);
  assert.deepEqual(f.A[1], [[0, 0], [1, 0], [1, 0], [2, 1]]);
  assert.deepEqual(f.output.map((r) => r[0]), X.y);
  // without ReLU the four hidden points are collinear (h₂ = h₁ − 1): no line separates them
  const lin = N.forward({ layers: [Object.assign({}, X.net.layers[0], { act: 'identity' }), X.net.layers[1]] }, X.X);
  assert.deepEqual(lin.A[1], [[0, -1], [1, 0], [1, 0], [2, 1]]);
  lin.A[1].forEach(([h1, h2]) => close(h2, h1 - 1));
  // stage 5: the hidden ReLU neuron is the size only in premium areas
  const I = E.ch42.interaction, g = N.forward(I.net, I.rows.map((r) => [r.size, r.premium]));
  I.rows.forEach((r, i) => { close(g.A[1][i][0], r.size, 1e-9); close(g.A[1][i][1], r.premium ? r.size : 0, 1e-9); close(g.output[i][0], (1.5 + 1.2 * r.premium) * r.size + 10, 1e-9); });
  closeAll(g.output.map((r) => r[0]), [37.15, 79.39, 23.8, 56.98], 1e-9);
  // stage 4: more hinge neurons → lower training MSE
  const rows = NN.caseStudy.byId['cs4-nonlinear'].rows;
  const mses = [1, 2, 3, 4, 5, 6].map((m) => P.hingeFit(rows, m, E.ch42.curve.span).mse);
  [75.386, 14.137, 7.930, 6.569, 5.534, 5.088].forEach((v, i) => close(mses[i], v, 5e-4));
  for (let i = 1; i < mses.length; i++) assert.ok(mses[i] < mses[i - 1]);
});

test('ch43: forward pass of the shared 2-2-1 network', () => {
  const f = N.forward(E.ch43.net, E.ch43.x);
  closeAll(f.Z[0][0], [1.2, 0.6]); closeAll(f.A[1][0], [1.2, 0.6]);
  close(f.output[0][0], 1.4); close(N.loss(f.output, [E.ch43.y], E.ch43.net), 2.56);
  const ops = P.forwardOps(E.ch43.net, E.ch43.x, E.ch43.y);
  assert.equal(ops.length, 16);
  closeAll(ops.map((o) => o.value), [0.5, 0.6, 1.1, 1.2, 1.2, -0.2, 0.8, 0.6, 0.6, 0.6, 0.84, 0.36, 1.2, 1.4, 1.4, 2.56]);
  const c = N.forward(E.ch43.net, E.ch43.check.x);
  closeAll(c.Z[0][0], [1.9, -0.2]); closeAll(c.A[1][0], [1.9, 0]); close(c.output[0][0], 1.53);
});

test('ch44: tensors, ranks, shapes and axes', () => {
  assert.equal(P.rank(E.ch44.scalar), 0); assert.deepEqual(P.shapeOf(E.ch44.scalar), []);
  assert.deepEqual(P.shapeOf(E.ch44.vector), [2]);
  assert.deepEqual(P.shapeOf(E.ch45.X), [3, 2]);
  assert.deepEqual(P.shapeOf(E.ch44.history), [3, 4, 2]); assert.equal(P.size([3, 4, 2]), 24);
  assert.deepEqual(P.shapeOf(P.sumAxis(E.ch44.history, 0)), [4, 2]);
  assert.deepEqual(P.shapeOf(P.sumAxis(E.ch44.history, 1)), [3, 2]);
  assert.deepEqual(P.shapeOf(P.sumAxis(E.ch44.history, 2)), [3, 4]);
  closeAll(P.sumAxis(E.ch44.history, 1), [[12.3, 5], [18.6, 3.3], [21, 2.8]], 1e-9);
  assert.throws(() => P.shapeOf([[1, 2], [3]]), /rectangular/);
  assert.throws(() => P.sumAxis([[1, 2]], 2), /axis/);
  assert.deepEqual(P.forwardShapes([2, 2, 1], 3).map((s) => `${s.name}:${s.shape.join('×')}`), ['X:3×2', 'W1:2×2', 'b1:2', 'Z1:3×2', 'A1:3×2', 'W2:2×1', 'b2:1', 'Z2:3×1', 'A2:3×1']);
});

test('ch45: batch forward pass; row 1 equals chapter 43', () => {
  const f = N.forward(E.ch45.net, E.ch45.X);
  closeAll(f.Z[0], [[1.2, 0.6], [1.75, 0.9], [1.65, -0.1]]);
  closeAll(f.A[1], [[1.2, 0.6], [1.75, 0.9], [1.65, 0]]);
  closeAll(f.output.map((r) => r[0]), [1.4, 1.965, 1.355]);
  close(N.loss(f.output, E.ch45.Y, E.ch45.net), 22.27225 / 3);
  const one = N.forward(E.ch43.net, E.ch43.x);
  closeAll(f.Z[0][0], one.Z[0][0], 0); closeAll(f.output[0], one.output[0], 0);
  closeAll(M.matmul(E.ch45.X, E.ch45.net.layers[0].W), [[1.1, 0.6], [1.65, 0.9], [1.55, -0.1]]);
});

test('part06 validation', () => {
  assert.throws(() => P.neuronSteps([1, 2], [1], 0), /length|w/);
  assert.throws(() => P.neuronSteps([1, 2], [1, 2], 0, 'nope'), /unknown activation/);
  assert.throws(() => P.layerSteps([1, 2], [[1, 2, 3]], [0, 0, 0]), /W/);
  assert.throws(() => P.forwardShapes([2, 2, 1], 0), /batch size/);
  assert.throws(() => P.knots(0, 25), /positive integer/);
  assert.throws(() => P.solve([[1, 2], [2, 4]], [1, 2]), /singular/);
  closeAll(P.lstsq([[0], [1], [2]], [1, 3, 5]), [1, 2]);
});

test('c39–c45: numbers quoted on slides and in speaker notes', () => {
  // c39 check and calculator notes
  const L39 = { layers: [E.ch39.layer] };
  closeAll(N.forward(L39, [[2, 2], [20, 1]]).Z[0], [[18, -6, 1], [50, 17, 8]]);
  closeAll(N.forward(L39, [[2, 2], [20, 1]]).output, [[18, 0, 1], [50, 17, 8]]);
  closeAll(N.forward(L39, [[1, 1]]).Z[0][0], [12, -2, -1.5]);
  closeAll(N.forward(L39, [[12, 2]]).Z[0][0], [38, 4, 6]);
  // c40 builder notes: connections = Σ n_{l-1}·n_l
  const conns = (s) => s.slice(1).reduce((a, k, l) => a + s[l] * k, 0);
  assert.deepEqual([[3, 4, 1], [3, 4, 4, 1], [2, 2, 1]].map(conns), [16, 32, 6]);
  // c41 counter notes
  assert.equal(N.paramCount([3, 32, 32, 1]).total, 1217);
  assert.equal(N.paramCount([4, 7, 1]).total, 43);
  // c42 experiment notes and check (b₂ = 0, −1.5, identity)
  const X = E.ch42.xor, mk = (b2, act) => ({ layers: [{ W: X.net.layers[0].W, b: [0, b2], act }, X.net.layers[1]] });
  const out = (b2, act) => N.forward(mk(b2, act), X.X);
  assert.deepEqual(out(0, 'relu').A[1], [[0, 0], [1, 1], [1, 1], [2, 2]]);
  assert.deepEqual(out(0, 'relu').output.map((r) => r[0]), [0, -1, -1, -2]);
  assert.deepEqual(out(-1.5, 'relu').output.map((r) => r[0]), [0, 1, 1, 1]);
  assert.deepEqual(out(-1, 'identity').output.map((r) => r[0]), [2, 1, 1, 0]);
  // c43 simulator notes: ŷ ≈ 3 at (2.1, 5); slope in x₂ while both ReLUs are on
  close(N.forward(E.ch43.net, [[2.1, 5]]).output[0][0], 3.003, 1e-9);
  close(N.forward(E.ch43.net, [[1, 3]]).output[0][0] - N.forward(E.ch43.net, [[1, 2]]).output[0][0], 0.45, 1e-9);
  // c45: per-house squared errors, 4th row, calculator notes
  const f = N.forward(E.ch45.net, E.ch45.X), sq = f.output.map((r, i) => (r[0] - E.ch45.Y[i][0]) ** 2);
  closeAll(sq, [2.56, 6.426225, 13.286025], 1e-9);
  closeAll(M.matmul(f.A[1], E.ch45.net.layers[1].W).map((r) => r[0]), [1.2, 1.765, 1.155], 1e-9);
  const f4 = N.forward(E.ch45.net, [...E.ch45.X, E.ch43.check.x]);
  closeAll(f4.Z[0][3], [1.9, -0.2]); close(f4.output[3][0], 1.53);
  closeAll(f4.output.slice(0, 3).map((r) => r[0]), [1.4, 1.965, 1.355]);
  close(N.forward(E.ch45.net, [E.ch45.X[0], E.ch45.X[1], [2.5, 2]]).output[2][0], 1.745);
  close(N.loss(f.output, [E.ch45.Y[0], E.ch45.Y[1], [1.355]], E.ch45.net), 2.9954083333, 1e-9);
});
