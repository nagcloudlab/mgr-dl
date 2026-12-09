/* Part 7 (Backpropagation) worked examples and maths (NN.ex.p07, NN.part07). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p07, P7 = NN.part07, Net = NN.network;
const near = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b}, got ${a}`);
const fd = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);

/* ───────── the shared 2-2-1 network ───────── */
test('2-2-1 forward pass: z = [1.2, 0.6], a = [1.2, 0.6], ŷ = 1.4, ℓ = 2.56', () => {
  const N = E.net;
  assert.deepEqual(N.names, ['w₁₁', 'w₁₂', 'w₂₁', 'w₂₂', 'b₁', 'b₂', 'v₁', 'v₂', 'c']);
  assert.deepEqual(N.params, [0.5, -0.2, 0.3, 0.4, 0.1, 0, 0.7, 0.6, 0.2]);
  near(N.z[0], 1.2); near(N.z[1], 0.6); near(N.a[0], 1.2); near(N.a[1], 0.6);
  near(N.prods.h1[0], 0.5); near(N.prods.h1[1], 0.6); near(N.prods.h2[0], -0.2); near(N.prods.h2[1], 0.8);
  near(N.prods.out[0], 0.84); near(N.prods.out[1], 0.36);
  near(N.yhat, 1.4); near(N.loss, 2.56);
});
test('2-2-1 backward pass: δ = −3.2, ∂v = [−3.84, −1.92], ∂c = −3.2, hidden gradients', () => {
  const N = E.net;
  near(N.dyhat, -3.2); near(N.delta, -3.2);
  near(N.dv[0], -3.84); near(N.dv[1], -1.92); near(N.dc, -3.2);
  near(N.da[0], -2.24); near(N.da[1], -1.92);
  assert.deepEqual(N.fprime, [1, 1]);
  near(N.dz[0], -2.24); near(N.dz[1], -1.92);
  near(N.dW1[0][0], -2.24); near(N.dW1[1][0], -4.48); near(N.dW1[0][1], -1.92); near(N.dW1[1][1], -3.84);
  near(N.db1[0], -2.24); near(N.db1[1], -1.92);
  const expect = [-2.24, -1.92, -4.48, -3.84, -2.24, -1.92, -3.84, -1.92, -3.2];
  N.grads.forEach((g, i) => near(g, expect[i], 1e-12, N.names[i]));
});
test('2-2-1: every gradient matches central finite differences (NN.gradient.check)', () => {
  const N = E.net, net = N.net;
  const f = (p) => { const m = Net.unflatten(net, p); return Net.loss(Net.forward(m, [N.x]).output, [[N.y]], m); };
  const num = NN.gradient.numeric(f, N.params);
  const chk = NN.gradient.check(N.grads, num);
  assert.ok(chk.ok, `max relative error ${chk.maxError}`);
});
test('2-2-1 update with η = 0.05 from the ORIGINAL gradients; new ŷ ≈ 2.8483, new loss ≈ 0.0230', () => {
  const N = E.net;
  const expect = { w11: 0.612, w12: -0.104, w21: 0.524, w22: 0.592, b1: 0.212, b2: 0.096, v1: 0.892, v2: 0.696, c: 0.36 };
  Object.keys(expect).forEach((k) => near(N.newW[k], expect[k], 1e-12, k));
  near(N.newZ[0], 1.872); near(N.newZ[1], 1.176);
  near(N.newYhat, 2.84832); near(N.newLoss, 0.0230068224, 1e-10);
  assert.equal(NN.scalar.fmt(N.newLoss, 4), '0.023');
  // the original network is unchanged by the update
  assert.deepEqual(Net.flatten(N.net), [0.5, -0.2, 0.3, 0.4, 0.1, 0, 0.7, 0.6, 0.2]);
});
test('common mistake: using the updated v₁ = 0.892 gives ∂ℓ/∂a₁ = −2.8544 instead of −2.24', () => {
  near(E.net.wrong.v1new, 0.892); near(E.net.wrong.da1, -2.8544); near(E.net.wrong.dw11, -2.8544);
});

/* ───────── Chapter 46 ───────── */
test('ch46: nudging each parameter by 0.01 changes the loss by ≈ gradient × 0.01; 9 parameters', () => {
  const C = E.ch46;
  assert.equal(C.paramCount, 9); assert.equal(C.nudges.length, 9);
  C.nudges.forEach((n, i) => { near(n.before, 2.56); near(n.slope, E.net.grads[i], 0.05, n.name); });
  near(C.nudges[0].change, -0.022351, 1e-9); near(C.nudges[2].change, -0.044604, 1e-9);
  assert.deepEqual(C.costs.map((c) => c.params), [9, 4929, 235146]);
  assert.deepEqual(C.costs.map((c) => c.centralDiff), [18, 9858, 470292]);
  assert.deepEqual(P7.cost(9), { params: 9, forwardDiff: 10, centralDiff: 18, backprop: { forward: 1, backward: 1 } });
  assert.throws(() => P7.cost(0), /positive integer/);
  assert.throws(() => P7.nudgeNetwork(E.net.net, [E.net.x], [[3]], 9, 0.01), /out of range/);
});

/* ───────── one neuron (visual reference p13): x = 2, w = 3, b = 1, y = 9, identity ───────── */
test('one neuron: 6 → 7 → error −2 → loss 4; ∂ℓ/∂ŷ = −4, ∂ℓ/∂w = −8, ∂ℓ/∂b = −4', () => {
  const r = E.one.r;
  assert.equal(r.wx, 6); assert.equal(r.yhat, 7); assert.equal(r.error, -2); assert.equal(r.loss, 4);
  assert.equal(r.dl_da, -4); assert.equal(r.da_dz, 1); assert.equal(r.dw, -8); assert.equal(r.db, -4); assert.equal(r.dx, -12);
  const G = E.oneG;
  assert.deepEqual(G.values, { x: 2, w: 3, b: 1, y: 9, p: 6, yhat: 7, e: -2, l: 4 });
  assert.deepEqual(G.grads, { x: -12, w: -8, b: -4, y: 4, p: -4, yhat: -4, e: -4, l: 1 });
  assert.deepEqual(G.locals, { p: [2, 3], yhat: [1, 1], e: [1, -1], l: [-4] });
  // finite differences
  const L = (w, b) => (w * 2 + b - 9) ** 2;
  near(fd((w) => L(w, 1), 3), -8, 1e-6); near(fd((b) => L(3, b), 1), -4, 1e-6);
});
test('one neuron update with η = 0.05: w 3 → 3.4, b 1 → 1.2, ŷ = 8, loss 4 → 1', () => {
  near(E.one.wNew, 3.4); near(E.one.bNew, 1.2); near(E.one.after.yhat, 8); near(E.one.after.loss, 1);
});
test('ch47: nudge tables (h = 0.1 and 0.01) and the chain u = 2x, s = u + 3, q = s² at x = 1', () => {
  const C = E.ch47;
  near(C.mul.pNudged, 6.2); near(C.add.yhatNudged, 7.1);
  near(C.sq.lossNudged, 3.61); near(C.sq.lossNudgedSmall, 3.9601); assert.equal(C.sq.slope, -4);
  const K = C.chain;
  assert.equal(K.u, 2); assert.equal(K.s, 5); assert.equal(K.q, 25);
  assert.equal(K.dq_ds, 10); assert.equal(K.ds_du, 1); assert.equal(K.du_dx, 2);
  assert.equal(K.dq_du, 10); assert.equal(K.dq_dx, 20); assert.deepEqual(K.prefix, [1, 10, 10, 20]);
  near(K.nudge.after, 25.2004); near(fd((x) => (2 * x + 3) ** 2, 1), 20, 1e-6);
});
test('ch48: one value used twice — gradients add (accumulation): ∂s/∂x = 3 + 4 = 7', () => {
  const B = E.ch48.branch.G;
  assert.equal(B.values.s, 14); assert.equal(B.grads.x, 7); assert.equal(B.grads.w1, 2); assert.equal(B.grads.w2, 2);
  assert.deepEqual(B.paths.x.map((p) => p.amount).sort(), [3, 4]);
  near(fd((x) => 3 * x + 4 * x, 2), 7, 1e-6);
});
test('part07.graph validates its input', () => {
  assert.throws(() => P7.graph([]), /non-empty/);
  assert.throws(() => P7.graph([{ id: 'a', op: 'input', value: NaN }]), /finite/);
  assert.throws(() => P7.graph([{ id: 'a', op: 'input', value: 1 }, { id: 'b', op: 'pow', args: ['a'] }]), /unknown operation/);
  assert.throws(() => P7.graph([{ id: 'b', op: 'square', args: ['a'] }]), /before it is defined/);
  assert.throws(() => P7.graph([{ id: 'a', op: 'input', value: 1 }, { id: 'a', op: 'input', value: 2 }]), /duplicate/);
  assert.throws(() => P7.neuron({ x: 1, w: 1, b: 0, y: 1, act: 'softmax' }), /unknown activation/);
});
test('ch49: transfer check on house #2 — w = 2, b = 4 → ŷ = 24, ℓ = 36, ∂w = −120, ∂b = −12', () => {
  const r = E.ch49.ravi.r;
  assert.equal(r.yhat, 24); assert.equal(r.loss, 36); assert.equal(r.dw, -120); assert.equal(r.db, -12);
  const C = E.ch49;
  near(C.nudgeW.loss, 3.9204); near((C.nudgeW.loss - 4) / 0.01, -7.96); near(C.nudgeB.loss, 3.9601);
  near(C.wrong.yhat, 7.8); near(C.wrong.db, -2.4);
});

/* ───────── Chapter 50: activations ───────── */
test('ch50: ReLU with z = 7 equals identity; dead ReLU (b = −7, z = −1) gives zero gradients with loss 81', () => {
  const R = E.ch50.relu, D = E.ch50.dead.r;
  assert.equal(R.z, 7); assert.equal(R.da_dz, 1); assert.equal(R.dw, -8); assert.equal(R.db, -4);
  assert.equal(D.z, -1); assert.equal(D.a, 0); assert.equal(D.loss, 81); assert.equal(D.dl_da, -18); assert.equal(D.da_dz, 0);
  assert.equal(NN.scalar.fmt(D.dw), '0'); assert.equal(NN.scalar.fmt(D.db), '0');
});
test('ch50: sigmoid at z = 0: a = 0.5, σ′ = 0.25, ∂ℓ/∂w = ∂ℓ/∂b = −0.25; saturated at z = 6: σ′ ≈ 0.0025', () => {
  const S = E.ch50.sig.r;
  assert.equal(S.z, 0); assert.equal(S.a, 0.5); assert.equal(S.loss, 0.25); assert.equal(S.dl_da, -1);
  assert.equal(S.da_dz, 0.25); assert.equal(S.dw, -0.25); assert.equal(S.db, -0.25);
  const sig = (w) => (NN.activation.sigmoid.f(w * 1 - 2) - 1) ** 2;
  near(fd(sig, 2), -0.25, 1e-8);
  const T = E.ch50.sigSat.r; assert.equal(T.z, 6); near(T.da_dz, 0.0024665, 1e-6);
  ['identity', 'relu', 'sigmoid', 'tanh'].forEach((act) => {
    const o = { x: 1.3, w: 0.7, b: 0.2, y: 2, act }, r = P7.neuron(o);
    near(fd((w) => P7.neuron(Object.assign({}, o, { w })).loss, o.w), r.dw, 1e-6, act + ' w');
    near(fd((b) => P7.neuron(Object.assign({}, o, { b })).loss, o.b), r.db, 1e-6, act + ' b');
  });
});

/* ───────── Chapter 53: matrices and batches ───────── */
test('ch53: matrix equations reproduce the scalar gradients; shapes; batch gradient = mean of per-sample gradients', () => {
  const N = E.net, M = NN.matrix;
  const d2 = [[N.delta]], a = [N.a], x = [N.x];
  const dW2 = M.matmul(M.transpose(a), d2);                 // aᵀ δ  (2 × 1)
  near(dW2[0][0], -3.84); near(dW2[1][0], -1.92);
  const W2 = N.net.layers[1].W;
  const da = M.matmul(d2, M.transpose(W2));                 // δ W⁽²⁾ᵀ  (1 × 2)
  near(da[0][0], -2.24); near(da[0][1], -1.92);
  const d1 = M.mul(da, [N.fprime]);
  const dW1 = M.matmul(M.transpose(x), d1);                 // xᵀ δ⁽¹⁾  (2 × 2)
  assert.deepEqual(M.shape(dW1), [2, 2]);
  dW1.forEach((r, i) => r.forEach((v, j) => near(v, N.dW1[i][j])));
  const B = E.ch53;
  near(B.cache.output[1][0], 1.965); near(B.loss, 3.3506125);
  B.grads.forEach((g, l) => {
    g.dW.forEach((r, i) => r.forEach((v, j) => near(v, (B.per[0][l].dW[i][j] + B.per[1][l].dW[i][j]) / 2, 1e-12)));
    g.db.forEach((v, j) => near(v, (B.per[0][l].db[j] + B.per[1][l].db[j]) / 2, 1e-12));
  });
  const f = (p) => { const m = Net.unflatten(N.net, p); return Net.loss(Net.forward(m, B.X).output, B.Y, m); };
  assert.ok(NN.gradient.check(Net.flatGrads(B.grads), NN.gradient.numeric(f, N.params)).ok);
});

/* ───────── Chapter 54: gradient flow ───────── */
test('ch54: products of local derivatives — 0.25³, 0.25¹⁰, 2¹⁰, 0.5¹⁰; deep chains vanish or explode', () => {
  const C = E.ch54;
  near(C.sig3, 0.015625); near(C.sig10, 9.5367431640625e-7, 1e-18); assert.equal(C.relu2_10, 1024); near(C.relu05_10, 0.0009765625);
  assert.equal(C.relu2.toInput, 1024); assert.equal(C.relu1.toInput, 1); near(C.relu05.toInput, 0.0009765625);
  assert.equal(C.relu2.layers[9].grad, 1); assert.equal(C.relu2.layers[0].grad, 512);
  assert.ok(C.sigmoid10.toInput < 0.25 ** 10); assert.ok(C.sigmoid10.layers.every((l) => l.local <= 0.25));
  // flow agrees with a finite difference through the whole chain
  const out = (x) => P7.flow(Object.assign({}, C.defaults, { x })).output;
  near(fd(out, 1, 1e-5), C.sigmoid10.toInput, 1e-10);
  assert.throws(() => P7.flow({ depth: 0, w: 1, b: 0, x: 1, act: 'relu' }), /depth/);
});

/* ───────── Chapter 55: the loop ───────── */
test('ch55: repeated steps — loss 2.56 → 0.0230 → 0.0033 …; epochs; inference', () => {
  const H = E.ch55.hist;
  near(H[0].loss, 2.56); near(H[1].loss, E.net.newLoss, 1e-12); near(H[2].loss, 0.003311, 1e-5);
  for (let k = 1; k < H.length; k++) assert.ok(H[k].loss < H[k - 1].loss);
  assert.deepEqual(E.ch55.epoch, { n: 5, batch: 2, perEpoch: 3, epochs: 4, updates: 12 });
  const inf = Net.forward(E.ch55.trained, [[1.2, 3.0]]).output[0][0];
  near(E.ch55.inference, inf); assert.ok(E.ch55.inference > 3.5 && E.ch55.inference < 4.5);
  assert.throws(() => P7.train(E.net.net, [E.net.x], [[3]], 0.05, -1), /steps/);
});

test('ch50 saturated-wrong sigmoid and tanh check', () => {
  const C = E.ch50, W = C.sigWrong.r, Q = C.tanhQ.r;
  near(W.z, 6); near(W.a, 0.9975273768, 1e-9); near(W.dl_da, 1.9950547537, 1e-9); near(W.da_dz, 0.0024665093, 1e-9);
  near(W.dw, 0.0049208211, 1e-9); assert.ok(W.loss > 0.99 && Math.abs(W.dw) < 0.005);
  near(Q.z, 0); near(Q.a, 0); near(Q.dl_da, -1); near(Q.da_dz, 1); near(Q.dw, -1); near(Q.db, -1);
  for (const r of [C.sigWrong, C.tanhQ]) {
    const L = (w, b) => NN.part07.neuron({ x: r.x, w, b, y: r.y, act: r.r.act }).loss;
    near(NN.derivative.numeric((w) => L(w, r.b), r.w, 1e-5), r.r.dw, 1e-6);
    near(NN.derivative.numeric((b) => L(r.w, b), r.b, 1e-5), r.r.db, 1e-6);
  }
});

test('ch51 two connected neurons (h1 chain) and finite differences', () => {
  const N = E.net, C = E.ch51;
  near(C.rest, 0.56); near(N.w.v1 * N.a[0] + C.rest, N.yhat);
  near(N.delta, -3.2); near(N.dv[0], -3.84); near(N.da[0], -2.24); near(N.fprime[0], 1);
  near(N.dW1[0][0], -2.24); near(N.dW1[1][0], -4.48); near(N.db1[0], -2.24); near(C.dw12, -1.92);
  // forward-difference slopes (h = 0.01) approach the backprop values
  near(C.nudge.w11.slope, -2.2351, 1e-4); near(C.nudge.w21.slope, -4.4604, 1e-4);
  near(C.nudge.b1.slope, -2.2351, 1e-4); assert.ok(Math.abs(C.nudge.v1.slope - N.dv[0]) < 0.02);
  const fd = NN.gradient.numeric((th) => Net.loss(Net.forward(Net.unflatten(N.net, th), [N.x]).output, [[N.y]], N.net), N.params, 1e-6);
  near(fd[0], -2.24, 1e-6); near(fd[2], -4.48, 1e-6); near(fd[4], -2.24, 1e-6); near(fd[1], -1.92, 1e-6);
});

test('ch54 extra flows: tanh, ReLU 1.5, sigmoid w = 4', () => {
  const C = E.ch54;
  near(C.relu15.toInput, 1.5 ** 10, 1e-9); near(C.relu15.layers[0].grad, 1.5 ** 9, 1e-9);
  near(C.tanh1.toInput, 0.0409120420, 1e-9); assert.ok(C.tanh1.layers.every((l) => l.local <= 1));
  assert.ok(C.sigmoid4.toInput < 1e-11 && C.sigmoid4.toInput > 1e-12);
  // the product of local derivatives equals a finite-difference derivative of the chain output w.r.t. its input
  const out = (x0) => P7.flow({ depth: 10, w: 1, b: 0, x: x0, act: 'tanh' }).output;
  near((out(1 + 1e-6) - out(1 - 1e-6)) / 2e-6, C.tanh1.toInput, 1e-8);
  const outS = (x0) => P7.flow({ depth: 10, w: 1, b: 0, x: x0, act: 'sigmoid' }).output;
  near((outS(1 + 1e-4) - outS(1 - 1e-4)) / 2e-4, C.sigmoid10.toInput, 1e-12);
});

