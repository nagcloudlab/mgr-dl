/* Part 4 worked examples (NN.ex.p04) and Part 4 maths (NN.part04). Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert/strict');
const NN = require('../math/index.cjs');
const E = NN.ex.p04, P = NN.part04, H = NN.data.houses5;
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} (tol ${tol})`);
const nearAll = (a, b, tol) => { assert.equal(a.length, b.length); a.forEach((v, i) => near(v, b[i], tol)); };

test('reference: MSE(1, 5) = 450 on Ravi\'s five sales', () => { near(E.ch20.loss, 450); });

test('ch18: slope of the house line from (5, 20) to (15, 40) is 2', () => {
  assert.deepEqual([E.ch18.line.A.size, E.ch18.line.A.price, E.ch18.line.B.size, E.ch18.line.B.price], [5, 20, 15, 40]);
  near(E.ch18.lineSlope, 2);
});
test('ch18: loss curve at b = 10 is 275(w − 2)²: 1100, 275, 0, 275 and chord slopes −825, −275, 275, 0', () => {
  nearAll(E.ch18.lossAt.map((p) => p.L), [1100, 275, 0, 275]);
  nearAll(E.ch18.chords.map((c) => c.slope), [-825, -275, 275, 0]);
  nearAll(E.ch18.chords.map((c) => c.rise), [-825, -275, 275, 0]);
  nearAll(E.ch18.chords.map((c) => c.run), [1, 1, 1, 2]);
  [0, 0.5, 1.7, 4].forEach((w) => near(NN.gradient.linear(w, 10, H.X, H.Y).loss, 275 * (w - 2) ** 2, 1e-9));
});
test('ch18: slope at w = 1 and w = 3 is −550 and +550; closer second points give −275, −412.5, −522.5, −547.25', () => {
  nearAll(E.ch18.pointSlopes.map((p) => p.slope), [-550, 550], 1e-6);
  nearAll(E.ch18.closer.map((c) => c.slope), [-275, -412.5, -522.5, -547.25], 1e-9);
});
test('ch18: check slope from (2, 9) to (6, 1) is −2; zero run throws', () => {
  near(E.ch18.check.slope, -2);
  assert.throws(() => NN.derivative.slope(1, 2, 1, 5), /run is zero/);
});
test('ch18: worked errors — w = 1 misses 5, 10, 15, 20, 25; squares sum 1375; L = 275; w = 0 → 1100, w = 2 → 0, w = 3 → 275', () => {
  const W1 = E.ch18.worked[1];
  near(W1.w, 1);
  nearAll(W1.rows.map((r) => r.yhat), [15, 20, 25, 30, 35]);
  nearAll(W1.rows.map((r) => r.miss), [5, 10, 15, 20, 25]);
  nearAll(W1.rows.map((r) => r.sq), [25, 100, 225, 400, 625]);
  near(W1.sum, 1375); near(W1.L, 275);
  nearAll(E.ch18.worked.map((o) => o.L), E.ch18.lossAt.map((p) => p.L));
  nearAll(E.ch18.worked.map((o) => o.sum), [5500, 1375, 0, 1375]);
  nearAll(E.ch18.worked[0].rows.map((r) => r.miss), [10, 20, 30, 40, 50]);
});

test('ch19: secant slopes on (w − 3)² from w = −2 are −10 + h → −10', () => {
  near(E.ch19.w0, -2); near(E.ch19.L0, 25); near(E.ch19.dL, -10); near(E.ch19.numeric, -10, 1e-6);
  nearAll(E.ch19.secants.map((s) => s.slope), [-9, -9.5, -9.9, -9.99, -9.999], 1e-9);
  nearAll(E.ch19.secants.map((s) => s.w1), [-1, -1.5, -1.9, -1.99, -1.999], 1e-12);
  nearAll(E.ch19.secants.map((s) => s.L1), [16, 20.25, 24.01, 24.9001, 24.990001], 1e-9);
});
test('ch19: line has one slope; the bowl is steep down, gentle, steep up', () => {
  nearAll(E.ch19.line.slopes, [2, 2, 2], 1e-6);
  nearAll(E.ch19.feel.map((p) => p.w), [-2, 2, 8]);
  nearAll(E.ch19.feel.map((p) => p.slope), [-10, -2, 10], 1e-6);
  nearAll(E.ch19.feel.map((p) => p.L), [25, 1, 25]);
});
test('ch19: zooming in on w = −2 (widths 10, 2, 0.2): bend 25 → 1 → 0.01, i.e. 25 % → 5 % → 0.5 % of the height', () => {
  const Z = E.ch19.zoom;
  nearAll(Z.map((z) => z.width), [10, 2, 0.2]);
  nearAll(Z.map((z) => z.a), [-7, -3, -2.1], 1e-12); nearAll(Z.map((z) => z.b), [3, -1, -1.9], 1e-12);
  nearAll(Z.map((z) => z.fa), [100, 36, 26.01], 1e-9); nearAll(Z.map((z) => z.fb), [0, 16, 24.01], 1e-9);
  nearAll(Z.map((z) => z.gap), [25, 1, 0.01], 1e-9);
  nearAll(Z.map((z) => z.bend), [0.25, 0.05, 0.005], 1e-9);
  nearAll(Z.map((z) => z.chordSlope), [-10, -10, -10], 1e-9);   // for this bowl the end-to-end line has slope −10 too
  assert.throws(() => P.zoomView(E.q.f, 0, 0), /> 0/);
});
test('ch19: shortcut 2(w − 3) matches the zoomed-in slopes at −2, 0, 1, 3, 5; sign and size slides', () => {
  nearAll(E.ch19.shortcut.map((r) => r.measured), [-10, -6, -4, 0, 4], 1e-6);
  nearAll(E.ch19.shortcut.map((r) => r.rule), [-10, -6, -4, 0, 4]);
  assert.deepEqual(E.ch19.polyD, [-6, 2]);
  nearAll(E.ch19.slopesAt.map((p) => p.d), [-10, -6, 0, 4]);
  nearAll(E.ch19.slopesAt.map((p) => p.poly), [-10, -6, 0, 4]);
  nearAll(E.ch19.slopesAt.map((p) => p.L), [25, 9, 0, 4]);
  nearAll(E.ch19.size.map((p) => p.steep), [10, 2]); nearAll(E.ch19.size.map((p) => p.L), [25, 1]);
  near(E.ch19.check.L, 16); near(E.ch19.check.d, 8);
  near(E.ch19.sq.d, -10);
});
test('ch19: Ravi at b = 10: L = 275(w − 2)² with 275 = mean of size²; slope 550(w − 2) = −550 at w = 1', () => {
  assert.deepEqual(E.ch19.ravi.sizes, [5, 10, 15, 20, 25]);
  E.ch19.ravi.sizes.forEach((x, i) => near(E.ch19.ravi.prices[i], 2 * x + 10));   // prices are 2·size + 10
  assert.deepEqual(E.ch19.ravi.sq, [25, 100, 225, 400, 625]);
  near(E.ch19.ravi.sumSq, 1375); near(E.ch19.ravi.coef, 275); near(E.ch19.ravi.L, 275);
  near(E.ch19.ravi.rule, -550); near(E.ch19.ravi.numeric, -550, 1e-5);
  nearAll(E.ch19.ravi.secants.map((r) => r.slope), [-275, -412.5, -522.5, -547.25], 1e-7);
  nearAll(E.ch19.ravi.secants.map((r) => r.slope), E.ch18.closer.map((r) => r.slope), 1e-9);   // = Chapter 18's "move closer" run
});
test('ch19 clarity numbers: bowl recipe, tiny step, Ravi house by house, pattern 275 × (w − 2)², stretch, lifted bowl, rules', () => {
  near(E.ch19.line.run, 4); near(E.ch19.line.rise, 8);
  nearAll(E.ch19.bowl.map((r) => r.w), [-2, 0, 3, 5, 8]); nearAll(E.ch19.bowl.map((r) => r.d), [-5, -3, 0, 2, 5]);
  nearAll(E.ch19.bowl.map((r) => r.L), [25, 9, 0, 4, 25]);
  near(E.ch19.tinyStep.h, 0.001); near(E.ch19.tinyStep.dL, -0.009999, 1e-12);
  nearAll(E.ch19.ravi.rows.map((r) => r.yhat), [15, 20, 25, 30, 35]);
  nearAll(E.ch19.ravi.rows.map((r) => r.e), [-5, -10, -15, -20, -25]);
  nearAll(E.ch19.ravi.rows.map((r) => r.e2), [25, 100, 225, 400, 625]);
  near(E.ch19.ravi.sumE2, 1375); near(E.ch19.ravi.sumE2 / 5, E.ch19.ravi.L);
  const P19 = E.ch19.ravi.pattern;
  nearAll(P19.map((r) => r.d), [-2, -1, 0, 1]); nearAll(P19.map((r) => r.d2), [4, 1, 0, 1]);
  nearAll(P19.map((r) => r.L), [1100, 275, 0, 275], 1e-9); nearAll(P19.map((r) => r.rule), [1100, 275, 0, 275]);
  nearAll(P19.map((r) => r.L), E.ch18.lossAt.map((r) => r.L), 1e-9);                          // the same numbers as Chapter 18
  nearAll(P19.map((r) => r.miss1), [-10, -5, 0, 5]);
  near(E.ch19.ravi.unit, -2); near(E.ch19.ravi.coef * E.ch19.ravi.unit, E.ch19.ravi.rule);
  near(E.ch19.ravi.stretch.small, -1); near(E.ch19.ravi.stretch.big, -275, 1e-9);
  near(E.ch19.lifted.w, 3); near(E.ch19.lifted.L, 4); near(E.ch19.lifted.slope, 0);
  nearAll(E.ch19.lin.map((r) => r.v), [0, -6, -12]);
  near(E.ch19.expand.square, 4); near(E.ch19.expand.parts, 4);
});

test('ch20: per-house errors and the gradient at (1, 5): (−700, −40), matches finite differences', () => {
  nearAll(E.ch20.rows.map((r) => r.yhat), [10, 15, 20, 25, 30]);
  nearAll(E.ch20.rows.map((r) => r.e), [-10, -15, -20, -25, -30]);
  nearAll(E.ch20.rows.map((r) => r.ex), [-50, -150, -300, -500, -750]);
  near(E.ch20.sumE, -100); near(E.ch20.sumEX, -1750);
  near(E.ch20.dw, -700); near(E.ch20.db, -40);
  nearAll(E.ch20.numeric, [-700, -40], 1e-4);
  assert.ok(E.ch20.check.ok);
  near(E.ch20.slices.dwNum, -700, 1e-4); near(E.ch20.slices.dbNum, -40, 1e-5);
});
test('ch20: one house (5, 20) at (1, 5): ŷ = 10, error −10, ∂ℓ/∂w = −100, ∂ℓ/∂b = −20', () => {
  const o = E.ch20.one;
  near(o.yhat, 10); near(o.error, -10); near(o.loss, 100); near(o.dw, -100); near(o.db, -20);
});
test('ch20: reading-first numbers: 2250 ÷ 5 = 450, nudges by 0.1, house-1 bowls 25(w − 3)² and (b − 15)², per-house slopes average to (−700, −40)', () => {
  nearAll(E.ch20.sq, [100, 225, 400, 625, 900]);
  near(E.ch20.nudge.w, 382.75); near(E.ch20.nudge.b, 446.01, 1e-9);
  const B = E.ch20.bowl; near(B.k, 25); near(B.cw, 3); near(B.cb, 15); near(B.dw, -100); near(B.db, -20);
  near(B.dw, E.ch20.one.dw); near(B.db, E.ch20.one.db);
  nearAll(E.ch20.rows.map((r) => r.gw), [-100, -300, -600, -1000, -1500]);
  nearAll(E.ch20.rows.map((r) => r.gb), [-20, -30, -40, -50, -60]);
  near(E.ch20.avgGw, -700); near(E.ch20.avgGb, -40);
});
test('ch20: a tiny step along +∇L raises the loss, along −∇L lowers it', () => {
  assert.ok(E.ch20.probe.up > 450 && E.ch20.probe.down < 450);
  near(E.ch20.probe.up, 450.7014177426, 1e-8); near(E.ch20.probe.down, 449.2991338912, 1e-8);
});

test('ch21: reference walkthrough on (w − 3)² from w = 0: gradient −6, new weight 0.6, loss 9 → 5.76', () => {
  const o = E.ch21.one;
  near(o.L, 9); near(o.g, -6); near(o.lr, 0.1); near(o.adj, -0.6); near(o.next, 0.6); near(o.newL, 5.76);
  const m = E.ch21.many.map((r) => r.w);
  nearAll(m.slice(0, 5), [0, 0.6, 1.08, 1.464, 1.7712], 1e-12);
  nearAll(E.ch21.many.slice(0, 5).map((r) => r.loss), [9, 5.76, 3.6864, 2.359296, 1.50994944], 1e-12);
  nearAll(E.ch21.many.slice(0, 5).map((r) => r.grad), [-6, -4.8, -3.84, -3.072, -2.4576], 1e-12);
  near(3 - m[10], 3 * 0.8 ** 10, 1e-12); near(3 - m[20], 3 * 0.8 ** 20, 1e-12);
  near(E.ch21.other.g, 4); near(E.ch21.other.next, 4.6);
});
test('ch21: one step on Ravi\'s data from (1, 5) with η = 0.001 → (1.7, 5.04), loss 450 → 93.9916', () => {
  near(E.ch21.two.g.dw, -700); near(E.ch21.two.g.db, -40);
  nearAll(E.ch21.two.next, [1.7, 5.04]); near(E.ch21.two.newLoss, 93.9916, 1e-9);
  near(E.ch21.check.g, 4); near(E.ch21.check.next, 4);
});

test('ch22: reference GD table on (w − 3)², w0 = −2, η = 0.1', () => {
  nearAll(E.ch22.table.map((r) => r.w), [-2, -1, -0.2, 0.44, 0.952]);
  nearAll(E.ch22.table.map((r) => r.loss), [25, 16, 10.24, 6.5536, 4.194304]);
  nearAll(E.ch22.table.map((r) => r.grad), [-10, -8, -6.4, -5.12, -4.096]);
  near(E.ch22.long[30].w, 3 - 5 * 0.8 ** 30, 1e-12);
});
test('ch22: one sample (10, 30) at (1, 5), η = 0.001: every intermediate value', () => {
  const s = E.ch22.sample;
  assert.equal(s.x, 10); assert.equal(s.y, 30);
  near(s.fwd.wx, 10); near(s.fwd.yhat, 15); near(s.fwd.error, -15); near(s.fwd.loss, 225);
  near(s.fwd.dl_dyhat, -30); near(s.fwd.dyhat_dw, 10); near(s.fwd.dyhat_db, 1);
  near(s.fwd.dw, -300); near(s.fwd.db, -30); near(s.adjW, -0.3); near(s.adjB, -0.03);
  near(s.w1, 1.3); near(s.b1, 5.03); near(s.after.yhat, 18.03); near(s.after.error, -11.97); near(s.after.loss, 143.2809, 1e-9);
  near(s.wrong.db, -24); near(s.wrongB, 5.024); near(s.mseBefore, 450); near(s.mseAfter, 263.8209, 1e-9);
  const c = E.ch22.check;
  near(c.fwd.yhat, 10); near(c.fwd.dw, -100); near(c.fwd.db, -20); near(c.w1, 1.1); near(c.b1, 5.02); near(c.after.yhat, 10.52); near(c.after.loss, 89.8704, 1e-9);
});
test('ch22: batch GD on the five sales from (1, 5), η = 0.001 (library) — milestones', () => {
  const r = E.ch22.batch.rows;
  near(r[0].loss, 450); near(r[1].w, 1.7); near(r[1].b, 5.04); near(r[1].loss, 93.9916, 1e-9);
  near(r[2].w, 2.0138, 1e-12); near(r[2].b, 5.05892, 1e-12); near(r[2].loss, 22.4210354464, 1e-8);
  near(r[3].loss, 8.0307213897, 1e-8); near(r[10].loss, 4.3884941906, 1e-8);
  near(r[1000].b, 6.5689573599, 1e-8); near(r[1000].loss, 2.1403775723, 1e-8);
  near(r[5000].w, 2.0439067096, 1e-8); near(r[5000].b, 9.1955742803, 1e-8); near(r[5000].loss, 0.1176549101, 1e-8);
  near(E.ch22.batch.fit.w, 2); near(E.ch22.batch.fit.b, 10); near(E.ch22.batch.fit.loss, 0);
});

test('ch23: learning rates 0.01 / 0.1 / 0.5 / 1.0 / 1.1 — factors and behaviour', () => {
  const R = Object.fromEntries(E.ch23.runs.map((r) => [r.lr, r]));
  nearAll(E.ch23.runs.map((r) => r.behaviour.factor), [0.98, 0.8, 0, -1, -1.2], 1e-12);
  assert.deepEqual(E.ch23.runs.map((r) => r.behaviour.kind), ['converges', 'converges', 'one-step', 'oscillates', 'diverges']);
  near(R[0.01].rows[1].w, -1.9); near(R[0.01].rows[10].w, 3 - 5 * 0.98 ** 10, 1e-12);
  near(R[0.5].rows[1].w, 3); near(R[0.5].rows[2].w, 3);
  nearAll(R[1].rows.slice(0, 4).map((r) => r.w), [-2, 8, -2, 8]);
  nearAll(R[1.1].rows.slice(0, 4).map((r) => r.w), [-2, 9, -4.2, 11.64], 1e-9);
  near(R[1.1].rows[10].w, 3 - 5 * (-1.2) ** 10, 1e-9);
  assert.equal(E.ch23.zero.kind, 'stuck');
  assert.equal(E.ch23.check.behaviour.kind, 'zigzag-converges');
  nearAll(E.ch23.check.rows.map((r) => r.w), [-2, 5.5, 1.75, 3.625]);
  assert.throws(() => P.rateBehaviour(-0.1), /≥ 0/);
});

test('ch24: batch sizes, steps per epoch and total updates', () => {
  assert.deepEqual(E.ch24.small.sizes, [8, 8, 4]); assert.equal(E.ch24.small.steps, 3); assert.equal(E.ch24.small.total, 9);
  assert.equal(E.ch24.big.sizes.length, 32); assert.equal(E.ch24.big.sizes[31], 8); assert.equal(E.ch24.big.total, 320);
  assert.deepEqual(E.ch24.check.sizes, [16, 16, 16, 2]); assert.equal(E.ch24.check.total, 20);
  assert.deepEqual(P.batchSizes(5, 5), [5]); assert.deepEqual(P.batchSizes(5, 1), [1, 1, 1, 1, 1]); assert.deepEqual(P.batchSizes(5, 2), [2, 2, 1]);
  assert.throws(() => P.batchSizes(5, 0), /positive integer/); assert.throws(() => P.batchSizes(5, 6), /larger than the dataset/);
  assert.throws(() => P.batchSizes(4.5, 2), /positive integer/); assert.throws(() => P.totalUpdates(5, 2, 0), /positive integer/);
});
test('ch24: epoch order is a seeded permutation; each epoch visits every sample once', () => {
  const a = P.epochOrder(20, 24, 0), b = P.epochOrder(20, 24, 0), c = P.epochOrder(20, 24, 1);
  assert.deepEqual(a, b); assert.notDeepEqual(a, c);
  assert.deepEqual(a.slice().sort((x, y) => x - y), Array.from({ length: 20 }, (_, i) => i));
  assert.deepEqual(P.epochOrder(4, null, 3), [0, 1, 2, 3]);
});

test('ch25: three variants — update counts, start, and convergence toward the least-squares line', () => {
  near(E.ch25.fit.w, 2.17063136343181, 1e-9); near(E.ch25.fit.b, 0.5863889428453875, 1e-9); near(E.ch25.fit.loss, 0.13853558267590177, 1e-9);
  const [bt, mb, sg] = E.ch25.variants;
  assert.deepEqual([bt.steps, mb.steps, sg.steps], [1, 4, 20]);
  assert.deepEqual([bt.rows.length, mb.rows.length, sg.rows.length], [21, 81, 401]);
  [bt, mb, sg].forEach((v) => { near(v.rows[0].loss, NN.gradient.linear(0, 0, E.ch25.X, E.ch25.Y).loss); assert.ok(v.atEpoch(20).loss < 0.25); });
  // after 1 epoch: more updates → much lower loss
  near(bt.atEpoch(1).loss, 6.913, 5e-4); near(mb.atEpoch(1).loss, 0.354, 5e-4); near(sg.atEpoch(1).loss, 0.179, 5e-4);
  near(bt.atEpoch(20).loss, 0.155, 5e-4); near(mb.atEpoch(20).loss, 0.142, 5e-4); near(sg.atEpoch(20).loss, 0.211, 5e-4);
  // batch: one update per epoch, gradient of the full dataset (loss never increases at this η)
  for (let k = 1; k < bt.rows.length; k++) assert.ok(bt.rows[k].loss <= bt.rows[k - 1].loss + 1e-12);
  // stochastic: the loss goes up on some updates (noise)
  assert.ok(sg.rows.some((r, k) => k > 0 && r.loss > sg.rows[k - 1].loss));
});
test('part04: contour points lie on the level set; lsFit and runGD validate inputs', () => {
  P.contour(H.X, H.Y, 450, 24).forEach((p) => near(NN.gradient.linear(p.w, p.b, H.X, H.Y).loss, 450, 1e-7));
  assert.deepEqual(P.contour(H.X, H.Y, -1), []);
  assert.throws(() => P.lsFit([1, 1], [2, 3]), /not unique/);
  assert.throws(() => P.runGD({ X: [1, 2], Y: [1], w: 0, b: 0, lr: 0.1 }), /length/);
  assert.throws(() => P.runGD({ X: [1, 2], Y: [1, 2], w: 0, b: 0, lr: 0 }), /> 0/);
  const g = P.runGD({ X: H.X, Y: H.Y, w: 1, b: 5, lr: 0.001 });
  assert.equal(g.length, 2); near(g[1].w, 1.7); near(g[1].b, 5.04);
});

test('ch23 Ravi learning-rate limit', () => {
  const R = E.ch23.ravi;
  near(R.lmax, 551.6374430297888, 1e-9); near(R.limit, 0.0036255697, 1e-9);
  const L = (lr, k) => R.runs.find((r) => r.lr === lr).rows[k].loss;
  near(L(0.001, 20), 4.3567, 1e-4); near(L(0.003, 20), 4.2321, 1e-4);
  near(L(0.0037, 20), 2232.3, 0.1); near(L(0.004, 10), 19051, 1);
  assert.ok(L(0.0037, 20) > L(0.0037, 1) && L(0.003, 20) < 450);
});


test('ch25 noise: per-sample gradients and loss-raising updates', () => {
  const C = E.ch25, by = (k) => C.variants.find((v) => v.key === k);
  near(C.fullGrad.dw, -17.05603, 1e-9); near(C.fullGrad.db, -8.503, 1e-9); near(C.fullGrad.loss, 21.142745, 1e-9);
  const m = C.sampleGrads.reduce((a, g) => [a[0] + g.dw / 20, a[1] + g.db / 20], [0, 0]);
  near(m[0], C.fullGrad.dw, 1e-9); near(m[1], C.fullGrad.db, 1e-9);   // the mean of the sample gradients IS the batch gradient
  assert.equal(by('batch').ups, 0); assert.equal(by('mini').ups, 30); assert.equal(by('sgd').ups, 183);
  assert.equal(by('sgd').rows.length - 1, 400); assert.equal(by('mini').rows.length - 1, 80); assert.equal(by('batch').rows.length - 1, 20);
});
