/* NN.ex.p05 — worked examples for Part 5 (Activation functions and nonlinearity). The ONE source of numbers for its slides and tests.
   Regression data come from the seeded case study (stage 4: nonlinear distance curve; stage 5: size × premium interaction).
   Classification data are SYNTHETIC and seeded here with NN.caseStudy.rng — never real sales.               */
(function (root) {
  'use strict';
  const NN = root.NN = root.NN || {};
  NN.ex = NN.ex || {};
  const E = NN.ex.p05 = NN.ex.p05 || {};
  const CS = NN.caseStudy, P = NN.part05, A = NN.activation, L = NN.loss, St = NN.statistics;
  const r1 = (v) => Math.round(v * 10) / 10;

  /* ───────── Chapter 26 — Why activation functions exist ───────── */
  const s4 = CS.byId['cs4-nonlinear'], s5 = CS.byId['cs5-interaction'];
  const d4 = s4.rows.map((r) => r.distance), y4 = s4.rows.map((r) => r.price);
  const line4 = P.leastSquares(d4, y4);
  // two "hinges" (Chapter 31 names them ReLU): ŷ = c + v₁·max(0, k₁ − d) + v₂·max(0, k₂ − d), hand-rounded from a least-squares fit
  const hingeNet = { layers: [{ W: [[-1, -1]], b: [6, 14], act: 'relu' }, { W: [[5], [3]], b: [18], act: 'identity' }] };
  const hingeOut = NN.network.forward(hingeNet, d4.map((d) => [d])).output.map((r) => r[0]);
  const s5X = s5.rows.map((r) => [r.size, r.premium]), s5y = s5.rows.map((r) => r.price);
  const parallel = P.leastSquares(s5X, s5y);
  const interact = P.leastSquares(s5.rows.map((r) => [r.size, r.premium, r.size * r.premium]), s5y);
  // a location map: houses east/north of a client's office (km); the client likes houses within 4 km (a circle)
  const ring = (() => {
    const R = CS.rng(2604), pts = [];
    while (pts.length < 26) {
      const east = r1(R.uniform(-7, 7)), north = r1(R.uniform(-7, 7)), dist = Math.hypot(east, north);
      if (Math.abs(dist - 4) < 0.7) continue;           // keep a visible margin around the boundary
      pts.push({ east, north, liked: dist < 4 ? 1 : 0 });
    }
    return pts;
  })();
  E.ch26 = {
    stage4: s4, line: line4,                         // best straight line by least squares
    lineMse: line4.mse, truthMse: L.mse(y4, d4.map(s4.truthFn)),
    residualSigns: y4.map((v, i) => (v - line4.yhat[i] > 0 ? 1 : -1)),
    hingeNet, hingeOut, hingeMse: L.mse(y4, hingeOut),
    hingeAt: [0, 2, 6, 10, 14, 20].map((d) => ({ d, h1: Math.max(0, 6 - d), h2: Math.max(0, 14 - d), y: NN.network.forward(hingeNet, [[d]]).output[0][0] })),
    stage5: s5, parallel, interact,
    // the ONE-neuron model gives parallel lines: premium only shifts the price by a fixed amount
    gapAt: [10, 25].map((size) => ({ size, neuron: parallel.w[1], truth: 1.2 * size })),
    // stacking two scalar affine "layers"
    stack: { layers: [{ w: 2, b: 1 }, { w: 3, b: 4 }], x: 5 },
    stack3: { layers: [{ w: 2, b: 1 }, { w: 3, b: 4 }, { w: -1, b: 10 }] },
    // linear vs affine: f(x) = 2x + 10
    affine: { w: 2, b: 10, a: 5, c: 10 },
    // a 2-2-1 network with IDENTITY activations collapses to one neuron (vector version)
    net: { layers: [{ W: [[0.5, -0.2], [0.3, 0.4]], b: [0.1, 0], act: 'identity' }, { W: [[0.7], [0.6]], b: [0.2], act: 'identity' }] },
    netX: [1, 2],
    ring,
    // knowledge check: h = 3x − 2, ŷ = −2h + 5
    check: [{ w: 3, b: -2 }, { w: -2, b: 5 }],
  };
  const c = E.ch26;
  c.stackVals = P.runAffine(c.stack.layers, c.stack.x);
  c.stackOne = P.composeAffine(c.stack.layers);
  c.stack3One = P.composeAffine(c.stack3.layers);
  c.netOne = P.collapseNet(c.net);
  c.netOut = NN.network.forward(c.net, [c.netX]).output[0][0];
  c.checkOne = P.composeAffine(c.check);
  c.signRuns = (() => { const runs = []; c.residualSigns.forEach((s) => { if (runs.length && runs[runs.length - 1].s === s) runs[runs.length - 1].n++; else runs.push({ s, n: 1 }); }); return runs; })();

  /* ───────── Chapter 27 — Linear activation ───────── */
  E.ch27 = {
    house: { x: 5, w: 2, b: 10 },                    // Ravi's house #1: z = 20, ŷ = f(20) = 20
    table: [-20, -2, 0, 3, 20],
    check: { x: 4, w: -1.5, b: 8 },                  // z = 2, a = 2, f′ = 1
    // a sigmoid output cannot say ₹30 lakh
    squashed: A.sigmoid.f(20),
  };

  /* ───────── Chapter 28 — Step activation and the perceptron (SYNTHETIC classification data) ───────── */
  const sold = (() => {
    const R = CS.rng(2805), rows = [], seen = new Set();
    while (rows.length < 14) {
      const size = r1(R.uniform(5, 28)), sgn = R.uniform(0, 1) < 0.5 ? -1 : 1, off = sgn * R.uniform(3, 14);
      const price = r1(2 * size + 10 + off), k = size + ',' + price;
      if (seen.has(k)) continue; seen.add(k);
      rows.push({ size, price, sold: price < 2 * size + 10 ? 1 : 0 });
    }
    return rows;
  })();
  const soldData = sold.map((r) => ({ x: [r.size, r.price], y: r.sold }));
  E.ch28 = {
    label: 'Synthetic teaching data: “sold within 30 days” (1) if the asking price is below ₹(2 × size + 10) lakh, seed 2805.',
    rows: sold, data: soldData,
    hand: { w: [2, -1], b: 10 },                     // z = 2·size − price + 10 ; boundary price = 2·size + 10
    houses: [{ size: 15, price: 35 }, { size: 15, price: 48 }],
    stepTable: [-3, -0.5, 0, 0.5, 3],
    confidence: [{ size: 20, price: 49.9 }, { size: 20, price: 10 }],   // z = 0.1 and z = 40: same answer "1"
    learn: { w: [2, -1], b: 0, eta: 0.002 },         // first guess ignores the ₹10 lakh base price
    check: { size: 20, price: 52 },                   // z = −2 → 0
  };
  const c28 = E.ch28;
  c28.handCorrect = P.perceptronCorrect(c28.hand.w, c28.hand.b, soldData);
  c28.housesOut = c28.houses.map((h) => P.perceptron(c28.hand.w, c28.hand.b, [h.size, h.price]));
  c28.confidenceOut = c28.confidence.map((h) => P.perceptron(c28.hand.w, c28.hand.b, [h.size, h.price]));
  c28.epoch = P.perceptronEpoch(c28.learn.w, c28.learn.b, soldData, c28.learn.eta);
  c28.learnBefore = P.perceptronCorrect(c28.learn.w, c28.learn.b, soldData);
  c28.learnAfter = P.perceptronCorrect(c28.epoch.w, c28.epoch.b, soldData);
  c28.checkOut = P.perceptron(c28.hand.w, c28.hand.b, [c28.check.size, c28.check.price]);
  // errors as a function of the bias alone: a staircase (flat almost everywhere → no gradient)
  c28.staircase = Array.from({ length: 121 }, (_, k) => { const b = -20 + k * 0.5; return { b, errors: soldData.length - P.perceptronCorrect(c28.hand.w, b, soldData) }; });

  /* ───────── Chapter 29 — Sigmoid ───────── */
  E.ch29 = {
    manual: [0, 2, -2].map((z) => Object.assign({ z }, P.sigmoidSteps(z))),
    table: [-4, -2, 0, 2, 4].map((z) => ({ z, s: A.sigmoid.f(z), ds: A.sigmoid.df(z) })),
    slopes: [0, 2, 5].map((z) => ({ z, ds: A.sigmoid.df(z) })),
    chain: P.slopeChain(0.25, 5),
    large: { z: -800, naiveExp: Math.exp(800), stable: A.sigmoid.f(-800) },
    houses: [{ size: 15, price: 35 }, { size: 18, price: 47 }].map((h) => { const p = P.perceptron([2, -1], 10, [h.size, h.price]); return Object.assign({}, h, { z: p.z, p: A.sigmoid.f(p.z) }); }),
    check: { z: -2, s: A.sigmoid.f(-2), ds: A.sigmoid.df(-2) },
  };

  /* ───────── Chapter 30 — Tanh ───────── */
  const zd = St.standardize(d4).values;              // a hidden neuron receives z = standardised distance
  E.ch30 = {
    manual: [1].map((z) => Object.assign({ z }, P.tanhSteps(z))),
    table: [-3, -1, 0, 1, 3].map((z) => ({ z, t: A.tanh.f(z), dt: A.tanh.df(z), s: A.sigmoid.f(z) })),
    viaSigmoid: { z: 1, s2: A.sigmoid.f(2), value: 2 * A.sigmoid.f(2) - 1 },
    slopes: [0, 1, 3].map((z) => ({ z, dt: A.tanh.df(z), ds: A.sigmoid.df(z) })),
    zd, meanSigmoid: St.mean(zd.map(A.sigmoid.f)), meanTanh: St.mean(zd.map(A.tanh.f)),
    check: { z: -1, t: A.tanh.f(-1), dt: A.tanh.df(-1) },
  };

  /* ───────── Chapter 31 — ReLU ───────── */
  E.ch31 = {
    table: [-3, -0.5, 0, 2, 7],
    commission: { sale: [40, 55, 70], target: 50 },   // pay on the amount ABOVE target: max(0, sale − target)
    chainSigmoid: P.slopeChain(0.25, 5), chainRelu: P.slopeChain(1, 5),
    hinge: { c: 16, v: 4, k: 14 },                     // one-hinge default: ŷ = c + v·ReLU(k − d)
    dead: { w: 0.5, b: -20 },                          // z = 0.5·d − 20 < 0 for every d in 0…25
    check: [-2, 0, 3],
  };
  E.ch31.deadZ = d4.map((d) => E.ch31.dead.w * d + E.ch31.dead.b);
  E.ch31.hingeMse = (o) => L.mse(y4, d4.map((d) => o.c + o.v * A.relu.f(o.k - d)));
  E.ch31.hingeDefaultMse = E.ch31.hingeMse(E.ch31.hinge);

  /* ───────── Chapter 32 — ReLU variants ───────── */
  E.ch32 = {
    leaky: { z: -5, f: A.leakyRelu.f(-5), df: A.leakyRelu.df(-5) },
    prelu: Object.assign({ z: -4, alpha: 0.25 }, P.prelu(-4, 0.25)),
    elu: [-1, -5].map((z) => ({ z, f: A.elu.f(z), df: A.elu.df(z) })),
    gelu: [1, -1].map((z) => ({ z, f: A.gelu.f(z), Phi: A.gelu.f(z) / z })),
    silu: [1, -1].map((z) => ({ z, f: A.silu.f(z), s: A.sigmoid.f(z) })),
    softplus0: A.softplus.f(0),
    geluMin: P.argminGrid(A.gelu.f, -3, 0), siluMin: P.argminGrid(A.silu.f, -3, 0),
    check: { leaky: A.leakyRelu.f(-20), dleaky: A.leakyRelu.df(-20), silu0: A.silu.f(0) },
  };

  /* ───────── Chapter 33 — Softmax (SYNTHETIC price-band classification) ───────── */
  E.ch33 = {
    classes: ['Budget', 'Mid-range', 'Premium'],
    logits: [2, 1, 0],
    naive: [2, 1, -3],                                   // sums to 0: dividing by the sum is impossible
    shifted: [12, 11, 10], huge: [1000, 999, 998], doubled: [4, 2, 0],
    changed: [2, 3, 0],                                   // only z₂ changes, yet p₁ changes
    check: [3, 3, 1],
  };
  const c33 = E.ch33;
  c33.steps = A.softmaxSteps(c33.logits);
  c33.naiveExps = c33.logits.map(Math.exp);                       // by hand: e², e¹, e⁰
  c33.naiveTotal = c33.naiveExps.reduce((s, v) => s + v, 0);
  c33.naiveProbs = c33.naiveExps.map((v) => v / c33.naiveTotal);
  c33.shiftedSteps = A.softmaxSteps(c33.shifted);
  c33.hugeSteps = A.softmaxSteps(c33.huge);
  c33.shiftedNaiveExps = c33.shifted.map(Math.exp);              // e¹², e¹¹, e¹⁰ — large but finite
  c33.hugeNaiveExp = Math.exp(1000);
  c33.doubledProbs = A.softmax(c33.doubled);
  c33.changedProbs = A.softmax(c33.changed);
  c33.sigmoidEach = P.sigmoidEach(c33.logits);
  c33.sigmoidEachSum = c33.sigmoidEach.reduce((s, v) => s + v, 0);
  c33.checkSteps = A.softmaxSteps(c33.check);
  c33.twoClass = { z: 2, softmax: A.softmax([2, 0])[0], sigmoid: A.sigmoid.f(2) };
  // derivative: ∂p₁/∂z₁ = p₁(1 − p₁), ∂p₁/∂z₂ = −p₁p₂ (Jacobian row 1, via jvpSoftmax with unit vectors)
  c33.jac = (() => { const p = c33.steps.probs; return { d11: p[0] * (1 - p[0]), d12: -p[0] * p[1], d13: -p[0] * p[2], row: [0, 1, 2].map((j) => A.jvpSoftmax(p, [0, 1, 2].map((k) => (k === j ? 1 : 0)))[0]) }; })();
  c33.p1Of = (z1) => A.softmax([z1, c33.logits[1], c33.logits[2]])[0];   // p₁ as z₁ varies, z₂ = 1, z₃ = 0

  /* ───────── Chapter 34 — Comparison ───────── */
  E.ch34 = {
    names: ['identity', 'step', 'sigmoid', 'tanh', 'relu', 'leakyRelu', 'elu', 'gelu', 'silu', 'softplus'],
    zs: [-5, -2, 2, 5],
    scenarios: [
      { task: 'Price of a house (₹ lakh)', out: 'identity' },
      { task: 'Sold within 30 days? (yes/no)', out: 'sigmoid' },
      { task: 'Budget, mid-range or premium?', out: 'softmax' },
    ],
  };
  E.ch34.slopeTable = ['sigmoid', 'tanh', 'relu'].map((k) => ({ k, v: E.ch34.zs.map((z) => A[k].df(z)) }));

  /* ───────── Chapter 35 — XOR (leaves the house domain: the smallest pattern no line separates) ───────── */
  const X4 = [[0, 0], [0, 1], [1, 0], [1, 1]];
  E.ch35 = {
    X: X4,
    and: [0, 0, 0, 1], or: [0, 1, 1, 1], xor: [0, 1, 1, 0],
    andP: { w: [1, 1], b: -1.5 }, orP: { w: [1, 1], b: -0.5 },
    // hidden h₁ = OR detector, h₂ = AND detector; output: h₁ AND NOT h₂
    stepNet: { layers: [{ W: [[1, 1], [1, 1]], b: [-0.5, -1.5], act: 'step' }, { W: [[1], [-2]], b: [-0.5], act: 'step' } ] },
    // the same idea with ReLU hidden units and a linear output: exactly 0, 1, 1, 0
    reluNet: { layers: [{ W: [[1, 1], [1, 1]], b: [0, -1], act: 'relu' }, { W: [[1], [-2]], b: [0], act: 'identity' }] },
    linearNet: { layers: [{ W: [[1, 1], [1, 1]], b: [0, -1], act: 'identity' }, { W: [[1], [-2]], b: [0], act: 'identity' }] },
  };
  const c35 = E.ch35;
  c35.andOut = X4.map((x) => P.perceptron(c35.andP.w, c35.andP.b, x).yhat);
  c35.orOut = X4.map((x) => P.perceptron(c35.orP.w, c35.orP.b, x).yhat);
  c35.stepFwd = NN.network.forward(c35.stepNet, X4);
  c35.reluFwd = NN.network.forward(c35.reluNet, X4);
  c35.linearFwd = NN.network.forward(c35.linearNet, X4);
  c35.linearOne = P.collapseNet(c35.linearNet);
  c35.xorData = X4.map((x, i) => ({ x, y: c35.xor[i] }));

  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
