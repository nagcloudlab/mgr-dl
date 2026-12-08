/* NN.ex.p08 — worked examples for Part 8 (Optimization and stable learning). The ONE source of numbers for its slides and tests.
   Every value shown on a slide is computed from these inputs with NN.* and pinned in tests/part08.test.cjs. */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p08 = NN.ex.p08 || {};
  const CS = NN.caseStudy, GD = NN.data.examples.gd1d;

  /* The 1-D loss from Chapters 21–23: L(w) = (w − 3)², start w₀ = −2, η = 0.1 */
  E.bowl = { target: GD.target, w0: GD.w0, lr: GD.lr, f: (w) => (w - GD.target) ** 2, df: (w) => 2 * (w - GD.target) };
  E.bowl.fv = (w) => E.bowl.f(w[0]);
  E.bowl.gv = (w) => [E.bowl.df(w[0])];

  /* The ravine: an elongated bowl for two weights, L = ½(w₁² + 20 w₂²), gradient (w₁, 20 w₂) */
  E.ravine = {
    c1: 1, c2: 20, start: [-9, 1], levels: [0.5, 2, 6, 14, 28, 50.5],
    plot: { x: [-10, 2], y: [-1.6, 1.6], xticks: [-10, -8, -6, -4, -2, 0, 2], yticks: [-1.5, -1, -0.5, 0, 0.5, 1, 1.5] },
  };

  /* Chapter 56 — Momentum */
  E.ch56 = {
    lr: 0.09, beta: 0.5, steps: 30,          // ravine: GD vs momentum, same η
    hand1d: { beta: 0.9, steps: 4 },         // momentum on (w − 3)² by hand, β = 0.9, η = 0.1
    explore: { lr: { min: 0.01, max: 0.11, step: 0.005, value: 0.09 }, beta: { min: 0, max: 0.95, step: 0.05, value: 0.5 }, steps: 30 },
  };

  /* Chapter 57 — Adaptive optimizers. Hand calculations on (w − 3)² from w₀ = −2 */
  E.ch57 = {
    adam: { lr: 0.1, beta1: 0.9, beta2: 0.999, eps: 1e-8 },
    rmsprop: { lr: 0.1, rho: 0.9, eps: 1e-8 },
    adagrad: { lr: 0.1, eps: 1e-8 },
    adamw: { lr: 0.1, beta1: 0.9, beta2: 0.999, eps: 1e-8, weightDecay: 0.1 },
    // the optimizer race on the ravine: same start, same loss, each with a typical learning rate
    race: {
      steps: 30,
      runners: [
        { key: 'sgd', name: 'Gradient descent', opts: { lr: 0.09 }, color: 'op', dash: '9 6' },
        { key: 'momentum', name: 'Momentum', opts: { lr: 0.09, beta: 0.5 }, color: 'navy' },
        { key: 'rmsprop', name: 'RMSProp', opts: { lr: 0.3, rho: 0.9 }, color: 'weight', dash: '3 5' },
        { key: 'adam', name: 'Adam', opts: { lr: 0.3, beta1: 0.9, beta2: 0.999 }, color: 'grad', dash: '14 5 3 5' },
      ],
    },
  };

  /* Chapter 58 — Weight initialization: the 2-2-1 network of Chapters 43–54 with two bad starts */
  const n221 = NN.data.examples.net221;
  const filled = (v) => ({ layers: [{ W: [[v, v], [v, v]], b: [0, 0], act: 'relu' }, { W: [[v], [v]], b: [0], act: 'identity' }] });
  E.ch58 = {
    x: n221.x, y: n221.y, lr: n221.lr,
    zeroNet: filled(0), sameNet: filled(0.5), same: 0.5,
    variance: { n: 100, varX: 1, varW: 1 },                   // Var(z) = 100 · 1 · 1 = 100
    xavier: { nIn: 100, nOut: 100 }, he: { nIn: 100 },
    sample: { n: 1000, seed: 5802 },                          // 1,000 He weights for n_in = 100
    explorer: { layers: 8, width: 64, batch: 64, seed: 5801, k: { min: 0.2, max: 2.5, step: 0.05, value: 1 } },
  };

  /* Chapter 59 — Feature scaling (case-study stage 3: size, bedrooms, age) */
  const s3 = CS.byId['cs3-features'], s6 = CS.byId['cs6-split'];
  E.ch59 = {
    keys: ['size', 'bedrooms', 'age'],
    rows: s3.rows,
    hand: [0, 6, 7, 12].map((i) => Object.assign({ n: i + 1 }, s3.rows[i])),   // ages 25, 9, 7, 15: mean 14, std 7
    lrRaw: 0.001, lrScaled: 0.3, epochs: 200,
    explore: { raw: { min: 0.0002, max: 0.0016, step: 0.0001, value: 0.001 }, scaled: { min: 0.02, max: 1, step: 0.02, value: 0.3 }, epochs: 60 },
    pair: ['bedrooms', 'age'],                // contour slice: these two weights vary, size weight and bias held at their best values
    slice: {
      levels: [0.25, 1, 4, 16], start: [0, 0], steps: 25, lrFactor: 1,     // η = 1 / largest curvature of the slice (a safe choice)
      raw: { x: [-0.2, 6.2], y: [-2.2, 1.8], xticks: [0, 2, 4, 6], yticks: [-2, -1, 0, 1] },
      scaled: { x: [-1.4, 7.6], y: [-6.2, 0.8], xticks: [0, 2, 4, 6], yticks: [-6, -4, -2, 0] },
    },
    split: s6.split, splitKeys: ['size', 'bedrooms', 'age'],
  };

  /* Chapter 60 — Normalization inside networks: one batch of 4 houses through a 4-neuron hidden layer */
  E.ch60 = {
    Z: [[1, 5, 1, 5], [3, 2, 6, 0.5], [3, 4, 2, 1], [9, 1, 3, 2.5]],
    houses: ['House A', 'House B', 'House C', 'House D'],
    gamma: 1.5, beta: 1, eps: 1e-5,          // learnable scale and shift for neuron 1
    momentum: 0.1, batchMeans: [4, 5, 3.5],  // running mean after three batches, from 0
    infer: { z: 7 },
    explore: { gamma: { min: 0, max: 3, step: 0.1, value: 1.5 }, beta: { min: -2, max: 3, step: 0.1, value: 1 }, z4: { min: -5, max: 20, step: 0.5, value: 9 } },
  };

  /* Chapter 61 — Learning-rate scheduling */
  E.ch61 = {
    lr0: 0.1,
    step: { drop: 0.5, every: 10, t: 25 },
    exponential: { gamma: 0.9, t: 3 },
    cosine: { T: 100, t: [0, 25, 50, 100] },
    warmup: { warm: 5, T: 100, t: [0, 1, 4] },
    sgd: { epochs: 40, batch: 2, seed: 6101, lr0: 0.3, drop: 0.5, every: 10, gamma: 0.9, T: 40, warm: 5 },   // stage-2 noisy sales, standardised size
    explore: { lr0: { min: 0.02, max: 0.5, step: 0.01, value: 0.3 } },
  };
  E.ch61.data = (() => {
    const rows = CS.byId['cs2-noise'].rows;
    const sc = NN.part08.fitScaler(rows, ['size']);
    return { x: rows.map((r) => sc.z('size', r.size)), y: rows.map((r) => r.price), n: rows.length };
  })();

  /* Chapter 62 — Gradient clipping */
  E.ch62 = {
    g: [3, -4], c: 2,
    spike: { w: 2, g: 200, lr: 0.1, c: 5 },                   // one bad batch on L(w) = (w − 3)²
    explore: { g1: { min: -10, max: 10, step: 0.5, value: 6 }, g2: { min: -10, max: 10, step: 0.5, value: -8 }, c: { min: 0.5, max: 8, step: 0.5, value: 4 } },   // the hand example (3, −4), c = 2, doubled so the arrows are visible
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
