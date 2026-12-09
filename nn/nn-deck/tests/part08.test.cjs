/* Part 8 (Optimization and stable learning, Chapters 56–62): pins every number shown on the slides.
   Run:  node --test tests/part08.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const P = NN.part08, X = NN.ex.p08, St = NN.statistics;
const close = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b}, got ${a}`);
const B = X.bowl, RV = X.ravine, Q = P.quad2(RV.c1, RV.c2);

/* ---------- Chapter 56 — Momentum ---------- */
test('c56: ravine — plain GD crawls, momentum (β = 0.5) converges', () => {
  const C = X.ch56;
  const gd = P.trace('sgd', { lr: C.lr }, Q.f, Q.grad, RV.start, C.steps);
  const mo = P.trace('momentum', { lr: C.lr, beta: C.beta }, Q.f, Q.grad, RV.start, C.steps);
  close(gd[0].loss, 50.5, 1e-12);
  close(gd[1].w[0], -8.19, 1e-12); close(gd[1].w[1], -0.8, 1e-12);       // factors 0.91 and −0.8
  close(gd[2].w[0], -7.4529, 1e-12); close(gd[2].w[1], 0.64, 1e-12);
  close(gd[C.steps].loss, 0.14125, 1e-5);
  assert.ok(mo[C.steps].loss < 2e-7 && mo[C.steps].loss > 1.6e-7);
  assert.deepEqual(mo[1].state.v, [-9, 20]);
  close(mo[2].state.v[0], -12.69, 1e-12); close(mo[2].state.v[1], -6, 1e-12);
  close(Q.maxLr, 0.1, 1e-12);                                             // η < 2/20
});
test('c56: momentum on (w − 3)² by hand, β = 0.9, η = 0.1', () => {
  const H = P.trace('momentum', { lr: B.lr, beta: X.ch56.hand1d.beta }, B.fv, B.gv, [B.w0], 4);
  [-2, -1, 0.7, 2.69, 4.543].forEach((w, i) => close(H[i].w[0], w, 1e-12, `w${i}`));
  [-10, -17, -19.9, -18.53].forEach((v, i) => close(H[i + 1].state.v[0], v, 1e-12, `v${i + 1}`));
  // check slide: v = 0.5·4 + 2 = 4, w = 1 − 0.1·4 = 0.6
  const o = NN.optimizer.momentum({ lr: 0.1, beta: 0.5 }); o.state.v = [4];
  close(o.step([1], [2])[0], 0.6, 1e-12);
});

/* ---------- Chapter 57 — Adaptive optimizers ---------- */
test('c57: AdaGrad, RMSProp, Adam, AdamW — two steps by hand from w = −2', () => {
  const C = X.ch57, run = (n, o) => P.trace(n, o, B.fv, B.gv, [B.w0], 2).map((r) => r.w[0]);
  const ag = run('adagrad', C.adagrad), rp = run('rmsprop', C.rmsprop), ad = run('adam', C.adam), aw = run('adam', C.adamw);
  close(ag[1], -1.9, 1e-8); close(ag[2], -1.83, 1e-4);
  close(rp[1], -1.6838, 1e-4); close(rp[2], -1.4616, 1e-4);
  close(ad[1], -1.9, 1e-8); close(ad[2], -1.8001, 1e-4);
  close(aw[1], -1.88, 1e-8);                                              // −2 − 0.1·1 − 0.1·0.1·(−2)
  close(P.biasCorrect(-1, 0.9, 1), -10, 1e-12);                           // m̂₁ = m₁ / 0.1
  close(P.biasCorrect(0.1, 0.999, 1), 100, 1e-9);                         // v̂₁ = v₁ / 0.001
  close(0.1 * 1 / Math.sqrt(0.1), 0.316, 1e-3);                           // step without correction
  [4, 400].forEach((g) => close(P.trace('adam', { lr: 0.01 }, () => 0, () => [g], [1], 1)[1].w[0], 0.99, 1e-7)); // check: step η, whatever |g|
});
test('c57: optimizer race on the ravine — losses after 30 steps', () => {
  const R = X.ch57.race, L = {};
  R.runners.forEach((r) => { L[r.key] = P.trace(r.key, r.opts, Q.f, Q.grad, RV.start, R.steps)[R.steps].loss; });
  close(L.sgd, 0.141, 1e-3); assert.ok(L.momentum < 2e-7);
  close(L.rmsprop, 0.322, 1e-3); close(L.adam, 0.997, 1e-3);
});

/* ---------- Chapter 58 — Weight initialization ---------- */
test('c58: zero and equal starts keep neurons identical', () => {
  const E = X.ch58;
  const z = NN.network.trainStep(NN.network.clone ? NN.network.clone(E.zeroNet) : JSON.parse(JSON.stringify(E.zeroNet)), [E.x], [E.y], E.lr);
  close(z.loss, 9, 1e-12);
  z.grads[0].dW.flat().forEach((g) => close(g, 0, 1e-12));
  let net = JSON.parse(JSON.stringify(E.sameNet));
  for (let k = 0; k < 3; k++) {
    const r = NN.network.trainStep(net, [E.x], [E.y], E.lr); net = r.next;
    const W = net.layers[0].W; W.forEach((row) => close(row[0], row[1], 1e-12, 'columns stay equal'));
  }
});
test('c58: variance rules and the seeded He sample', () => {
  close(P.sumVar(100, 1, 1), 100, 1e-12);
  close(P.xavierVar(100, 100), 0.01, 1e-12); close(Math.sqrt(P.xavierVar(100, 100)), 0.1, 1e-12);
  close(P.heVar(100), 0.02, 1e-12); close(Math.sqrt(P.heVar(100)), 0.1414, 1e-4);
  close(Math.sqrt(P.heVar(50)), 0.2, 1e-12);                              // knowledge check
  const s = P.sampleNormal(1000, Math.sqrt(P.heVar(100)), X.ch58.sample.seed);
  close(St.std(s), 0.141, 1e-3); close(St.mean(s), -0.002, 1e-3);
});
test('c58: activation scale through 8 layers (explorer claims)', () => {
  const last = (o) => { const r = P.initStats(o); return r[r.length - 1].std; };
  close(last({ k: 1, act: 'tanh' }), 0.244, 1e-3);
  close(last({ k: Math.SQRT2, act: 'relu' }), 0.85, 1e-2);
  close(last({ k: 2, act: 'relu' }), 13.6, 0.1);
  close(last({ k: 0.5, act: 'tanh' }), 0.0028, 1e-4);
});

/* ---------- Chapter 59 — Feature scaling ---------- */
test('c59: hand standardisation of four ages', () => {
  const E = X.ch59, ages = E.hand.map((h) => h.age);
  assert.deepEqual(ages, [25, 9, 7, 15]);
  close(St.mean(ages), 14, 1e-12); close(St.variance(ages), 49, 1e-12); close(St.std(ages), 7, 1e-12);
  const sc = P.fitScaler(E.hand, ['age']);
  [11 / 7, -5 / 7, -1, 1 / 7].forEach((z, i) => close(sc.z('age', ages[i]), z, 1e-12));
  close(sc.z('age', 21), 1, 1e-12);                                       // knowledge check
});
test('c59: raw features are badly conditioned; standardised ones are not', () => {
  const E = X.ch59, Xr = P.matrixOf(E.rows, E.keys), Y = E.rows.map((r) => r.price), Xs = P.fitScaler(E.rows, E.keys).transform(E.rows);
  const er = P.eigSym(P.linregHessian(Xr)), es = P.eigSym(P.linregHessian(Xs));
  const kr = er[er.length - 1] / er[0], ks = es[es.length - 1] / es[0];
  assert.ok(kr > 7000 && kr < 8000, `raw elongation ${kr}`); assert.ok(ks > 8 && ks < 9, `scaled elongation ${ks}`);
  close(2 / er[er.length - 1], 0.0014, 1e-4);
  const sol = P.linregSolve(Xr, Y), best = NN.loss.mse(Y, P.linregPredict(Xr, sol.w, sol.b));
  close(best, 6.467, 1e-3); close(sol.w[1], 3.106, 1e-3);
  const solS = P.linregSolve(Xs, Y); close(NN.loss.mse(Y, P.linregPredict(Xs, solS.w, solS.b)), best, 1e-9); // same best fit
  const hr = P.linregGD(Xr, Y, { lr: E.explore.raw.value, epochs: E.explore.epochs }), hs = P.linregGD(Xs, Y, { lr: E.explore.scaled.value, epochs: E.explore.epochs });
  close(hr[E.explore.epochs].loss, 20.23, 0.01); close(hs[E.explore.epochs].loss, 6.47, 0.01);
  close(P.linregGD(Xr, Y, { lr: E.lrRaw, epochs: E.epochs })[E.epochs].loss, 18.89, 0.01);
  const div = P.linregGD(Xr, Y, { lr: 0.0015, epochs: 60 });
  assert.ok(div.length <= 60 || !Number.isFinite(div[div.length - 1].loss) || div[div.length - 1].loss > 1e6, 'raw η = 0.0015 diverges');
});
test('c59: scaling fitted on training houses only', () => {
  const E = X.ch59, s6 = P.fitScaler(E.split.train, E.splitKeys);
  close(s6.stats.age.mean, 20.92, 0.005); close(s6.stats.age.std, 11.86, 0.005);
  assert.equal(E.split.validation[0].age, 36); close(s6.z('age', 36), 1.27, 0.005);
});

/* ---------- Chapter 60 — Normalization inside networks ---------- */
test('c60: batch norm and layer norm by hand', () => {
  const E = X.ch60, k = E.Z[0].length;
  const g = Array(k).fill(1).map((v, j) => (j ? 1 : E.gamma)), b = Array(k).fill(0).map((v, j) => (j ? 0 : E.beta));
  const BN = P.batchNorm(E.Z, g, b, E.eps);
  close(BN.mean[0], 4, 1e-12); close(BN.var[0], 9, 1e-12);
  [-1, -1 / 3, -1 / 3, 5 / 3].forEach((z, i) => close(BN.zhat[i][0], z, 1e-5));
  [-0.5, 0.5, 0.5, 3.5].forEach((y, i) => close(BN.y[i][0], y, 1e-5));
  const BN0 = P.batchNorm(E.Z, Array(k).fill(1), Array(k).fill(0), E.eps);
  for (let j = 0; j < k; j++) { const c = BN0.zhat.map((r) => r[j]); close(St.mean(c), 0, 1e-9); close(St.std(c), 1, 1e-5); }
  const undo = P.batchNorm(E.Z.map((r) => [r[0]]), [3], [4], E.eps).y.map((r) => r[0]);
  [1, 3, 3, 9].forEach((v, i) => close(undo[i], v, 1e-5));
  const LN = P.layerNorm(E.Z, Array(k).fill(1), Array(k).fill(0), E.eps);
  close(LN.mean[0], 3, 1e-12); close(LN.var[0], 4, 1e-12);
  [-1, 1, -1, 1].forEach((z, i) => close(LN.zhat[0][i], z, 1e-5));
});
test('c60: running mean and inference; knowledge check', () => {
  const E = X.ch60; let r = 0; const seq = [];
  E.batchMeans.forEach((m) => { r = P.runningUpdate(r, m, E.momentum); seq.push(r); });
  [0.4, 0.86, 1.124].forEach((v, i) => close(seq[i], v, 1e-12));
  close(P.bnInference(E.infer.z, 4, 9, E.gamma, E.beta, E.eps), 2.5, 1e-5);
  const K = P.batchNorm([[2], [2], [6], [6]], [2], [0.5], 1e-5);
  close(K.mean[0], 4, 1e-12); close(K.var[0], 4, 1e-12); close(K.y[2][0], 2.5, 1e-5);
});

/* ---------- Chapter 61 — Learning-rate scheduling ---------- */
test('c61: schedules by hand', () => {
  const E = X.ch61, o = (x) => Object.assign({ lr0: E.lr0 }, x);
  close(P.schedule('step', 25, o(E.step)), 0.025, 1e-12);
  close(P.schedule('step', 30, o(E.step)), 0.0125, 1e-12);
  [0.1, 0.09, 0.081, 0.0729].forEach((v, t) => close(P.schedule('exponential', t, o(E.exponential)), v, 1e-12));
  close(P.schedule('cosine', 0, o(E.cosine)), 0.1, 1e-12); close(P.schedule('cosine', 25, o(E.cosine)), 0.0854, 1e-4);
  close(P.schedule('cosine', 50, o(E.cosine)), 0.05, 1e-12); close(P.schedule('cosine', 100, o(E.cosine)), 0, 1e-12);
  [0.02, 0.04, 0.06, 0.08, 0.1, 0.1].forEach((v, t) => close(P.schedule('warmup', t, o(E.warmup)), v, 1e-12));
  close(P.schedule('step', 12, { lr0: 0.2, drop: 0.5, every: 5 }), 0.05, 1e-12);   // knowledge check
});
test('c61: SGD with a constant η bounces; every schedule settles', () => {
  const E = X.ch61, D = E.data, run = (kind) => P.sgdMinibatch(D.x, D.y, Object.assign({}, E.sgd, { kind }));
  assert.equal(D.n, 20);
  const tailMax = (h) => Math.max(...h.slice(h.length - 10).map((r) => r.loss));
  const c = run('constant'); close(c[0].loss, 2114.27, 0.01); close(tailMax(c), 48.91, 0.01);
  close(Math.min(...c.slice(c.length - 10).map((r) => r.loss)), 14.10, 0.01);
  close(tailMax(run('cosine')), 13.89, 0.01);
  ['step', 'exponential', 'cosine', 'warmup'].forEach((k) => close(run(k)[E.sgd.epochs].loss, 13.86, 0.01, k));
});

/* ---------- Chapter 62 — Gradient clipping ---------- */
test('c62: clip by value and by norm', () => {
  const E = X.ch62;
  close(NN.vector.norm(E.g), 5, 1e-12);
  assert.deepEqual(P.clipValue(E.g, E.c), [2, -2]);
  const n = P.clipNorm(E.g, E.c); close(n.scale, 0.4, 1e-12); close(n.g[0], 1.2, 1e-12); close(n.g[1], -1.6, 1e-12); assert.equal(n.clipped, true);
  close(P.angleDeg(E.g, n.g), 0, 1e-6); close(P.angleDeg(E.g, [2, -2]), 8.13, 0.01);
  assert.equal(P.clipNorm([0.3, 0.4], 2).clipped, false);
  assert.deepEqual(P.clipValue([6, 8], 5), [5, 5]); const k = P.clipNorm([6, 8], 5); close(k.g[0], 3, 1e-12); close(k.g[1], 4, 1e-12);
});
test('c62: the bad batch with and without clipping', () => {
  const S = X.ch62.spike, L = (w) => (w - 3) ** 2;
  const bad = S.w - S.lr * S.g; close(bad, -18, 1e-12); close(L(bad), 441, 1e-9);
  const good = S.w - S.lr * P.clipNorm([S.g], S.c).g[0]; close(good, 1.5, 1e-12); close(L(good), 2.25, 1e-12);
});

/* ---------- validation ---------- */
test('part08: invalid inputs are rejected', () => {
  assert.throws(() => P.schedule('linear', 0, { lr0: 0.1 }));
  assert.throws(() => P.schedule('step', -1, { lr0: 0.1, drop: 0.5, every: 10 }));
  assert.throws(() => P.clipNorm([1, 2], 0));
  assert.throws(() => P.batchNorm([[1, 2]], [1, 1], [0, 0]));
  assert.throws(() => P.layerNorm([[1]], [1], [0]));
  assert.throws(() => P.quadGD([[1, 0], [0, 1]], [0, 0], [1, 1], -0.1, 3));
});
