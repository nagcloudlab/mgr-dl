/* NN.ex.p04 — worked examples for Part 4 (How a neuron learns). The ONE source of numbers for its slides and tests.
   Inputs are typed here once; every derived value is COMPUTED with NN.* (never re-typed) and pinned in tests/part04.test.cjs.
   Model throughout: ŷ = w·x + b (identity output), loss = MSE over Ravi's five sales unless stated. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p04 = NN.ex.p04 || {};
  const H = NN.data.houses5, GD = NN.data.examples.gd1d, Dv = NN.derivative, Gr = NN.gradient, P = NN.part04;
  const mse = (w, b) => Gr.linear(w, b, H.X, H.Y).loss;

  /* the simple teaching loss L(w) = (w − 3)² (NN.data.examples.gd1d) */
  const c = GD.target;
  E.q = { c, f: (w) => (w - c) ** 2, df: (w) => 2 * (w - c), poly: [c * c, -2 * c, 1] }; // (w − 3)² = 9 − 6w + w²

  /* Chapter 18 — Slope */
  E.ch18 = {
    line: { A: H.rows[0], B: H.rows[2] },                                    // (5, 20) and (15, 40)
    lossB: H.trueRule.b,                                                      // b held at 10
    lossWs: [0, 1, 2, 3],
  };
  E.ch18.lineSlope = Dv.slope(E.ch18.line.A.size, E.ch18.line.A.price, E.ch18.line.B.size, E.ch18.line.B.price); // 2
  E.ch18.lossAt = E.ch18.lossWs.map((w) => ({ w, L: mse(w, E.ch18.lossB) }));                                      // 1100, 275, 0, 275
  E.ch18.chords = [[0, 1], [1, 2], [2, 3], [1, 3]].map(([i, j]) => {
    const a = E.ch18.lossAt[i], b = E.ch18.lossAt[j];
    return { a, b, rise: b.L - a.L, run: b.w - a.w, slope: Dv.slope(a.w, a.L, b.w, b.L) };                         // −825, −275, +275, 0
  });
  // the slope AT w = 1 and w = 3 (what the two-point slope 0 hides) and the explorer's "move the second point closer" run
  E.ch18.pointSlopes = [1, 3].map((w) => ({ w, slope: Dv.numeric((v) => mse(v, E.ch18.lossB), w) }));                // −550, +550
  E.ch18.closer = [2, 1.5, 1.1, 1.01].map((w2) => ({ w2, slope: Dv.slope(1, mse(1, E.ch18.lossB), w2, mse(w2, E.ch18.lossB)) })); // −275, −412.5, −522.5, −547.25
  E.ch18.check = { A: { x: 2, y: 9 }, B: { x: 6, y: 1 } };                                                          // slope −2
  E.ch18.check.slope = Dv.slope(E.ch18.check.A.x, E.ch18.check.A.y, E.ch18.check.B.x, E.ch18.check.B.y);
  // where each height of the error curve comes from: guess ŷ = w·x + 10, miss r = y − ŷ, error = average of r² (Chapter 15)
  E.ch18.worked = E.ch18.lossWs.map((w) => {
    const rows = H.rows.map((r) => { const yhat = w * r.size + E.ch18.lossB, miss = r.price - yhat; return { x: r.size, y: r.price, yhat, miss, sq: miss * miss }; });
    const sum = rows.reduce((t, r) => t + r.sq, 0);
    return { w, rows, sum, L: sum / rows.length };                                                               // w = 1: misses 5…25, sum 1375, L 275
  });

  /* Chapter 19 — Derivatives. ONE teaching curve: the stand-in bowl L(w) = (w − 3)², start w = −2 (L = 25).
     Zoom in → the curve looks straight → one slope at a point (the derivative). Ravi's curve 275(w − 2)² only at the end. */
  const w0 = GD.w0;
  E.ch19 = {
    w0, hs: [1, 0.5, 0.1, 0.01, 0.001],
    L0: E.q.f(w0),                                                            // 25
    dL: E.q.df(w0),                                                           // −10 (exact, from 2(w − 3))
    numeric: Dv.numeric(E.q.f, w0),                                           // ≈ −10 (central difference: the "zoomed-in" slope)
    polyD: Dv.polyDeriv(E.q.poly),                                            // [−6, 2]  → 2w − 6
    sampleWs: [-2, 0, 3, 5],                                                  // slopes −10, −6, 0, 4 (sign slide)
    tiny: 1e-4,                                                               // gap used for "measured by zooming in"
  };
  E.ch19.secants = E.ch19.hs.map((h) => ({ h, w1: w0 + h, L1: E.q.f(w0 + h), slope: Dv.secant(E.q.f, w0, h) })); // −10 + h
  E.ch19.slopesAt = E.ch19.sampleWs.map((w) => ({ w, L: E.q.f(w), d: E.q.df(w), poly: Dv.polyEval(E.ch19.polyD, w) }));
  // the problem: on a line the slope is the same everywhere; on the bowl it changes (steep down, gentle, steep up)
  E.ch19.line = { w: H.trueRule.w, b: H.trueRule.b, at: [5, 12, 20] };     // Ravi's price line y = 2x + 10: slope 2 at every x
  E.ch19.line.slopes = E.ch19.line.at.map((x) => Dv.numeric((v) => E.ch19.line.w * v + E.ch19.line.b, x));   // 2, 2, 2
  E.ch19.feel = [[-2, 'steep down'], [2, 'gentle'], [8, 'steep up']].map(([w, label]) => ({ w, label, L: E.q.f(w), slope: Dv.numeric(E.q.f, w) })); // −10, −2, +10
  // zoom: the same point w = −2 in windows of width 10, 2, 0.2 — the bend shrinks 25 % → 5 % → 0.5 % of the picture height
  E.ch19.zoom = [10, 2, 0.2].map((width) => P.zoomView(E.q.f, w0, width));
  // the shortcut: measured slopes (tiny gap) next to 2(w − 3)
  E.ch19.shortcut = [-2, 0, 1, 3, 5].map((w) => ({ w, measured: Dv.numeric(E.q.f, w, E.ch19.tiny), rule: E.q.df(w) })); // −10, −6, −4, 0, 4
  // the size: steep far from the bottom, gentle near it
  E.ch19.size = [-2, 2].map((w) => ({ w, L: E.q.f(w), slope: E.q.df(w), steep: Math.abs(E.q.df(w)) }));        // 10 vs 2
  // back to Ravi: b held at 10. Prices are 2·size + 10, so each miss is (w − 2)·size and L = mean(size²)·(w − 2)²
  E.ch19.ravi = { b: H.trueRule.b, w: 1, sizes: H.X.slice(), prices: H.Y.slice() };
  E.ch19.ravi.sq = H.X.map((x) => x * x);                                     // 25, 100, 225, 400, 625
  E.ch19.ravi.sumSq = E.ch19.ravi.sq.reduce((t, v) => t + v, 0);              // 1375
  E.ch19.ravi.coef = E.ch19.ravi.sumSq / H.X.length;                          // 275
  E.ch19.ravi.L = mse(E.ch19.ravi.w, E.ch19.ravi.b);                          // 275 at w = 1
  E.ch19.ravi.rule = 2 * E.ch19.ravi.coef * (E.ch19.ravi.w - H.trueRule.w);   // 550(1 − 2) = −550
  E.ch19.ravi.numeric = Dv.numeric((w) => mse(w, E.ch19.ravi.b), E.ch19.ravi.w);
  E.ch19.ravi.secants = [1, 0.5, 0.1, 0.01].map((h) => ({ h, slope: Dv.secant((w) => mse(w, E.ch19.ravi.b), E.ch19.ravi.w, h) })); // −275, −412.5, −522.5, −547.25
  E.ch19.check = { w: 7 };                                                    // 2(7 − 3) = 8
  E.ch19.check.L = E.q.f(E.ch19.check.w);                                     // 16
  E.ch19.check.d = E.q.df(E.ch19.check.w);
  // optional: where 2w comes from — ((w + h)² − w²)/h = 2w + h, e.g. at w = −5
  E.ch19.sq = { w: -5, d: Dv.polyEval(Dv.polyDeriv([0, 0, 1]), -5) };        // 2w = −10
  // beginner-clarity additions (numbers before symbols)
  E.ch19.line.run = 4; E.ch19.line.rise = E.ch19.line.w * E.ch19.line.run;   // each triangle on the price line: rise 8 over run 4
  E.ch19.bowl = [-2, 0, 3, 5, 8].map((w) => ({ w, d: w - c, L: E.q.f(w) }));  // the recipe "subtract 3, square": 25, 9, 0, 4, 25
  E.ch19.tinyStep = { h: E.ch19.secants[4].h, dL: E.ch19.secants[4].L1 - E.ch19.L0 }; // w moves 0.001 → L changes −0.009999 (≈ −10 × 0.001)
  // Ravi at w = 1, house by house: prediction 1·size + 10, miss = prediction − price = −size, miss² = size²
  E.ch19.ravi.rows = H.X.map((x, i) => { const yhat = E.ch19.ravi.w * x + E.ch19.ravi.b, e = yhat - H.Y[i]; return { x, y: H.Y[i], yhat, e, e2: e * e }; });
  E.ch19.ravi.sumE2 = E.ch19.ravi.rows.reduce((t, r) => t + r.e2, 0);         // 1375
  // the pattern: Chapter 18's errors at w = 0, 1, 2, 3 equal 275 × (w − 2)²; house 1 (size 5) misses by (w − 2) × 5
  E.ch19.ravi.pattern = [0, 1, 2, 3].map((w) => ({ w, d: w - H.trueRule.w, d2: (w - H.trueRule.w) ** 2, L: mse(w, E.ch19.ravi.b),
    rule: E.ch19.ravi.coef * (w - H.trueRule.w) ** 2, miss1: w * H.X[0] + E.ch19.ravi.b - H.Y[0] }));      // L: 1100, 275, 0, 275; miss1: −10, −5, 0, 5
  E.ch19.ravi.unit = 2 * (E.ch19.ravi.w - H.trueRule.w);                      // slope of (w − 2)² at w = 1: 2 × (−1) = −2; × 275 = −550
  // "275 times taller → 275 times steeper": one step of 1 from w = 1 to w = 2 on (w − 2)² and on Ravi's curve
  E.ch19.ravi.stretch = { small: (2 - H.trueRule.w) ** 2 - (1 - H.trueRule.w) ** 2, big: mse(2, E.ch19.ravi.b) - mse(1, E.ch19.ravi.b) }; // −1 and −275
  // misconception picture: the practice bowl lifted by 4 is flat at the same w = 3, but its error there is 4, not 0
  E.ch19.lifted = { lift: 4, w: c, L: E.q.f(c) + 4, slope: E.q.df(c) };      // bottom (3, 4), slope 0
  // optional rules slide: −6w at w = 0, 1, 2 → 0, −6, −12 (down 6 per step); (w − 3)² multiplied out = 9 − 6w + w² at w = 5
  E.ch19.lin = [0, 1, 2].map((w) => ({ w, v: -2 * c * w }));
  E.ch19.expand = { w: 5, square: E.q.f(5), parts: Dv.polyEval(E.q.poly, 5) }; // (5 − 3)² = 4 and 9 − 30 + 25 = 4

  /* Chapter 20 — partial derivatives and the gradient at (w, b) = (1, 5) on Ravi's data */
  const pt = { w: 1, b: 5 };
  const G20 = Gr.linear(pt.w, pt.b, H.X, H.Y);
  E.ch20 = {
    pt, n: H.X.length, loss: G20.loss,                                        // 450
    rows: H.rows.map((r, i) => ({ x: r.size, y: r.price, yhat: G20.yhat[i], e: G20.err[i], ex: G20.err[i] * r.size, gw: 2 * G20.err[i] * r.size, gb: 2 * G20.err[i] })),   // each house's own slopes 2·miss·size, 2·miss
    sumE: G20.err.reduce((s, e) => s + e, 0),                                 // −100
    sumEX: G20.err.reduce((s, e, i) => s + e * H.X[i], 0),                    // −1750
    dw: G20.dw, db: G20.db,                                                   // −700, −40
    numeric: Gr.numeric(([w, b]) => mse(w, b), [pt.w, pt.b]),
    one: Gr.linearSample(pt.w, pt.b, H.rows[0].size, H.rows[0].price),       // house 1: ŷ 10, e −10, ∂ℓ/∂w −100, ∂ℓ/∂b −20
    eps: 0.001,                                                               // tiny step along ±∇L
  };
  E.ch20.check = Gr.check([E.ch20.dw, E.ch20.db], E.ch20.numeric);
  const gn = Math.hypot(E.ch20.dw, E.ch20.db), uw = E.ch20.dw / gn, ub = E.ch20.db / gn;
  E.ch20.probe = {
    up: mse(pt.w + E.ch20.eps * uw, pt.b + E.ch20.eps * ub),
    down: mse(pt.w - E.ch20.eps * uw, pt.b - E.ch20.eps * ub),
  };
  E.ch20.slices = { wAt: mse(pt.w, pt.b), dwNum: Dv.numeric((w) => mse(w, pt.b), pt.w), dbNum: Dv.numeric((b) => mse(pt.w, b), pt.b) };
  E.ch20.sq = E.ch20.rows.map((r) => r.e * r.e);                              // 100, 225, 400, 625, 900 → sum 2250, ÷ 5 = 450
  E.ch20.nudge = { h: 0.1 };                                                  // slide 3: nudge one knob by 0.1
  E.ch20.nudge.w = mse(pt.w + E.ch20.nudge.h, pt.b);                          // 382.75 (falls 67.25)
  E.ch20.nudge.b = mse(pt.w, pt.b + E.ch20.nudge.h);                          // 446.01 (falls 3.99)
  { // house 1 alone, one knob frozen: (x·w + b − y)² = x²(w − (y − b)/x)² and (b − (y − w·x))²: bowls like Chapter 19's
    const h1 = H.rows[0], x = h1.size, y = h1.price;
    E.ch20.bowl = { x, y, k: x * x, cw: (y - pt.b) / x, cb: y - pt.w * x };   // 25(w − 3)² and (b − 15)²
    E.ch20.bowl.dw = E.ch20.bowl.k * 2 * (pt.w - E.ch20.bowl.cw);            // 25 × 2(1 − 3) = −100
    E.ch20.bowl.db = 2 * (pt.b - E.ch20.bowl.cb);                             // 2(5 − 15) = −20
  }
  E.ch20.avgGw = E.ch20.rows.reduce((s, r) => s + r.gw, 0) / E.ch20.n;        // −3500 ÷ 5 = −700
  E.ch20.avgGb = E.ch20.rows.reduce((s, r) => s + r.gb, 0) / E.ch20.n;        // −200 ÷ 5 = −40

  /* Chapter 21 — gradient descent: one step on (w − 3)², then one step on Ravi's (w, b) */
  E.ch21 = {
    one: { w: 0, lr: GD.lr, g: E.q.df(0) },                                   // reference walkthrough: g = 2(0 − 3) = −6
    two: { w: pt.w, b: pt.b, lr: 0.001 },
  };
  E.ch21.one.L = E.q.f(E.ch21.one.w);                                         // 9
  E.ch21.one.adj = E.ch21.one.lr * E.ch21.one.g;                              // −0.6
  E.ch21.one.next = NN.optimizer.sgd({ lr: GD.lr }).step([E.ch21.one.w], [E.ch21.one.g])[0]; // 0.6
  E.ch21.one.newL = E.q.f(E.ch21.one.next);                                   // 5.76
  E.ch21.many = NN.optimizer.trajectory1D(E.q.f, E.q.df, 0, GD.lr, 20);          // 0, 0.6, 1.08, 1.464, 1.7712, … (w − 3 shrinks ×0.8)
  E.ch21.other = { w: 5, g: E.q.df(5) };                                        // slope +4 → step −0.4 → 4.6
  E.ch21.other.next = E.ch21.other.w - GD.lr * E.ch21.other.g;
  E.ch21.grid = { perKnob: 100, knobs: [1, 2, 3] };                             // manual search cost 100^k
  E.ch21.two.g = Gr.linear(pt.w, pt.b, H.X, H.Y);                             // (−700, −40)
  E.ch21.two.next = NN.optimizer.sgd({ lr: E.ch21.two.lr }).step([pt.w, pt.b], [E.ch21.two.g.dw, E.ch21.two.g.db]); // (1.7, 5.04)
  E.ch21.two.newLoss = mse(E.ch21.two.next[0], E.ch21.two.next[1]);           // 93.9916
  E.ch21.check = { w: 5, lr: 0.25 };                                          // g = 4 → 5 − 1 = 4
  E.ch21.check.g = E.q.df(E.ch21.check.w);
  E.ch21.check.next = E.ch21.check.w - E.ch21.check.lr * E.ch21.check.g;

  /* Chapter 22 — complete walkthrough */
  E.ch22 = {
    table: NN.optimizer.trajectory1D(E.q.f, E.q.df, GD.w0, GD.lr, 4),         // w: −2, −1, −0.2, 0.44, 0.952
    long: NN.optimizer.trajectory1D(E.q.f, E.q.df, GD.w0, GD.lr, 30),
    sample: { w: pt.w, b: pt.b, lr: 0.001, i: 1 },                            // house 2: x = 10, y = 30
    batch: { w: pt.w, b: pt.b, lr: 0.001, milestones: [0, 1, 2, 3, 5, 10, 100, 1000, 5000] },
  };
  const s = E.ch22.sample, hx = H.rows[s.i].size, hy = H.rows[s.i].price;
  s.x = hx; s.y = hy;
  s.fwd = Gr.linearSample(s.w, s.b, hx, hy);                                  // ŷ 15, e −15, ℓ 225, ∂ℓ/∂w −300, ∂ℓ/∂b −30
  s.adjW = s.lr * s.fwd.dw; s.adjB = s.lr * s.fwd.db;                         // −0.3, −0.03
  [s.w1, s.b1] = NN.optimizer.sgd({ lr: s.lr }).step([s.w, s.b], [s.fwd.dw, s.fwd.db]); // 1.3, 5.03
  s.after = Gr.linearSample(s.w1, s.b1, hx, hy);                              // ŷ 18.03, ℓ 143.2809
  s.wrong = Gr.linearSample(s.w1, s.b, hx, hy);                              // WRONG order: ∂ℓ/∂b with the NEW w → −24
  s.wrongB = s.b - s.lr * s.wrong.db;                                         // 5.024 instead of 5.03
  s.mseBefore = mse(s.w, s.b); s.mseAfter = mse(s.w1, s.b1);                 // whole dataset: 450 → 263.8209
  const c22 = E.ch22.check = { w: pt.w, b: pt.b, lr: 0.001, x: H.rows[0].size, y: H.rows[0].price };
  c22.fwd = Gr.linearSample(c22.w, c22.b, c22.x, c22.y);                      // ŷ 10, e −10, ∂ℓ/∂w −100, ∂ℓ/∂b −20
  [c22.w1, c22.b1] = NN.optimizer.sgd({ lr: c22.lr }).step([c22.w, c22.b], [c22.fwd.dw, c22.fwd.db]); // 1.1, 5.02
  c22.after = Gr.linearSample(c22.w1, c22.b1, c22.x, c22.y);                  // ŷ 10.52, ℓ 89.8704
  E.ch22.batch.rows = P.runGD({ X: H.X, Y: H.Y, w: pt.w, b: pt.b, lr: E.ch22.batch.lr, epochs: 5000 });
  E.ch22.batch.fit = P.lsFit(H.X, H.Y);                                       // (2, 10), loss 0

  /* Chapter 23 — learning rate on (w − 3)² from w0 = −2 */
  E.ch23 = { w0: GD.w0, steps: 10, rates: GD.rates.concat([1.1]) };            // 0.01, 0.1, 0.5, 1.0, 1.1
  E.ch23.runs = E.ch23.rates.map((lr) => ({ lr, behaviour: P.rateBehaviour(lr), rows: NN.optimizer.trajectory1D(E.q.f, E.q.df, GD.w0, lr, E.ch23.steps) }));
  E.ch23.zero = P.rateBehaviour(0);
  E.ch23.check = { lr: 0.75 };                                                // factor −0.5: zig-zag but converges
  E.ch23.check.behaviour = P.rateBehaviour(E.ch23.check.lr);
  E.ch23.check.rows = NN.optimizer.trajectory1D(E.q.f, E.q.df, GD.w0, E.ch23.check.lr, 3); // −2 → 5.5 → 1.75 → 3.625

  // Ravi's raw data: stable only for η < 2/λmax, λmax = largest eigenvalue of the MSE Hessian 2[[mean x², mean x], [mean x, 1]]
  {
    const mx2 = H.X.reduce((t, x) => t + x * x, 0) / H.X.length, mx = H.X.reduce((t, x) => t + x, 0) / H.X.length;
    const a = 2 * mx2, c = 2 * mx, tr = a + 2, det = a * 2 - c * c, lmax = (tr + Math.sqrt(tr * tr - 4 * det)) / 2;
    E.ch23.ravi = { w: pt.w, b: pt.b, lmax, limit: 2 / lmax, at: [0, 1, 2, 3, 5, 10, 20], rates: [0.001, 0.003, 0.0037, 0.004] };  // λmax ≈ 551.64, limit ≈ 0.003626
    E.ch23.ravi.runs = E.ch23.ravi.rates.map((lr) => ({ lr, rows: P.runGD({ X: H.X, Y: H.Y, w: pt.w, b: pt.b, lr, epochs: 20 }) }));
  }

  /* Chapter 24 — samples, batches, iterations, epochs */
  const noisy = NN.caseStudy.byId['cs2-noise'];
  E.ch24 = {
    data: noisy,                                                              // 20 synthetic noisy sales
    small: { n: noisy.rows.length, B: 8, E: 3 },                              // [8, 8, 4] → 3 per epoch → 9 updates
    big: { n: 1000, B: 32, E: 10 },                                           // 31 × 32 + 8 → 32 per epoch → 320 updates
    check: { n: 50, B: 16, E: 5 },                                           // [16, 16, 16, 2] → 4 → 20
    seed: 24,
  };
  ['small', 'big', 'check'].forEach((k) => {
    const o = E.ch24[k];
    o.sizes = P.batchSizes(o.n, o.B); o.steps = P.stepsPerEpoch(o.n, o.B); o.total = P.totalUpdates(o.n, o.B, o.E);
  });

  /* Chapter 25 — variants: same model, same data (stage 2), same start, same η. Scaled units keep one η stable for all three:
     x = size in 1,000 sq. ft. (size ÷ 10), y = price in ₹10 lakh (price ÷ 10). */
  const X25 = noisy.rows.map((r) => r.size / 10), Y25 = noisy.rows.map((r) => r.price / 10);
  E.ch25 = {
    X: X25, Y: Y25, start: { w: 0, b: 0 }, lr: 0.05, epochs: 20, seed: 25,
    fit: P.lsFit(X25, Y25),                                                   // w* ≈ 2.17, b* ≈ 0.59, L* ≈ 0.139
    variants: [
      { key: 'batch', name: 'Batch', B: X25.length },
      { key: 'mini', name: 'Mini-batch', B: 5 },
      { key: 'sgd', name: 'Stochastic', B: 1 },
    ],
  };
  E.ch25.variants.forEach((v) => {
    v.steps = P.stepsPerEpoch(X25.length, v.B);
    v.rows = P.runGD({ X: X25, Y: Y25, w: E.ch25.start.w, b: E.ch25.start.b, lr: E.ch25.lr, batchSize: v.B, epochs: E.ch25.epochs, seed: E.ch25.seed });
    v.atEpoch = (e) => v.rows[e * v.steps];
    v.ups = v.rows.slice(1).filter((r, i) => r.loss > v.rows[i].loss).length;   // updates that RAISED the full-data loss
  });
  // per-sample gradients at the start (0, 0): each is a noisy estimate; their mean is the full-batch gradient
  E.ch25.sampleGrads = X25.map((x, i) => { const g = Gr.linearSample(0, 0, x, Y25[i]); return { dw: g.dw, db: g.db }; });
  E.ch25.fullGrad = Gr.linear(0, 0, X25, Y25);

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
