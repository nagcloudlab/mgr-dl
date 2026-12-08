/* NN.ex.p11 — worked examples for Part 11 (Advanced architectures). The ONE source of numbers for its slides and tests.
   All data here are small synthetic teaching examples (stated as such on the slides). */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p11 = NN.ex.p11 || {};
  const P = NN.part11;
  const memo = (f) => { let v; return () => (v === undefined ? (v = f()) : v); };

  /* ---------- Chapter 76: a 5 × 5 patch of a house photo (brightness 0 = black … 9 = white) ----------
     A bright wall (left) meets a dark window (right). */
  const img = [
    [9, 9, 8, 1, 0],
    [9, 8, 9, 0, 1],
    [8, 9, 9, 1, 0],
    [9, 9, 8, 0, 0],
    [9, 8, 9, 1, 1]];
  const kernels = {
    vertical: { name: 'vertical edge', K: [[1, 0, -1], [1, 0, -1], [1, 0, -1]] },
    horizontal: { name: 'horizontal edge', K: [[1, 1, 1], [0, 0, 0], [-1, -1, -1]] },
    blur: { name: 'average (blur)', K: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
  };
  E.ch76 = {
    img, kernels, K: kernels.vertical.K, kernelList: ['vertical', 'horizontal', 'blur'],
    out: P.conv2d(img, kernels.vertical.K),                                   // 3 × 3
    cell: P.convCell(img, kernels.vertical.K, 0, 1),                          // the worked cell (row 1, column 2)
    stride2: P.conv2d(img, kernels.vertical.K, { stride: 2 }),                // 2 × 2
    padded: P.conv2d(img, kernels.vertical.K, { pad: 1 }),                    // 5 × 5
    sizes: [{ n: 5, k: 3, p: 0, s: 1 }, { n: 5, k: 3, p: 0, s: 2 }, { n: 5, k: 3, p: 1, s: 1 }, { n: 224, k: 3, p: 1, s: 2 }],
    calc: { n: [3, 32], k: [1, 7], p: [0, 3], s: [1, 4] },
    // a 4 × 4 feature map for pooling (e.g. the output of a vertical-edge filter on a larger patch)
    fmap: [[0, 24, 25, 1], [2, 25, 24, 0], [0, 3, 1, 22], [1, 0, 2, 26]],
    params: { dense: P.denseParams(25, 9), conv: P.convParams(3, 1, 1), photoDense: P.denseParams(224 * 224 * 3, 64), photoConv: P.convParams(3, 3, 64) },
    check: { n: 7, k: 3, p: 0, s: 2 },
  };
  E.ch76.pool = P.pool(E.ch76.fmap, 2, 2, 'max');
  E.ch76.poolMean = P.pool(E.ch76.fmap, 2, 2, 'mean');
  E.ch76.sizes.forEach((s) => { s.out = P.outSize(s.n, s.k, s.p, s.s); });
  E.ch76.check.out = P.outSize(E.ch76.check.n, E.ch76.check.k, E.ch76.check.p, E.ch76.check.s).size;

  /* ---------- Chapter 77: three months of the area's average sale price (₹ crore) ---------- */
  E.ch77 = {
    xs: [0.5, 0.6, 0.8], p: { wx: 0.5, wh: 0.8, b: 0, h0: 0 },
    months: ['January', 'February', 'March'],
    explorer: { wh: [0, 2, 0.05, 0.8], x: [0, 1, 0.05, 0.5], T: 30 },
  };
  E.ch77.steps = P.rnnUnroll(E.ch77.xs, E.ch77.p);
  E.ch77.bptt = P.bptt(E.ch77.steps, E.ch77.p.wh);
  /** gradient ∂h_T/∂h_0 along a constant input sequence of length T */
  E.ch77.decay = (wh, x, T) => { const s = P.rnnUnroll(new Array(T).fill(x), { wx: 0.5, wh, b: 0, h0: 0 }); return P.bptt(s, wh).grad.slice().reverse(); };
  E.ch77.check = { x: 1, hPrev: 0.5, wx: 0.5, wh: 1, b: -1 };                 // z = 0.5 + 0.5 − 1 = 0 → h = 0
  E.ch77.check.h = P.rnnUnroll([E.ch77.check.x], { wx: E.ch77.check.wx, wh: E.ch77.check.wh, b: E.ch77.check.b, h0: E.ch77.check.hPrev })[0].h;

  /* ---------- Chapter 78: one LSTM step and one GRU step (same input x = 1, h₍ₜ₋₁₎ = 0.5) ---------- */
  E.ch78 = {
    x: 1, hPrev: 0.5, cPrev: 2,
    lstm: { f: { w: 1, u: 2, b: 0 }, i: { w: 1, u: -2, b: 0 }, g: { w: 0.5, u: 1, b: 0 }, o: { w: 1, u: 2, b: -2 } },
    gru: { z: { w: 1, u: -2, b: 0 }, r: { w: 1, u: 2, b: -1 }, h: { w: 1, u: 1, b: -0.5 } },
    path: { f: 0.95, rnn: 0.5, steps: [1, 5, 10, 20, 50] },
  };
  E.ch78.step = P.lstmStep(E.ch78.x, E.ch78.hPrev, E.ch78.cPrev, E.ch78.lstm);
  E.ch78.gstep = P.gruStep(E.ch78.x, E.ch78.hPrev, E.ch78.gru);
  E.ch78.path.lstm = E.ch78.path.steps.map((n) => E.ch78.path.f ** n);
  E.ch78.path.rnnv = E.ch78.path.steps.map((n) => E.ch78.path.rnn ** n);
  E.ch78.check = { f: 0, i: 1, g: 0.6, cPrev: 3 };                            // forget everything, write 0.6 → c = 0.6
  E.ch78.check.c = E.ch78.check.f * E.ch78.check.cPrev + E.ch78.check.i * E.ch78.check.g;

  /* ---------- Chapter 79: self-attention on three words of a listing: "big", "garden", "house" ---------- */
  E.ch79 = {
    tokens: ['big', 'garden', 'house'],
    X: [[1, 0], [0, 1], [1, 1]],
    WQ: [[1, 0], [1, 1]], WK: [[1, 1], [0, 1]], WV: [[2, 0], [0, 1]],
    focus: 2,                                                                  // the query worked by hand: "house"
    pe: { n: 3, d: 4 },
  };
  E.ch79.att = P.attention(E.ch79.X, E.ch79.WQ, E.ch79.WK, E.ch79.WV);
  E.ch79.peTable = P.positional(E.ch79.pe.n, E.ch79.pe.d);
  { const f = E.ch79.focus, sc = E.ch79.att.scaled[f];
    E.ch79.exps = sc.map(Math.exp);                                        // plain e^s (the library also subtracts the max first: same result)
    E.ch79.expTotal = E.ch79.exps.reduce((x, y) => x + y, 0);
    E.ch79.unscaled = NN.activation.softmax(E.ch79.att.scores[f]); }      // without ÷√d: sharper
  E.ch79.slider = { min: -3, max: 3, step: 0.5 };
  /** attention of one custom query against the fixed keys and values */
  E.ch79.withQuery = (q) => P.attend([q], E.ch79.att.K, E.ch79.att.V);
  E.ch79.check = { scores: [2, 0, 0] };                                       // √d = 1 here (d = 1 for the check)
  E.ch79.check.w = NN.activation.softmax(E.ch79.check.scores);

  /* ---------- Chapter 80: the whole journey ---------- */
  const N = NN.data.examples.net221;
  E.ch80 = { net221: N, step: NN.network.trainStep(N.net, [N.x], [N.y], N.lr) };
  // playground on case-study stage 4 (price falls off with distance); every third house (i % 3 = 1) is validation
  const rows = NN.caseStudy.byId['cs4-nonlinear'].rows;
  E.ch80.pg = {
    train: rows.filter((_, i) => i % 3 !== 1).map((r) => ({ x: r.distance, y: r.price })),
    val: rows.filter((_, i) => i % 3 === 1).map((r) => ({ x: r.distance, y: r.price })),
    acts: ['tanh', 'relu', 'identity'], actNames: ['tanh', 'ReLU', 'none (linear)'],
    defaults: { H: 3, a: 1, k: -1.5, epochs: 300 },
    scale: { xc: 12, xs: 7, yc: 40, ys: 20 }, seed: 80,
    plot: { x: [0, 25], y: [0, 100] },
  };
  const pgMemo = {};
  E.ch80.run = (H, a, k, epochs) => {
    const key = [H, a, k, epochs].join('|');
    if (!pgMemo[key]) pgMemo[key] = P.playground(Object.assign({ train: E.ch80.pg.train, val: E.ch80.pg.val, H, act: E.ch80.pg.acts[a - 1], lr: 10 ** k, epochs, seed: E.ch80.pg.seed }, E.ch80.pg.scale));
    return pgMemo[key];
  };
  E.ch80.base = memo(() => E.ch80.run(3, 1, -1.5, 300));
  // inference: a new house 5 km from the centre, with the trained default network
  E.ch80.infer = memo(() => ({ x: 5, pred: E.ch80.base().predict([5])[0], truth: NN.caseStudy.byId['cs4-nonlinear'].truthFn(5) }));
  E.ch80.check = { yhat: 1.4, y: 3, a: 1.2, w: 0.7, lr: 0.05 };
  E.ch80.check.grad = 2 * (E.ch80.check.yhat - E.ch80.check.y) * E.ch80.check.a;
  E.ch80.check.wNew = E.ch80.check.w - E.ch80.check.lr * E.ch80.check.grad;

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
