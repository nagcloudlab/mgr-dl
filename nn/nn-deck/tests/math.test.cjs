/* Mathematical engine tests. Run:  node --test tests/   (Node 18+; no dependencies) */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const { scalar: S, vector: V, matrix: M, activation: A, loss: L, derivative: D, gradient: G, network: N, optimizer: O, statistics: St, data } = NN;
const close = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b}, got ${a}`);
const H = data.houses5;

test('dataset: houses-5 is the noise-free rule 2x + 10', () => {
  assert.deepEqual(H.X, [5, 10, 15, 20, 25]);
  assert.deepEqual(H.Y, [20, 30, 40, 50, 60]);
  H.X.forEach((x, i) => assert.equal(H.trueRule.w * x + H.trueRule.b, H.Y[i]));
  assert.equal(H.synthetic, true);
});

test('Chapter 01 "total miss" = SAE for the required cases', () => {
  const sae = (w, b) => L.sae(H.Y, H.X.map((x) => w * x + b));
  assert.equal(sae(1, 0), 125);
  assert.equal(sae(2, 0), 50);
  assert.equal(sae(2, 10), 0);
  assert.equal(sae(2, -10), 100);
});

test('customer prediction and knowledge-check answers', () => {
  assert.equal(2 * H.customer.size + 10, 34);
  const e = data.examples.neuronCheck; assert.equal(e.w * e.x + e.b, 13);
  const n = data.examples.neuronBuild; assert.equal(A[n.act].f(n.w * n.x + n.b), 30);
  const t = data.examples.twoInput; const s = V.dotSteps(t.x, t.w);
  assert.deepEqual(s.products, [24, 12]); assert.equal(s.sum + t.b, 42);
});

test('scalar formatting uses a real minus sign and never "+ -"', () => {
  assert.equal(S.fmtTerm(10), '+ 10');
  assert.equal(S.fmtTerm(-10), '− 10');
  assert.equal(S.fmt(-0.0000001, 2), '0');
  assert.equal(S.fmt(2.5, 2), '2.5');
  assert.equal(S.fmt(2.5, 2, false), '2.50');
  assert.equal(S.paren(-2), '(−2)');
  assert.equal(S.parse('−3.5'), -3.5);
  assert.ok(Number.isNaN(S.parse('abc')));
  assert.ok(Number.isNaN(S.parse('')));
});

test('loss functions: MSE example from the reference (w=1,b=5 → 450)', () => {
  const yhat = H.X.map((x) => x + 5);
  assert.equal(L.mse(H.Y, yhat), 450);
  assert.equal(L.sse(H.Y, yhat), 2250);
  assert.equal(L.mae(H.Y, yhat), 20);
  close(L.rmse(H.Y, yhat), Math.sqrt(450));
  assert.deepEqual(L.residuals([20], [10]), [10]); // r = y − ŷ
});

test('vector and matrix operations with shape checks', () => {
  assert.equal(V.dot([1, 2, 3], [4, 5, 6]), 32);
  assert.throws(() => V.dot([1, 2], [1]), /mismatch/);
  const { X, W } = data.examples.matmul;
  assert.deepEqual(M.matmul(X, W), [[14, 8], [28, 16], [42, 24]]);
  assert.throws(() => M.matmul(X, X), /inner sizes/);
  assert.deepEqual(M.transpose([[1, 2, 3]]), [[1], [2], [3]]);
  assert.deepEqual(M.addRow([[1, 1], [2, 2]], [10, 20]), [[11, 21], [12, 22]]);
  assert.deepEqual(M.cellSteps(X, W, 1, 0).products, [20, 8]);
});

test('activations: derivatives match finite differences away from kinks', () => {
  const pts = [-3, -1.2, -0.4, 0.3, 0.9, 2.5];
  ['identity', 'sigmoid', 'tanh', 'relu', 'leakyRelu', 'elu', 'gelu', 'silu', 'softplus'].forEach((k) => {
    pts.forEach((z) => close(A[k].df(z), D.numeric(A[k].f, z), 1e-6, `${k}'(${z})`));
  });
  assert.equal(A.relu.df(0), 0, 'ReLU derivative at 0 is defined as 0');
  assert.equal(A.step.df(0), 0);
  close(A.sigmoid.f(0), 0.5);
  assert.ok(A.sigmoid.f(-1000) >= 0 && A.sigmoid.f(1000) <= 1, 'sigmoid stable at extremes');
  assert.ok(Number.isFinite(A.softplus.f(1000)));
});

test('softmax: sums to 1 and is stable for large logits', () => {
  const p = A.softmax([2, 1, 0.1]);
  close(p.reduce((s, v) => s + v, 0), 1);
  close(p[0], 0.6590011388859679, 1e-12);
  const big = A.softmax([1000, 1001, 1002]);
  big.forEach((v) => assert.ok(Number.isFinite(v)));
  close(big[2], A.softmax([0, 1, 2])[2], 1e-12);
});

test('cross-entropy: logit versions equal probability versions; gradients check', () => {
  [-3, 0.2, 4].forEach((z) => [0, 1].forEach((y) => {
    close(L.bceWithLogits(y, z), L.bce(y, A.sigmoid.f(z)), 1e-9);
    close(L.dBceWithLogits(y, z), D.numeric((t) => L.bceWithLogits(y, t), z), 1e-6);
  }));
  assert.ok(Number.isFinite(L.bceWithLogits(1, -800)));
  const z = [2, 1, 0.1];
  close(L.cceWithLogits(0, z), L.cce(0, A.softmax(z)), 1e-12);
  const g = L.dCceWithLogits(1, z), num = G.numeric((p) => L.cceWithLogits(1, p), z);
  assert.ok(G.check(g, num, 1e-6).ok);
});

test('linear model gradients match finite differences', () => {
  [[1, 0], [2, 0], [0.5, 10], [2, 10]].forEach(([w, b]) => {
    const r = G.linear(w, b, H.X, H.Y);
    const num = G.numeric(([w2, b2]) => G.linear(w2, b2, H.X, H.Y).loss, [w, b]);
    assert.ok(G.check([r.dw, r.db], num, 1e-6).ok || (r.dw === 0 && r.db === 0), `grad at w=${w}, b=${b}`);
  });
  const opt = G.linear(2, 10, H.X, H.Y);
  assert.equal(opt.loss, 0); assert.equal(opt.dw, 0); assert.equal(opt.db, 0);
});

test('derivative tools: power rule and slope', () => {
  assert.deepEqual(D.polyDeriv([3, 0, 1]), [0, 2]); // d/dx (3 + x²) = 2x
  assert.equal(D.polyEval([1, 2, 3], 2), 17);
  assert.equal(D.slope(5, 20, 10, 30), 2);
  assert.throws(() => D.slope(1, 1, 1, 2), /run is zero/);
  close(D.secant((x) => x * x, 3, 1e-6), 6, 1e-5);
});

test('gradient descent on L(w) = (w − 3)² reproduces the reference table', () => {
  const f = (w) => (w - 3) ** 2, df = (w) => 2 * (w - 3);
  const rows = O.trajectory1D(f, df, -2, 0.1, 4);
  [[-2, 25], [-1, 16], [-0.2, 10.24], [0.44, 6.5536], [0.952, 4.194304]].forEach(([w, l], i) => {
    close(rows[i].w, w, 1e-12, `w${i}`); close(rows[i].loss, l, 1e-9, `L${i}`);
  });
  const osc = O.trajectory1D(f, df, -2, 1.0, 3).map((r) => r.w);
  assert.deepEqual(osc.map((v) => S.round(v, 9)), [-2, 8, -2, 8], 'η = 1 oscillates');
  assert.equal(O.trajectory1D(f, df, -2, 0.5, 1)[1].w, 3, 'η = 0.5 lands on the minimum');
  close(Math.abs(O.trajectory1D(f, df, -2, 1.1, 10)[10].w - 3), 5 * 1.2 ** 10, 1e-9, 'η = 1.1 diverges: |w−3| grows ×1.2 per step');
});

test('2-2-1 network: forward values, backward gradients, update, gradient check', () => {
  const ex = data.examples.net221;
  const r = N.trainStep(ex.net, ex.x, ex.y, ex.lr);
  const Z1 = r.cache.Z[0][0], A1 = r.cache.A[1][0];
  close(Z1[0], 1.2, 1e-12); close(Z1[1], 0.6, 1e-12);
  assert.deepEqual(A1.map((v) => S.round(v, 12)), [1.2, 0.6]);
  close(r.cache.output[0][0], 1.4, 1e-12);
  close(r.loss, 2.56, 1e-12);
  const [g1, g2] = r.grads;
  close(g2.dZ[0][0], -3.2, 1e-12);
  close(g2.dW[0][0], -3.84, 1e-12); close(g2.dW[1][0], -1.92, 1e-12); close(g2.db[0], -3.2, 1e-12);
  close(g1.dZ[0][0], -2.24, 1e-12); close(g1.dZ[0][1], -1.92, 1e-12);
  close(g1.dW[0][0], -2.24, 1e-12); close(g1.dW[0][1], -1.92, 1e-12);
  close(g1.dW[1][0], -4.48, 1e-12); close(g1.dW[1][1], -3.84, 1e-12);
  // gradients used the ORIGINAL output weights (0.7, 0.6), not the updated ones
  assert.equal(ex.net.layers[1].W[0][0], 0.7, 'original network not mutated');
  close(r.next.layers[1].W[0][0], 0.892, 1e-12); close(r.next.layers[0].W[1][0], 0.524, 1e-12);
  close(r.after.output[0][0], 2.84832, 1e-12);
  close(r.newLoss, (3 - 2.84832) ** 2, 1e-12);
  assert.ok(r.newLoss < r.loss);
  // finite-difference check of every parameter
  const lossAt = (p) => N.loss(N.forward(N.unflatten(ex.net, p), ex.x).output, ex.y);
  const chk = G.check(N.flatGrads(r.grads), G.numeric(lossAt, N.flatten(ex.net)), 1e-6);
  assert.ok(chk.ok, 'max rel error ' + chk.maxError);
});

test('network: batch gradients and shapes', () => {
  const net = { layers: [{ W: [[0.2, -0.5, 0.1], [0.4, 0.3, -0.2]], b: [0.1, 0, -0.1], act: 'tanh' }, { W: [[0.5], [-0.3], [0.8]], b: [0], act: 'sigmoid' }] };
  const X = [[1, 2], [0.5, -1], [-1, 0.3], [2, 1]], Y = [[1], [0], [0], [1]];
  const c = N.forward(net, X);
  assert.deepEqual(M.shape(c.Z[0]), [4, 3]); assert.deepEqual(M.shape(c.output), [4, 1]);
  const g = N.backward(net, c, Y);
  assert.deepEqual(M.shape(g[0].dW), [2, 3]); assert.equal(g[0].db.length, 3);
  const lossAt = (p) => N.loss(N.forward(N.unflatten(net, p), X).output, Y);
  assert.ok(G.check(N.flatGrads(g), G.numeric(lossAt, N.flatten(net)), 1e-6).ok);
  assert.equal(N.paramCount([2, 3, 1]).total, 13);
  assert.equal(N.paramCount([4, 8, 8, 1]).total, 40 + 72 + 9);
});

test('optimizers: first Adam step has magnitude ≈ η; momentum accumulates', () => {
  const adam = O.adam({ lr: 0.1 });
  close(adam.step([1], [5])[0], 0.9, 1e-6);
  const mom = O.momentum({ lr: 0.1, beta: 0.9 });
  let p = mom.step([0], [1]); p = mom.step(p, [1]);
  close(p[0], -0.1 - 0.19, 1e-12);
  const ada = O.adagrad({ lr: 1 }); close(ada.step([0], [2])[0], -1, 1e-6);
  const aw = O.adamw({ lr: 0.1, weightDecay: 0.1 }); close(aw.step([1], [0])[0], 1 - 0.01, 1e-9);
});

test('statistics: population variance, standardisation, min-max, R²', () => {
  assert.equal(St.mean(H.X), 15);
  assert.equal(St.variance(H.X), 50);
  const s = St.standardize(H.X); close(St.mean(s.values), 0); close(St.std(s.values), 1);
  assert.deepEqual(St.minmax(H.X).values, [0, 0.25, 0.5, 0.75, 1]);
  assert.equal(St.r2(H.Y, H.Y), 1);
  assert.throws(() => St.minmax([3, 3]), /zero range/);
});

test('glossary defines every notation symbol once', () => {
  require('../data/glossary.js');
  const syms = globalThis.NN.glossary.notation.map((n) => n.sym);
  assert.equal(new Set(syms).size, syms.length);
  ['x', 'w', 'b', 'y', 'ŷ', 'L', 'η', '∂L/∂w'].forEach((s) => assert.ok(syms.includes(s), s));
});

/* ---------- second-audit regressions (§10) ---------- */
test('logSoftmax: exact for huge common offsets and invariant under shifts', () => {
  const ln2 = -0.6931471805599453;
  A.logSoftmax([1e16, 1e16]).forEach((v) => close(v, ln2, 1e-15));
  A.logSoftmax([1e300, 1e300, 1e300]).forEach((v) => close(v, -Math.log(3), 1e-15));
  const z = [1.5, -2, 0.25, 3];
  const base = A.logSoftmax(z);
  [-1e6, -50, 0, 37, 1e6].forEach((c) => A.logSoftmax(z.map((v) => v + c)).forEach((v, k) => close(v, base[k], 1e-9, `shift ${c}`)));
  // exp(logSoftmax) is a distribution
  close(base.reduce((s, v) => s + Math.exp(v), 0), 1, 1e-12);
  assert.throws(() => A.logSoftmax([]), /non-empty/);
  assert.throws(() => A.logSoftmax([1, NaN]), /finite/);
  assert.throws(() => A.softmax([Infinity, 1]), /finite/);
});

test('cross-entropy: invalid classification targets and probabilities are rejected', () => {
  assert.throws(() => L.cceWithLogits(3, [1, 2]), /out of range/);
  assert.throws(() => L.cceWithLogits(-1, [1, 2]), /out of range/);
  assert.throws(() => L.cceWithLogits(0.5, [1, 2]), /integer/);
  assert.throws(() => L.cceWithLogits([1, 0, 0], [1, 2]), /length 3, expected 2/);
  assert.throws(() => L.cceWithLogits([0.7, 0.7], [1, 2]), /sums to/);
  assert.throws(() => L.cceWithLogits([1.5, -0.5], [1, 2]), /not a probability/);
  assert.throws(() => L.cceWithLogits(0, []), /empty/);
  assert.throws(() => L.cceWithLogits(0, [1, NaN]), /finite/);
  assert.throws(() => L.dCceWithLogits(2, [1, 2]), /out of range/);
  assert.throws(() => L.cce(0, [0.5, 0.6]), /sums to/);
  assert.throws(() => L.cce(0, [1.2, -0.2]), /not a probability/);
  assert.throws(() => L.bce(2, 0.5), /\[0, 1\]/);
  assert.throws(() => L.bce(1, 1.5), /\[0, 1\]/);
  assert.throws(() => L.bceWithLogits(1, NaN), /finite/);
  assert.throws(() => L.dBceWithLogits(-1, 0), /\[0, 1\]/);
  assert.throws(() => L.mse([1, 2], [1]), /length/);
  assert.throws(() => L.sae([], []), /empty/);
  // valid targets still work: index and one-hot agree, soft labels allowed
  close(L.cceWithLogits(1, [1, 2]), L.cceWithLogits([0, 1], [1, 2]), 1e-15);
  close(L.cceWithLogits(1, [1, 2]), Math.log(1 + Math.exp(-1)), 1e-15);
  close(L.bceWithLogits(0.3, 0.8), L.bce(0.3, A.sigmoidFn(0.8)), 1e-12);
});

test('network: shape, activation, target and parameter validation', () => {
  assert.throws(() => N.loss([[1, 2]], [[1]]), /prediction is 1 × 2/);
  const net = { layers: [{ W: [[1, 2]], b: [0, 0], act: 'relu' }, { W: [[1], [1]], b: [0], act: 'identity' }] };
  assert.throws(() => N.forward(net, [[1, 2]]), /X has 2 columns, expected 1/);
  assert.throws(() => N.forward({ layers: [{ W: [[1, 2]], b: [0], act: 'relu' }] }, [[1]]), /b has length 1, expected 2/);
  assert.throws(() => N.forward({ layers: [{ W: [[1, 2]], b: [0, 0], act: 'relu' }, { W: [[1]], b: [0], act: 'identity' }] }, [[1]]), /W has 1 rows but layer 1 has 2 neurons/);
  assert.throws(() => N.forward({ layers: [{ W: [[1]], b: [0], act: 'nope' }] }, [[1]]), /unknown activation 'nope'/);
  assert.throws(() => N.forward({ layers: [{ W: [[1], [2, 3]], b: [0], act: 'relu' }] }, [[1, 1]]), /ragged/);
  assert.throws(() => N.forward({ layers: [{ W: [[NaN]], b: [0], act: 'relu' }] }, [[1]]), /finite/);
  assert.throws(() => N.forward({ layers: [] }, [[1]]), /at least one layer/);
  assert.throws(() => N.forward({ layers: [{ W: [[1, 1]], b: [0, 0], act: 'softmax' }, { W: [[1], [1]], b: [0], act: 'identity' }] }, [[1]]), /softmax is allowed only on the output layer/);
  assert.throws(() => N.forward({ loss: 'cce', layers: [{ W: [[1, 1]], b: [0, 0], act: 'softmax' }] }, [[1]]), /expects the output layer to produce logits/);
  assert.throws(() => N.forward({ loss: 'hinge', layers: [{ W: [[1]], b: [0], act: 'identity' }] }, [[1]]), /unknown loss/);
  const c = N.forward(net, [[1]]);
  assert.throws(() => N.backward(net, c, [[1], [2]]), /Y has 2 rows, expected 1/);
  assert.throws(() => N.backward(net, c, [[NaN]]), /finite/);
  assert.throws(() => N.unflatten(net, [1, 2, 3]), /length 3, expected 7/);
  assert.throws(() => N.update(net, N.backward(net, c, [[1]]), -0.1), /learning rate must be > 0/);
  assert.throws(() => N.paramCount([2, 0]), /positive integer/);
  const cls = { loss: 'cce', layers: [{ W: [[1, -1, 0.5]], b: [0, 0, 0], act: 'identity' }] };
  assert.throws(() => N.backward(cls, N.forward(cls, [[1]]), [3]), /out of range/);
});

test('optimizer configuration is validated', () => {
  assert.throws(() => O.sgd({ lr: 0 }), /learning rate must be > 0/);
  assert.throws(() => O.momentum({ beta: 1 }), /beta/);
  assert.throws(() => O.adam({ beta2: -0.1 }), /beta2/);
  assert.throws(() => O.adam({ eps: 0 }), /eps must be > 0/);
  assert.throws(() => O.sgd().step([1, 2], [1]), /length 1, expected 2/);
  const m = O.momentum(); m.step([1, 2], [1, 1]);
  assert.throws(() => m.step([1, 2, 3], [1, 1, 1]), /parameter count changed/);
  assert.throws(() => O.trajectory1D((w) => w * w, (w) => 2 * w, 1, 0.1, 2.5), /non-negative integer/);
});

test('ReLU / step at 0: conventions are flagged as non-differentiable points', () => {
  assert.deepEqual(A.relu.nondiff, [0]); assert.equal(A.relu.df(0), 0);
  assert.deepEqual(A.step.nondiff, [0]); assert.equal(A.step.df(-3), 0); assert.equal(A.step.df(3), 0);
  // one-sided slopes of ReLU differ at 0, so the derivative is undefined there
  const h = 1e-7; close((A.relu.f(h) - A.relu.f(0)) / h, 1, 1e-9); close((A.relu.f(0) - A.relu.f(-h)) / h, 0, 1e-9);
});

const fdNet = (net, X, Y, tol = 1e-6) => {
  const lossAt = (p) => N.loss(N.forward(N.unflatten(net, p), X).output, Y, net);
  const analytic = N.flatGrads(N.backward(net, N.forward(net, X), Y));
  const numeric = G.numeric(lossAt, N.flatten(net), 1e-6);
  const r = G.check(analytic, numeric, tol);
  assert.ok(r.ok, `finite-difference check failed: rel error ${r.relError}`);
  return r;
};

test('classification heads: BCE-with-logits and softmax-CCE gradients match finite differences', () => {
  const X = [[0.5, -1.2], [1.5, 0.3], [-0.7, 2.0]];
  const hidden = { W: [[0.4, -0.6, 0.1], [0.2, 0.5, -0.3]], b: [0.05, -0.1, 0.2], act: 'tanh' };
  // binary (one logit) and multi-label (two logits)
  fdNet({ loss: 'bce', layers: [hidden, { W: [[0.3], [-0.2], [0.7]], b: [0.1], act: 'identity' }] }, X, [[1], [0], [1]]);
  fdNet({ loss: 'bce', layers: [hidden, { W: [[0.3, 0.1], [-0.2, 0.4], [0.7, -0.5]], b: [0.1, 0], act: 'identity' }] }, X, [[1, 0], [0, 0], [1, 1]]);
  // multiclass: class indices, and soft target distributions
  const mc = { loss: 'cce', layers: [hidden, { W: [[0.3, 0.1, -0.4], [-0.2, 0.4, 0.2], [0.7, -0.5, 0.1]], b: [0.1, 0, -0.1], act: 'identity' }] };
  fdNet(mc, X, [0, 2, 1]);
  fdNet(mc, X, [[0.7, 0.2, 0.1], [0, 0, 1], [0.1, 0.8, 0.1]]);
  // output gradient is (softmax − onehot)/n, applied to the VECTOR of logits
  const c = N.forward(mc, X); const g = N.backward(mc, c, [0, 2, 1]);
  const p0 = A.softmax(c.output[0]); close(g[1].dZ[0][0], (p0[0] - 1) / 3, 1e-15); close(g[1].dZ[0][1], p0[1] / 3, 1e-15);
  c.probs.forEach((r) => close(r.reduce((s, v) => s + v, 0), 1, 1e-12));
  close(N.loss(c.output, [0, 2, 1], mc), [0, 2, 1].reduce((s, t, i) => s + L.cceWithLogits(t, c.output[i]), 0) / 3, 1e-12);
});

test('softmax output layer (vector activation) and element-mean reduction: gradients match finite differences', () => {
  const X = [[1, 2], [0.5, -1]];
  const net = { layers: [{ W: [[0.2, -0.3, 0.5], [0.1, 0.4, -0.2]], b: [0, 0.1, -0.1], act: 'softmax' }] };
  fdNet(net, X, [[1, 0, 0], [0, 0.5, 0.5]]);
  const em = { reduction: 'element-mean', layers: [{ W: [[0.5, -0.2], [0.3, 0.4]], b: [0.1, 0], act: 'relu' }, { W: [[0.7, 0.1], [0.6, -0.3]], b: [0.2, 0], act: 'identity' }] };
  fdNet(em, X, [[3, 1], [0, 2]]);
  const sm = Object.assign({}, em, { reduction: undefined });
  const o = N.forward(em, X).output;
  close(N.loss(o, [[3, 1], [0, 2]], em) * 2, N.loss(o, [[3, 1], [0, 2]], sm), 1e-12); // K = 2 outputs
});

test('case study: seven seeded, labelled, synthetic stages', () => {
  const CS = globalThis.NN.caseStudy;
  assert.equal(CS.stages.length, 7);
  CS.stages.forEach((s, i) => {
    assert.equal(s.stage, i + 1); assert.equal(s.synthetic, true); assert.match(s.label, /Synthetic/);
    s.rows.forEach((r) => { assert.ok(Number.isFinite(r.price)); s.features.forEach((f) => assert.ok(Number.isFinite(r[f.key]), `${s.id} ${f.key}`)); });
  });
  // determinism: re-running the generator gives identical numbers
  delete require.cache[require.resolve('../data/casestudy.js')];
  const again = require('../data/casestudy.js');
  assert.deepEqual(JSON.stringify(again.stages.map((s) => s.rows)), JSON.stringify(CS.stages.map((s) => s.rows)));
  // stage 1 is exactly Chapter 01's five sales
  assert.deepEqual(CS.stages[0].rows.map((r) => [r.size, r.price]), H.X.map((x, i) => [x, H.Y[i]]));
  // stage 2 is noisy but follows 2x + 10 on average
  const s2 = CS.stages[1].rows, res = s2.map((r) => r.price - (2 * r.size + 10));
  assert.ok(res.some((v) => Math.abs(v) > 0.5), 'stage 2 must contain noise');
  assert.ok(Math.abs(res.reduce((a, b) => a + b, 0) / res.length) < 3, 'stage 2 noise roughly centred');
  // stage 6 split: disjoint, complete, 36/12/12
  const sp = CS.stages[5].split, ids = [...sp.train, ...sp.validation, ...sp.test].map((r) => r.id);
  assert.deepEqual([sp.train.length, sp.validation.length, sp.test.length], [36, 12, 12]);
  assert.equal(new Set(ids).size, 60);
  // stage 7: training and validation sets are separate samples
  assert.equal(CS.stages[6].split.train.length, 10); assert.equal(CS.stages[6].split.validation.length, 10);
  // the stage-4 curve really is nonlinear: best straight line leaves systematic residuals
  const s4 = CS.stages[3].rows, xs = s4.map((r) => r.distance), ys = s4.map((r) => r.price);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const w = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0), b = my - w * mx;
  const ends = s4.filter((r) => r.distance < 3 || r.distance > 20).map((r) => r.price - (w * r.distance + b));
  assert.ok(ends.every((v) => v > -3), 'line under-predicts at both ends of a convex curve');
});
